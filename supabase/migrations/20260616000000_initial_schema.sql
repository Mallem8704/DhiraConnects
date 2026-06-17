-- DHEERA Initial Database Migration Schema
-- File: supabase/migrations/20260616000000_initial_schema.sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. DATABASE TABLES
-- ==========================================

-- profiles Table (linked to Supabase auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    avatar_url TEXT,
    college_name TEXT,
    branch TEXT,
    graduation_year INT,
    bio TEXT,
    dhi_credits INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- communities Table
CREATE TABLE public.communities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    logo_url TEXT,
    is_private BOOLEAN DEFAULT FALSE NOT NULL,
    creator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- community_members Table (Pivot)
CREATE TABLE public.community_members (
    community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE NOT NULL,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    role TEXT DEFAULT 'member' NOT NULL CHECK (role IN ('member', 'moderator', 'admin')),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    PRIMARY KEY (community_id, profile_id)
);

-- community_join_requests Table
CREATE TABLE public.community_join_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE NOT NULL,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    reason TEXT NOT NULL,
    status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE (community_id, profile_id)
);

-- channels Table
CREATE TABLE public.channels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    type TEXT DEFAULT 'discussion' NOT NULL CHECK (type IN ('announcement', 'discussion', 'resource')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    UNIQUE (community_id, name)
);

-- messages Table
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_id UUID REFERENCES public.channels(id) ON DELETE CASCADE NOT NULL,
    sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    content TEXT NOT NULL,
    parent_id UUID REFERENCES public.messages(id) ON DELETE CASCADE,
    attachment_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- message_reactions Table
CREATE TABLE public.message_reactions (
    message_id UUID REFERENCES public.messages(id) ON DELETE CASCADE NOT NULL,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    reaction TEXT NOT NULL, -- Emoji char
    PRIMARY KEY (message_id, profile_id, reaction)
);

-- message_reads Table (Read Receipts)
CREATE TABLE public.message_reads (
    channel_id UUID REFERENCES public.channels(id) ON DELETE CASCADE NOT NULL,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    last_read_message_id UUID REFERENCES public.messages(id) ON DELETE CASCADE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    PRIMARY KEY (channel_id, profile_id)
);

-- notes Table
CREATE TABLE public.notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    file_url TEXT NOT NULL,
    uploader_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL NOT NULL,
    community_id UUID REFERENCES public.communities(id) ON DELETE SET NULL,
    tags TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
    downloads_count INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- note_ratings Table
CREATE TABLE public.note_ratings (
    note_id UUID REFERENCES public.notes(id) ON DELETE CASCADE NOT NULL,
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    PRIMARY KEY (note_id, profile_id)
);

-- projects Table
CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    tagline TEXT,
    description TEXT NOT NULL,
    github_url TEXT,
    demo_url TEXT,
    media_urls TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
    tech_stack TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- notifications Table
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    source_type TEXT NOT NULL CHECK (source_type IN ('mention', 'reply', 'join_request', 'join_approved')),
    source_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ai_usage_logs Table
CREATE TABLE public.ai_usage_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    operation_type TEXT NOT NULL CHECK (operation_type IN ('tutor_query', 'summary_channel', 'summary_note')),
    token_count INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==========================================
-- 2. INDEXES
-- ==========================================

CREATE INDEX idx_profiles_college ON public.profiles(college_name);
CREATE INDEX idx_communities_creator ON public.communities(creator_id);
CREATE INDEX idx_community_members_profile ON public.community_members(profile_id);
CREATE INDEX idx_join_requests_status ON public.community_join_requests(community_id, status);
CREATE INDEX idx_channels_community ON public.channels(community_id);
CREATE INDEX idx_messages_channel_created ON public.messages(channel_id, created_at DESC);
CREATE INDEX idx_messages_parent ON public.messages(parent_id) WHERE parent_id IS NOT NULL;
CREATE INDEX idx_notes_community ON public.notes(community_id);
CREATE INDEX idx_notes_tags ON public.notes USING GIN (tags);
CREATE INDEX idx_projects_profile ON public.projects(profile_id);
CREATE INDEX idx_notifications_unread ON public.notifications(profile_id) WHERE is_read = FALSE;
CREATE INDEX idx_ai_logs_user_date ON public.ai_usage_logs(profile_id, created_at DESC);

-- ==========================================
-- 3. TRIGGER FUNCTIONS & PROCEDURES
-- ==========================================

-- A. Auto Sync Auth User to Public Profiles
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, avatar_url, dhi_credits)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'full_name', 'Student'),
        new.raw_user_meta_data->>'avatar_url',
        10 -- Free starting credits
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- B. Auto Channel Creation on Community Init
CREATE OR REPLACE FUNCTION public.handle_new_community()
RETURNS TRIGGER AS $$
BEGIN
    -- Insert Default Channels
    INSERT INTO public.channels (community_id, name, type) VALUES
        (new.id, 'announcements', 'announcement'),
        (new.id, 'discussions', 'discussion'),
        (new.id, 'resources', 'resource');

    -- Auto-join the creator as Admin member
    IF new.creator_id IS NOT NULL THEN
        INSERT INTO public.community_members (community_id, profile_id, role)
        VALUES (new.id, new.creator_id, 'admin');
    END IF;

    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_community_created
    AFTER INSERT ON public.communities
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_community();

-- C. Join Request Approvals & Member Creation Logic
CREATE OR REPLACE FUNCTION public.process_join_request_status()
RETURNS TRIGGER AS $$
BEGIN
    IF new.status = 'approved' AND old.status = 'pending' THEN
        -- Add to community members
        INSERT INTO public.community_members (community_id, profile_id, role)
        VALUES (new.community_id, new.profile_id, 'member')
        ON CONFLICT DO NOTHING;

        -- Create a Notification for the student
        INSERT INTO public.notifications (profile_id, title, body, source_type, source_id)
        SELECT 
            new.profile_id,
            'Join Request Approved!',
            'You are now a member of ' || name,
            'join_approved',
            new.id
        FROM public.communities WHERE id = new.community_id;
        
    ELSIF new.status = 'rejected' AND old.status = 'pending' THEN
        -- Delete the request row so they can request again later if needed
        DELETE FROM public.community_join_requests WHERE id = new.id;
        RETURN NULL;
    END IF;
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_join_request_updated
    AFTER UPDATE OF status ON public.community_join_requests
    FOR EACH ROW EXECUTE FUNCTION public.process_join_request_status();

-- D. Auto Notifications for Mentions and Thread Replies
CREATE OR REPLACE FUNCTION public.notify_on_new_message()
RETURNS TRIGGER AS $$
DECLARE
    mentioned_username TEXT;
    mentioned_user_id UUID;
    parent_sender_id UUID;
    chan_name TEXT;
    comm_id UUID;
BEGIN
    -- Fetch channel details
    SELECT name, community_id INTO chan_name, comm_id FROM public.channels WHERE id = new.channel_id;

    -- 1. Notify Parent Author on Reply
    IF new.parent_id IS NOT NULL THEN
        SELECT sender_id INTO parent_sender_id FROM public.messages WHERE id = new.parent_id;
        IF parent_sender_id IS NOT NULL AND parent_sender_id != new.sender_id THEN
            INSERT INTO public.notifications (profile_id, title, body, source_type, source_id)
            VALUES (
                parent_sender_id,
                'New reply in thread',
                'Someone replied to your message in #' || chan_name,
                'reply',
                new.id
            );
        END IF;
    END IF;

    -- 2. Scan content for @mentions (Simple parsing for exact profile names)
    -- Real production uses a split or regexp matches. Below is simplified matching for names.
    IF new.content LIKE '%@%' THEN
        FOR mentioned_user_id IN 
            SELECT id FROM public.profiles 
            WHERE new.content ILIKE '%' || full_name || '%' AND id != new.sender_id
        LOOP
            INSERT INTO public.notifications (profile_id, title, body, source_type, source_id)
            VALUES (
                mentioned_user_id,
                'You were mentioned',
                'You were mentioned in #' || chan_name,
                'mention',
                new.id
            );
        END LOOP;
    END IF;

    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_message_created
    AFTER INSERT ON public.messages
    FOR EACH ROW EXECUTE FUNCTION public.notify_on_new_message();

-- E. Auto Notification to Creator/Admin on Join Request
CREATE OR REPLACE FUNCTION public.notify_admin_on_join_request()
RETURNS TRIGGER AS $$
DECLARE
    admin_id UUID;
BEGIN
    -- Find community admins / moderators
    FOR admin_id IN 
        SELECT profile_id FROM public.community_members 
        WHERE community_id = new.community_id AND role IN ('admin', 'moderator')
    LOOP
        INSERT INTO public.notifications (profile_id, title, body, source_type, source_id)
        VALUES (
            admin_id,
            'New Join Request',
            'A student requested to join your private community.',
            'join_request',
            new.id
        );
    END LOOP;
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_join_request_created
    AFTER INSERT ON public.community_join_requests
    FOR EACH ROW EXECUTE FUNCTION public.notify_admin_on_join_request();

-- ==========================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Enable RLS across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_join_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.note_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;

-- A. Profiles Policies
CREATE POLICY "Select Profiles: Authenticated users can view all profiles"
    ON public.profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Update Profiles: Users can only edit their own profile"
    ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- B. Communities Policies
CREATE POLICY "Select Communities: Viewable by all authenticated users"
    ON public.communities FOR SELECT TO authenticated USING (true);

CREATE POLICY "Insert Communities: Any authenticated user can create a community"
    ON public.communities FOR INSERT TO authenticated WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Update Communities: Only creator or admin member can edit"
    ON public.communities FOR UPDATE TO authenticated USING (
        auth.uid() = creator_id OR EXISTS (
            SELECT 1 FROM public.community_members 
            WHERE community_id = id AND profile_id = auth.uid() AND role = 'admin'
        )
    );

-- C. Community Members Policies
CREATE POLICY "Select Members: Read role lists if they are in the community"
    ON public.community_members FOR SELECT TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.community_members 
            WHERE community_id = community_members.community_id AND profile_id = auth.uid()
        )
    );

CREATE POLICY "Manage Members: Admins can add or kick members"
    ON public.community_members FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.community_members 
            WHERE community_id = community_members.community_id AND profile_id = auth.uid() AND role = 'admin'
        )
    );

-- D. Join Requests Policies
CREATE POLICY "Select Requests: Requester and Community Admins can view"
    ON public.community_join_requests FOR SELECT TO authenticated USING (
        auth.uid() = profile_id OR EXISTS (
            SELECT 1 FROM public.community_members 
            WHERE community_id = community_join_requests.community_id AND profile_id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

CREATE POLICY "Insert Requests: Students can submit join requests"
    ON public.community_join_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Update Requests: Community Admins can modify status"
    ON public.community_join_requests FOR UPDATE TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.community_members 
            WHERE community_id = community_join_requests.community_id AND profile_id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

-- E. Channels Policies
CREATE POLICY "Select Channels: Viewable if user is community member"
    ON public.channels FOR SELECT TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.community_members 
            WHERE community_id = channels.community_id AND profile_id = auth.uid()
        )
    );

CREATE POLICY "Manage Channels: Only admins/moderators can create/delete"
    ON public.channels FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.community_members 
            WHERE community_id = channels.community_id AND profile_id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

-- F. Messages Policies
CREATE POLICY "Select Messages: Only readable by community members"
    ON public.messages FOR SELECT TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.channels c
            JOIN public.community_members m ON c.community_id = m.community_id
            WHERE c.id = channel_id AND m.profile_id = auth.uid()
        )
    );

CREATE POLICY "Insert Messages: Only community members can post"
    ON public.messages FOR INSERT TO authenticated WITH CHECK (
        auth.uid() = sender_id AND EXISTS (
            SELECT 1 FROM public.channels c
            JOIN public.community_members m ON c.community_id = m.community_id
            WHERE c.id = channel_id AND m.profile_id = auth.uid()
        )
    );

CREATE POLICY "Delete Messages: Authors and admins can delete"
    ON public.messages FOR DELETE TO authenticated USING (
        auth.uid() = sender_id OR EXISTS (
            SELECT 1 FROM public.channels c
            JOIN public.community_members m ON c.community_id = m.community_id
            WHERE c.id = channel_id AND m.profile_id = auth.uid() AND m.role IN ('admin', 'moderator')
        )
    );

-- G. Notes Policies
CREATE POLICY "Select Notes: Read if in same community, or if note is public"
    ON public.notes FOR SELECT TO authenticated USING (
        community_id IS NULL OR EXISTS (
            SELECT 1 FROM public.community_members 
            WHERE community_id = notes.community_id AND profile_id = auth.uid()
        )
    );

CREATE POLICY "Insert Notes: Members can upload notes"
    ON public.notes FOR INSERT TO authenticated WITH CHECK (
        auth.uid() = uploader_id AND (
            community_id IS NULL OR EXISTS (
                SELECT 1 FROM public.community_members 
                WHERE community_id = notes.community_id AND profile_id = auth.uid()
            )
        )
    );

-- H. Projects Policies
CREATE POLICY "Select Projects: Portfolios are public to read"
    ON public.projects FOR SELECT TO authenticated USING (true);

CREATE POLICY "Manage Projects: Only project owners can edit/delete"
    ON public.projects FOR ALL TO authenticated USING (auth.uid() = profile_id);

-- I. Notifications Policies
CREATE POLICY "Manage Notifications: Only receiver can read/update"
    ON public.notifications FOR ALL TO authenticated USING (auth.uid() = profile_id);

-- J. AI Logs Policies
CREATE POLICY "Manage AI Logs: Insertable by user"
    ON public.ai_usage_logs FOR ALL TO authenticated USING (auth.uid() = profile_id);
