/**
 * React Example - Ionic 7
 * 
 * Installation:
 * npm install capacitor-meon-ipo @capacitor/core @ionic/react
 */

import React, { useState } from 'react';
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
} from '@ionic/react';
import { MeonIPO } from 'capacitor-meon-ipo';

const IpoPage: React.FC = () => {
  const [companyName, setCompanyName] = useState('ndaindia');

  const openInIframe = async () => {
    try {
      const result = await MeonIPO.open({
        companyName,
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
        companyName,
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

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Meon IPO</IonTitle>
        </IonToolbar>
      </IonHeader>
      
      <IonContent className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonCardTitle>View IPO Details</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <IonItem>
              <IonLabel position="stacked">Company Name</IonLabel>
              <IonInput
                value={companyName}
                placeholder="ndaindia"
                onIonInput={(e) => setCompanyName(e.detail.value!)}
              />
            </IonItem>
            
            <IonButton expand="block" onClick={openInIframe} className="ion-margin-top">
              Open in App (iframe)
            </IonButton>
            
            <IonButton expand="block" onClick={openExternal} fill="outline">
              Open in Browser
            </IonButton>
            
            <IonButton expand="block" onClick={closeViewer} color="danger" fill="outline">
              Close Viewer
            </IonButton>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default IpoPage;
