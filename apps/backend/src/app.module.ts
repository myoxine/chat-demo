import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

// TODO Day 1 Block 1: Implement these modules
// import { AuthModule } from './auth/auth.module';
// import { UsersModule } from './users/users.module';
// import { MessagesModule } from './messages/messages.module';
// import { ChatModule } from './chat/chat.module';
// import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // PrismaModule,
    // AuthModule,
    // UsersModule,
    // MessagesModule,
    // ChatModule,
  ],
})
export class AppModule {}
