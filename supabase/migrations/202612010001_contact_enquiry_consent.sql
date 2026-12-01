-- Phase 2 / 3 / 4: Shirsath & Associates contact enquiry, immutable consent evidence,
-- server-side sequential ENQ-YYYY-000001 reference generation, delivery status tracking,
-- and strict Row-Level Security (RLS).

CREATE TABLE IF NOT EXISTS public.clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  mobile text NOT NULL,
  preferred_language text NOT NULL CHECK (preferred_language IN ('en', 'mr')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE UNIQUE INDEX IF NOT EXISTS clients_email_lower_uidx
  ON public.clients (lower(email));

CREATE TABLE IF NOT EXISTS public.enquiry_reference_counters (
  year integer PRIMARY KEY,
  last_seq bigint NOT NULL DEFAULT 0 CHECK (last_seq >= 0)
);

CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_no text NOT NULL UNIQUE CHECK (reference_no ~ '^ENQ-[0-9]{4}-[0-9]{6,}$'),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  purpose text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'RECEIVED'
    CHECK (status IN ('RECEIVED', 'PROCESSING', 'COMPLETED', 'EMAIL_PARTIAL', 'FAILED')),
  submitted_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  office_email_status text NOT NULL DEFAULT 'PENDING'
    CHECK (office_email_status IN ('PENDING', 'SENT', 'FAILED')),
  client_email_status text NOT NULL DEFAULT 'PENDING'
    CHECK (client_email_status IN ('PENDING', 'SENT', 'FAILED')),
  office_email_sent_at timestamptz,
  client_email_sent_at timestamptz,
  office_email_error_code text,
  client_email_error_code text,
  submission_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS enquiries_client_id_idx
  ON public.enquiries (client_id);

CREATE INDEX IF NOT EXISTS enquiries_submitted_at_idx
  ON public.enquiries (submitted_at DESC);

CREATE INDEX IF NOT EXISTS enquiries_dedup_lookup_idx
  ON public.enquiries (client_id, submission_hash, submitted_at DESC);

CREATE TABLE IF NOT EXISTS public.consent_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
  enquiry_id uuid REFERENCES public.enquiries(id) ON DELETE RESTRICT,
  consent_type text NOT NULL,
  status text NOT NULL CHECK (status IN ('GRANTED', 'WITHDRAWN')),
  purpose text NOT NULL,
  notice_version text NOT NULL,
  consent_text_version text NOT NULL,
  source text NOT NULL,
  consented_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  withdrawn_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS consent_events_client_id_idx
  ON public.consent_events (client_id);

CREATE INDEX IF NOT EXISTS consent_events_enquiry_id_idx
  ON public.consent_events (enquiry_id);

CREATE TABLE IF NOT EXISTS public.interaction_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL
    CHECK (event_type IN ('WHATSAPP_CLICK', 'CALL_CLICK', 'EMAIL_CLICK', 'FORM_SUBMIT')),
  page_url text NOT NULL,
  language text NOT NULL CHECK (language IN ('en', 'mr')),
  timestamp timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS interaction_events_timestamp_idx
  ON public.interaction_events (timestamp DESC);

CREATE OR REPLACE FUNCTION public.prevent_consent_event_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'consent_events records are append-only and immutable';
END;
$$;

DROP TRIGGER IF EXISTS trg_consent_events_immutable ON public.consent_events;
CREATE TRIGGER trg_consent_events_immutable
  BEFORE UPDATE OR DELETE ON public.consent_events
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_consent_event_mutation();

CREATE OR REPLACE FUNCTION public.submit_website_enquiry(
  p_name text,
  p_email text,
  p_mobile text,
  p_preferred_language text,
  p_purpose text,
  p_message text,
  p_submission_hash text,
  p_notice_version text,
  p_consent_text_version text,
  p_source text DEFAULT 'website_contact_form'
)
RETURNS TABLE (
  client_id uuid,
  enquiry_id uuid,
  reference_no text,
  consent_event_id uuid,
  submitted_at timestamptz,
  deduplicated boolean
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_client_id uuid;
  v_enquiry_id uuid;
  v_consent_event_id uuid;
  v_reference_no text;
  v_submitted_at timestamptz;
  v_now timestamptz := timezone('utc', now());
  v_year integer;
  v_seq bigint;
BEGIN
  IF coalesce(btrim(p_name), '') = ''
    OR coalesce(btrim(p_email), '') = ''
    OR coalesce(btrim(p_mobile), '') = ''
    OR coalesce(btrim(p_purpose), '') = ''
    OR coalesce(btrim(p_message), '') = ''
    OR coalesce(btrim(p_submission_hash), '') = '' THEN
    RAISE EXCEPTION 'Missing required enquiry parameters';
  END IF;

  INSERT INTO public.clients (name, email, mobile, preferred_language, created_at, updated_at)
  VALUES (
    btrim(p_name),
    lower(btrim(p_email)),
    btrim(p_mobile),
    p_preferred_language,
    v_now,
    v_now
  )
  ON CONFLICT ((lower(email))) DO UPDATE
  SET
    name = EXCLUDED.name,
    mobile = EXCLUDED.mobile,
    preferred_language = EXCLUDED.preferred_language,
    updated_at = v_now
  RETURNING id INTO v_client_id;

  SELECT e.id, e.reference_no, e.submitted_at
  INTO v_enquiry_id, v_reference_no, v_submitted_at
  FROM public.enquiries AS e
  WHERE e.client_id = v_client_id
    AND e.submission_hash = p_submission_hash
    AND e.submitted_at >= v_now - interval '10 minutes'
  ORDER BY e.submitted_at DESC
  LIMIT 1;

  IF v_enquiry_id IS NOT NULL THEN
    SELECT ce.id
    INTO v_consent_event_id
    FROM public.consent_events AS ce
    WHERE ce.enquiry_id = v_enquiry_id
    ORDER BY ce.created_at DESC
    LIMIT 1;

    RETURN QUERY SELECT
      v_client_id,
      v_enquiry_id,
      v_reference_no,
      v_consent_event_id,
      v_submitted_at,
      true;
    RETURN;
  END IF;

  v_year := extract(year FROM timezone('Asia/Kolkata', v_now))::integer;

  INSERT INTO public.enquiry_reference_counters (year, last_seq)
  VALUES (v_year, 1)
  ON CONFLICT (year) DO UPDATE
  SET last_seq = public.enquiry_reference_counters.last_seq + 1
  RETURNING last_seq INTO v_seq;

  v_reference_no := 'ENQ-' || v_year::text || '-' || lpad(v_seq::text, 6, '0');

  INSERT INTO public.enquiries (
    reference_no,
    client_id,
    purpose,
    message,
    status,
    submitted_at,
    office_email_status,
    client_email_status,
    submission_hash,
    created_at,
    updated_at
  )
  VALUES (
    v_reference_no,
    v_client_id,
    btrim(p_purpose),
    btrim(p_message),
    'RECEIVED',
    v_now,
    'PENDING',
    'PENDING',
    p_submission_hash,
    v_now,
    v_now
  )
  RETURNING id, public.enquiries.submitted_at INTO v_enquiry_id, v_submitted_at;

  INSERT INTO public.consent_events (
    client_id,
    enquiry_id,
    consent_type,
    status,
    purpose,
    notice_version,
    consent_text_version,
    source,
    consented_at,
    created_at
  )
  VALUES (
    v_client_id,
    v_enquiry_id,
    'ENQUIRY_PRIVACY_ACKNOWLEDGEMENT',
    'GRANTED',
    btrim(p_purpose),
    p_notice_version,
    p_consent_text_version,
    p_source,
    v_now,
    v_now
  )
  RETURNING id INTO v_consent_event_id;

  RETURN QUERY SELECT
    v_client_id,
    v_enquiry_id,
    v_reference_no,
    v_consent_event_id,
    v_submitted_at,
    false;
END;
$$;

-- Strict Row-Level Security: block all direct access from browser roles (anon / authenticated).
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_reference_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interaction_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.clients FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.enquiry_reference_counters FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.enquiries FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.consent_events FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.interaction_events FROM PUBLIC, anon, authenticated;

GRANT ALL ON TABLE public.clients TO service_role;
GRANT ALL ON TABLE public.enquiry_reference_counters TO service_role;
GRANT ALL ON TABLE public.enquiries TO service_role;
GRANT ALL ON TABLE public.consent_events TO service_role;
GRANT ALL ON TABLE public.interaction_events TO service_role;

REVOKE ALL ON FUNCTION public.prevent_consent_event_mutation() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_website_enquiry(
  text, text, text, text, text, text, text, text, text, text
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_website_enquiry(
  text, text, text, text, text, text, text, text, text, text
) TO service_role;
