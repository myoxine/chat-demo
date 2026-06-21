export interface Message {
  id: string;
  content: string;
  senderId: string;
  receiverId: string;
  createdAt: string;
}

export interface SendMessageRequest {
  receiverId: string;
  content: string;
}

export interface MessageHistoryResponse {
  messages: Message[];
  hasMore: boolean;
}
