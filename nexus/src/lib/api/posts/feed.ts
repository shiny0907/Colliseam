"use server"
import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { Database } from '@/lib/types/supabase';
import { SupabaseClient } from '@supabase/supabase-js';

// Define custom RPC function types
type CustomSupabaseClient = SupabaseClient<Database> & {
  rpc<T>(
    fn: 'get_user_feed' | 'get_recommended_posts',
    params?: {
      p_user_id?: string;
      p_limit?: number;
      p_offset?: number;
      p_filter?: string | null;
      p_sort?: string;
    }
  ): Promise<{ data: T; error: any }>;
};

export type FeedPost = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  user_id: string;
  created_at: string;
  updated_at: string | null;
  like_count: number;
  comment_count: number;
  bookmark_count: number;
  has_liked: boolean;
  has_bookmarked: boolean;
  username: string;
  avatar_url: string | null;
  media_urls: string[];
  contentBlocks: any[];
  
  // Optional profiles property that might come from join queries
  profiles?: {
    username: string;
    avatar_url: string | null;
    full_name?: string | null;
  };
  
  // Author property that will be consistently available after processing
  author?: {
    username: string;
    avatar_url: string | null;
    full_name?: string | null;
  };
};

export type FeedOptions = {
  limit?: number;
  offset?: number;
  filter?: string;
  sort?: 'newest' | 'popular';
  forceRefresh?: boolean;
};

export type RecommendedPost = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  user_id: string;
  created_at: string;
  updated_at: string | null;
  like_count: number;
  comment_count: number;
  username: string;
  avatar_url: string | null;
  similarity: number;
};

/**
 * Fetches posts for the user's feed with optional filtering and pagination
 * @param userId - The user ID to fetch the feed for
 * @param options - Optional parameters for pagination, filtering, and sorting
 * @returns An array of feed posts with engagement metrics and user info
 */
export async function getUserFeed(
  userId: string,
  options: FeedOptions = {}
): Promise<FeedPost[]> {
  const { limit = 10, offset = 0, filter = null, sort = 'newest', forceRefresh = false } = options;
  
  try {
    const supabase = await createClient();
    
    // Use a simple query without joins to avoid ambiguity
    let query = supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: sort === 'newest' ? false : true })
      .range(offset, offset + limit - 1);

    // Add filter if provided
    if (filter) {
      query = query.ilike('title', `%${filter}%`);
    }

    const { data: posts, error } = await query;
      
    if (error) {
      console.error('Error fetching user feed:', error);
      throw new Error(`Failed to fetch user feed: ${error.message}`);
    }
    
    if (!posts || posts.length === 0) {
      return [];
    }

    // Get post IDs and user IDs to fetch additional data
    const postIds = posts.map(post => post.id);
    const userIds = [...new Set(posts.map(post => post.user_id))];
    
    // Fetch profiles separately
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .in('id', userIds);
        
    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
      // Continue without profiles
    }
    
    // Create a map of user_id to profile data
    const profilesMap: Record<string, any> = {};
    if (profiles) {
      profiles.forEach(profile => {
        profilesMap[profile.id] = profile;
      });
    }

    // Fetch content blocks for all posts
    const { data: contentBlocks, error: contentBlocksError } = await supabase
      .from('content_blocks')
      .select('id, post_id, type, content, position, created_at')
      .in('post_id', postIds)
      .order('position', { ascending: true });

    if (contentBlocksError) {
      console.error('Error fetching content blocks:', contentBlocksError);
      // Continue without content blocks
    }

    // Group content blocks by post_id
    const contentBlocksByPostId: Record<string, any[]> = {};
    
    // Initialize empty arrays for each post
    postIds.forEach(id => {
      contentBlocksByPostId[id] = [];
    });
    
    // Group content blocks by post_id
    if (contentBlocks) {
      contentBlocks.forEach(block => {
        if (contentBlocksByPostId[block.post_id]) {
          contentBlocksByPostId[block.post_id].push({
            ...block,
            // Ensure the object has position instead of order if the DB still returns order
            position: (block as any).position || (block as any).order
          });
        }
      });
    }

    // Map the posts to include profile info and content blocks
    return posts.map(post => {
      const profile = profilesMap[post.user_id] || {};
      
      return {
        ...post,
        // Add profile data
        username: profile.username || '',
        avatar_url: profile.avatar_url || null,
        // Add placeholder values for properties not fetched
        like_count: 0,
        comment_count: 0,
        bookmark_count: 0,
        has_liked: false,
        has_bookmarked: false,
        media_urls: [],
        // Add the content blocks
        contentBlocks: contentBlocksByPostId[post.id] || [],
        // Set the author prop
        author: {
          username: profile.username || '',
          avatar_url: profile.avatar_url || null
        }
      };
    });
  } catch (error) {
    console.error('Error in getUserFeed:', error);
    return [];
  }
}

/**
 * Fetches posts for the user's feed and returns a Response object with cache headers
 * For use in route handlers
 */
export async function getUserFeedWithCache(
  userId: string,
  options: FeedOptions = {}
): Promise<NextResponse> {
  const { forceRefresh = false } = options;
  
  // Get the feed data
  const posts = await getUserFeed(userId, options);
  
  // Create a response with the appropriate cache headers
  const response = NextResponse.json(posts, {
    status: 200,
    headers: {
      'Cache-Control': forceRefresh ? 'no-cache' : 'max-age=60, s-maxage=60',
      'X-Cache': 'MISS',
      'X-Cache-Age': '0'
    }
  });
  
  return response;
}

/**
 * Fetches recommended posts for a user based on their preferences and interactions
 * @param userId - The user ID to fetch recommendations for
 * @param options - Optional parameters for pagination
 * @returns An array of recommended posts with similarity scores
 */
export async function getRecommendedPosts(
  userId: string,
  options: Pick<FeedOptions, 'limit' | 'offset' | 'forceRefresh'> = {}
): Promise<RecommendedPost[]> {
  const { limit = 10, offset = 0 } = options;
  
  try {
    // Fetch fresh data from the database using the SQL function
    const supabase = await createClient();
    const { data, error } = await (supabase as CustomSupabaseClient).rpc<RecommendedPost[]>('get_recommended_posts', {
      p_user_id: userId,
      p_limit: limit,
      p_offset: offset
    });
      
    if (error) {
      console.error('Error fetching recommended posts:', error);
      throw new Error(`Failed to fetch recommended posts: ${error.message}`);
    }
    
    return (Array.isArray(data) ? data : []) as RecommendedPost[];
  } catch (error) {
    console.error('Error in getRecommendedPosts:', error);
    return [];
  }
}

/**
 * Fetches recommended posts and returns a Response object with cache headers
 * For use in route handlers
 */
export async function getRecommendedPostsWithCache(
  userId: string,
  options: Pick<FeedOptions, 'limit' | 'offset' | 'forceRefresh'> = {}
): Promise<NextResponse> {
  const { forceRefresh = false } = options;
  
  // Get the recommended posts
  const posts = await getRecommendedPosts(userId, options);
  
  // Create a response with the appropriate cache headers
  const response = NextResponse.json(posts, {
    status: 200,
    headers: {
      'Cache-Control': forceRefresh ? 'no-cache' : 'max-age=60, s-maxage=60',
      'X-Cache': 'MISS',
      'X-Cache-Age': '0'
    }
  });
  
  return response;
}

/**
 * Forces a refresh of the feed by revalidating the path
 */
export async function refreshFeed(): Promise<void> {
  // Revalidate the feed page to force a fresh render
  revalidatePath('/community');
}
