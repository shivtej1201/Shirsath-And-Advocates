-- SEO Intelligence & Ranking Command Center (Stages 1-11 Schema)
-- Strictly isolated from enquiry/consent PII tables (clients, enquiries, consent_events).
-- Access is restricted to server-side service_role only via RLS revocation.

CREATE TABLE IF NOT EXISTS public.seo_admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid UNIQUE,
  email text NOT NULL UNIQUE CHECK (email = lower(trim(email))),
  display_name text,
  role text NOT NULL CHECK (role IN ('owner', 'admin', 'analyst', 'reviewer')),
  active boolean NOT NULL DEFAULT true,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.seo_search_providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE CHECK (code IN ('google_search_console', 'bing_webmaster', 'geo_manual')),
  display_name text NOT NULL,
  capabilities jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

INSERT INTO public.seo_search_providers (code, display_name, capabilities)
VALUES
  (
    'google_search_console',
    'Google Search Console',
    '{"oauth2":true,"searchAnalytics":true,"urlInspection":true,"dailyInspectionLimit":2000}'::jsonb
  ),
  (
    'bing_webmaster',
    'Bing Webmaster Tools',
    '{"apiKey":true,"queryStats":true,"pageStats":true,"crawlStats":true,"urlInfo":true}'::jsonb
  ),
  (
    'geo_manual',
    'GEO / AI Search Manual Observation',
    '{"manualCitationEvidence":true,"automatedScraping":false}'::jsonb
  )
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.seo_provider_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_code text NOT NULL UNIQUE REFERENCES public.seo_search_providers(code) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'not_configured'
    CHECK (status IN ('not_configured', 'pending', 'connected', 'error', 'disconnected')),
  encrypted_credentials text,
  key_version text NOT NULL DEFAULT 'v1',
  token_expires_at timestamptz,
  scopes text[] NOT NULL DEFAULT ARRAY[]::text[],
  connected_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  last_verified_at timestamptz,
  last_error_code text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.seo_search_properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id uuid NOT NULL REFERENCES public.seo_provider_connections(id) ON DELETE CASCADE,
  provider_code text NOT NULL REFERENCES public.seo_search_providers(code) ON DELETE RESTRICT,
  property_uri text NOT NULL,
  verification_state text NOT NULL DEFAULT 'pending',
  is_primary boolean NOT NULL DEFAULT false,
  daily_inspection_quota integer NOT NULL DEFAULT 200 CHECK (daily_inspection_quota >= 0 AND daily_inspection_quota <= 2000),
  last_synced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (provider_code, property_uri)
);

CREATE TABLE IF NOT EXISTS public.seo_page_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical_path text NOT NULL UNIQUE,
  canonical_url text NOT NULL,
  locale text NOT NULL CHECK (locale IN ('en', 'mr')),
  page_type text NOT NULL,
  district_slug text,
  practice_slug text,
  location_slug text,
  advocate_id text,
  title text NOT NULL,
  meta_description text NOT NULL,
  h1 text NOT NULL,
  indexability_status text NOT NULL,
  word_count integer NOT NULL DEFAULT 0 CHECK (word_count >= 0),
  schema_types text[] NOT NULL DEFAULT ARRAY[]::text[],
  inbound_links_count integer NOT NULL DEFAULT 0 CHECK (inbound_links_count >= 0),
  outbound_links_count integer NOT NULL DEFAULT 0 CHECK (outbound_links_count >= 0),
  health_score integer NOT NULL DEFAULT 0 CHECK (health_score >= 0 AND health_score <= 100),
  health_breakdown jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_audited_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS seo_page_inventory_locale_type_idx
  ON public.seo_page_inventory (locale, page_type);

CREATE INDEX IF NOT EXISTS seo_page_inventory_district_practice_idx
  ON public.seo_page_inventory (district_slug, practice_slug);

CREATE TABLE IF NOT EXISTS public.seo_query_registry (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query_text text NOT NULL,
  normalized_query text NOT NULL,
  locale text NOT NULL CHECK (locale IN ('en', 'mr')),
  search_intent text NOT NULL,
  brand_class text NOT NULL CHECK (brand_class IN ('brand', 'non_brand')),
  district_slug text,
  practice_slug text,
  target_page_id uuid REFERENCES public.seo_page_inventory(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (normalized_query, locale)
);

CREATE TABLE IF NOT EXISTS public.seo_page_keyword_mappings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id uuid NOT NULL REFERENCES public.seo_page_inventory(id) ON DELETE CASCADE,
  query_id uuid NOT NULL REFERENCES public.seo_query_registry(id) ON DELETE CASCADE,
  mapping_role text NOT NULL CHECK (mapping_role IN ('primary', 'secondary', 'observed')),
  confidence numeric(5,4) NOT NULL DEFAULT 0.8000 CHECK (confidence >= 0 AND confidence <= 1),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (page_id, query_id)
);

CREATE TABLE IF NOT EXISTS public.seo_search_query_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_code text NOT NULL CHECK (provider_code IN ('google_search_console', 'bing_webmaster')),
  property_id uuid NOT NULL REFERENCES public.seo_search_properties(id) ON DELETE CASCADE,
  observed_date date NOT NULL,
  query_text text NOT NULL,
  canonical_path text NOT NULL,
  page_id uuid REFERENCES public.seo_page_inventory(id) ON DELETE SET NULL,
  country text NOT NULL DEFAULT 'ind',
  device text NOT NULL DEFAULT 'all',
  search_appearance text NOT NULL DEFAULT 'standard',
  clicks integer NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  impressions integer NOT NULL DEFAULT 0 CHECK (impressions >= 0),
  ctr numeric(8,6) NOT NULL DEFAULT 0 CHECK (ctr >= 0 AND ctr <= 1),
  position numeric(8,3) NOT NULL DEFAULT 0 CHECK (position >= 0),
  imported_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (provider_code, property_id, observed_date, query_text, canonical_path, country, device, search_appearance)
);

CREATE INDEX IF NOT EXISTS seo_search_query_obs_date_provider_idx
  ON public.seo_search_query_observations (provider_code, observed_date DESC);

CREATE INDEX IF NOT EXISTS seo_search_query_obs_path_idx
  ON public.seo_search_query_observations (canonical_path, observed_date DESC);

CREATE TABLE IF NOT EXISTS public.seo_page_performance_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_code text NOT NULL CHECK (provider_code IN ('google_search_console', 'bing_webmaster')),
  property_id uuid NOT NULL REFERENCES public.seo_search_properties(id) ON DELETE CASCADE,
  observed_date date NOT NULL,
  canonical_path text NOT NULL,
  page_id uuid REFERENCES public.seo_page_inventory(id) ON DELETE SET NULL,
  clicks integer NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  impressions integer NOT NULL DEFAULT 0 CHECK (impressions >= 0),
  ctr numeric(8,6) NOT NULL DEFAULT 0 CHECK (ctr >= 0 AND ctr <= 1),
  position numeric(8,3) NOT NULL DEFAULT 0 CHECK (position >= 0),
  imported_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (provider_code, property_id, observed_date, canonical_path)
);

CREATE INDEX IF NOT EXISTS seo_page_perf_obs_date_provider_idx
  ON public.seo_page_performance_observations (provider_code, observed_date DESC);

CREATE TABLE IF NOT EXISTS public.seo_url_inspection_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.seo_search_properties(id) ON DELETE CASCADE,
  page_id uuid REFERENCES public.seo_page_inventory(id) ON DELETE SET NULL,
  canonical_path text NOT NULL,
  inspected_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  verdict text NOT NULL,
  coverage_state text NOT NULL,
  indexing_state text NOT NULL,
  last_crawl_time timestamptz,
  google_canonical text,
  user_canonical text,
  robots_txt_state text,
  mobile_usability_verdict text,
  quota_batch_id text NOT NULL
);

CREATE INDEX IF NOT EXISTS seo_url_inspection_path_time_idx
  ON public.seo_url_inspection_records (canonical_path, inspected_at DESC);

CREATE TABLE IF NOT EXISTS public.seo_ranking_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_code text NOT NULL CHECK (provider_code IN ('google_search_console', 'bing_webmaster')),
  snapshot_date date NOT NULL,
  query_id uuid NOT NULL REFERENCES public.seo_query_registry(id) ON DELETE CASCADE,
  canonical_path text NOT NULL,
  bucket text NOT NULL
    CHECK (bucket IN ('pos_1_3', 'pos_4_10', 'pos_11_20', 'pos_21_50', 'pos_51_100', 'beyond_100', 'not_observed')),
  latest_position numeric(8,3),
  previous_position numeric(8,3),
  position_change numeric(8,3),
  impressions integer NOT NULL DEFAULT 0 CHECK (impressions >= 0),
  clicks integer NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  ctr numeric(8,6) NOT NULL DEFAULT 0 CHECK (ctr >= 0 AND ctr <= 1),
  movement_status text NOT NULL
    CHECK (movement_status IN ('gained', 'declined', 'unchanged', 'new', 'not_observed')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (provider_code, snapshot_date, query_id, canonical_path)
);

CREATE INDEX IF NOT EXISTS seo_ranking_snapshots_date_bucket_idx
  ON public.seo_ranking_snapshots (provider_code, snapshot_date DESC, bucket);

CREATE TABLE IF NOT EXISTS public.seo_technical_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_key text NOT NULL,
  issue_type text NOT NULL,
  severity text NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low')),
  status text NOT NULL CHECK (status IN ('open', 'resolved', 'reopened')),
  affected_path text NOT NULL,
  evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
  first_detected_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  last_detected_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  resolved_at timestamptz,
  reopened_at timestamptz,
  UNIQUE (issue_key, affected_path)
);

CREATE TABLE IF NOT EXISTS public.seo_cannibalization_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_code text NOT NULL CHECK (provider_code IN ('google_search_console', 'bing_webmaster')),
  query_text text NOT NULL,
  locale text NOT NULL CHECK (locale IN ('en', 'mr')),
  competing_paths jsonb NOT NULL DEFAULT '[]'::jsonb,
  click_distribution jsonb NOT NULL DEFAULT '{}'::jsonb,
  impression_distribution jsonb NOT NULL DEFAULT '{}'::jsonb,
  intent_overlap_score numeric(5,4) NOT NULL DEFAULT 0 CHECK (intent_overlap_score >= 0 AND intent_overlap_score <= 1),
  recommended_action text NOT NULL,
  confidence numeric(5,4) NOT NULL DEFAULT 0 CHECK (confidence >= 0 AND confidence <= 1),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'dismissed', 'resolved')),
  detected_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (provider_code, query_text, locale)
);

CREATE TABLE IF NOT EXISTS public.seo_content_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_key text NOT NULL UNIQUE,
  source text NOT NULL CHECK (source IN ('gsc', 'bing', 'geo_benchmark', 'audit')),
  opportunity_type text NOT NULL,
  target_path text NOT NULL,
  query_text text,
  locale text NOT NULL CHECK (locale IN ('en', 'mr')),
  district_slug text,
  practice_slug text,
  priority_score integer NOT NULL DEFAULT 0 CHECK (priority_score >= 0 AND priority_score <= 100),
  evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'queued', 'dismissed', 'resolved')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.seo_optimization_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rec_code text NOT NULL UNIQUE,
  affected_path text NOT NULL,
  category text NOT NULL,
  query_or_issue text NOT NULL,
  current_state text NOT NULL,
  recommended_change text NOT NULL,
  evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
  priority text NOT NULL CHECK (priority IN ('critical', 'high', 'medium', 'low')),
  confidence numeric(5,4) NOT NULL DEFAULT 0 CHECK (confidence >= 0 AND confidence <= 1),
  effort text NOT NULL CHECK (effort IN ('low', 'medium', 'high')),
  expected_hypothesis text NOT NULL,
  compliance_status text NOT NULL DEFAULT 'pending_review'
    CHECK (compliance_status IN ('pending_review', 'compliant', 'requires_legal_approval', 'blocked')),
  approval_status text NOT NULL DEFAULT 'pending_approval'
    CHECK (approval_status IN ('pending_approval', 'approved', 'rejected')),
  approved_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  approved_at timestamptz,
  implementation_status text NOT NULL DEFAULT 'open'
    CHECK (implementation_status IN ('open', 'in_progress', 'implemented', 'verified', 'dismissed')),
  verification_result jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.seo_ai_visibility_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  benchmark_query_id text NOT NULL,
  provider text NOT NULL
    CHECK (provider IN ('google_ai_overviews', 'chatgpt_search', 'perplexity', 'gemini', 'claude', 'manual_web_search')),
  observed_date date NOT NULL,
  result_url text,
  cited_source_url text,
  firm_mentioned boolean NOT NULL DEFAULT false,
  advocate_mentioned boolean NOT NULL DEFAULT false,
  website_cited boolean NOT NULL DEFAULT false,
  citation_position integer,
  visibility_stage text NOT NULL
    CHECK (visibility_stage IN ('crawl_accessible', 'ssr_retrieval_ready', 'ai_mention', 'ai_citation', 'verified_referral')),
  evidence_note text,
  verification_status text NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified', 'verified', 'disputed')),
  verified_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS seo_ai_vis_query_date_idx
  ON public.seo_ai_visibility_observations (benchmark_query_id, observed_date DESC);

CREATE TABLE IF NOT EXISTS public.seo_worker_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_name text NOT NULL,
  trigger_source text NOT NULL CHECK (trigger_source IN ('manual', 'cron')),
  status text NOT NULL CHECK (status IN ('queued', 'running', 'completed', 'failed', 'cancelled')),
  idempotency_key text NOT NULL UNIQUE,
  checkpoint jsonb NOT NULL DEFAULT '{}'::jsonb,
  progress_pct integer NOT NULL DEFAULT 0 CHECK (progress_pct >= 0 AND progress_pct <= 100),
  rows_processed integer NOT NULL DEFAULT 0 CHECK (rows_processed >= 0),
  retry_count integer NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
  error_code text,
  error_message text,
  started_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS seo_worker_runs_job_started_idx
  ON public.seo_worker_runs (job_name, started_at DESC);

CREATE TABLE IF NOT EXISTS public.seo_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  request_id text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS seo_audit_logs_created_idx
  ON public.seo_audit_logs (created_at DESC);

CREATE OR REPLACE FUNCTION public.prevent_seo_audit_log_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'seo_audit_logs records are append-only and immutable';
END;
$$;

DROP TRIGGER IF EXISTS trg_seo_audit_logs_immutable ON public.seo_audit_logs;
CREATE TRIGGER trg_seo_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.seo_audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_seo_audit_log_mutation();

-- Strict RLS on all Command Center tables (server service_role only)
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'seo_admin_users',
    'seo_search_providers',
    'seo_provider_connections',
    'seo_search_properties',
    'seo_page_inventory',
    'seo_query_registry',
    'seo_page_keyword_mappings',
    'seo_search_query_observations',
    'seo_page_performance_observations',
    'seo_url_inspection_records',
    'seo_ranking_snapshots',
    'seo_technical_issues',
    'seo_cannibalization_groups',
    'seo_content_opportunities',
    'seo_optimization_recommendations',
    'seo_ai_visibility_observations',
    'seo_worker_runs',
    'seo_audit_logs'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated', t);
    EXECUTE format('GRANT ALL ON TABLE public.%I TO service_role', t);
  END LOOP;
END;
$$;
