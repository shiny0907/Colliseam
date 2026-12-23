"use server";
import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export interface CreatePostInput {
  title: string;
  description?: string;
  type: string; // e.g., 'text', 'image', 'video', etc.
  userId: string;
  tagIds?: string[]; // Optional array of tag IDs to associate with the post
  mediaUrls?: {
    url: string;
    type: string; // 'image', 'video', etc.
    position?: number; // Add position property
  }[];
  contentBlocks?: {
    type: "text" | "image";
    content: string;
    position: number; // Add contentBlocks to the interface
  }[]; // Add contentBlocks to the interface
  refetchPath?: string; // Path to revalidate after creating the post
};

/**
 * Creates a new post with optional tags and media
 * @param input Post creation input data
 * @returns The created post ID or null if creation failed
 */
export async function createPost(input: CreatePostInput): Promise<string | null> {
  try {
    // Validate input
    if (!input.title || !input.userId) {
      console.error("Invalid input for createPost:", input);
      return null;
    }

    const supabase = await createClient();

    // Insert the post into the database
    const { data: post, error: postError } = await supabase
      .from("posts")
      .insert({
        title: input.title,
        description: input.description || null,
        type: input.type,
        user_id: input.userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (postError) {
      console.error("Error creating post:", postError);
      return null;
    }

    // Insert content blocks if provided
    if (input.contentBlocks && input.contentBlocks.length > 0) {
      const contentBlocksToInsert = input.contentBlocks.map((block, index) => ({
        post_id: post.id,
        type: block.type,
        content: block.content,
        position: block.position || index, // Use provided position or fallback to index
      }));

      // Use RPC call instead of direct table access until schema is updated
      const { error: contentBlocksError } = await supabase
        .rpc('insert_content_blocks' as any, {
          blocks: contentBlocksToInsert
        })
        .select();

      // Fallback to direct SQL if RPC not available
      if (contentBlocksError) {
        console.log("Content blocks RPC not available, using raw insert:", contentBlocksError);
        
        // Use raw SQL query instead to avoid TypeScript errors
        const { error: rawInsertError } = await supabase
          .from('content_blocks' as any)
          .insert(contentBlocksToInsert);
          
        if (rawInsertError) {
          console.error("Error inserting content blocks:", rawInsertError);
          // Don't return null, we can still proceed with other parts of the post
        }
      }
    }
    // For backward compatibility, also handle mediaUrls
    else if (input.mediaUrls && input.mediaUrls.length > 0) {
      const mediaToInsert = input.mediaUrls.map((media, index) => ({
        post_id: post.id,
        url: media.url,
        type: media.type,
        position: media.position || index, // Use provided position or fallback to index
      }));

      const { error: mediaError } = await supabase
        .from("media")
        .insert(mediaToInsert);

      if (mediaError) {
        console.error("Error inserting media:", mediaError);
        // Don't return null, we can still proceed with other parts of the post
      }
    }

    // Insert tags if provided
    if (input.tagIds && input.tagIds.length > 0) {
      const tagsToInsert = input.tagIds.map((tagId) => ({
        post_id: post.id,
        tag_id: tagId,
      }));

      const { error: tagError } = await supabase
        .from("post_tags")
        .insert(tagsToInsert);

      if (tagError) {
        console.error("Error inserting tags:", tagError);
        // Don't return null, we can still proceed without tags
      }
    }

    // Revalidate the path to refresh the feed
    if (input.refetchPath) {
      revalidatePath(input.refetchPath);
    } else {
      revalidatePath("/community");
    }

    return post.id;
  } catch (err) {
    console.error("Unexpected error in createPost:", err);
    return null;
  }
}

/**
 * Deletes a post and its associated data (tags, media, likes, comments, bookmarks)
 * @param postId The ID of the post to delete
 * @param userId The ID of the user attempting the deletion (for authorization)
 * @returns True if deletion was successful, false otherwise
 */
export async function deletePost(postId: string, userId: string): Promise<boolean> {
  try {
    const supabase = await createClient();

    // Verify the user owns the post
    const { data: post, error: fetchError } = await supabase
      .from("posts")
      .select("user_id")
      .eq("id", postId)
      .single();

    if (fetchError || !post) {
      console.error("Error fetching post for deletion:", fetchError);
      return false;
    }

    // Only allow deletion if the user owns the post
    if (post.user_id !== userId) {
      console.error("Unauthorized deletion attempt");
      return false;
    }

    // Delete the post (cascade deletion should handle related records)
    const { error: deleteError } = await supabase
      .from("posts")
      .delete()
      .eq("id", postId);

    if (deleteError) {
      console.error("Error deleting post:", deleteError);
      return false;
    }

    // Revalidate the path to refresh the feed
    revalidatePath("/community");

    return true;
  } catch (error) {
    console.error("Error in deletePost:", error);
    return false;
  }
}

export async function getPostIDs(userId: string): Promise<string[]> {
  const supabase = await createClient();
  const { data: postIds, error } = await supabase
    .from("posts")
    .select("id")
    .eq("user_id", userId);
  if (error) {
    console.error("Error fetching post IDs:", error);
    return [];
  }
  return postIds.map((post) => post.id);
}
export interface UpdatePostInput {
  postId: string;
  userId: string;
  title: string;
  type?: string;
  tagIds: string[];
  contentBlocks: { type: "text" | "image"; content: string; position: number }[];
}

/**
 * Saves an edited post: its title, type, text and photos (in order) and tags.
 * Only the author can edit. Returns true when everything saved.
 */
export async function updatePost(input: UpdatePostInput): Promise<boolean> {
  try {
    if (!input.title.trim()) return false;
    const supabase = await createClient();
    const { data: post } = await supabase.from("posts").select("user_id").eq("id", input.postId).single();
    if (!post || post.user_id !== input.userId) return false;

    const { error: postError } = await supabase
      .from("posts")
      .update({ title: input.title.trim(), ...(input.type ? { type: input.type } : {}), description: null, updated_at: new Date().toISOString() })
      .eq("id", input.postId);
    if (postError) return false;

    // the blocks and tags are replaced as a whole, which keeps their order simple
    await supabase.from("content_blocks" as any).delete().eq("post_id", input.postId);
    if (input.contentBlocks.length) {
      const { error } = await supabase
        .from("content_blocks" as any)
        .insert(input.contentBlocks.map((b, i) => ({ post_id: input.postId, type: b.type, content: b.content, position: i })));
      if (error) return false;
    }
    await supabase.from("post_tags").delete().eq("post_id", input.postId);
    if (input.tagIds.length) {
      const { error } = await supabase.from("post_tags").insert(input.tagIds.map((tag_id) => ({ post_id: input.postId, tag_id })) as any);
      if (error) return false;
    }
    revalidatePath("/community");
    return true;
  } catch (err) {
    console.error("Unexpected error in updatePost:", err);
    return false;
  }
}
