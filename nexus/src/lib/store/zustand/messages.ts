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
  // The message being edited in the message box
  editMessage: ChatMessage | undefined
  optimisticIds: string[]
  // State to track reaction operations
  reactionInProgress: boolean
  addMessage: (message: ChatMessage) => void
  setOptimisticIds: (id: string) => void
  // The server has it (or it failed): no longer waiting
  clearOptimisticId: (id: string) => void
  setActionMessage: (message: ChatMessage | undefined) => void
  setReplyToMessage: (message: ChatMessage | undefined) => void
  setEditMessage: (message: ChatMessage | undefined) => void
  optimisticDeleteMessage: (messageId: string) => void
  optimisticEditMessage: (message: ChatMessage) => void
  updateMessageReactions: (messageId: string, reactions: any[]) => void
  setReactionInProgress: (inProgress: boolean) => void
}

export const useMessage = create<MessageState>()((set) => ({
  messages: [],
  actionMessage: undefined,
  replyToMessage: undefined,
  editMessage: undefined,
  optimisticIds: [],
  reactionInProgress: false,

  setReactionInProgress: (inProgress) => set({ reactionInProgress: inProgress }),

  setOptimisticIds: (id) =>
    set((state) => ({
      optimisticIds: [...state.optimisticIds, id],
    })),

  clearOptimisticId: (id) => set((state) => ({ optimisticIds: state.optimisticIds.filter((x) => x !== id) })),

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

  // Replying and editing share the message box, so starting one ends the other
  setReplyToMessage: (message) => set(message ? { replyToMessage: message, editMessage: undefined } : { replyToMessage: undefined }),

  setEditMessage: (message) => set(message ? { editMessage: message, replyToMessage: undefined } : { editMessage: undefined }),

  optimisticDeleteMessage: (messageId) =>
    set((state) => ({
      messages: state.messages.filter((message) => message.id !== messageId),
      editMessage: state.editMessage?.id === messageId ? undefined : state.editMessage,
      replyToMessage: state.replyToMessage?.id === messageId ? undefined : state.replyToMessage,
    })),

  // Updates from the server carry only the row itself, so what came with the message (the sender, the quote) is kept
  optimisticEditMessage: (editedMessage) =>
    set((state) => ({
      messages: state.messages.map((message) =>
        message.id === editedMessage.id ? { ...message, ...editedMessage, profiles: editedMessage.profiles ?? message.profiles } : message,
      ),
    })),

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
