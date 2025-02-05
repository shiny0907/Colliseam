CREATE TYPE notification_type AS ENUM (
    'follow',
    'like',
    'reply',
    'mention',
    'project_request',
    'project_invite',
    'project_update',
    'task_assigned',
    'task_completed',
    'milestone_reached',
    'deadline_approaching',
    'system_announcement'
);

-- props: {"title": "Create Notification Priority", "runQuery": "false"}
CREATE TYPE notification_priority AS ENUM (
    'low',
    'medium',
    'high',
    'urgent'
);

-- Create notifications table with improved structure
-- props: {"title": "Create Notifications Table", "runQuery": "false"}
CREATE TABLE IF NOT EXISTS public.notifications (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    -- Basic notification info
    type notification_type NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    priority notification_priority DEFAULT 'medium',
    
    -- User info
    receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    creator_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    
    -- Related content references
    entity_type VARCHAR(50), -- e.g., 'post', 'project', 'comment', 'task'
    entity_id VARCHAR(255),  -- ID of the related entity
    
    -- Additional data
    metadata JSONB DEFAULT '{}',
    action_url TEXT,         -- URL to navigate when clicking the notification
    image_url TEXT,          -- Optional image/avatar URL
    
    -- State tracking
    is_read BOOLEAN DEFAULT false,
    is_archived BOOLEAN DEFAULT false,
    read_at TIMESTAMPTZ,
    archived_at TIMESTAMPTZ,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Indexes for better performance
    CONSTRAINT valid_entity CHECK (
        (entity_type IS NULL AND entity_id IS NULL) OR
        (entity_type IS NOT NULL AND entity_id IS NOT NULL)
    )
);

-- Create indexes for common queries
-- props: {"title": "Create Indexes for Notifications", "runQuery": "false"}
CREATE INDEX IF NOT EXISTS idx_notifications_receiver_id ON public.notifications(receiver_id);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON public.notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read) WHERE NOT is_read;
CREATE INDEX IF NOT EXISTS idx_notifications_entity ON public.notifications(entity_type, entity_id) WHERE entity_type IS NOT NULL;

-- Create a function to mark notifications as read
-- props: {"title": "Mark Notification Read Function", "runQuery": "false"}
CREATE OR REPLACE FUNCTION mark_notification_read(notification_ids BIGINT[])
RETURNS VOID AS $$
BEGIN
    UPDATE public.notifications
    SET 
        is_read = true,
        read_at = NOW(),
        updated_at = NOW()
    WHERE id = ANY(notification_ids)
    AND NOT is_read;
END;
$$ LANGUAGE plpgsql;

-- Create a function to archive notifications
-- props: {"title": "Archive Notifications Function", "runQuery": "false"}
CREATE OR REPLACE FUNCTION archive_notifications(notification_ids BIGINT[])
RETURNS VOID AS $$
BEGIN
    UPDATE public.notifications
    SET 
        is_archived = true,
        archived_at = NOW(),
        updated_at = NOW()
    WHERE id = ANY(notification_ids)
    AND NOT is_archived;
END;
$$ LANGUAGE plpgsql;

-- Create a function to create a new notification
-- props: {"title": "Create Notification Function", "runQuery": "false"}
CREATE OR REPLACE FUNCTION create_notification(
    p_type notification_type,
    p_title VARCHAR(255),
    p_content TEXT,
    p_receiver_id UUID,
    p_creator_id UUID DEFAULT NULL,
    p_entity_type VARCHAR(50) DEFAULT NULL,
    p_entity_id VARCHAR(255) DEFAULT NULL,
    p_priority notification_priority DEFAULT 'medium',
    p_metadata JSONB DEFAULT '{}',
    p_action_url TEXT DEFAULT NULL,
    p_image_url TEXT DEFAULT NULL
)
RETURNS BIGINT AS $$
DECLARE
    new_notification_id BIGINT;
BEGIN
    INSERT INTO public.notifications (
        type,
        title,
        content,
        receiver_id,
        creator_id,
        entity_type,
        entity_id,
        priority,
        metadata,
        action_url,
        image_url
    )
    VALUES (
        p_type,
        p_title,
        p_content,
        p_receiver_id,
        p_creator_id,
        p_entity_type,
        p_entity_id,
        p_priority,
        p_metadata,
        p_action_url,
        p_image_url
    )
    RETURNING id INTO new_notification_id;

    RETURN new_notification_id;
END;
$$ LANGUAGE plpgsql;

-- Create a function to clean up old notifications
-- props: {"title": "Cleanup Old Notifications Function", "runQuery": "false"}
CREATE OR REPLACE FUNCTION cleanup_old_notifications(days_to_keep INTEGER DEFAULT 90)
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM public.notifications
    WHERE is_archived = true
    AND archived_at < NOW() - (days_to_keep || ' days')::INTERVAL
    RETURNING COUNT(*) INTO deleted_count;

    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to update updated_at timestamp
-- props: {"title": "Update Notification Timestamp Trigger", "runQuery": "false"}
CREATE OR REPLACE FUNCTION update_notification_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_notifications_timestamp
    BEFORE UPDATE ON public.notifications
    FOR EACH ROW
    EXECUTE FUNCTION update_notification_timestamp();

-- Enable Row Level Security
-- props: {"title": "Enable RLS for Notifications", "runQuery": "false"}
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create policies
-- props: {"title": "Create RLS Policies for Notifications", "runQuery": "false"}
CREATE POLICY "Users can view their own notifications"
    ON public.notifications FOR SELECT
    USING (auth.uid() = receiver_id);

CREATE POLICY "System can create notifications"
    ON public.notifications FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Users can update their own notifications"
    ON public.notifications FOR UPDATE
    USING (auth.uid() = receiver_id);

-- Create a view for unread notifications count
-- props: {"title": "Create Unread Notifications Count View", "runQuery": "false"}
CREATE OR REPLACE VIEW unread_notifications_count AS
SELECT receiver_id, COUNT(*) as count
FROM public.notifications
WHERE NOT is_read AND NOT is_archived
GROUP BY receiver_id;