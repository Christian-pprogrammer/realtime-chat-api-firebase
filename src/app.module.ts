import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FirebaseModule } from './firebase/firebase.module';
import { AuthModule } from './auth/auth.module';
import { NotificationsService } from './notifications/notifications.service';
import { NotificationsModule } from './notifications/notifications.module';
import { ChatsModule } from './chats/chats.module';

@Module({
  imports: [FirebaseModule, AuthModule, NotificationsModule, ChatsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
