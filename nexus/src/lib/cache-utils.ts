import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * Clears GitHub-related cache for a specific user
 * @param userId The user ID whose cache should be cleared
 * @param installationId Optional GitHub installation ID to clear specific token cache
 */
export async function clearGithubCache(userId: string, installationId?: string) {
  try {
    const supabase = createClient();
    
    // If installation ID is provided, clear specific token cache
    if (installationId) {
      await supabase
        .from("kv")
        .delete()
        .eq("key", installationId);
      
      console.log(`✅ Cleared GitHub token cache for installation: ${installationId}`);
    }
    
    // Clear search results cache for this user
    const { data, error } = await supabase
      .from("kv")
      .delete()
      .like("key", `github_search_${userId}_%`)
      .select();
    
    if (error) {
      console.error("Error clearing GitHub search cache:", error);
    } else {
      console.log(`✅ Cleared ${data?.length || 0} GitHub search cache entries for user: ${userId}`);
    }
    
    // Revalidate relevant paths
    revalidatePath("/api/github/search-repos");
    
    return { success: true, message: "GitHub cache cleared successfully" };
  } catch (error) {
    console.error("Error clearing GitHub cache:", error);
    return { success: false, message: "Failed to clear GitHub cache" };
  }
}

/**
 * Clears all cache for a user when they sign out
 * @param userId The user ID to clear cache for
 */
export async function clearUserCache(userId: string) {
  try {
    const supabase = createClient();
    
    // Clear all KV entries related to this user
    const { data, error } = await supabase
      .from("kv")
      .delete()
      .or(`key.like.%_${userId}_%,key.like.%_${userId}`)
      .select();
    
    if (error) {
      console.error("Error clearing user cache:", error);
    } else {
      console.log(`✅ Cleared ${data?.length || 0} cache entries for user: ${userId}`);
    }
    
    return { success: true, message: "User cache cleared successfully" };
  } catch (error) {
    console.error("Error clearing user cache:", error);
    return { success: false, message: "Failed to clear user cache" };
  }
}

/**
 * Periodically cleans up old cache entries
 * @param maxAgeHours Maximum age of cache entries in hours before they're deleted
 */
export async function cleanupOldCache(maxAgeHours: number = 24) {
  try {
    const supabase = createClient();
    
    // Calculate cutoff time
    const cutoffDate = new Date();
    cutoffDate.setHours(cutoffDate.getHours() - maxAgeHours);
    
    // Delete old cache entries
    const { data, error } = await supabase
      .from("kv")
      .delete()
      .lt("updated_at", cutoffDate.toISOString())
      .select();
    
    if (error) {
      console.error("Error cleaning up old cache:", error);
    } else {
      console.log(`✅ Cleaned up ${data?.length || 0} old cache entries older than ${maxAgeHours} hours`);
    }
    
    return { success: true, message: `Cleaned up ${data?.length || 0} old cache entries` };
  } catch (error) {
    console.error("Error cleaning up old cache:", error);
    return { success: false, message: "Failed to clean up old cache" };
  }
}
