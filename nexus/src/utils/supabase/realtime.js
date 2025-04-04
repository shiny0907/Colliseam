import { createClient } from "./client";

// Wrap in a try-catch to prevent build-time errors
let supabase;
try {
  supabase = createClient();
} catch (error) {
  console.warn("Failed to initialize Supabase realtime client:", error.message);
  // Create a mock client for build time
  supabase = {
    realtime: {
      setAuth: async () => {},
      channel: () => ({
        on: () => ({}),
        subscribe: () => ({}),
      }),
    },
    auth: {
      getSession: async () => ({ data: { session: null } }),
    },
  };
}

export const initializeRealtimeConfig = async () => {
  if (!supabase?.realtime?.setAuth) return;

  try {
    const session = await supabase.auth.getSession();
    await supabase.realtime.setAuth(session?.data?.session?.access_token);
  } catch (error) {
    console.warn("Failed to initialize realtime config:", error.message);
  }
};

export const getRealtimeClient = () => supabase.realtime;
