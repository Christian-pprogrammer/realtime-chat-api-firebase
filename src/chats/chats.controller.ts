import { Controller, Post, Body, UseGuards, Req, Get } from '@nestjs/common';
import { ChatsService } from './chats.service';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import type { Request } from 'express';
import { DecodedIdToken } from 'firebase-admin/auth';
import { CreateChatDto } from './dto/create-chat.dto';

@Controller('chats')
@UseGuards(FirebaseAuthGuard)
export class ChatsController {
  constructor(private readonly chatsService: ChatsService) {}

  @Post('create')
  async createChat(
    @Req() req: Request,
    @Body() createChatDto: CreateChatDto,
  ) {
    const user = req.user as DecodedIdToken;
    const participants = [user.uid, ...createChatDto.participantUids];

    const chatId = await this.chatsService.createChat(participants);
    return { chatId };
  }

  @Post('message')
  async addMessage(
    @Req() req: Request,
    @Body('chatId') chatId: string,
    @Body('text') text: string,
  ) {
    const user = req.user as DecodedIdToken;
    await this.chatsService.addMessage(chatId, user.uid, text);
    return { success: true };
  }

  @Post('token')
  async saveToken(@Req() req: Request, @Body('fcmToken') fcmToken: string) {
    const user = req.user as DecodedIdToken;
    await this.chatsService.saveUserFcmToken(user.uid, fcmToken);
    return { success: true };
  }

  @Get('list')
  async getUserChats(@Req() req: Request) {
    const user = req.user as DecodedIdToken;
    const chats = await this.chatsService.getUserChats(user.uid);
    return { chats };
  }

  // fetch messages for a chat
  @Get('messages/:chatId')
  async getChatMessages(@Req() req: Request, @Body('chatId') chatId: string) {
    const user = req.user as DecodedIdToken;
    const messages = await this.chatsService.getChatMessages(chatId, user.uid);
    return { messages };
  }
}
