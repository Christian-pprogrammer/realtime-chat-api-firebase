import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

const FIREBASE_APP_PROVIDER = 'FIREBASE_APP';

const firebaseProvider = {
    provide: FIREBASE_APP_PROVIDER,
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => {
        const serviceAccount = require('../../service-account.json');
        const firebaseConfig = {
            credential: admin.credential.cert(serviceAccount),
            databaseURL: `https://real-time-chat-388a7-default-rtdb.firebaseio.com`,
        }

        return admin.initializeApp(firebaseConfig);
    }
}

@Module({
    imports: [ConfigModule],
    providers: [firebaseProvider],
    exports: [firebaseProvider],
})
export class FirebaseModule {}
