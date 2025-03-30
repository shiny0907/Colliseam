import { create } from 'zustand'
import { createClient } from '@/utils/supabase/client'

// Wrap Supabase initialization in a try-catch to prevent build-time errors
let supabase
try {
  supabase = createClient()
} catch (error) {
  console.warn('Failed to initialize Supabase client for presence store:', error.message)
  // Create a mock client for build time
  supabase = {
    channel: () => ({
      on: () => ({}),
      subscribe: () => ({}),
      track: async () => ({}),
      presenceState: () => ({}),
      unsubscribe: () => ({})
    })
  }
}

const usePresenceStore = create((set, get) => ({
  onlineUsers: new Set(),
  
  initializePresence: async (userId) => {
    if (!userId || !supabase?.channel) return () => {}

    try {
      // Set up realtime presence
      const channel = supabase.channel('online-users')
      
      // Join the presence channel
      channel
        .on('presence', { event: 'sync' }, () => {
          try {
            const presenceState = channel.presenceState()
            const onlineIds = new Set(
              Object.values(presenceState)
                .flat()
                .map(presence => presence.user_id)
            )
            set({ onlineUsers: onlineIds })
          } catch (err) {
            console.warn('Error processing presence state:', err.message)
          }
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            try {
              await channel.track({
                user_id: userId,
                online_at: new Date().toISOString(),
              })
            } catch (err) {
              console.warn('Error tracking presence:', err.message)
            }
          }
        })

      // Update presence every 30 seconds
      const interval = setInterval(async () => {
        try {
          await channel.track({
            user_id: userId,
            online_at: new Date().toISOString(),
          })
        } catch (err) {
          console.warn('Error updating presence:', err.message)
        }
      }, 30000)

      // Cleanup function
      return () => {
        clearInterval(interval)
        channel.unsubscribe()
      }
    } catch (error) {
      console.warn('Error initializing presence:', error.message)
      return () => {}
    }
  },

  isUserOnline: (userId) => {
    return get().onlineUsers.has(userId)
  },
}))

export default usePresenceStore
