import { create } from "zustand"
import type { Json } from "../../types/supabase"

export type MessageReadStatus = {
  read_at: string
  user_id: string
}

export type ChatMessage = {
  id: string
  content: string
  created_at: string
  updated_at: string
  chat_id: number
  sender_id: string
  attachments: Json | null
  metadata: Json | null
  reply_to: string | null
  is_edit: boolean | null
  profiles?: {
    id: string
    username: string
    full_name?: string | null
    avatar_url: string
  } | null
  replied_to_message?: ChatMessage | null
  reply_to_id?: string | null
  read_status?: MessageReadStatus[]
}

export interface MessageState {
  messages: ChatMessage[]
  actionMessage: ChatMessage | undefined
  replyToMessage: ChatMessage | undefined
  optimisticIds: string[]
  // State to track reaction operations
  reactionInProgress: boolean
  addMessage: (message: ChatMessage) => void
  setOptimisticIds: (id: string) => void
  setActionMessage: (message: ChatMessage | undefined) => void
  setReplyToMessage: (message: ChatMessage | undefined) => void
  optimisticDeleteMessage: (messageId: string) => void
  optimisticEditMessage: (message: ChatMessage) => void
  updateMessageReactions: (messageId: string, reactions: any[]) => void
  setReactionInProgress: (inProgress: boolean) => void
}

export const useMessage = create<MessageState>()((set) => ({
  messages: [],
  actionMessage: undefined,
  replyToMessage: undefined,
  optimisticIds: [],
  reactionInProgress: false,

  setReactionInProgress: (inProgress) => set({ reactionInProgress: inProgress }),

  setOptimisticIds: (id) =>
    set((state) => ({
      optimisticIds: [...state.optimisticIds, id],
    })),

  addMessage: (newMessage) =>
    set((state) => {
      // If this is a real message (from server) and we have its optimistic version
      if (state.optimisticIds.includes(newMessage.id)) {
        // Remove the ID from optimisticIds since we now have the real message
        return {
          messages: state.messages,
          optimisticIds: state.optimisticIds.filter((id) => id !== newMessage.id),
        }
      }

      // Skip messages that are already in the list (the chat can load twice)
      if (state.messages.some((m) => m.id === newMessage.id)) {
        return { messages: state.messages, optimisticIds: state.optimisticIds }
      }

      // Otherwise, add the new message to the list
      return {
        messages: [...state.messages, newMessage].sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        ),
        optimisticIds: state.optimisticIds,
      }
    }),

  setActionMessage: (message) => set({ actionMessage: message }),

  setReplyToMessage: (message) => set({ replyToMessage: message }),

  optimisticDeleteMessage: (messageId) =>
    set((state) => ({
      messages: state.messages.filter((message) => message.id !== messageId),
    })),

  optimisticEditMessage: (editedMessage) =>
    set((state) => {
      // Check if this update is for a reaction (preserve profiles)
      const existingMessage = state.messages.find((msg) => msg.id === editedMessage.id)

      if (existingMessage) {
        // For reaction updates, ensure we don't lose the profiles data
        if (existingMessage.content === editedMessage.content && !editedMessage.profiles && existingMessage.profiles) {
          editedMessage = {
            ...editedMessage,
            profiles: existingMessage.profiles,
          }
        }
      }

      return {
        messages: state.messages.map((message) => (message.id === editedMessage.id ? editedMessage : message)),
      }
    }),

  updateMessageReactions: (messageId, reactions) =>
    set((state) => {
      // Mark that we're processing a reaction
      return {
        reactionInProgress: true,
        messages: state.messages.map((message) => {
          if (message.id === messageId) {
            // Create a new message object with updated attachments
            // Use deep clone to avoid mutation
            const attachments = typeof message.attachments === "object" ? { ...message.attachments } : {}

            return {
              ...message,
              attachments: { ...attachments, reactions },
            }
          }
          return message
        }),
      }
    }),
}))
