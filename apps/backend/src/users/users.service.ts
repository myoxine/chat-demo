import { Injectable, NotFoundException } from '@nestjs/common';
import type { UserPublic } from '@chat-demo/shared-types';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async listOthers(currentUserId: string): Promise<UserPublic[]> {
    const users = await this.prisma.user.findMany({
      where: { id: { not: currentUserId } },
      select: { id: true, email: true, name: true, createdAt: true },
      orderBy: { name: 'asc' },
    });
    return users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() }));
  }

  async ensureExists(userId: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }
  }
}
