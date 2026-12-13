-- Run this SQL script once in your Supabase Dashboard -> SQL Editor

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Public contact form submissions
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 120),
  email text NOT NULL DEFAULT '' CHECK (char_length(email) <= 160),
  phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 40),
  subject text NOT NULL DEFAULT 'General Inquiry' CHECK (char_length(trim(subject)) BETWEEN 1 AND 160),
  message text NOT NULL CHECK (char_length(trim(message)) BETWEEN 5 AND 3000),
  status text NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT contact_messages_contact_required CHECK (
    char_length(trim(email)) > 0 OR char_length(trim(phone)) > 0
  )
);

CREATE INDEX IF NOT EXISTS contact_messages_created_at_idx
  ON public.contact_messages (created_at DESC);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Allow visitors submitting the website contact form (using the publishable key) to insert inquiries only.
DROP POLICY IF EXISTS "Allow public contact form inserts" ON public.contact_messages;
CREATE POLICY "Allow public contact form inserts"
  ON public.contact_messages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'unread'
    AND char_length(trim(name)) >= 2
    AND char_length(trim(message)) >= 5
    AND (char_length(trim(email)) > 0 OR char_length(trim(phone)) > 0)
  );

-- 2. Private server-managed CMS content & admin credentials (used on Netlify serverless)
CREATE TABLE IF NOT EXISTS public.site_state (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_state ENABLE ROW LEVEL SECURITY;

-- 3. Private server-managed admin sessions (persists logins across Netlify serverless cold starts)
CREATE TABLE IF NOT EXISTS public.admin_sessions (
  token_hash text PRIMARY KEY,
  username text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_sessions_expires_at_idx
  ON public.admin_sessions (expires_at);

ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;

-- 4. Private server-managed uploaded image assets (used on Netlify serverless)
CREATE TABLE IF NOT EXISTS public.site_assets (
  id text PRIMARY KEY,
  content_type text NOT NULL CHECK (content_type IN ('image/png', 'image/jpeg', 'image/webp')),
  data_base64 text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_assets ENABLE ROW LEVEL SECURITY;

-- Note: No SELECT, UPDATE, or DELETE policies are granted to anon/authenticated on any table.
-- Protected server endpoints authenticate requests before using SUPABASE_SERVICE_ROLE_KEY.
