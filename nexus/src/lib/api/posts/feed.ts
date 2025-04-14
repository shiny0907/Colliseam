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
 * Get the feed of posts for a specific user
 * @param userId - The user ID to get the feed for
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
    const supabase = await createClient();

    // Get posts with pagination
    const { data: postsData, error: postsError } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (postsError) {
      console.error('Error fetching posts:', postsError);
      return [];
    }

    if (!postsData.length) return [];

    // Extract post IDs and user IDs
    const postIds = postsData.map(post => post.id);
    const userIds = [...new Set(postsData.map(post => post.user_id))];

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

    // Get content blocks
    const { data: contentBlocks, error: contentBlocksError } = await supabase
      .from('content_blocks')
      .select('*')
      .in('post_id', postIds)
      .order('position', { ascending: true });

    if (contentBlocksError) {
      console.error('Error fetching content blocks:', contentBlocksError);
      return [];
    }

    // Check if current user has liked or bookmarked any posts
    let likedPosts: Record<string, boolean> = {};
    let bookmarkedPosts: Record<string, boolean> = {};

    // If the user is logged in, get their likes and bookmarks
    const { data: likes } = await supabase
      .from('post_likes')
      .select('post_id')
      .eq('user_id', userId)
      .in('post_id', postIds);

    if (likes) {
      likedPosts = likes.reduce((acc, like) => {
        acc[like.post_id] = true;
        return acc;
      }, {} as Record<string, boolean>);
    }

    const { data: bookmarks } = await supabase
      .from('bookmarks')
      .select('post_id')
      .eq('user_id', userId)
      .in('post_id', postIds);

    if (bookmarks) {
      bookmarkedPosts = bookmarks.reduce((acc, bookmark) => {
        acc[bookmark.post_id] = true;
        return acc;
      }, {} as Record<string, boolean>);
    }

    // Combine data to create feed items
    const feedPosts: FeedPost[] = postsData.map(post => {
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
