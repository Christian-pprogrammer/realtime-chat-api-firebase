import { Injectable, Inject } from '@nestjs/common';
import { app } from 'firebase-admin';

@Injectable()
export class NotificationsService {
  constructor(@Inject('FIREBASE_APP') private firebaseApp: app.App) {}

  async sendPushNotification(token: string, title: string, body: string): Promise<void> {
    try {
      const message = {
        notification: {
          title,
          body,
        },
        token, // The recipient's device token
      };
      await this.firebaseApp.messaging().send(message);
      console.log('Successfully sent push notification to token:', token);
    } catch (error) {
      console.error('Error sending push notification:', error);
    }
  }
}
