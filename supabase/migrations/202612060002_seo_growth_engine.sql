-- Phase 4: Autonomous SEO Growth & Optimization Engine (Additive Schema)
-- Depends on: 202612060001_seo_command_center.sql
-- Strictly isolated from client enquiry / consent PII tables.

CREATE TABLE IF NOT EXISTS public.seo_source_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical_path text NOT NULL,
  source_title text NOT NULL,
  source_url text NOT NULL,
  authority_tier text NOT NULL CHECK (authority_tier IN ('statutory', 'supreme_court', 'high_court', 'govt_portal', 'gazette')),
  verification_note text NOT NULL DEFAULT '',
  verified_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  verified_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  expiry_review_at timestamptz,
  status text NOT NULL DEFAULT 'verified' CHECK (status IN ('verified', 'needs_recheck', 'expired')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (canonical_path, source_url)
);

CREATE INDEX IF NOT EXISTS seo_source_verifications_path_idx
  ON public.seo_source_verifications (canonical_path, status);

CREATE TABLE IF NOT EXISTS public.seo_link_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_path text NOT NULL,
  target_path text NOT NULL,
  locale text NOT NULL CHECK (locale IN ('en', 'mr')),
  anchor_text text NOT NULL,
  rationale text NOT NULL,
  priority_score integer NOT NULL DEFAULT 0 CHECK (priority_score >= 0 AND priority_score <= 100),
  status text NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'approved', 'applied', 'dismissed')),
  reviewed_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (source_path, target_path, anchor_text)
);

CREATE INDEX IF NOT EXISTS seo_link_recs_status_score_idx
  ON public.seo_link_recommendations (status, priority_score DESC);

CREATE TABLE IF NOT EXISTS public.seo_competitor_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  domain text NOT NULL UNIQUE,
  display_name text NOT NULL,
  region_scope text NOT NULL DEFAULT 'Maharashtra',
  tracking_enabled boolean NOT NULL DEFAULT true,
  added_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.seo_competitor_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competitor_id uuid NOT NULL REFERENCES public.seo_competitor_sites(id) ON DELETE CASCADE,
  observed_date date NOT NULL,
  query_text text NOT NULL,
  observed_url text NOT NULL,
  position integer CHECK (position >= 1),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (competitor_id, observed_date, query_text, observed_url)
);

CREATE INDEX IF NOT EXISTS seo_competitor_obs_date_idx
  ON public.seo_competitor_observations (competitor_id, observed_date DESC);

CREATE TABLE IF NOT EXISTS public.seo_recommendation_diffs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  diff_code text NOT NULL UNIQUE,
  rec_code text REFERENCES public.seo_optimization_recommendations(rec_code) ON DELETE SET NULL,
  canonical_path text NOT NULL,
  locale text NOT NULL CHECK (locale IN ('en', 'mr')),
  target_field text NOT NULL CHECK (target_field IN ('meta_title', 'meta_description', 'h1_subheading', 'faq_answer', 'internal_links', 'schema_facts')),
  before_content text NOT NULL,
  after_content text NOT NULL,
  opportunity_score integer NOT NULL DEFAULT 0 CHECK (opportunity_score >= 0 AND opportunity_score <= 100),
  score_breakdown jsonb NOT NULL DEFAULT '{}'::jsonb,
  workflow_state text NOT NULL DEFAULT 'draft' CHECK (
    workflow_state IN (
      'draft',
      'compliance_screening',
      'compliance_blocked',
      'pending_review',
      'approved',
      'rejected',
      'scheduled',
      'published',
      'measuring',
      'completed',
      'rolled_back'
    )
  ),
  compliance_notes text NOT NULL DEFAULT '',
  proposed_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  approved_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  approved_at timestamptz,
  published_at timestamptz,
  rolled_back_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS seo_rec_diffs_state_score_idx
  ON public.seo_recommendation_diffs (workflow_state, opportunity_score DESC);

CREATE TABLE IF NOT EXISTS public.seo_change_publications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  diff_id uuid NOT NULL REFERENCES public.seo_recommendation_diffs(id) ON DELETE CASCADE,
  publication_mode text NOT NULL CHECK (publication_mode IN ('patch_manifest', 'pr_export', 'controlled_registry')),
  published_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  published_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  bundle_reference text NOT NULL,
  verification_status text NOT NULL DEFAULT 'pending_deploy' CHECK (verification_status IN ('pending_deploy', 'verified', 'reverted')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.seo_rollback_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  diff_id uuid NOT NULL REFERENCES public.seo_recommendation_diffs(id) ON DELETE CASCADE,
  snapshot_payload jsonb NOT NULL,
  created_before_publish_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  restored_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  restored_at timestamptz,
  restore_reason text
);

CREATE TABLE IF NOT EXISTS public.seo_impact_measurements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  diff_id uuid NOT NULL REFERENCES public.seo_recommendation_diffs(id) ON DELETE CASCADE,
  window_days integer NOT NULL CHECK (window_days IN (7, 14, 28)),
  baseline_clicks integer,
  baseline_impressions integer,
  baseline_position numeric(8,3),
  post_clicks integer,
  post_impressions integer,
  post_position numeric(8,3),
  measurement_status text NOT NULL DEFAULT 'unmeasured_pending_provider'
    CHECK (measurement_status IN ('unmeasured_pending_provider', 'measured', 'inconclusive')),
  learning_outcome text NOT NULL DEFAULT 'pending'
    CHECK (learning_outcome IN ('pending', 'positive', 'neutral', 'negative')),
  notes text NOT NULL DEFAULT '',
  measured_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (diff_id, window_days)
);

-- Strict RLS on all Phase 4 Growth Engine tables (server service_role only)
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'seo_source_verifications',
    'seo_link_recommendations',
    'seo_competitor_sites',
    'seo_competitor_observations',
    'seo_recommendation_diffs',
    'seo_change_publications',
    'seo_rollback_snapshots',
    'seo_impact_measurements'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated', t);
    EXECUTE format('GRANT ALL ON TABLE public.%I TO service_role', t);
  END LOOP;
END;
$$;
