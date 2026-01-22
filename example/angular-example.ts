/**
 * Angular Example - Ionic 7
 * 
 * Installation:
 * npm install capacitor-meon-ipo @capacitor/core
 */

import { Component } from '@angular/core';
import { MeonIPO } from 'capacitor-meon-ipo';

@Component({
  selector: 'app-ipo',
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Meon IPO</ion-title>
      </ion-toolbar>
    </ion-header>
    
    <ion-content class="ion-padding">
      <ion-card>
        <ion-card-header>
          <ion-card-title>View IPO Details</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <ion-item>
            <ion-label position="stacked">Company Name</ion-label>
            <ion-input [(ngModel)]="companyName" placeholder="ndaindia"></ion-input>
          </ion-item>
          
          <ion-button expand="block" (click)="openInIframe()" class="ion-margin-top">
            Open in App (iframe)
          </ion-button>
          
          <ion-button expand="block" (click)="openExternal()" fill="outline">
            Open in Browser
          </ion-button>
          
          <ion-button expand="block" (click)="closeViewer()" color="danger" fill="outline">
            Close Viewer
          </ion-button>
        </ion-card-content>
      </ion-card>
    </ion-content>
  `
})
export class IpoComponent {
  companyName = 'ndaindia';

  async openInIframe() {
    try {
      const result = await MeonIPO.open({
        companyName: this.companyName,
        mode: 'iframe'
      });
      console.log('Opened URL:', result.url);
    } catch (error) {
      console.error('Error opening IPO:', error);
    }
  }

  async openExternal() {
    try {
      await MeonIPO.open({
        companyName: this.companyName,
        mode: 'external'
      });
    } catch (error) {
      console.error('Error opening IPO:', error);
    }
  }

  async closeViewer() {
    try {
      await MeonIPO.close();
    } catch (error) {
      console.error('Error closing IPO:', error);
    }
  }
}
