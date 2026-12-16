-- EpochTrace Contact Inquiries Schema (Draft Migration for Supabase)
-- Trust Model: Strict backend-only writes via service_role.
-- Public anon and authenticated clients have zero direct PostgREST access.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.contact_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  full_name TEXT NOT NULL CHECK (char_length(btrim(full_name)) BETWEEN 2 AND 120),
  email_address TEXT NOT NULL CHECK (
    char_length(btrim(email_address)) BETWEEN 3 AND 254
    AND email_address ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'
  ),
  company_name TEXT NOT NULL DEFAULT '' CHECK (char_length(company_name) <= 150),
  service_interest TEXT NOT NULL DEFAULT 'General Inquiry' CHECK (char_length(service_interest) <= 100),
  message TEXT NOT NULL CHECK (char_length(btrim(message)) BETWEEN 10 AND 2000),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'archived'))
);

CREATE INDEX IF NOT EXISTS idx_contact_inquiries_created_at_desc
  ON public.contact_inquiries (created_at DESC);

ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.contact_inquiries FROM PUBLIC, anon, authenticated;
