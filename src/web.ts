import { WebPlugin } from '@capacitor/core';
import { Capacitor } from '@capacitor/core';
import type { MeonIPOConfig, MeonIPOPlugin } from './definitions';

const DEFAULT_BASE_URL = 'https://ipo.meon.co.in';

export class MeonIPOWeb extends WebPlugin implements MeonIPOPlugin {
  private currentIframe: HTMLIFrameElement | null = null;
  private currentContainer: HTMLDivElement | null = null;
  private iframeErrorHandled = false;
  private closeHandler: ((e: KeyboardEvent) => void) | null = null;

  async open(config: MeonIPOConfig): Promise<{ url: string }> {
    const url = this.getUrl(config);
    const mode = config.mode || 'iframe';
    const platform = Capacitor.getPlatform();

    console.log('🚀 MeonIPO Opening:', { url, mode, platform, config });

    // Check for web platform and CSP handling
    const isWeb = platform === 'web';

    if (mode === 'external' || (isWeb && config.forceExternal)) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return { url };
    }

    // On web platform, handle CSP properly
    if (isWeb) {
      console.warn('⚠️ Running on web platform - CSP restrictions may apply');

      // Test if iframe can load without CSP errors
      try {
        await this.testIframeLoad(url);
        // If test passes, open in iframe
        await this.openInIframe(url, config.iframeStyles, false);
      } catch (error) {
        console.error('❌ CSP blocked iframe loading:', error);
        // Show CSP warning and let user choose
        this.showCSPWarningAndRedirect(url, config);
      }
    } else {
      // On native platforms (iOS/Android), CSP doesn't restrict
      await this.openInIframe(url, config.iframeStyles, true);
    }

    return { url };
  }

  async close(): Promise<void> {
    console.log('🔴 MeonIPO Closing');

    // Remove escape key listener
    if (this.closeHandler) {
      document.removeEventListener('keydown', this.closeHandler);
      this.closeHandler = null;
    }

    if (this.currentContainer) {
      // Fade out animation
      this.currentContainer.style.opacity = '0';

      setTimeout(() => {
        if (this.currentContainer?.parentNode) {
          this.currentContainer.parentNode.removeChild(this.currentContainer);
        }
        this.currentContainer = null;
        this.currentIframe = null;
        this.iframeErrorHandled = false;
      }, 200);
    } else if (this.currentIframe?.parentNode) {
      this.currentIframe.parentNode.removeChild(this.currentIframe);
      this.currentIframe = null;
      this.iframeErrorHandled = false;
    }
  }

  getUrl(config: Pick<MeonIPOConfig, 'companyName' | 'baseUrl'>): string {
    const baseUrl = (config.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
    const companyName = config.companyName.replace(/^\/+/, '');
    const finalUrl = `${baseUrl}/${companyName}`;
    console.log('📎 Generated URL:', finalUrl);
    return finalUrl;
  }

  private async testIframeLoad(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const testIframe = document.createElement('iframe');
      testIframe.style.cssText = 'display: none; width: 0; height: 0;';
      testIframe.src = url;

      const cleanup = () => {
        if (testIframe.parentNode) {
          testIframe.parentNode.removeChild(testIframe);
        }
      };

      testIframe.onload = () => {
        console.log('✅ Test iframe loaded successfully');
        cleanup();
        resolve();
      };

      testIframe.onerror = () => {
        console.error('❌ Test iframe failed to load');
        cleanup();
        reject(new Error('CSP blocked iframe loading'));
      };

      // Add timeout
      setTimeout(() => {
        if (testIframe.parentNode) {
          cleanup();
          reject(new Error('Test timeout - CSP likely blocking'));
        }
      }, 3000);

      document.body.appendChild(testIframe);
    });
  }

  private showCSPWarningAndRedirect(url: string, config: MeonIPOConfig): void {
    // Create modal for CSP warning
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 0, 0.8);
      z-index: 999999;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: meon-fadeIn 0.3s ease;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
      background: white;
      border-radius: 12px;
      padding: 30px;
      max-width: 500px;
      width: 90%;
      box-shadow: 0 10px 40px rgba(0,0,0,0.3);
      text-align: center;
    `;

    content.innerHTML = `
      <div style="font-size: 48px; margin-bottom: 20px; color: #ff9800;">🔒</div>
      <h2 style="margin: 0 0 15px 0; color: #333;">Security Restriction Detected</h2>
      <p style="color: #666; line-height: 1.5; margin-bottom: 25px;">
        This IPO page has security restrictions that prevent it from displaying inside the app.<br>
        It needs to open in your browser instead.
      </p>
      <div style="display: flex; gap: 15px; justify-content: center;">
        <button id="meon-open-external" style="
          padding: 12px 24px;
          background: linear-gradient(135deg, #1976d2 0%, #0d47a1 100%);
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          transition: transform 0.2s;
        ">
          Open in Browser
        </button>
        <button id="meon-cancel" style="
          padding: 12px 24px;
          background: #f1f1f1;
          color: #666;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          transition: transform 0.2s;
        ">
          Cancel
        </button>
      </div>
    `;

    modal.appendChild(content);
    document.body.appendChild(modal);

    // Add fadeIn animation if not exists
    if (!document.getElementById('meon-animations')) {
      const style = document.createElement('style');
      style.id = 'meon-animations';
      style.textContent = `
        @keyframes meon-fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `;
      document.head.appendChild(style);
    }

    // Button handlers
    const openBtn = content.querySelector('#meon-open-external');
    const cancelBtn = content.querySelector('#meon-cancel');

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        window.open(url, '_blank', 'noopener,noreferrer');
        document.body.removeChild(modal);
      });

      // Add hover effects
      openBtn.addEventListener('mouseenter', () => {
        (openBtn as HTMLElement).style.transform = 'translateY(-2px)';
      });
      openBtn.addEventListener('mouseleave', () => {
        (openBtn as HTMLElement).style.transform = 'translateY(0)';
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        document.body.removeChild(modal);
      });

      cancelBtn.addEventListener('mouseenter', () => {
        (cancelBtn as HTMLElement).style.transform = 'translateY(-2px)';
      });
      cancelBtn.addEventListener('mouseleave', () => {
        (cancelBtn as HTMLElement).style.transform = 'translateY(0)';
      });
    }

    // Close on backdrop click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal);
      }
    });
  }

  private async openInIframe(
    url: string,
    styles?: MeonIPOConfig['iframeStyles'],
    isNative = false
  ): Promise<void> {
    await this.close();
    this.iframeErrorHandled = false;

    // Main backdrop container
    const container = document.createElement('div');
    container.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: 999999;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.2s ease;
    `;

    // Modal wrapper
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: relative;
      width: 90vw;
      height: 90vh;
      max-width: 1200px;
      background: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
      display: flex;
      flex-direction: column;
    `;

    // Header with close button
    const header = document.createElement('div');
    header.style.cssText = `
      position: relative;
      height: 60px;
      background: linear-gradient(135deg, #1976d2 0%, #0d47a1 100%);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 20px;
      flex-shrink: 0;
    `;

    const title = document.createElement('div');
    title.textContent = 'Meon IPO';
    title.style.cssText = `
      font-size: 18px;
      font-weight: 600;
      color: #ffffff;
      letter-spacing: 0.5px;
    `;

    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '✕';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.style.cssText = `
      width: 36px;
      height: 36px;
      border: none;
      background: rgba(255, 255, 255, 0.2);
      color: #ffffff;
      font-size: 20px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      padding: 0;
      outline: none;
    `;

    closeBtn.addEventListener('mouseenter', () => {
      closeBtn.style.background = 'rgba(255, 255, 255, 0.3)';
      closeBtn.style.transform = 'scale(1.1)';
    });
    closeBtn.addEventListener('mouseleave', () => {
      closeBtn.style.background = 'rgba(255, 255, 255, 0.2)';
      closeBtn.style.transform = 'scale(1)';
    });
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });

    header.appendChild(title);
    header.appendChild(closeBtn);

    // Iframe container
    const iframeContainer = document.createElement('div');
    iframeContainer.style.cssText = `
      position: relative;
      flex: 1;
      background: #fff;
      overflow: hidden;
    `;

    // Loading overlay
    const loading = document.createElement('div');
    loading.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 10;
    `;

    // Add spinner style if not exists
    if (!document.getElementById('meon-spinner-style')) {
      const style = document.createElement('style');
      style.id = 'meon-spinner-style';
      style.textContent = `
        @keyframes meon-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
    }

    loading.innerHTML = `
      <div style="
        width: 50px;
        height: 50px;
        border: 4px solid #f3f3f3;
        border-top: 4px solid #1976d2;
        border-radius: 50%;
        animation: meon-spin 1s linear infinite;
      "></div>
      <div style="margin-top: 20px; font-size: 16px; color: #333; font-weight: 500;">
        Loading IPO Details...
      </div>
      <div style="margin-top: 8px; font-size: 12px; color: #999; max-width: 80%; text-align: center; word-break: break-all;">
        ${url}
      </div>
    `;

    // Create iframe
    const iframe = document.createElement('iframe');
    iframe.src = url;
    iframe.style.cssText = `
      width: 100%;
      height: 100%;
      border: none;
      background: #fff;
      display: block;
    `;
    iframe.setAttribute('allowfullscreen', 'true');
    iframe.setAttribute('allow', 'payment; geolocation; camera; microphone');

    // Add sandbox for better compatibility
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-modals');

    // Apply custom styles
    if (styles) {
      Object.assign(iframe.style, styles);
    }

    let loadTimeout: NodeJS.Timeout;
    let isLoaded = false;

    // Handle successful load
    iframe.onload = () => {
      console.log('✅ Iframe loaded successfully');
      isLoaded = true;
      clearTimeout(loadTimeout);

      setTimeout(() => {
        loading.style.opacity = '0';
        loading.style.transition = 'opacity 0.3s';
        setTimeout(() => {
          if (loading.parentNode) {
            loading.parentNode.removeChild(loading);
          }
        }, 300);
      }, 500);
    };

    // Handle errors (including CSP errors)
    iframe.onerror = (e) => {
      console.error('❌ Iframe error:', e);
      clearTimeout(loadTimeout);

      if (!this.iframeErrorHandled) {
        this.iframeErrorHandled = true;
        this.showCSPErrorScreen(loading, url, isNative);

        // Auto-redirect for web platform
        if (!isNative) {
          setTimeout(() => {
            window.open(url, '_blank', 'noopener,noreferrer');
            this.close();
          }, 3000);
        }
      }
    };

    // Timeout handling
    const timeoutDuration = isNative ? 10000 : 5000;

    loadTimeout = setTimeout(() => {
      if (!isLoaded && !this.iframeErrorHandled) {
        if (isNative) {
          console.warn('⚠️ Slow loading on native platform');
          this.showSlowLoadingScreen(loading, url);
        } else {
          console.warn('⚠️ Possible CSP block on web');
          this.showCSPBlockScreen(loading, url);
          this.iframeErrorHandled = true;

          setTimeout(() => {
            window.open(url, '_blank', 'noopener,noreferrer');
            this.close();
          }, 2000);
        }
      }
    }, timeoutDuration);

    // Assemble everything
    iframeContainer.appendChild(loading);
    iframeContainer.appendChild(iframe);
    modal.appendChild(header);
    modal.appendChild(iframeContainer);
    container.appendChild(modal);

    // Close handlers
    container.addEventListener('click', (e) => {
      if (e.target === container) {
        this.close();
      }
    });

    // Escape key handler
    this.closeHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.close();
      }
    };
    document.addEventListener('keydown', this.closeHandler);

    // Append to DOM
    const target = document.querySelector('ion-app') || document.body;
    target.appendChild(container);

    // Fade in animation
    requestAnimationFrame(() => {
      container.style.opacity = '1';
    });

    this.currentContainer = container;
    this.currentIframe = iframe;
  }

  private showCSPErrorScreen(loading: HTMLDivElement, url: string, isNative: boolean): void {
    if (isNative) {
      loading.innerHTML = `
        <div style="font-size: 48px; margin-bottom: 16px;">⚠️</div>
        <div style="font-size: 20px; color: #d32f2f; margin-bottom: 8px; font-weight: 600;">
          Failed to Load
        </div>
        <div style="font-size: 14px; color: #666; margin-bottom: 20px; max-width: 80%; text-align: center;">
          Unable to load the IPO page. Please check your internet connection.
        </div>
        <button id="retry-btn" style="
          padding: 12px 24px;
          background: #1976d2;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          margin-bottom: 10px;
          transition: transform 0.2s;
        ">
          Retry Loading
        </button>
      `;

      const retryBtn = loading.querySelector('#retry-btn');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          window.location.reload();
        });
        retryBtn.addEventListener('mouseenter', () => {
          (retryBtn as HTMLElement).style.transform = 'translateY(-2px)';
        });
        retryBtn.addEventListener('mouseleave', () => {
          (retryBtn as HTMLElement).style.transform = 'translateY(0)';
        });
      }
    } else {
      loading.innerHTML = `
        <div style="font-size: 48px; margin-bottom: 16px; color: #ff9800;">🔒</div>
        <div style="font-size: 20px; color: #d32f2f; margin-bottom: 8px; font-weight: 600;">
          Security Restriction
        </div>
        <div style="font-size: 14px; color: #666; margin-bottom: 20px; max-width: 80%; text-align: center; line-height: 1.5;">
          This page cannot be displayed inside the app due to browser security policies.<br>
          Opening in new tab in 3 seconds...
        </div>
        <div style="
          width: 40px;
          height: 40px;
          border: 3px solid #f3f3f3;
          border-top: 3px solid #1976d2;
          border-radius: 50%;
          animation: meon-spin 1s linear infinite;
          margin: 0 auto;
        "></div>
      `;
    }
  }

  private showSlowLoadingScreen(loading: HTMLDivElement, url: string): void {
    loading.innerHTML = `
      <div style="font-size: 48px; margin-bottom: 16px;">🐌</div>
      <div style="font-size: 20px; color: #ff9800; margin-bottom: 8px; font-weight: 600;">
        Slow Connection Detected
      </div>
      <div style="font-size: 14px; color: #666; margin-bottom: 20px; max-width: 80%; text-align: center;">
        Please wait, the page is still loading...
      </div>
      <div style="
        width: 40px;
        height: 40px;
        border: 3px solid #f3f3f3;
        border-top: 3px solid #1976d2;
        border-radius: 50%;
        animation: meon-spin 1s linear infinite;
        margin: 0 auto;
      "></div>
    `;
  }

  private showCSPBlockScreen(loading: HTMLDivElement, url: string): void {
    loading.innerHTML = `
      <div style="font-size: 48px; margin-bottom: 16px; color: #ff9800;">🔒</div>
      <div style="font-size: 20px; color: #ff9800; margin-bottom: 8px; font-weight: 600;">
        Browser Security Restriction
      </div>
      <div style="font-size: 14px; color: #666; margin-bottom: 20px; max-width: 80%; text-align: center; line-height: 1.5;">
        This page cannot be displayed in iframe on web browsers.<br/>
        Opening in a new tab...
      </div>
      <div style="
        width: 40px;
        height: 40px;
        border: 3px solid #f3f3f3;
        border-top: 3px solid #1976d2;
        border-radius: 50%;
        animation: meon-spin 1s linear infinite;
        margin: 0 auto;
      "></div>
    `;
  }
}

export const MeonIPO = new MeonIPOWeb();
