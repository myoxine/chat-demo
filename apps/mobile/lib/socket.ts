import { useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  SocketEvents,
  type ClientToServerEvents,
  type Message,
  type SendMessageRequest,
  type ServerToClientEvents,
} from '@chat-demo/shared-types';
import { SOCKET_URL } from './config';
import { getToken } from './auth-store';

type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: ChatSocket | null = null;

/** Lazily create the single shared socket connection (JWT in handshake). */
async function ensureSocket(): Promise<ChatSocket> {
  if (socket?.connected) return socket;
  const token = await getToken();
  if (socket) {
    socket.auth = { token: token ?? '' };
    socket.connect();
    return socket;
  }
  socket = io(SOCKET_URL, {
    auth: { token: token ?? '' },
    transports: ['websocket'],
    autoConnect: true,
  });
  return socket;
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}

type UseChatSocket = {
  connected: boolean;
  /** Resolves with the persisted message, or rejects with an error message. */
  sendMessage: (payload: SendMessageRequest) => Promise<Message>;
};

/**
 * Maintains the shared socket and invokes `onReceive` for every incoming
 * message while the consuming screen is mounted.
 */
export function useChatSocket(
  onReceive: (message: Message) => void,
): UseChatSocket {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<ChatSocket | null>(null);
  const onReceiveRef = useRef(onReceive);
  onReceiveRef.current = onReceive;

  useEffect(() => {
    let active = true;

    const handleReceive = (message: Message) => onReceiveRef.current(message);
    const handleConnect = () => active && setConnected(true);
    const handleDisconnect = () => active && setConnected(false);

    ensureSocket().then((s) => {
      if (!active) return;
      socketRef.current = s;
      setConnected(s.connected);
      s.on('connect', handleConnect);
      s.on('disconnect', handleDisconnect);
      s.on(SocketEvents.RECEIVE_MESSAGE, handleReceive);
    });

    return () => {
      active = false;
      const s = socketRef.current;
      if (s) {
        s.off('connect', handleConnect);
        s.off('disconnect', handleDisconnect);
        s.off(SocketEvents.RECEIVE_MESSAGE, handleReceive);
      }
    };
  }, []);

  const sendMessage = (payload: SendMessageRequest): Promise<Message> =>
    new Promise((resolve, reject) => {
      const s = socketRef.current;
      if (!s) {
        reject(new Error('Socket belum terhubung'));
        return;
      }
      s.timeout(10000).emit(SocketEvents.SEND_MESSAGE, payload, (
        err: Error | null,
        ack: { ok: boolean; message?: Message; error?: string },
      ) => {
        if (err) {
          reject(new Error('Gagal mengirim: koneksi timeout'));
          return;
        }
        if (ack?.ok && ack.message) {
          resolve(ack.message);
        } else {
          reject(new Error(ack?.error ?? 'Gagal mengirim pesan'));
        }
      });
    });

  return { connected, sendMessage };
}
