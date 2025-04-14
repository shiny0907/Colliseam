-- Migration file for comments

-- Check if comments table exists and create if it doesn't
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'comments') THEN
    -- Create comments table
    CREATE TABLE comments (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      content TEXT NOT NULL,
      post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      parent_id UUID REFERENCES comments(id) ON DELETE CASCADE, -- Parent comment for replies
      reply_level INTEGER NOT NULL DEFAULT 0, -- Depth level in the reply tree (0 for top-level comments)
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  ELSE
    -- Table exists, check if we need to add the new columns
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                  WHERE table_name = 'comments' AND column_name = 'parent_id') THEN
      -- Add parent_id column
      ALTER TABLE comments ADD COLUMN parent_id UUID REFERENCES comments(id) ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                  WHERE table_name = 'comments' AND column_name = 'reply_level') THEN
      -- Add reply_level column
      ALTER TABLE comments ADD COLUMN reply_level INTEGER NOT NULL DEFAULT 0;
    END IF;
  END IF;
END $$;

-- Create index on post_id for faster queries
CREATE INDEX IF NOT EXISTS comments_post_id_idx ON comments(post_id);
CREATE INDEX IF NOT EXISTS comments_user_id_idx ON comments(user_id);
CREATE INDEX IF NOT EXISTS comments_parent_id_idx ON comments(parent_id); -- Index for faster lookup of replies

-- Add comment_count to posts table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                WHERE table_name = 'posts' AND column_name = 'comment_count') THEN
    ALTER TABLE posts ADD COLUMN comment_count INTEGER NOT NULL DEFAULT 0;
  END IF;
END $$;

-- Create or replace function to update post comment count
CREATE OR REPLACE FUNCTION update_post_comment_count()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE posts SET comment_count = comment_count + 1 WHERE id = NEW.post_id;
    RETURN NEW;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE posts SET comment_count = GREATEST(0, comment_count - 1) WHERE id = OLD.post_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create triggers to automatically update post comment count
DROP TRIGGER IF EXISTS comment_insert_trigger ON comments;
CREATE TRIGGER comment_insert_trigger
AFTER INSERT ON comments
FOR EACH ROW
EXECUTE FUNCTION update_post_comment_count();

DROP TRIGGER IF EXISTS comment_delete_trigger ON comments;
CREATE TRIGGER comment_delete_trigger
AFTER DELETE ON comments
FOR EACH ROW
EXECUTE FUNCTION update_post_comment_count();

-- Set up Row Level Security
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid errors if re-running this script)
DROP POLICY IF EXISTS comments_select_policy ON comments;
DROP POLICY IF EXISTS comments_insert_policy ON comments;
DROP POLICY IF EXISTS comments_update_policy ON comments;
DROP POLICY IF EXISTS comments_delete_policy ON comments;

-- Policy for viewing comments - anyone can view
CREATE POLICY comments_select_policy ON comments
  FOR SELECT
  USING (true);

-- Policy for inserting comments - authenticated users only
CREATE POLICY comments_insert_policy ON comments
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy for updating comments - only the author
CREATE POLICY comments_update_policy ON comments
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy for deleting comments - only the author
CREATE POLICY comments_delete_policy ON comments
  FOR DELETE
  USING (auth.uid() = user_id);
