<!--
  Vue Example - Ionic 7
  
  Installation:
  npm install capacitor-meon-ipo @capacitor/core @ionic/vue
-->

<template>
  <ion-page>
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
            <ion-input v-model="companyName" placeholder="ndaindia" />
          </ion-item>
          
          <ion-button expand="block" @click="openInIframe" class="ion-margin-top">
            Open in App (iframe)
          </ion-button>
          
          <ion-button expand="block" @click="openExternal" fill="outline">
            Open in Browser
          </ion-button>
          
          <ion-button expand="block" @click="closeViewer" color="danger" fill="outline">
            Close Viewer
          </ion-button>
        </ion-card-content>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonPage,
  IonTitle,
  IonToolbar
} from '@ionic/vue';
import { MeonIPO } from 'capacitor-meon-ipo';

const companyName = ref('ndaindia');

const openInIframe = async () => {
  try {
    const result = await MeonIPO.open({
      companyName: companyName.value,
      mode: 'iframe'
    });
    console.log('Opened URL:', result.url);
  } catch (error) {
    console.error('Error opening IPO:', error);
  }
};

const openExternal = async () => {
  try {
    await MeonIPO.open({
      companyName: companyName.value,
      mode: 'external'
    });
  } catch (error) {
    console.error('Error opening IPO:', error);
  }
};

const closeViewer = async () => {
  try {
    await MeonIPO.close();
  } catch (error) {
    console.error('Error closing IPO:', error);
  }
};
</script>
