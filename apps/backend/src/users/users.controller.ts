import { Controller, Get, UseGuards } from '@nestjs/common';
import type { UserPublic } from '@chat-demo/shared-types';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthUser } from '../auth/strategies/jwt.strategy';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  list(@CurrentUser() user: AuthUser): Promise<UserPublic[]> {
    return this.usersService.listOthers(user.id);
  }
}
