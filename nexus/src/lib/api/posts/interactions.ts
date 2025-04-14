"use server";

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';

/**
 * Toggle a user's like on a post
 * @param postId The ID of the post to like/unlike
 * @param userId The ID of the user performing the action
 * @param liked Whether the post should be liked (true) or unliked (false)
 * @returns Success status and updated like count
 */
export async function togglePostLike(
  postId: string,
  userId: string,
  liked: boolean
): Promise<{ success: boolean; likeCount: number }> {
  try {
    const supabase = await createClient();
    
    // Check if the user has already liked the post
    const { data: existingLike, error: checkError } = await supabase
      .from('post_likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .single();
    
    if (checkError && checkError.code !== 'PGRST116') { // Not found is ok
      console.error('Error checking like status:', checkError);
      return { success: false, likeCount: 0 };
    }
    
    // If the user wants to like and hasn't already, or wants to unlike and has already liked
    if ((liked && !existingLike) || (!liked && existingLike)) {
      if (liked) {
        // Add like
        const { error: likeError } = await supabase
          .from('post_likes')
          .insert({
            post_id: postId,
            user_id: userId,
            created_at: new Date().toISOString()
          });
        
        if (likeError) {
          console.error('Error liking post:', likeError);
          return { success: false, likeCount: 0 };
        }
      } else {
        // Remove like
        const { error: unlikeError } = await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', userId);
        
        if (unlikeError) {
          console.error('Error unliking post:', unlikeError);
          return { success: false, likeCount: 0 };
        }
      }
      
      // Update post like_count field
      const increment = liked ? 1 : -1;
      const { error: updateError } = await supabase.rpc('update_post_like_count', {
        p_post_id: postId,
        p_increment: increment
      });
      
      if (updateError) {
        console.error('Error updating post like count:', updateError);
        // Continue to get the current count anyway
      }
    }
    
    // Get the current like count
    const { data: postData, error: countError } = await supabase
      .from('posts')
      .select('like_count')
      .eq('id', postId)
      .single();
    
    if (countError) {
      console.error('Error getting post like count:', countError);
      return { success: true, likeCount: liked ? 1 : 0 };
    }
    
    // Revalidate the feed to update the UI
    revalidatePath('/community');
    
    return {
      success: true,
      likeCount: postData.like_count || 0
    };
  } catch (error) {
    console.error('Unexpected error in togglePostLike:', error);
    return { success: false, likeCount: 0 };
  }
}

/**
 * Toggle a user's bookmark on a post
 * @param postId The ID of the post to bookmark/unbookmark
 * @param userId The ID of the user performing the action
 * @param bookmarked Whether the post should be bookmarked (true) or unbookmarked (false)
 * @returns Success status
 */
export async function togglePostBookmark(
  postId: string,
  userId: string,
  bookmarked: boolean
): Promise<{ success: boolean }> {
  try {
    const supabase = await createClient();
    
    // Check if the user has already bookmarked the post
    const { data: existingBookmark, error: checkError } = await supabase
      .from('bookmarks')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .single();
    
    if (checkError && checkError.code !== 'PGRST116') { // Not found is ok
      console.error('Error checking bookmark status:', checkError);
      return { success: false };
    }
    
    // If the user wants to bookmark and hasn't already, or wants to unbookmark and has already bookmarked
    if ((bookmarked && !existingBookmark) || (!bookmarked && existingBookmark)) {
      if (bookmarked) {
        // Add bookmark
        const { error: bookmarkError } = await supabase
          .from('bookmarks')
          .insert({
            post_id: postId,
            user_id: userId,
            created_at: new Date().toISOString()
          });
        
        if (bookmarkError) {
          console.error('Error bookmarking post:', bookmarkError);
          return { success: false };
        }
      } else {
        // Remove bookmark
        const { error: unbookmarkError } = await supabase
          .from('bookmarks')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', userId);
        
        if (unbookmarkError) {
          console.error('Error unbookmarking post:', unbookmarkError);
          return { success: false };
        }
      }
      
      // Update post bookmark_count field
      const increment = bookmarked ? 1 : -1;
      const { error: updateError } = await supabase.rpc('update_post_bookmark_count', {
        p_post_id: postId,
        p_increment: increment
      });
      
      if (updateError) {
        console.error('Error updating post bookmark count:', updateError);
      }
    }
    
    // Revalidate the feed to update the UI
    revalidatePath('/community');
    
    return { success: true };
  } catch (error) {
    console.error('Unexpected error in togglePostBookmark:', error);
    return { success: false };
  }
}
