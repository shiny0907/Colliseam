-- Add num_prompts column to users table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'users' 
        AND column_name = 'num_prompts'
    ) THEN
        ALTER TABLE users 
        ADD COLUMN num_prompts INTEGER NOT NULL DEFAULT 10;
    END IF;
END $$;

-- Create AI usage history table
CREATE TABLE IF NOT EXISTS ai_usage_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    prompt TEXT NOT NULL,
    response TEXT,
    model TEXT NOT NULL,
    provider TEXT NOT NULL,
    tokens_used INTEGER NOT NULL DEFAULT 0,
    cost DECIMAL(10, 6) NOT NULL DEFAULT 0,
    
    -- Add indexes for better query performance
    CONSTRAINT ai_usage_history_user_id_idx UNIQUE (id, user_id)
);

-- Create index on created_at for faster sorting
CREATE INDEX IF NOT EXISTS ai_usage_history_created_at_idx ON ai_usage_history(created_at DESC);

-- Create index on user_id and created_at for faster user-specific queries
CREATE INDEX IF NOT EXISTS ai_usage_history_user_created_idx ON ai_usage_history(user_id, created_at DESC);

-- Create RLS policies
ALTER TABLE ai_usage_history ENABLE ROW LEVEL SECURITY;

-- Policy for inserting records (only authenticated users can insert their own records)
CREATE POLICY "Users can insert their own usage history"
    ON ai_usage_history
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- Policy for selecting records (users can only view their own history)
CREATE POLICY "Users can view their own usage history"
    ON ai_usage_history
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

-- Function to update existing users with default credits if they don't have any
CREATE OR REPLACE FUNCTION initialize_user_credits()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE users
    SET num_prompts = 10
    WHERE id = NEW.id
    AND num_prompts IS NULL;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to initialize credits for new users
DROP TRIGGER IF EXISTS initialize_user_credits_trigger ON users;
CREATE TRIGGER initialize_user_credits_trigger
    AFTER INSERT ON users
    FOR EACH ROW
    EXECUTE FUNCTION initialize_user_credits();

-- Function to get user's AI usage statistics
CREATE OR REPLACE FUNCTION get_user_ai_stats(user_uuid UUID)
RETURNS TABLE (
    total_prompts BIGINT,
    total_tokens BIGINT,
    total_cost DECIMAL(10, 6),
    remaining_credits INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*)::BIGINT as total_prompts,
        SUM(tokens_used)::BIGINT as total_tokens,
        SUM(cost)::DECIMAL(10, 6) as total_cost,
        (SELECT num_prompts FROM users WHERE id = user_uuid) as remaining_credits
    FROM ai_usage_history
    WHERE user_id = user_uuid;
END;
$$ LANGUAGE plpgsql;
