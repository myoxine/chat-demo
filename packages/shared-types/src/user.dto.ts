export interface UserPublic {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface UserWithLastMessage extends UserPublic {
  lastMessage?: {
    content: string;
    createdAt: string;
    isFromMe: boolean;
  };
  unreadCount?: number;
}
