-- Migration file for post interactions (likes, bookmarks, etc.)

-- Create post_likes table if it doesn't exist
CREATE TABLE IF NOT EXISTS post_likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- Create post bookmarks table if it doesn't exist
CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- Add like_count, comment_count, and bookmark_count to posts table if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                WHERE table_name = 'posts' AND column_name = 'like_count') THEN
    ALTER TABLE posts ADD COLUMN like_count INTEGER NOT NULL DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                WHERE table_name = 'posts' AND column_name = 'comment_count') THEN
    ALTER TABLE posts ADD COLUMN comment_count INTEGER NOT NULL DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                WHERE table_name = 'posts' AND column_name = 'bookmark_count') THEN
    ALTER TABLE posts ADD COLUMN bookmark_count INTEGER NOT NULL DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                WHERE table_name = 'posts' AND column_name = 'share_count') THEN
    ALTER TABLE posts ADD COLUMN share_count INTEGER NOT NULL DEFAULT 0;
  END IF;
END $$;

-- Create or replace function to update post like count
CREATE OR REPLACE FUNCTION update_post_like_count(p_post_id UUID, p_increment INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE posts
  SET like_count = GREATEST(0, like_count + p_increment)
  WHERE id = p_post_id;
END;
$$ LANGUAGE plpgsql;

-- Create or replace function to update post bookmark count
CREATE OR REPLACE FUNCTION update_post_bookmark_count(p_post_id UUID, p_increment INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE posts
  SET bookmark_count = GREATEST(0, bookmark_count + p_increment)
  WHERE id = p_post_id;
END;
$$ LANGUAGE plpgsql;

-- Create or replace function to update post comment count
CREATE OR REPLACE FUNCTION update_post_comment_count(p_post_id UUID, p_increment INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE posts
  SET comment_count = GREATEST(0, comment_count + p_increment)
  WHERE id = p_post_id;
END;
$$ LANGUAGE plpgsql;

-- Create or replace function to update post share count
CREATE OR REPLACE FUNCTION update_post_share_count(p_post_id UUID, p_increment INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE posts
  SET share_count = GREATEST(0, share_count + p_increment)
  WHERE id = p_post_id;
END;
$$ LANGUAGE plpgsql;

-- Modify the getUserFeed function to include like/bookmark status for the current user
CREATE OR REPLACE FUNCTION get_user_feed(
  p_user_id UUID,
  p_limit INTEGER DEFAULT 10,
  p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  user_id UUID,
  like_count INTEGER,
  comment_count INTEGER,
  bookmark_count INTEGER,
  share_count INTEGER,
  has_liked BOOLEAN,
  has_bookmarked BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.title,
    p.created_at,
    p.user_id,
    p.like_count,
    p.comment_count,
    p.bookmark_count,
    p.share_count,
    EXISTS(SELECT 1 FROM post_likes WHERE post_id = p.id AND user_id = p_user_id) AS has_liked,
    EXISTS(SELECT 1 FROM bookmarks WHERE post_id = p.id AND user_id = p_user_id) AS has_bookmarked
  FROM posts p
  ORDER BY p.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql;

-- Create Row Level Security policies
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- Allow users to manage their own likes
CREATE POLICY manage_own_likes ON post_likes
  FOR ALL
  USING (user_id = auth.uid());

-- Allow users to manage their own bookmarks
CREATE POLICY manage_own_bookmarks ON bookmarks
  FOR ALL
  USING (user_id = auth.uid());

-- Allow viewing of likes for everyone
CREATE POLICY view_all_likes ON post_likes
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow viewing of bookmarks for everyone
CREATE POLICY view_all_bookmarks ON bookmarks
  FOR SELECT
  TO authenticated
  USING (true);
