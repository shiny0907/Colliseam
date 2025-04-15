-- Create content_blocks table for storing ordered post content
CREATE TABLE IF NOT EXISTS content_blocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'text' or 'image' or other future types
  content TEXT NOT NULL,
  position FLOAT NOT NULL, -- Using float to allow positioning between existing items
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Add index for faster lookups by post_id
  CONSTRAINT content_blocks_post_id_position_idx UNIQUE (post_id, position)
);

-- Add index for efficient queries
CREATE INDEX IF NOT EXISTS content_blocks_post_id_idx ON content_blocks(post_id);

-- Create RLS policies
ALTER TABLE content_blocks ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to see content blocks from posts they can see
CREATE POLICY content_blocks_select_policy ON content_blocks 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM posts 
      WHERE posts.id = content_blocks.post_id
    )
  );

-- Policy to allow only post owners to insert content blocks
CREATE POLICY content_blocks_insert_policy ON content_blocks 
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM posts 
      WHERE posts.id = content_blocks.post_id 
      AND posts.user_id = auth.uid()
    )
  );

-- Policy to allow only post owners to update content blocks
CREATE POLICY content_blocks_update_policy ON content_blocks 
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM posts 
      WHERE posts.id = content_blocks.post_id 
      AND posts.user_id = auth.uid()
    )
  );

-- Policy to allow only post owners to delete content blocks
CREATE POLICY content_blocks_delete_policy ON content_blocks 
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM posts 
      WHERE posts.id = content_blocks.post_id 
      AND posts.user_id = auth.uid()
    )
  );

-- Function to get content blocks for a post
CREATE OR REPLACE FUNCTION get_post_content_blocks(p_post_id UUID)
RETURNS SETOF content_blocks AS $$
BEGIN
  RETURN QUERY
  SELECT * FROM content_blocks
  WHERE post_id = p_post_id
  ORDER BY position ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to insert multiple content blocks at once
CREATE OR REPLACE FUNCTION insert_content_blocks(blocks JSONB)
RETURNS SETOF content_blocks AS $$
DECLARE
  block_record RECORD;
  result_id UUID;
BEGIN
  FOR block_record IN SELECT * FROM jsonb_to_recordset(blocks) AS x(
    post_id UUID,
    type TEXT,
    content TEXT,
    position FLOAT
  )
  LOOP
    INSERT INTO content_blocks(post_id, type, content, position)
    VALUES (
      block_record.post_id, 
      block_record.type, 
      block_record.content, 
      block_record.position
    )
    RETURNING id INTO result_id;
    
    RETURN QUERY SELECT * FROM content_blocks WHERE id = result_id;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
