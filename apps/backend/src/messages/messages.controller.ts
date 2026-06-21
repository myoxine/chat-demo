import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import type { MessageHistoryResponse } from '@chat-demo/shared-types';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthUser } from '../auth/strategies/jwt.strategy';
import { MessagesService } from './messages.service';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get(':userId')
  history(
    @CurrentUser() user: AuthUser,
    @Param('userId') otherUserId: string,
  ): Promise<MessageHistoryResponse> {
    return this.messagesService.getHistory(user.id, otherUserId);
  }
}
