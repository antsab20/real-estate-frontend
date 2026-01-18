export type ChatRole = 'user' | 'agent';

export type MessageStatus = 'sent' | 'thinking' | 'error';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  status?: MessageStatus;
  createdAt: number;
}