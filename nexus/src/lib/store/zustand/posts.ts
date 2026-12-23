import { create } from "zustand";
import { createClient } from "@/utils/supabase/client";
import { devtools } from "zustand/middleware";
import { getFeedPosts, getGlobalFeed, getFollowingFeed, getForYouFeed, getExploreFeed, FeedPost } from "@/lib/api/posts/feed";
import { togglePostLike, togglePostBookmark } from "@/lib/api/posts/interactions";

export type PostBlock = {
  id: string;
  type: "text" | "image";
  content: string;
  position: number;
};

export type Author = {
  user_id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
};

export type Post = FeedPost;

type PostsState = {
  posts: Post[];
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  page: number;
  realtimeSubscription: boolean;
  
  // Actions
  fetchFeed: (userId: string, limit?: number, page?: number, refresh?: boolean) => Promise<void>;
  fetchFollowingFeed: (userId: string, limit?: number, page?: number, refresh?: boolean) => Promise<void>;
  fetchExploreFeed: (userId: string, limit?: number, page?: number, refresh?: boolean) => Promise<void>;
  toggleLike: (postId: string, userId: string) => Promise<void>;
  toggleBookmark: (postId: string, userId: string) => Promise<void>;
  updatePost: (postId: string, updates: Partial<Post>) => void;
  addPost: (post: Post) => void;
  removePost: (postId: string) => void;
  subscribeToRealtime: () => void;
  unsubscribeFromRealtime: () => void;
};

export const usePostsStore = create<PostsState>()(
  devtools(
    (set, get) => ({
      posts: [],
      isLoading: false,
      error: null,
      hasMore: true,
      page: 0,
      realtimeSubscription: false,

      fetchFeed: async (userId, limit = 10, page = 0, refresh = false) => {
        if (get().isLoading) return;
        
        try {
          set({ isLoading: true, error: null });
          
          // If refreshing, reset page to 0
          if (refresh) {
            set({ page: 0, posts: [] });
          }
          
          const currentPage = refresh ? 0 : get().page;
          const offset = currentPage * limit;
          
          // Use getForYouFeed for personalized content
          const feedPosts = await getForYouFeed(userId, limit, offset);
          console.log(`Store fetched ${feedPosts.length} posts from For You feed`);
          
          // Check if we have fewer posts than requested, indicating we're at the end
          const hasMore = feedPosts.length === limit;
          
          set((state) => ({
            posts: refresh ? feedPosts : [...state.posts, ...feedPosts.filter((p) => !state.posts.some((x) => x.id === p.id))],
            hasMore,
            page: currentPage + 1,
            isLoading: false,
          }));
        } catch (error) {
          console.error("Error fetching feed:", error);
          set({ 
            error: error instanceof Error ? error.message : "Failed to fetch posts",
            isLoading: false 
          });
        }
      },

      fetchFollowingFeed: async (userId, limit = 10, page = 0, refresh = false) => {
        if (get().isLoading) return;
        
        try {
          set({ isLoading: true, error: null });
          
          // If refreshing, reset page to 0
          if (refresh) {
            set({ page: 0, posts: [] });
          }
          
          const currentPage = refresh ? 0 : get().page;
          const offset = currentPage * limit;
          
          // Get posts from followed users
          const feedPosts = await getFollowingFeed(userId, limit, offset);
          console.log(`Store fetched ${feedPosts.length} posts from Following feed`);
          
          // Check if we have fewer posts than requested, indicating we're at the end
          const hasMore = feedPosts.length === limit;
          
          set((state) => ({
            posts: refresh ? feedPosts : [...state.posts, ...feedPosts.filter((p) => !state.posts.some((x) => x.id === p.id))],
            hasMore,
            page: currentPage + 1,
            isLoading: false,
          }));
        } catch (error) {
          console.error("Error fetching following feed:", error);
          set({ 
            error: error instanceof Error ? error.message : "Failed to fetch posts from people you follow",
            isLoading: false 
          });
        }
      },

      fetchExploreFeed: async (userId, limit = 10, page = 0, refresh = false) => {
        if (get().isLoading) return;
        
        try {
          set({ isLoading: true, error: null });
          
          // If refreshing, reset page to 0
          if (refresh) {
            set({ page: 0, posts: [] });
          }
          
          const currentPage = refresh ? 0 : get().page;
          const offset = currentPage * limit;
          
          // Get explore/trending posts
          const feedPosts = await getExploreFeed(userId, limit, offset);
          console.log(`Store fetched ${feedPosts.length} posts from Explore feed`);
          
          // Check if we have fewer posts than requested, indicating we're at the end
          const hasMore = feedPosts.length === limit;
          
          set((state) => ({
            posts: refresh ? feedPosts : [...state.posts, ...feedPosts.filter((p) => !state.posts.some((x) => x.id === p.id))],
            hasMore,
            page: currentPage + 1,
            isLoading: false,
          }));
        } catch (error) {
          console.error("Error fetching explore feed:", error);
          set({ 
            error: error instanceof Error ? error.message : "Failed to fetch trending posts",
            isLoading: false 
          });
        }
      },
      
      toggleLike: async (postId, userId) => {
        const posts = get().posts;
        const postIndex = posts.findIndex(post => post.id === postId);
        
        if (postIndex === -1) return;
        
        const post = posts[postIndex];
        const newLikeState = !post.has_liked;
        
        // Optimistic update
        set((state) => {
          const updatedPosts = [...state.posts];
          updatedPosts[postIndex] = {
            ...post,
            has_liked: newLikeState,
            like_count: newLikeState ? post.like_count + 1 : Math.max(0, post.like_count - 1),
          };
          return { posts: updatedPosts };
        });
        
        try {
          const result = await togglePostLike(postId, userId, newLikeState);
          
          if (!result.success) {
            // Revert if failed
            set((state) => {
              const updatedPosts = [...state.posts];
              updatedPosts[postIndex] = post; // Restore original post state
              return { posts: updatedPosts };
            });
          } else {
            // Update with actual count from server
            set((state) => {
              const updatedPosts = [...state.posts];
              updatedPosts[postIndex] = {
                ...updatedPosts[postIndex],
                like_count: result.likeCount,
              };
              return { posts: updatedPosts };
            });
          }
        } catch (error) {
          console.error("Error toggling like:", error);
          // Revert on error
          set((state) => {
            const updatedPosts = [...state.posts];
            updatedPosts[postIndex] = post; // Restore original post state
            return { posts: updatedPosts };
          });
        }
      },
      
      toggleBookmark: async (postId, userId) => {
        const posts = get().posts;
        const postIndex = posts.findIndex(post => post.id === postId);
        
        if (postIndex === -1) return;
        
        const post = posts[postIndex];
        const newBookmarkState = !post.has_bookmarked;
        
        // Optimistic update
        set((state) => {
          const updatedPosts = [...state.posts];
          updatedPosts[postIndex] = {
            ...post,
            has_bookmarked: newBookmarkState,
            bookmark_count: newBookmarkState ? post.bookmark_count + 1 : Math.max(0, post.bookmark_count - 1),
          };
          return { posts: updatedPosts };
        });
        
        try {
          const result = await togglePostBookmark(postId, userId, newBookmarkState);
          
          if (!result.success) {
            // Revert if failed
            set((state) => {
              const updatedPosts = [...state.posts];
              updatedPosts[postIndex] = post; // Restore original post state
              return { posts: updatedPosts };
            });
          }
        } catch (error) {
          console.error("Error toggling bookmark:", error);
          // Revert on error
          set((state) => {
            const updatedPosts = [...state.posts];
            updatedPosts[postIndex] = post; // Restore original post state
            return { posts: updatedPosts };
          });
        }
      },
      
      updatePost: (postId, updates) => {
        set((state) => {
          const postIndex = state.posts.findIndex(post => post.id === postId);
          if (postIndex === -1) return state;
          
          const updatedPosts = [...state.posts];
          updatedPosts[postIndex] = { ...updatedPosts[postIndex], ...updates };
          
          return { posts: updatedPosts };
        });
      },
      
      addPost: (post) => {
        set((state) => ({
          posts: [post, ...state.posts],
        }));
      },
      
      removePost: (postId) => {
        set((state) => ({
          posts: state.posts.filter(post => post.id !== postId),
        }));
      },
      
      subscribeToRealtime: () => {
        const supabase = createClient();
        
        // Already subscribed
        if (get().realtimeSubscription) return;
        
        // Subscribe to post changes
        const postsSubscription = supabase
          .channel('posts-changes')
          .on('postgres_changes', {
            event: '*',
            schema: 'public',
            table: 'posts',
          }, (payload) => {
            const { eventType, new: newPost, old: oldPost } = payload;
            
            if (eventType === 'INSERT') {
              // Need to fetch the full post with content blocks
              getFeedPosts([newPost.id]).then((posts: FeedPost[]) => {
                if (posts.length > 0) {
                  get().addPost(posts[0]);
                }
              });
            } else if (eventType === 'UPDATE') {
              get().updatePost(oldPost.id, newPost);
            } else if (eventType === 'DELETE') {
              get().removePost(oldPost.id);
            }
          })
          .on('postgres_changes', {
            event: '*',
            schema: 'public',
            table: 'post_likes',
          }, (payload) => {
            // Update post like count and status when likes change
            const { eventType, new: newLike, old: oldLike } = payload;
            const postId = eventType === 'INSERT' ? newLike.post_id : oldLike.post_id;
            
            // Get latest post data to update store
            getFeedPosts([postId]).then((posts: FeedPost[]) => {
              if (posts.length > 0) {
                get().updatePost(postId, posts[0]);
              }
            });
          })
          .subscribe();
        
        set({ realtimeSubscription: true });
      },
      
      unsubscribeFromRealtime: () => {
        const supabase = createClient();
        supabase.channel('posts-changes').unsubscribe();
        set({ realtimeSubscription: false });
      },
    }),
    {
      name: 'posts-store',
    }
  )
);