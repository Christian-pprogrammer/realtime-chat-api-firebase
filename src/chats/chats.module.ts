import { Module } from '@nestjs/common';
import { ChatsService } from './chats.service';
import { FirebaseModule } from 'src/firebase/firebase.module';
import { NotificationsModule } from 'src/notifications/notifications.module';
import { ChatsController } from './chats.controller';

@Module({
  imports: [FirebaseModule, NotificationsModule],
  providers: [ChatsService],
  exports: [ChatsService],
  controllers: [ChatsController],
})
export class ChatsModule {}
