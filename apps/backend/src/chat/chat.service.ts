import { Injectable } from '@nestjs/common';
import type { Message } from '@chat-demo/shared-types';
import { MessagesService } from '../messages/messages.service';

@Injectable()
export class ChatService {
  constructor(private readonly messages: MessagesService) {}

  /** Persist a message and return the stored DTO. */
  sendMessage(
    senderId: string,
    receiverId: string,
    content: string,
  ): Promise<Message> {
    return this.messages.create(senderId, receiverId, content);
  }
}
