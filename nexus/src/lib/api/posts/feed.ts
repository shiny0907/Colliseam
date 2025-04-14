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

// Create a type for the database profile
interface ProfileRecord {
  id: string; 
  user_id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  // Other fields not needed for this implementation
}

export interface FeedPost {
  id: string;
  title: string;
  created_at: string;
  author: {
    user_id: string;
    username: string;
    full_name: string | null;
    avatar_url: string | null;
  };
  contentBlocks: Array<{
    id: string;
    type: "text" | "image";
    content: string;
    position: number;
  }>;
  like_count: number;
  comment_count: number;
  bookmark_count: number;
  share_count: number;
  has_liked: boolean;
  has_bookmarked: boolean;
}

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
 * Helper to handle retries for database operations
 */
async function withRetry<T>(operation: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    // Check if we should retry (ECONNRESET or similar network errors)
    const isNetworkError = 
      error instanceof Error && 
      (error.message.includes('ECONNRESET') || 
       error.message.includes('aborted') ||
       error.message.includes('network'));
    
    if (isNetworkError && retries > 0) {
      console.log(`Network error, retrying... (${retries} attempts left)`);
      // Wait for the specified delay
      await new Promise(resolve => setTimeout(resolve, delay));
      // Retry with one fewer retries
      return withRetry(operation, retries - 1, delay * 1.5);
    }
    
    // If it's not a network error or we're out of retries, rethrow
    throw error;
  }
}

/**
 * Get ALL posts from everyone without any filtering
 * To be used in the main feed
 * @param limit - Maximum number of posts to return
 * @param offset - Number of posts to skip (for pagination)
 */
export async function getGlobalFeed(
  limit: number = 10,
  offset: number = 0
): Promise<FeedPost[]> {
  try {
    const supabase = await createClient();

    // Get ALL posts with pagination - with retry logic
    const { data: postsData, error: postsError } = await withRetry(async () => {
      const response = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      
      console.log("Posts data:", response);
      
      return response;
    });
    

    if (postsError) {
      console.error('Error fetching global posts:', postsError);
      return [];
    }

    if (!postsData || postsData.length === 0) {
      console.log("No posts found in global feed");
      return [];
    }
    
    console.log(`Found ${postsData.length} posts in global feed query`);

    // Extract post IDs and user IDs
    const postIds = postsData.map((post: any) => post.id);
    const userIds = [...new Set(postsData.map((post: any) => post.user_id).filter(Boolean))] as string[];

    // Get profiles
    const { data: profiles, error: profilesError } = await withRetry(async () => {
      const response = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url')
        .in('id', userIds);
      
      return response;
    });

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
      return [];
    }

    const profileRecords = profiles as unknown as ProfileRecord[];

    // Get content blocks
    const { data: contentBlocks, error: contentBlocksError } = await withRetry(async () => {
      const response = await supabase
        .from('content_blocks')
        .select('*')
        .in('post_id', postIds)
        .order('position', { ascending: true });
      
      return response;
    });

    if (contentBlocksError) {
      console.error('Error fetching content blocks:', contentBlocksError);
      return [];
    }

    // Format posts with author and content blocks
    return postsData.map((post: any) => {
      // Find the profile for this post
      const profile = profileRecords.find(p => p.id === post.user_id);
      
      // Get content blocks for this post
      const postContentBlocks = contentBlocks
        ? contentBlocks
            .filter((block: any) => block.post_id === post.id)
            .sort((a: any, b: any) => a.position - b.position)
            .map((block: any) => ({
              id: block.id,
              type: block.type as "text" | "image",
              content: block.content,
              position: block.position,
            }))
        : [];
      
      // Return formatted post
      return {
        ...post,
        author: profile ? {
          user_id: profile.id,
          username: profile.username,
          full_name: profile.full_name,
          avatar_url: profile.avatar_url,
        } : undefined,
        contentBlocks: postContentBlocks,
        // Default to false since there's no user context
        has_liked: false,
        has_bookmarked: false,
        like_count: post.like_count || 0,
        comment_count: post.comment_count || 0,
        bookmark_count: post.bookmark_count || 0,
        share_count: post.share_count || 0,
      } as FeedPost;
    });
  } catch (error) {
    console.error('Error in getGlobalFeed:', error);
    return [];
  }
}

/**
 * Get all posts without any user-specific filtering
 * @param limit - Maximum number of posts to return
 * @param offset - Number of posts to skip (for pagination)
 * @returns Array of posts with basic data (no user-specific like/bookmark info)
 */
export async function getAllPosts(
  limit: number = 10,
  offset: number = 0
): Promise<FeedPost[]> {
  return getGlobalFeed(limit, offset);
}

/**
 * Get the feed of posts for a specific user
 * @param userId - The user ID for likes/bookmarks context - does NOT filter posts by this user
 * @param limit - Maximum number of posts to return
 * @param offset - Number of posts to skip (for pagination)
 * @returns Array of posts with associated data
 */
export async function getUserFeed(
  userId: string,
  limit: number = 10,
  offset: number = 0
): Promise<FeedPost[]> {
  try {
    // First, get all posts without user context
    const allPosts = await getAllPosts(limit, offset);
    
    // If no posts or no user ID, return the posts as-is
    if (!allPosts.length || !userId) return allPosts;
    
    const supabase = await createClient();
    const postIds = allPosts.map(post => post.id);
    
    // Get the user's likes for these posts - with retry
    const { data: likes } = await withRetry(async () => {
      const response = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('user_id', userId)
        .in('post_id', postIds);
      
      return response;
    });
    
    // Get the user's bookmarks for these posts - with retry
    const { data: bookmarks } = await withRetry(async () => {
      const response = await supabase
        .from('bookmarks')
        .select('post_id')
        .eq('user_id', userId)
        .in('post_id', postIds);
      
      return response;
    });
    
    // Create lookup maps for quick access
    const likedPosts = likes ? likes.reduce((acc, like) => {
      acc[like.post_id] = true;
      return acc;
    }, {} as Record<string, boolean>) : {};
    
    const bookmarkedPosts = bookmarks ? bookmarks.reduce((acc, bookmark) => {
      acc[bookmark.post_id] = true;
      return acc;
    }, {} as Record<string, boolean>) : {};
    
    // Add user-specific data to the posts
    return allPosts.map(post => ({
      ...post,
      has_liked: !!likedPosts[post.id],
      has_bookmarked: !!bookmarkedPosts[post.id],
    }));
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
  const posts = await getUserFeed(userId, options.limit, options.offset);
  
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

/**
 * Get specific posts by their IDs
 * @param postIds Array of post IDs to fetch
 * @returns Array of posts with their profiles and content blocks
 */
export async function getFeedPosts(postIds: string[]): Promise<FeedPost[]> {
  try {
    if (!postIds.length) return [];
    
    const supabase = await createClient();

    // Get posts
    const { data: posts, error: postsError } = await supabase
      .from('posts')
      .select('*')
      .in('id', postIds);

    if (postsError) {
      console.error('Error fetching posts:', postsError);
      return [];
    }

    if (!posts.length) return [];

    // Get all user IDs from posts
    const userIds = [...new Set(posts.map(post => post.user_id))];

    // Get profiles
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, username, full_name, avatar_url')
      .in('id', userIds);

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
      return [];
    }

    const profileRecords = profiles as unknown as ProfileRecord[];

    // Get content blocks for all posts
    const { data: contentBlocks, error: contentBlocksError } = await supabase
      .from('content_blocks')
      .select('*')
      .in('post_id', postIds)
      .order('position', { ascending: true });

    if (contentBlocksError) {
      console.error('Error fetching content blocks:', contentBlocksError);
      return [];
    }

    // Get current user session to check if posts are liked or bookmarked
    const { data: { session } } = await supabase.auth.getSession();
    const currentUserId = session?.user?.id;

    // If user is authenticated, check if posts are liked/bookmarked
    let likedPosts: Record<string, boolean> = {};
    let bookmarkedPosts: Record<string, boolean> = {};

    if (currentUserId) {
      // Check likes
      const { data: likes } = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('user_id', currentUserId)
        .in('post_id', postIds);

      likedPosts = (likes || []).reduce((acc, like) => {
        acc[like.post_id] = true;
        return acc;
      }, {} as Record<string, boolean>);

      // Check bookmarks
      const { data: bookmarks } = await supabase
        .from('bookmarks')
        .select('post_id')
        .eq('user_id', currentUserId)
        .in('post_id', postIds);

      bookmarkedPosts = (bookmarks || []).reduce((acc, bookmark) => {
        acc[bookmark.post_id] = true;
        return acc;
      }, {} as Record<string, boolean>);
    }

    // Combine posts with their content blocks
    const feedPosts: FeedPost[] = posts.map(post => {
      const authorProfile = profileRecords.find(profile => profile.id === post.user_id);
      const postContentBlocks = contentBlocks
        .filter(block => block.post_id === post.id)
        .sort((a, b) => a.position - b.position);

      return {
        id: post.id,
        title: post.title || '',
        created_at: post.created_at || new Date().toISOString(),
        author: {
          user_id: post.user_id,
          username: authorProfile?.username || 'unknown',
          full_name: authorProfile?.full_name ?? null,
          avatar_url: authorProfile?.avatar_url ?? null,
        },
        contentBlocks: postContentBlocks.map(block => ({
          id: block.id,
          type: block.type as "text" | "image",
          content: block.content,
          position: block.position,
        })),
        like_count: post.like_count || 0,
        comment_count: post.comment_count || 0,
        bookmark_count: post.bookmark_count || 0,
        share_count: post.share_count || 0,
        has_liked: likedPosts[post.id] || false,
        has_bookmarked: bookmarkedPosts[post.id] || false,
      };
    });

    return feedPosts;
  } catch (error) {
    console.error('Error in getFeedPosts:', error);
    return [];
  }
}

/**
 * Get a custom feed for a user with filtering options
 * @param userId - The user ID to get the feed for
 * @param filter - The type of posts to include ('posted', 'upvoted', 'bookmarked')
 * @param limit - Maximum number of posts to return
 * @param offset - Number of posts to skip (for pagination)
 * @returns Array of posts with associated data
 */
export async function getCustomFeed(
  userId: string,
  filter: 'posted' | 'upvoted' | 'bookmarked',
  limit: number = 10,
  offset: number = 0
): Promise<FeedPost[]> {
  try {
    const supabase = await createClient();
    let postsData: any[] = [];
    let postsError = null;

    // Different query based on filter type
    if (filter === 'posted') {
      // Get posts created by the user
      const response = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      
      postsData = response.data || [];
      postsError = response.error;
    } 
    else if (filter === 'upvoted') {
      // Get posts liked by the user
      const { data: likedPosts, error: likedError } = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('user_id', userId);
      
      if (likedError) {
        console.error('Error fetching liked posts:', likedError);
        return [];
      }

      if (!likedPosts?.length) return [];

      const postIds = likedPosts.map(like => like.post_id).filter(id => id !== null) as string[];
      
      const response = await supabase
        .from('posts')
        .select('*')
        .in('id', postIds)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      
      postsData = response.data || [];
      postsError = response.error;
    } 
    else if (filter === 'bookmarked') {
      // Get posts bookmarked by the user
      const { data: bookmarkedPosts, error: bookmarkedError } = await supabase
        .from('bookmarks')
        .select('post_id')
        .eq('user_id', userId);
      
      if (bookmarkedError) {
        console.error('Error fetching bookmarked posts:', bookmarkedError);
        return [];
      }

      if (!bookmarkedPosts?.length) return [];

      const postIds = bookmarkedPosts.map(bookmark => bookmark.post_id);
      
      const response = await supabase
        .from('posts')
        .select('*')
        .in('id', postIds)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      
      postsData = response.data || [];
      postsError = response.error;
    }

    if (postsError) {
      console.error('Error fetching posts:', postsError);
      return [];
    }

    if (!postsData?.length) return [];

    // Get user IDs from posts to fetch profiles
    const userIds = [...new Set(postsData.map(post => post.user_id).filter(id => id !== null) as string[])];
    
    // Get profiles for post authors
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, username, full_name, avatar_url')
      .in('id', userIds);
    
    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
    }
    
    // Get likes and bookmarks for the current user
    const { data: userLikes, error: likesError } = await supabase
      .from('likes')
      .select('post_id')
      .eq('user_id', userId);
    
    if (likesError) {
      console.error('Error fetching likes:', likesError);
    }
    
    const { data: userBookmarks, error: bookmarksError } = await supabase
      .from('bookmarks')
      .select('post_id')
      .eq('user_id', userId);
    
    if (bookmarksError) {
      console.error('Error fetching bookmarks:', bookmarksError);
    }
    
    // Get comment counts for posts
    const postIds = postsData.map(post => post.id);
    // First, count all comments for each post
    const { data: commentData, error: commentsError } = await supabase
      .from('comments')
      .select('post_id')
      .in('post_id', postIds);
    
    if (commentsError) {
      console.error('Error fetching comments:', commentsError);
    }
    
    // Calculate comment counts manually
    const commentCounts: Record<string, number> = {};
    commentData?.forEach(comment => {
      if (comment.post_id) {
        commentCounts[comment.post_id] = (commentCounts[comment.post_id] || 0) + 1;
      }
    });
    
    // Format and return the posts with user info and interaction data
    return postsData.map(post => {
      // Find author info
      const author = profiles?.find(profile => profile.id === post.user_id);
      
      // Check if user has liked or bookmarked this post
      const isLiked = userLikes?.some(like => like.post_id === post.id) || false;
      const isBookmarked = userBookmarks?.some(bookmark => bookmark.post_id === post.id) || false;
      
      // Get comment count
      const commentCount = commentCounts[post.id] || 0;
      
      return {
        ...post,
        author: author ? {
          id: author.id,
          username: author.username,
          avatar_url: author.avatar_url,
          full_name: author.full_name
        } : undefined,
        isLiked: isLiked,
        isBookmarked: isBookmarked,
        commentCount: commentCount,
        // Add properties expected by FeedPost type
        contentBlocks: post.contentBlocks || [],
        has_liked: isLiked,
        has_bookmarked: isBookmarked
      } as FeedPost;
    });
  } catch (error) {
    console.error('Error in getCustomFeed:', error);
    return [];
  }
}
