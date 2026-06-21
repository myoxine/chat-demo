import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import {
  SocketEvents,
  type JwtPayload,
  type Message,
  type SendMessageRequest,
} from '@chat-demo/shared-types';
import { ChatService } from './chat.service';

type SendAck = { ok: true; message: Message } | { ok: false; error: string };

const MAX_CONTENT_LENGTH = 4000;

@WebSocketGateway({
  cors: { origin: '*', credentials: true },
})
export class ChatGateway implements OnGatewayConnection {
  private readonly logger = new Logger(ChatGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly chatService: ChatService,
    private readonly jwt: JwtService,
  ) {}

  handleConnection(socket: Socket): void {
    try {
      const token = this.extractToken(socket);
      const payload = this.jwt.verify<JwtPayload>(token);
      socket.data.userId = payload.sub;
      // Each user gets a room named by their id; multi-device joins the same room.
      socket.join(payload.sub);
      this.logger.log(`Socket connected: ${socket.id} (user ${payload.sub})`);
    } catch {
      this.logger.warn(`Rejected socket ${socket.id}: invalid/missing token`);
      socket.emit(SocketEvents.ERROR, { message: 'Unauthorized' });
      socket.disconnect(true);
    }
  }

  @SubscribeMessage(SocketEvents.SEND_MESSAGE)
  async handleSendMessage(
    @ConnectedSocket() socket: Socket,
    @MessageBody() payload: SendMessageRequest,
  ): Promise<SendAck> {
    const senderId: string | undefined = socket.data.userId;
    if (!senderId) {
      return { ok: false, error: 'Unauthorized' };
    }

    const validationError = this.validatePayload(payload);
    if (validationError) {
      return { ok: false, error: validationError };
    }

    if (payload.receiverId === senderId) {
      return { ok: false, error: 'Tidak bisa mengirim pesan ke diri sendiri' };
    }

    try {
      const message = await this.chatService.sendMessage(
        senderId,
        payload.receiverId,
        payload.content.trim(),
      );
      // Deliver to the receiver's room (no-op if they are offline).
      this.server
        .to(payload.receiverId)
        .emit(SocketEvents.RECEIVE_MESSAGE, message);
      return { ok: true, message };
    } catch (err) {
      const error =
        err instanceof Error ? err.message : 'Gagal mengirim pesan';
      this.logger.error(`send_message failed for ${senderId}: ${error}`);
      return { ok: false, error };
    }
  }

  private validatePayload(payload: SendMessageRequest): string | null {
    if (!payload || typeof payload !== 'object') {
      return 'Payload tidak valid';
    }
    if (
      typeof payload.receiverId !== 'string' ||
      payload.receiverId.trim().length === 0
    ) {
      return 'receiverId wajib diisi';
    }
    if (
      typeof payload.content !== 'string' ||
      payload.content.trim().length === 0
    ) {
      return 'Pesan tidak boleh kosong';
    }
    if (payload.content.length > MAX_CONTENT_LENGTH) {
      return `Pesan maksimal ${MAX_CONTENT_LENGTH} karakter`;
    }
    return null;
  }

  private extractToken(socket: Socket): string {
    const fromAuth = socket.handshake.auth?.token;
    if (typeof fromAuth === 'string' && fromAuth.length > 0) {
      return fromAuth;
    }
    // Fallback: Authorization header (useful for non-browser clients).
    const header = socket.handshake.headers.authorization;
    if (typeof header === 'string' && header.startsWith('Bearer ')) {
      return header.slice(7);
    }
    throw new Error('Missing token');
  }
}
