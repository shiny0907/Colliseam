import { create } from "zustand";
import { Json } from "../types/supabase";

export type Imessage =
  | {
      content: string;
      created_at: string;
      discussion: boolean | null;
      discussion_identifier: string | null;
      id: number;
      images: Json | null;
      message: boolean | null;
      message_identifier: string | null;
      project: boolean | null;
      project_identifier: string | null;
      read: boolean | null;
      replyingTo: Json | null;
      user_id: string | null;
      videos: Json | null;
      is_edit: boolean | null;
      profiles: {
        id: string;
        name: string;
        avatar_url: string;
      } | null;
    }[]
  | null;

interface MessageState {
  messages: Imessage[];
  actionMessage: Imessage | undefined;
  optimisticIds: string[];
  addMessage: (message: Imessage) => void;
  setOptimisticIds: (id: string) => void;
  setActionMessage: (message: Imessage | undefined) => void;
  optimisticDeleteMessage: (messageId: number) => void;
  optimisticEditMessage: (message: Imessage) => void;
}

export const useMessage = create<MessageState>()((set) => ({
  messages: [],
  actionMessage: undefined,
  optimisticIds: [],
  setOptimisticIds: (id) => set((state) => ({ optimisticIds: [...state.optimisticIds, id] })),
  addMessage: (newMessages) => set((state) => ({ messages: [...state.messages, newMessages] })),
  setActionMessage: (message) => set((state) => ({ actionMessage: message })),
  optimisticDeleteMessage: (messageId: number) =>
    set((state) => {
      return {
        // @ts-expect-error
        messages: state.messages.filter((message) => message?.id !== messageId),
      };
    }),
  optimisticEditMessage: (editedMessage) =>
    set((state) => {
      return {
        messages: state.messages.filter((message) => {
          // @ts-expect-error
          if (message.id === editedMessage?.id) {
            // @ts-expect-error
            (message.content = editedMessage.content), (message.is_edit = editedMessage.is_edit);
          }
          return message;
        }),
      };
    }),
}));
