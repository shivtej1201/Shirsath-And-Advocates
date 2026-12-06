-- Phase 5: Digital Authority, Reputation & Trust Intelligence (Additive Schema)
-- Depends on: 202612060001_seo_command_center.sql, 202612060002_seo_growth_engine.sql
-- Strictly separated from client enquiry and consent PII tables.

CREATE TABLE IF NOT EXISTS public.seo_entity_canonical_nodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  node_key text NOT NULL UNIQUE,
  node_type text NOT NULL CHECK (node_type IN ('firm', 'advocate', 'office', 'district', 'location', 'practice', 'legal_topic', 'verified_source')),
  canonical_label_en text NOT NULL,
  canonical_label_mr text NOT NULL,
  canonical_url text NOT NULL,
  attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  verified_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.seo_entity_canonical_edges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_node_key text NOT NULL REFERENCES public.seo_entity_canonical_nodes(node_key) ON DELETE CASCADE,
  to_node_key text NOT NULL REFERENCES public.seo_entity_canonical_nodes(node_key) ON DELETE CASCADE,
  relation_type text NOT NULL,
  UNIQUE (from_node_key, to_node_key, relation_type)
);

CREATE TABLE IF NOT EXISTS public.seo_brand_mentions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_domain text NOT NULL,
  source_url text NOT NULL UNIQUE,
  title_sanitized text NOT NULL,
  snippet_sanitized text NOT NULL,
  mention_type text NOT NULL CHECK (mention_type IN ('legal_portal', 'news', 'directory', 'court_record', 'social_profile', 'other')),
  sentiment_or_accuracy text NOT NULL CHECK (sentiment_or_accuracy IN ('accurate', 'minor_discrepancy', 'inaccurate_nap', 'risk_flag')),
  verification_status text NOT NULL DEFAULT 'unverified_snippet' CHECK (verification_status IN ('unverified_snippet', 'verified_mention', 'resolved')),
  evidence_note text NOT NULL DEFAULT '',
  observed_at date NOT NULL,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.seo_nap_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  directory_name text NOT NULL,
  listing_url text NOT NULL UNIQUE,
  observed_name text NOT NULL,
  observed_address text NOT NULL,
  observed_pin text,
  observed_phone text,
  claims_external_branch boolean NOT NULL DEFAULT false,
  discrepancy_status text NOT NULL CHECK (discrepancy_status IN ('consistent', 'pin_mismatch', 'address_mismatch', 'phone_mismatch', 'name_mismatch', 'duplicate_listing', 'website_url_mismatch', 'false_branch_claim')),
  discrepancy_notes text NOT NULL DEFAULT '',
  last_checked_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.seo_backlinks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_url text NOT NULL,
  target_path text NOT NULL,
  source_domain text NOT NULL,
  anchor_text_sanitized text NOT NULL DEFAULT '',
  rel_attribute text NOT NULL DEFAULT 'unknown',
  backlink_category text NOT NULL DEFAULT 'unverified'
    CHECK (backlink_category IN (
      'relevant_legal_reference',
      'gov_judiciary',
      'professional_directory',
      'editorial_mention',
      'local_citation',
      'irrelevant',
      'suspicious',
      'unverified'
    )),
  link_status text NOT NULL DEFAULT 'active' CHECK (link_status IN ('active', 'lost', 'broken')),
  quality_tier text NOT NULL CHECK (quality_tier IN ('authoritative', 'neutral', 'low_quality', 'toxic_risk')),
  risk_flags jsonb NOT NULL DEFAULT '[]'::jsonb,
  first_seen_at date NOT NULL,
  last_verified_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (source_url, target_path)
);

CREATE TABLE IF NOT EXISTS public.seo_authority_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_name text NOT NULL,
  source_url text NOT NULL UNIQUE,
  topic text NOT NULL DEFAULT 'General Statutory Reference',
  publication_date date,
  category text NOT NULL CHECK (category IN ('india_code', 'maharashtra_govt', 'ecourts', 'bombay_high_court', 'district_judiciary', 'land_records', 'bar_council')),
  jurisdiction text NOT NULL DEFAULT 'Maharashtra',
  non_endorsement_notice text NOT NULL DEFAULT 'No official affiliation or endorsement implied.',
  verification_note text NOT NULL DEFAULT '',
  verified_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.seo_reputation_risks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  risk_key text NOT NULL UNIQUE,
  risk_type text NOT NULL CHECK (risk_type IN ('informational', 'correction_required', 'verification_required', 'potential_impersonation', 'potentially_harmful', 'false_positive')),
  severity text NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low')),
  description text NOT NULL,
  evidence_url text,
  verification_status text NOT NULL DEFAULT 'unverified_observation'
    CHECK (verification_status IN ('unverified_observation', 'verified_issue', 'dismissed_false_positive', 'mitigated')),
  detected_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  last_verified_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.seo_external_change_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_or_listing text NOT NULL,
  event_type text NOT NULL DEFAULT 'content_change' CHECK (event_type IN ('content_change', 'broken_link', 'removed_mention', 'directory_update', 'source_freshness')),
  change_summary text NOT NULL,
  detected_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  acknowledged_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.seo_authority_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_key text NOT NULL UNIQUE,
  platform_name text NOT NULL,
  category text NOT NULL,
  rationale text NOT NULL,
  ethical_check_passed boolean NOT NULL DEFAULT true,
  priority_score integer NOT NULL DEFAULT 50 CHECK (priority_score >= 0 AND priority_score <= 100),
  status text NOT NULL DEFAULT 'identified' CHECK (status IN ('identified', 'queued_for_action', 'completed', 'dismissed')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.seo_external_review_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action_code text NOT NULL UNIQUE,
  action_type text NOT NULL CHECK (action_type IN ('nap_correction', 'profile_update', 'toxic_link_review', 'citation_verification', 'bar_listing_submission')),
  platform_or_url text NOT NULL,
  proposed_instruction text NOT NULL,
  before_value text NOT NULL DEFAULT '',
  after_value text NOT NULL DEFAULT '',
  evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
  compliance_status text NOT NULL DEFAULT 'pending_review' CHECK (compliance_status IN ('pending_review', 'compliant', 'blocked')),
  workflow_state text NOT NULL DEFAULT 'detected' CHECK (
    workflow_state IN (
      'detected',
      'unverified',
      'verified',
      'review_required',
      'correction_recommended',
      'awaiting_approval',
      'approved',
      'rejected',
      'action_completed',
      'monitoring'
    )
  ),
  compliance_notes text NOT NULL DEFAULT '',
  action_history jsonb NOT NULL DEFAULT '[]'::jsonb,
  approved_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- Strict RLS on all Phase 5 Digital Authority tables (server service_role only)
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'seo_entity_canonical_nodes',
    'seo_entity_canonical_edges',
    'seo_brand_mentions',
    'seo_nap_listings',
    'seo_backlinks',
    'seo_authority_sources',
    'seo_reputation_risks',
    'seo_external_change_events',
    'seo_authority_opportunities',
    'seo_external_review_actions'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated', t);
    EXECUTE format('GRANT ALL ON TABLE public.%I TO service_role', t);
  END LOOP;
END;
$$;
