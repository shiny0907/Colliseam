-- Migration to add ID column to bookmarks table

-- Check if table exists first
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'bookmarks') THEN
    -- Add ID column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                  WHERE table_name = 'bookmarks' AND column_name = 'id') THEN
      -- Add ID column with UUID type and default value (without PRIMARY KEY constraint)
      ALTER TABLE bookmarks ADD COLUMN id UUID DEFAULT uuid_generate_v4();
      
      -- Create an index on the id column for better performance
      CREATE INDEX IF NOT EXISTS bookmarks_id_idx ON bookmarks(id);
    END IF;
  ELSE
    -- Create bookmarks table with proper ID column if it doesn't exist
    CREATE TABLE bookmarks (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      UNIQUE(user_id, post_id)
    );

    -- Add indexes for better performance
    CREATE INDEX IF NOT EXISTS bookmarks_user_id_idx ON bookmarks(user_id);
    CREATE INDEX IF NOT EXISTS bookmarks_post_id_idx ON bookmarks(post_id);
    
    -- Set up Row Level Security
    ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
    
    -- Policy for viewing bookmarks - only the owner can see their bookmarks
    CREATE POLICY bookmarks_select_policy ON bookmarks
      FOR SELECT
      USING (auth.uid() = user_id);
    
    -- Policy for inserting bookmarks - authenticated users only
    CREATE POLICY bookmarks_insert_policy ON bookmarks
      FOR INSERT
      WITH CHECK (auth.uid() = user_id);
    
    -- Policy for deleting bookmarks - only the owner
    CREATE POLICY bookmarks_delete_policy ON bookmarks
      FOR DELETE
      USING (auth.uid() = user_id);
  END IF;
END $$;
