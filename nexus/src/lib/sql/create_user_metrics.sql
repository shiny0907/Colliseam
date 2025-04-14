-- Create or update the user_data_points table and related functions
-- This function will create the necessary tables and functions for user metrics tracking

-- First, create the user_data_points table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.user_data_points (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id),
    metric_type VARCHAR NOT NULL,
    metric_value JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create an index for faster querying by user_id and metric_type
CREATE INDEX IF NOT EXISTS idx_user_data_points_user_id ON public.user_data_points(user_id);
CREATE INDEX IF NOT EXISTS idx_user_data_points_metric_type ON public.user_data_points(metric_type);

-- Create a function to insert or update user metrics
CREATE OR REPLACE FUNCTION public.upsert_user_metric(
    p_user_id UUID,
    p_metric_type VARCHAR,
    p_metric_value JSONB
) RETURNS UUID AS $$
DECLARE
    v_id UUID;
BEGIN
    -- Check if the metric already exists for this user
    SELECT id INTO v_id
    FROM public.user_data_points
    WHERE user_id = p_user_id AND metric_type = p_metric_type;
    
    -- If it exists, update it
    IF v_id IS NOT NULL THEN
        UPDATE public.user_data_points
        SET metric_value = p_metric_value,
            updated_at = NOW()
        WHERE id = v_id;
        RETURN v_id;
    ELSE
        -- Otherwise, insert a new record
        INSERT INTO public.user_data_points (user_id, metric_type, metric_value)
        VALUES (p_user_id, p_metric_type, p_metric_value)
        RETURNING id INTO v_id;
        RETURN v_id;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get user metrics
CREATE OR REPLACE FUNCTION public.get_user_metrics(
    p_user_id UUID,
    p_metric_type VARCHAR DEFAULT NULL
) RETURNS TABLE (
    metric_type VARCHAR,
    metric_value JSONB,
    created_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
    IF p_metric_type IS NULL THEN
        -- Return all metrics for the user
        RETURN QUERY
        SELECT udp.metric_type, udp.metric_value, udp.created_at, udp.updated_at
        FROM public.user_data_points udp
        WHERE udp.user_id = p_user_id
        ORDER BY udp.updated_at DESC;
    ELSE
        -- Return specific metric type
        RETURN QUERY
        SELECT udp.metric_type, udp.metric_value, udp.created_at, udp.updated_at
        FROM public.user_data_points udp
        WHERE udp.user_id = p_user_id AND udp.metric_type = p_metric_type
        ORDER BY udp.updated_at DESC;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Create a function to get personalized content recommendations based on user metrics
CREATE OR REPLACE FUNCTION public.get_personalized_recommendations(
    p_user_id UUID,
    p_content_type VARCHAR DEFAULT 'posts',
    p_limit INTEGER DEFAULT 10
) RETURNS JSONB AS $$
DECLARE
    v_skills JSONB;
    v_interests JSONB;
    v_behavior JSONB;
    v_recommendations JSONB;
BEGIN
    -- Get user skills
    SELECT metric_value INTO v_skills
    FROM public.user_data_points
    WHERE user_id = p_user_id AND metric_type = 'skills'
    ORDER BY updated_at DESC
    LIMIT 1;

    -- Get user interests
    SELECT metric_value INTO v_interests
    FROM public.user_data_points
    WHERE user_id = p_user_id AND metric_type = 'interests'
    ORDER BY updated_at DESC
    LIMIT 1;

    -- Get user behavior
    SELECT metric_value INTO v_behavior
    FROM public.user_data_points
    WHERE user_id = p_user_id AND metric_type = 'behavior'
    ORDER BY updated_at DESC
    LIMIT 1;

    -- For now, we'll return a simple combination of the metrics
    -- In a real implementation, this would be a more sophisticated recommendation algorithm
    v_recommendations = jsonb_build_object(
        'skills', COALESCE(v_skills, '[]'::jsonb),
        'interests', COALESCE(v_interests, '[]'::jsonb),
        'behavior', COALESCE(v_behavior, '{}'::jsonb),
        'content_type', p_content_type,
        'limit', p_limit
    );

    RETURN v_recommendations;
END;
$$ LANGUAGE plpgsql;
