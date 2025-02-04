-- Enable RLS on the ai_usage_history table
ALTER TABLE ai.ai_usage_history ENABLE ROW LEVEL SECURITY;

-- Policy for inserting records (user can only insert their own records)
CREATE POLICY insert_own_usage ON ai.ai_usage_history 
    FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

-- Policy for viewing records (user can only view their own records)
CREATE POLICY view_own_usage ON ai.ai_usage_history 
    FOR SELECT 
    USING (auth.uid() = user_id);

-- Grant permissions to the authenticated role
GRANT USAGE ON SCHEMA ai TO authenticated;
GRANT ALL ON ai.ai_usage_history TO authenticated;

-- Enable the postgrest extension for the ai schema
CREATE SCHEMA IF NOT EXISTS ai_api;
COMMENT ON SCHEMA ai_api IS 'Schema for AI API endpoints';

-- Create a view in the api schema that exposes the ai_usage_history table
CREATE OR REPLACE VIEW ai_api.ai_usage_history AS
    SELECT * FROM ai.ai_usage_history;

-- Grant usage on the api schema
GRANT USAGE ON SCHEMA ai_api TO authenticated;
GRANT SELECT, INSERT ON ai_api.ai_usage_history TO authenticated;
