-- DHEERA Database Seed Script
-- File: supabase/seed.sql

-- 1. SEED TEST USERS (in Supabase auth schema)
-- Passwords are hashed with bcrypt. Hashed password matches: 'password123'
INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES
  (
    '8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3', 
    '00000000-0000-0000-0000-000000000000', 
    'ananya@sjcit.edu.in', 
    '$2a$10$7v.9TCSg70sS.k12fO9XkuS2T36V3xY5v9w7s.KuxQ1.sJ4aX5nKu', 
    NOW(), 
    '{"provider":"email","providers":["email"]}', 
    '{"full_name":"Ananya Rao","avatar_url":"https://api.dicebear.com/7.x/adventurer/svg?seed=Ananya"}', 
    NOW(), 
    NOW()
  ),
  (
    '7b6cd391-00ab-3def-7a18-2ace8011a8d2', 
    '00000000-0000-0000-0000-000000000000', 
    'rahul@sjcit.edu.in', 
    '$2a$10$7v.9TCSg70sS.k12fO9XkuS2T36V3xY5v9w7s.KuxQ1.sJ4aX5nKu', 
    NOW(), 
    '{"provider":"email","providers":["email"]}', 
    '{"full_name":"Rahul Sharma","avatar_url":"https://api.dicebear.com/7.x/adventurer/svg?seed=Rahul"}', 
    NOW(), 
    NOW()
  ),
  (
    '6a5bc280-99fa-2cde-6b07-1abd7000a7c1', 
    '00000000-0000-0000-0000-000000000000', 
    'kabir@sjcit.edu.in', 
    '$2a$10$7v.9TCSg70sS.k12fO9XkuS2T36V3xY5v9w7s.KuxQ1.sJ4aX5nKu', 
    NOW(), 
    '{"provider":"email","providers":["email"]}', 
    '{"full_name":"Kabir Sen","avatar_url":"https://api.dicebear.com/7.x/adventurer/svg?seed=Kabir"}', 
    NOW(), 
    NOW()
  );

-- 2. UPDATE PROFILE DEMOGRAPHICS (completing onboarding details)
UPDATE public.profiles SET
    college_name = 'SJC Institute of Technology',
    branch = 'Computer Science and Engineering',
    graduation_year = 2027,
    bio = 'Aspiring Software Engineer interested in open-source and backend systems.',
    dhi_credits = 45
WHERE id = '8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3';

UPDATE public.profiles SET
    college_name = 'SJC Institute of Technology',
    branch = 'Information Science',
    graduation_year = 2026,
    bio = 'UX designer and product builder looking to join early-stage startups.',
    dhi_credits = 20
WHERE id = '7b6cd391-00ab-3def-7a18-2ace8011a8d2';

UPDATE public.profiles SET
    college_name = 'SJC Institute of Technology',
    branch = 'Artificial Intelligence and Machine Learning',
    graduation_year = 2027,
    bio = 'AI Developer working on NLP models, computer vision, and IoT dashboards.',
    dhi_credits = 60
WHERE id = '6a5bc280-99fa-2cde-6b07-1abd7000a7c1';

-- 3. SEED COMMUNITIES
-- Note: Trigger 'on_community_created' auto-creates announcements, discussions, and resources channels.
INSERT INTO public.communities (id, name, description, logo_url, is_private, creator_id)
VALUES
  (
    'c309f4a2-11bc-40ef-8b29-3bdf9012a9e3',
    'SJCIT Developer Guild',
    'Official software development community of SJC Institute of Technology. Focus on coding, projects, and hackathons.',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97',
    FALSE,
    '6a5bc280-99fa-2cde-6b07-1abd7000a7c1' -- Kabir
  ),
  (
    'd409e391-00ab-3def-7a18-2ace8011a8d2',
    'UI/UX Designers Hub',
    'Private critique space for product designers and Figma enthusiasts to share their design portfolios.',
    'https://images.unsplash.com/photo-1561070791-26c113006238',
    TRUE,
    '7b6cd391-00ab-3def-7a18-2ace8011a8d2' -- Rahul
  );

-- 4. SEED MEMBERSHIPS
-- Note: Kabir (c309 creator) and Rahul (d409 creator) are auto-joined as 'admin' by trigger.
-- Join others:
INSERT INTO public.community_members (community_id, profile_id, role)
VALUES
  ('c309f4a2-11bc-40ef-8b29-3bdf9012a9e3', '8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3', 'member'), -- Ananya in Dev Guild
  ('c309f4a2-11bc-40ef-8b29-3bdf9012a9e3', '7b6cd391-00ab-3def-7a18-2ace8011a8d2', 'moderator'), -- Rahul in Dev Guild
  ('d409e391-00ab-3def-7a18-2ace8011a8d2', '8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3', 'member'); -- Ananya in Design Hub

-- 5. SEED MESSAGES IN CHANNELS
-- Fetch discussions channel ID from developer guild:
INSERT INTO public.messages (id, channel_id, sender_id, content)
VALUES
  (
    'd101e4a2-11bc-40ef-8b29-3bdf9012a9e3',
    (SELECT id FROM public.channels WHERE community_id = 'c309f4a2-11bc-40ef-8b29-3bdf9012a9e3' AND name = 'discussions'),
    '8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3', -- Ananya
    'Hey team! Does anyone have the notes for compiler design parsing algorithms?'
  ),
  (
    'd102d391-00ab-3def-7a18-2ace8011a8d2',
    (SELECT id FROM public.channels WHERE community_id = 'c309f4a2-11bc-40ef-8b29-3bdf9012a9e3' AND name = 'discussions'),
    '6a5bc280-99fa-2cde-6b07-1abd7000a7c1', -- Kabir
    'Yes Ananya, I uploaded the full parsing table notes in the #resources channel last night. Check it out!'
  );

-- Insert threaded reply
INSERT INTO public.messages (id, channel_id, sender_id, content, parent_id)
VALUES
  (
    'd103c280-99fa-2cde-6b07-1abd7000a7c1',
    (SELECT id FROM public.channels WHERE community_id = 'c309f4a2-11bc-40ef-8b29-3bdf9012a9e3' AND name = 'discussions'),
    '8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3', -- Ananya
    'Found it, Kabir! The LL(1) parse table explanation is super clean. Thanks a ton.',
    'd102d391-00ab-3def-7a18-2ace8011a8d2'
  );

-- 6. SEED NOTES
INSERT INTO public.notes (id, title, subject, file_url, uploader_id, community_id, tags)
VALUES
  (
    'b501f4a2-11bc-40ef-8b29-3bdf9012a9e3',
    'LL(1) & LR(1) Parser Tables',
    'Compiler Design (CS-402)',
    'https://your-supabase.supabase.co/storage/v1/object/public/notes-bucket/notes/compiler_parsers.pdf',
    '6a5bc280-99fa-2cde-6b07-1abd7000a7c1', -- Kabir
    'c309f4a2-11bc-40ef-8b29-3bdf9012a9e3',
    ARRAY['compilers', 'parsing', 'sem-4']
  );

-- Seed rating
INSERT INTO public.note_ratings (note_id, profile_id, rating)
VALUES
  ('b501f4a2-11bc-40ef-8b29-3bdf9012a9e3', '8a7de4a2-11bc-40ef-8b29-3bdf9012a9e3', 5);

-- 7. SEED PROJECTS
INSERT INTO public.projects (id, profile_id, title, tagline, description, github_url, demo_url, tech_stack)
VALUES
  (
    'f901f4a2-11bc-40ef-8b29-3bdf9012a9e3',
    '6a5bc280-99fa-2cde-6b07-1abd7000a7c1', -- Kabir
    'SolarGuard AI',
    'IoT-based solar panel monitoring dashboard',
    'An automated dashboard system that tracks the cleanliness, efficiency, and energy output of solar panels using hardware sensors and microcontrollers. Renders real-time anomalies using machine learning regression models.',
    'https://github.com/kabirsen/solarguard-ai',
    'https://solarguard.demo.in',
    ARRAY['Python', 'Flutter', 'TensorFlow', 'Firebase']
  );
