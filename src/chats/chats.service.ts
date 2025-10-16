import { Injectable, Inject } from '@nestjs/common';
import { app, database } from 'firebase-admin';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ChatsService {
  private readonly db: database.Database;

  constructor(
    @Inject('FIREBASE_APP') private firebaseApp: app.App,
    private readonly notificationsService: NotificationsService,
  ) {
    this.db = this.firebaseApp.database();
  }

  async createChat(participantUids: string[]): Promise<string> {
    const newChatRef = this.db.ref('chats').push();
    await newChatRef.set({
      participants: participantUids,
      createdAt: database.ServerValue.TIMESTAMP,
    });

    console.log('Created new chat with ID:', newChatRef.key);

    return newChatRef.key;
  }

  async addMessage(chatId: string, senderUid: string, text: string): Promise<void> {
    const chatRef = this.db.ref(`chats/${chatId}`);
    const messageRef = chatRef.child('messages').push();
    const message = {
      sender: senderUid,
      text,
      timestamp: database.ServerValue.TIMESTAMP,
    };

    await messageRef.set(message);

    // Find the recipient and send a push notification
    const snapshot = await chatRef.once('value');
    const chat = snapshot.val();
    const recipientUid = chat.participants.find(uid => uid !== senderUid);
    if (recipientUid) {
      const userSnapshot = await this.db.ref(`users/${recipientUid}`).once('value');
      const user = userSnapshot.val();
      if (user && user.fcmToken) {
        await this.notificationsService.sendPushNotification(user.fcmToken, 'New Message', `From ${senderUid}: ${text}`);
      }
    }
  }

  // Update user's FCM token
  async saveUserFcmToken(userUid: string, fcmToken: string): Promise<void> {
    console.log(`Saving FCM token for user ${userUid}: ${fcmToken}`);
      await this.db.ref(`users/${userUid}`).update({ fcmToken });
  }
}
