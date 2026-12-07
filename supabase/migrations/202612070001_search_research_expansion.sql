-- Stage 10: Search Research Workbook Import & Controlled Expansion Persistence (Additive Migration)
-- Depends on: 202612060001_seo_command_center.sql
-- Strictly isolated from clients, enquiries, and consent_events PII tables.

CREATE TABLE IF NOT EXISTS public.seo_research_import_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_key text NOT NULL UNIQUE,
  source_file text NOT NULL,
  source_checksum text NOT NULL UNIQUE,
  keywords_count integer NOT NULL CHECK (keywords_count >= 0),
  locations_count integer NOT NULL CHECK (locations_count >= 0),
  page_combos_count integer NOT NULL CHECK (page_combos_count >= 0),
  page_patterns_count integer NOT NULL CHECK (page_patterns_count >= 0),
  notes_count integer NOT NULL CHECK (notes_count >= 0),
  audit_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  imported_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  imported_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.seo_research_location_reconciliations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES public.seo_research_import_batches(id) ON DELETE CASCADE,
  row_number integer NOT NULL,
  source_index integer NOT NULL,
  district text NOT NULL,
  taluka text NOT NULL,
  city_or_area text NOT NULL,
  location_type text NOT NULL,
  focus_tier text NOT NULL,
  raw_local_court text,
  reconciliation_status text NOT NULL CHECK (
    reconciliation_status IN (
      'existing_canonical_match',
      'spelling_variant_canonical_match',
      'taluka_hq_synonym_match',
      'primary_office_hq_within_taluka',
      'sub_taluka_or_urban_area_unapproved'
    )
  ),
  matched_canonical_slug text,
  taluka_mismatch boolean NOT NULL DEFAULT false,
  court_verification_status text NOT NULL CHECK (
    court_verification_status IN ('missing_unverified', 'requires_verification')
  ),
  public_expansion_action text NOT NULL CHECK (
    public_expansion_action IN ('RETAIN_CANONICAL_ONLY', 'RETAIN_OFFICE_AND_TALUKA', 'DO_NOT_AUTO_ADD')
  ),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (batch_id, row_number)
);

CREATE INDEX IF NOT EXISTS seo_research_loc_recon_status_idx
  ON public.seo_research_location_reconciliations (reconciliation_status, district);

CREATE TABLE IF NOT EXISTS public.seo_research_keyword_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES public.seo_research_import_batches(id) ON DELETE CASCADE,
  row_number integer NOT NULL,
  source_index integer NOT NULL,
  raw_category text NOT NULL,
  raw_keyword text NOT NULL,
  normalized_keyword text NOT NULL,
  detected_language_bucket text NOT NULL,
  is_duplicate boolean NOT NULL DEFAULT false,
  has_placeholder boolean NOT NULL DEFAULT false,
  is_spelling_variant boolean NOT NULL DEFAULT false,
  compliance_flag text NOT NULL,
  cluster_id text NOT NULL,
  target_url text NOT NULL,
  current_page_coverage text NOT NULL,
  search_volume integer, -- Strictly NULL unless sourced from verified provider
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (batch_id, row_number)
);

CREATE INDEX IF NOT EXISTS seo_research_kw_cluster_idx
  ON public.seo_research_keyword_records (cluster_id, compliance_flag);

CREATE TABLE IF NOT EXISTS public.seo_expansion_opportunities (
  cluster_id text PRIMARY KEY,
  batch_id uuid REFERENCES public.seo_research_import_batches(id) ON DELETE SET NULL,
  priority_order integer NOT NULL CHECK (priority_order >= 1),
  cluster_name text NOT NULL,
  practice_slug text NOT NULL,
  decision text NOT NULL CHECK (
    decision IN ('CREATE', 'EXPAND', 'MERGE', 'REJECT', 'HOLD FOR LEGAL REVIEW')
  ),
  release_status text NOT NULL CHECK (
    release_status IN (
      'DRAFT_AWAITING_APPROVAL',
      'APPROVED_FOR_AUTHORING',
      'EXPAND_EXISTING_TARGET',
      'MERGED_INTO_CANONICAL',
      'REJECTED_DO_NOT_CREATE',
      'HOLD_FOR_LEGAL_REVIEW'
    )
  ),
  proposed_draft_path_en text,
  proposed_draft_path_mr text,
  target_canonical_urls jsonb NOT NULL DEFAULT '[]'::jsonb,
  content_prepared boolean NOT NULL DEFAULT false,
  legal_sources_verified boolean NOT NULL DEFAULT false,
  advocate_scope_confirmed boolean NOT NULL DEFAULT false,
  bilingual_review_passed boolean NOT NULL DEFAULT false,
  cannibalization_check_passed boolean NOT NULL DEFAULT false,
  compliance_approved boolean NOT NULL DEFAULT false,
  review_notes text NOT NULL DEFAULT '',
  reviewed_by_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  reviewed_by_email text,
  reviewed_at timestamptz,
  approval_history jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- Strict server-only RLS matching Command Center security posture
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'seo_research_import_batches',
    'seo_research_location_reconciliations',
    'seo_research_keyword_records',
    'seo_expansion_opportunities'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated', t);
    EXECUTE format('GRANT ALL ON TABLE public.%I TO service_role', t);
  END LOOP;
END;
$$;
