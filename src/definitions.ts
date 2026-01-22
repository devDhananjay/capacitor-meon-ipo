export interface MeonIPOConfig {
  forceExternal: boolean;
  /**
   * Company name to load IPO information for
   * @example "ndaindia"
   */
  companyName: string;

  /**
   * Base URL for the Meon IPO service
   * @default "https://ipo.meon.co.in"
   */
  baseUrl?: string;

  /**
   * Open in external browser or in-app browser
   * @default "inapp"
   */
  mode?: 'inapp' | 'external' | 'iframe';

  /**
   * Custom CSS for iframe mode
   */
  iframeStyles?: {
    width?: string;
    height?: string;
    border?: string;
    [key: string]: string | undefined;
  };
}

export interface MeonIPOPlugin {
  /**
   * Open Meon IPO page
   */
  open(config: MeonIPOConfig): Promise<{ url: string }>;

  /**
   * Close the IPO viewer (for inapp mode)
   */
  close(): Promise<void>;

  /**
   * Get the full URL for a company
   */
  getUrl(config: Pick<MeonIPOConfig, 'companyName' | 'baseUrl'>): string;
}
