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

    // check if the chat already exists between these participants and return the existing chat ID
    const chatsRef = this.db.ref('chats');
    const snapshot = await chatsRef.once('value');
    const chats = snapshot.val() || {};
    for (const chatId in chats) {
      const chat = chats[chatId];
      const participants = chat.participants || [];
      if (participants.length === participantUids.length &&
          participants.every(uid => participantUids.includes(uid))) {
        console.log('Chat already exists with ID:', chatId);
        return chatId;
      }
    }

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

  async getUserChats(userUid: string): Promise<any[]> {
    const chatsRef = this.db.ref('chats');
    const snapshot = await chatsRef.orderByChild(`participants/${userUid}`).equalTo(true).once('value');
    const chats = snapshot.val() || {};
    return Object.keys(chats).map(chatId => ({
      chatId,
      ...chats[chatId],
    }));
  }

  async getChatMessages(chatId: string, userUid: string): Promise<any[]> {
    console.log(`Fetching messages for chat ${chatId} for user ${userUid}`);
    const chatRef = this.db.ref(`chats/${chatId}`);
    const snapshot = await chatRef.once('value');
    const chat = snapshot.val();

    if (!chat || !chat.participants.includes(userUid)) {
      return [];
    }

    const messagesRef = chatRef.child('messages');
    const messagesSnapshot = await messagesRef.once('value');
    const messages = messagesSnapshot.val() || {};

    return Object.keys(messages).map(messageId => ({
      messageId,
      ...messages[messageId],
    }));
  }
  
}
