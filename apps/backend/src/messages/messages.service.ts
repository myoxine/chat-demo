import { Injectable } from '@nestjs/common';
import type { Message, MessageHistoryResponse } from '@chat-demo/shared-types';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';

const DEFAULT_LIMIT = 50;

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
  ) {}

  /** Chat history between two users, ascending by createdAt. */
  async getHistory(
    currentUserId: string,
    otherUserId: string,
    limit = DEFAULT_LIMIT,
  ): Promise<MessageHistoryResponse> {
    await this.users.ensureExists(otherUserId);

    // Fetch newest `limit + 1` to detect whether older messages exist.
    const rows = await this.prisma.message.findMany({
      where: {
        OR: [
          { senderId: currentUserId, receiverId: otherUserId },
          { senderId: otherUserId, receiverId: currentUserId },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
    });

    const hasMore = rows.length > limit;
    const page = hasMore ? rows.slice(0, limit) : rows;
    // Reverse to ascending (oldest first) for display.
    const messages = page.reverse().map((m) => this.toDto(m));
    return { messages, hasMore };
  }

  async create(
    senderId: string,
    receiverId: string,
    content: string,
  ): Promise<Message> {
    await this.users.ensureExists(receiverId);
    const created = await this.prisma.message.create({
      data: { senderId, receiverId, content },
    });
    return this.toDto(created);
  }

  private toDto(m: {
    id: string;
    content: string;
    senderId: string;
    receiverId: string;
    createdAt: Date;
  }): Message {
    return {
      id: m.id,
      content: m.content,
      senderId: m.senderId,
      receiverId: m.receiverId,
      createdAt: m.createdAt.toISOString(),
    };
  }
}
