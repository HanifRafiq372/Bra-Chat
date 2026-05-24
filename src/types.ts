/**
 * Types for Bra Chat Platform
 */

export interface User {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  avatar: string;
  registerMethod: 'phone' | 'google';
  createdAt: string;
  isOnline?: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  type: 'text' | 'image' | 'audio';
  content: string; // contains text, base64 image representation, or base64 audio representation
  timestamp: string;
  isRead: boolean;
}

export type CallStatus = 'ringing' | 'accepted' | 'declined' | 'ended' | 'idle';

export interface CallSession {
  id: string;
  callerId: string;
  receiverId: string;
  status: CallStatus;
  type: 'voice' | 'video';
  timestamp: string;
}
