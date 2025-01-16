import { create } from "zustand";
import { Json } from "../types/supabase";

export type ChatMessage = {
  id: number;
  content: string;
  created_at: string;
  updated_at: string;
  chat_id: number;
  sender_id: string;
  attachments: Json | null;
  metadata: Json | null;
  read: boolean | null;
  reply_to: number | null;
  is_edit: boolean | null;
  profiles?: {
    id: string;
    username: string;
    full_name: string;
    avatar_url: string;
  } | null;
  replied_to_message?: ChatMessage | null;
};

interface MessageState {
  messages: ChatMessage[];
  actionMessage: ChatMessage | undefined;
  replyToMessage: ChatMessage | undefined;
  optimisticIds: string[];
  addMessage: (message: ChatMessage) => void;
  setOptimisticIds: (id: string) => void;
  setActionMessage: (message: ChatMessage | undefined) => void;
  setReplyToMessage: (message: ChatMessage | undefined) => void;
  optimisticDeleteMessage: (messageId: number) => void;
  optimisticEditMessage: (message: ChatMessage) => void;
}

export const useMessage = create<MessageState>()((set) => ({
  messages: [],
  actionMessage: undefined,
  replyToMessage: undefined,
  optimisticIds: [],
  setOptimisticIds: (id) => set((state) => ({ optimisticIds: [...state.optimisticIds, id] })),
  addMessage: (newMessage) => set((state) => ({ messages: [...state.messages, newMessage] })),
  setActionMessage: (message) => set((state) => ({ actionMessage: message })),
  setReplyToMessage: (message) => set((state) => ({ replyToMessage: message })),
  optimisticDeleteMessage: (messageId) =>
    set((state) => ({
      messages: state.messages.filter((message) => message.id !== messageId),
    })),
  optimisticEditMessage: (editedMessage) =>
    set((state) => ({
      messages: state.messages.map((message) =>
        message.id === editedMessage.id ? { ...message, content: editedMessage.content, is_edit: true } : message,
      ),
    })),
}));
