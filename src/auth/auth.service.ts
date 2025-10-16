import { Injectable, Inject } from '@nestjs/common';
import { app } from 'firebase-admin';
import { DecodedIdToken } from 'firebase-admin/auth';

@Injectable()
export class AuthService {
  constructor(@Inject('FIREBASE_APP') private firebaseApp: app.App) {}

  async validateUser(idToken: string): Promise<DecodedIdToken | null> {
    try {
      const decodedToken = await this.firebaseApp.auth().verifyIdToken(idToken);
      return decodedToken;
    } catch (error) {
      return null;
    }
  }

  async createUser(email: string, password: string): Promise<string> {
    const userRecord = await this.firebaseApp.auth().createUser({
      email: email,
      password: password,
    });
    return userRecord.uid;
  }
}
