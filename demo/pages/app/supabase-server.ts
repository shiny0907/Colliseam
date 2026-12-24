// GitHub Pages copy only: the "server" database client is the browser's, since there is no server.
import { createBrowserClient } from "@supabase/ssr";
import { Database } from "@/lib/types/supabase";
export async function createClient() {
  return createBrowserClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
