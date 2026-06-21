import type { Message, SendMessageRequest } from './message.dto';

/**
 * Socket.io event names — single source of truth for both server and client.
 * Use these constants instead of magic strings.
 */
export const SocketEvents = {
  // Client -> Server
  SEND_MESSAGE: 'send_message',

  // Server -> Client
  RECEIVE_MESSAGE: 'receive_message',
  MESSAGE_SENT: 'message_sent',  // ack to sender
  ERROR: 'socket_error',
} as const;

export type SocketEventName = typeof SocketEvents[keyof typeof SocketEvents];

// Event payload types
export interface ClientToServerEvents {
  [SocketEvents.SEND_MESSAGE]: (
    payload: SendMessageRequest,
    callback: (ack: { ok: boolean; message?: Message; error?: string }) => void
  ) => void;
}

export interface ServerToClientEvents {
  [SocketEvents.RECEIVE_MESSAGE]: (message: Message) => void;
  [SocketEvents.MESSAGE_SENT]: (message: Message) => void;
  [SocketEvents.ERROR]: (error: { message: string }) => void;
}
