DO $$ 
BEGIN
    -- Insert missing users into users table with default role
    INSERT INTO public.users (id, role_id, status)
    SELECT 
        p.id,
        'user' AS role_id, -- Default role
        'active' AS status
    FROM public.profiles p
    LEFT JOIN public.users u ON p.id = u.id
    WHERE u.id IS NULL;

    -- Update last_active for existing users based on activity
    WITH latest_activity AS (
        SELECT 
            sender_id,
            MAX(created_at) as last_active_time
        FROM public.chat_messages
        GROUP BY sender_id
    )
    UPDATE public.users u
    SET last_active = la.last_active_time
    FROM latest_activity la
    WHERE u.id = la.sender_id;

    -- Set admin role for project owners
    UPDATE public.users u
    SET role_id = 'admin'
    WHERE EXISTS (
        SELECT 1
        FROM public.projects p
        WHERE p.owner = u.id
    );

    -- Set moderator role for project collaborators with owner permissions
    UPDATE public.users u
    SET role_id = 'moderator'
    WHERE EXISTS (
        SELECT 1
        FROM public.project_members pm
        WHERE pm.user_id = u.id
        AND pm.role = 'owner'  -- Changed to 'owner' based on existing schema
    )
    AND role_id = 'user'; -- Only update if they're not already admin

END $$;

-- Create a function to keep users table in sync with new profiles
CREATE OR REPLACE FUNCTION public.handle_new_profile()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, role_id, status)
    VALUES (NEW.id, 'user', 'active')
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new profiles
DROP TRIGGER IF EXISTS on_profile_created ON public.profiles;
CREATE TRIGGER on_profile_created
    AFTER INSERT ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_profile();

-- Create a function to update last_active timestamp
CREATE OR REPLACE FUNCTION public.update_user_last_active()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.users
    SET last_active = NOW()
    WHERE id = NEW.sender_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for updating last_active
DROP TRIGGER IF EXISTS on_chat_message ON public.chat_messages;
CREATE TRIGGER on_chat_message
    AFTER INSERT ON public.chat_messages
    FOR EACH ROW
    EXECUTE FUNCTION public.update_user_last_active();

-- Add RLS policies for the new triggers
ALTER FUNCTION public.handle_new_profile() SECURITY DEFINER;
ALTER FUNCTION public.update_user_last_active() SECURITY DEFINER;

-- Verify and clean up any inconsistencies
DO $$ 
BEGIN
    -- Check for any profiles without users
    IF EXISTS (
        SELECT 1
        FROM public.profiles p
        LEFT JOIN public.users u ON p.id = u.id
        WHERE u.id IS NULL
    ) THEN
        RAISE NOTICE 'Found profiles without corresponding users entries. Running cleanup...';
        
        INSERT INTO public.users (id, role_id, status)
        SELECT 
            p.id,
            'user' AS role_id,
            'active' AS status
        FROM public.profiles p
        LEFT JOIN public.users u ON p.id = u.id
        WHERE u.id IS NULL;
    END IF;

    -- Check for any users without profiles
    IF EXISTS (
        SELECT 1
        FROM public.users u
        LEFT JOIN public.profiles p ON u.id = p.id
        WHERE p.id IS NULL
    ) THEN
        RAISE NOTICE 'Found users without corresponding profiles. These should be investigated.';
    END IF;
END $$;