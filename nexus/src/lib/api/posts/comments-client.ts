import { createClient } from '@/utils/supabase/client';

export interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  post_id: string;
  parent_id: string | null;
  reply_level: number;
  author?: {
    username: string;
    avatar_url: string | null;
    full_name?: string | null;
  };
  replies?: Comment[];
}

/**
 * Get comments for a specific post
 * @param postId The ID of the post to get comments for
 * @returns Array of comments with author information and structured replies
 */
export async function getPostComments(postId: string): Promise<Comment[]> {
  try {
    const supabase = createClient();
    
    // Get all comments for the post
    const { data: allComments, error: commentsError } = await supabase
      .from('comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    
    if (commentsError) {
      console.error('Error fetching comments:', commentsError);
      return [];
    }
    
    if (!allComments?.length) return [];
    
    // Get user IDs from comments to fetch profiles
    const userIds = [...new Set(allComments.map(comment => comment.user_id).filter(Boolean))];
    
    // Get profiles for comment authors
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, username, full_name, avatar_url')
      .in('id', userIds as string[]);
    
    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
      // Return comments without author info
      return allComments as Comment[];
    }
    
    // Add author info to all comments
    const commentsWithAuthors: Comment[] = allComments.map(comment => {
      const author = profiles?.find(profile => profile.id === comment.user_id);
      
      return {
        ...comment,
        author: author ? {
          username: author.username,
          avatar_url: author.avatar_url,
          full_name: author.full_name
        } : undefined
      } as Comment;
    });
    
    // Organize comments into a hierarchical structure
    const commentMap = new Map<string, Comment>();
    const topLevelComments: Comment[] = [];
    
    // First, add all comments to a map for easy lookup
    commentsWithAuthors.forEach(comment => {
      comment.replies = [];
      commentMap.set(comment.id, comment);
    });
    
    // Then, organize comments into the hierarchy
    commentsWithAuthors.forEach(comment => {
      if (comment.parent_id) {
        // This is a reply - add it to its parent's replies array
        const parent = commentMap.get(comment.parent_id);
        if (parent) {
          parent.replies?.push(comment);
        } else {
          // If parent is missing (shouldn't happen), treat as top-level
          topLevelComments.push(comment);
        }
      } else {
        // This is a top-level comment
        topLevelComments.push(comment);
      }
    });
    
    return topLevelComments;
  } catch (error) {
    console.error('Error in getPostComments:', error);
    return [];
  }
}

/**
 * Create a new comment on a post
 * @param postId The ID of the post to comment on
 * @param content The content of the comment
 * @param parentId Optional parent comment ID for replies
 * @returns The created comment or null if failed
 */
export async function createComment(
  postId: string,
  content: string,
  parentId?: string | null
): Promise<Comment | null> {
  try {
    const supabase = createClient();
    
    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }
    
    const userId = user.id;
    
    // Determine reply level
    let replyLevel = 0;
    
    if (parentId) {
      // Check if parent comment exists and get its reply level
      const { data: parentComment, error: parentError } = await supabase
        .from('comments')
        .select('reply_level')
        .eq('id', parentId)
        .single();
      
      if (parentError) {
        console.error('Error fetching parent comment:', parentError);
        return null;
      }
      
      // Set this comment's reply level to parent's + 1, max depth of 3
      replyLevel = Math.min(parentComment.reply_level + 1, 3);
    }
    
    // Create the comment
    const { data: commentData, error } = await supabase
      .from('comments')
      .insert({
        post_id: postId,
        user_id: userId,
        content,
        parent_id: parentId || null,
        reply_level: replyLevel,
        created_at: new Date().toISOString()
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error creating comment:', error);
      return null;
    }
    
    // Get author info
    const { data: author, error: authorError } = await supabase
      .from('profiles')
      .select('username, avatar_url, full_name')
      .eq('id', userId)
      .single();
    
    if (authorError) {
      console.error('Error fetching author:', authorError);
      return commentData as Comment;
    }
    
    // Return comment with author info
    return {
      ...commentData,
      author: author as { 
        username: string; 
        avatar_url: string | null; 
        full_name?: string | null 
      },
      replies: []
    } as Comment;
  } catch (error) {
    console.error('Error in createComment:', error);
    return null;
  }
}

/**
 * Delete a comment from a post
 * @param commentId The ID of the comment to delete
 * @returns Success status
 */
export async function deleteComment(commentId: string): Promise<boolean> {
  try {
    const supabase = createClient();
    
    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }
    
    const userId = user.id;
    
    // Verify the user owns the comment
    const { data: comment, error: fetchError } = await supabase
      .from('comments')
      .select('user_id')
      .eq('id', commentId)
      .single();
    
    if (fetchError) {
      console.error('Error fetching comment:', fetchError);
      return false;
    }
    
    if (comment.user_id !== userId) {
      console.error('Unauthorized deletion attempt');
      return false;
    }
    
    // Delete the comment
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', commentId);
    
    if (error) {
      console.error('Error deleting comment:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error in deleteComment:', error);
    return false;
  }
}

/**
 * Change the words of your own reply
 */
export async function updateComment(commentId: string, content: string): Promise<boolean> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !content.trim()) return false;
    const { error } = await supabase.from('comments').update({ content: content.trim() }).eq('id', commentId).eq('user_id', user.id);
    return !error;
  } catch {
    return false;
  }
}
