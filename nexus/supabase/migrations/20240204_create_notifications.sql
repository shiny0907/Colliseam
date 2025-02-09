DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'notification_type') THEN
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
    END IF;
END $$;

-- props: {"title": "Create Notification Priority", "runQuery": "false"}
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'notification_priority') THEN
        CREATE TYPE notification_priority AS ENUM (
            'low',
            'medium',
            'high',
            'urgent'
        );
    END IF;
END $$;

-- props: {"title": "Create Notifications Table", "runQuery": "false"}
CREATE TABLE IF NOT EXISTS public.notifications (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    type notification_type NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    priority notification_priority DEFAULT 'medium',
    receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    creator_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    entity_type VARCHAR(50),
    entity_id VARCHAR(255),
    metadata JSONB DEFAULT '{}',
    action_url TEXT,
    image_url TEXT,
    is_read BOOLEAN DEFAULT false,
    is_archived BOOLEAN DEFAULT false,
    read_at TIMESTAMPTZ,
    archived_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT valid_entity CHECK (
        (entity_type IS NULL AND entity_id IS NULL) OR
        (entity_type IS NOT NULL AND entity_id IS NOT NULL)
    )
);

-- props: {"title": "Create Indexes for Notifications", "runQuery": "false"}
CREATE INDEX IF NOT EXISTS idx_notifications_receiver_id ON public.notifications(receiver_id);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON public.notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read) WHERE NOT is_read;
CREATE INDEX IF NOT EXISTS idx_notifications_entity ON public.notifications(entity_type, entity_id) WHERE entity_type IS NOT NULL;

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
$$ LANGUAGE plpgsql SECURITY DEFINER;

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
$$ LANGUAGE plpgsql SECURITY DEFINER;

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
RETURNS TABLE (
    id BIGINT,
    type notification_type,
    title VARCHAR(255),
    content TEXT,
    receiver_id UUID,
    creator_id UUID,
    entity_type VARCHAR(50),
    entity_id VARCHAR(255),
    priority notification_priority,
    metadata JSONB,
    action_url TEXT,
    image_url TEXT,
    is_read BOOLEAN,
    is_archived BOOLEAN,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ
) 
SECURITY DEFINER 
AS $$
DECLARE
    inserted_notification public.notifications;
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
    RETURNING * INTO inserted_notification;

    RETURN QUERY 
    SELECT 
        inserted_notification.id,
        inserted_notification.type,
        inserted_notification.title,
        inserted_notification.content,
        inserted_notification.receiver_id,
        inserted_notification.creator_id,
        inserted_notification.entity_type,
        inserted_notification.entity_id,
        inserted_notification.priority,
        inserted_notification.metadata,
        inserted_notification.action_url,
        inserted_notification.image_url,
        inserted_notification.is_read,
        inserted_notification.is_archived,
        inserted_notification.created_at,
        inserted_notification.updated_at;
END;
$$ LANGUAGE plpgsql;

-- props: {"title": "Cleanup Old Notifications Function", "runQuery": "false"}
CREATE OR REPLACE FUNCTION cleanup_old_notifications(days_to_keep INTEGER DEFAULT 30)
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- props: {"title": "Enable RLS for Notifications", "runQuery": "false"}
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- props: {"title": "Create RLS Policies for Notifications", "runQuery": "false"}
CREATE POLICY "Users can view their own notifications"
    ON public.notifications FOR SELECT
    USING (auth.uid()::uuid = receiver_id);

CREATE POLICY "Users can create notifications"
    ON public.notifications FOR INSERT
    WITH CHECK (
        auth.uid()::uuid = receiver_id
        OR
        auth.uid()::uuid = creator_id
        OR
        creator_id IS NULL
    );

CREATE POLICY "Users can update their own notifications"
    ON public.notifications FOR UPDATE
    USING (auth.uid()::uuid = receiver_id);

-- props: {"title": "Grant Permissions", "runQuery": "false"}
GRANT EXECUTE ON FUNCTION create_notification TO authenticated;
GRANT EXECUTE ON FUNCTION mark_notification_read TO authenticated;
GRANT EXECUTE ON FUNCTION archive_notifications TO authenticated;