-- Phase 17: Bilingual Draft Workflow & Legal Finding Adjudication Persistence (`P16-WFL-002`)
-- Depends on: 202612060001_seo_command_center.sql, 202612070001_search_research_expansion.sql
-- Additive, non-destructive schema strictly isolated from public/client PII tables.
-- Local-only migration file in Phase 17: DO NOT execute against production Supabase without explicit Owner authorization.

CREATE TABLE IF NOT EXISTS public.seo_bilingual_draft_workflows (
  target_id text PRIMARY KEY,
  target_kind text NOT NULL CHECK (target_kind IN ('draft_topic', 'expand_blueprint')),
  current_state text NOT NULL DEFAULT 'DRAFT' CHECK (
    current_state IN (
      'DRAFT',
      'READY_FOR_ADVOCATE_REVIEW',
      'ADVOCATE_REVIEW_IN_PROGRESS',
      'ADVOCATE_CHANGES_REQUIRED',
      'ADVOCATE_APPROVED',
      'OWNER_REVIEW_PENDING',
      'OWNER_CHANGES_REQUIRED',
      'OWNER_APPROVED',
      'READY_FOR_PUBLICATION',
      'PUBLISHED',
      'REJECTED'
    )
  ),
  workflow_version integer NOT NULL DEFAULT 1 CHECK (workflow_version >= 1),
  version_reviewed text NOT NULL,
  content_hash text NOT NULL,
  author_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  is_public_indexable boolean NOT NULL DEFAULT false CHECK (
    is_public_indexable = false OR current_state = 'PUBLISHED'
  ),
  in_sitemap boolean NOT NULL DEFAULT false CHECK (
    in_sitemap = false OR current_state = 'PUBLISHED'
  ),
  advocate_approval jsonb,
  owner_approval jsonb,
  preconditions jsonb NOT NULL DEFAULT '{}'::jsonb,
  changes_requested_log jsonb NOT NULL DEFAULT '[]'::jsonb,
  revision_history jsonb NOT NULL DEFAULT '[]'::jsonb,
  processed_request_ids text[] NOT NULL DEFAULT ARRAY[]::text[],
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS seo_bilingual_draft_workflows_state_idx
  ON public.seo_bilingual_draft_workflows (current_state, updated_at DESC);

CREATE TABLE IF NOT EXISTS public.seo_legal_finding_adjudications (
  finding_id text PRIMARY KEY,
  target_id text NOT NULL REFERENCES public.seo_bilingual_draft_workflows(target_id) ON DELETE CASCADE,
  category text NOT NULL,
  severity text NOT NULL,
  affected_sections_en text NOT NULL,
  affected_sections_mr text NOT NULL,
  statutory_source text NOT NULL,
  source_verification_status text NOT NULL,
  existing_wording text NOT NULL,
  proposed_wording text NOT NULL,
  content_hash_reviewed text NOT NULL,
  adjudication_version integer NOT NULL DEFAULT 1 CHECK (adjudication_version >= 1),
  advocate_decision text NOT NULL DEFAULT 'PENDING' CHECK (
    advocate_decision IN ('PENDING', 'APPROVED', 'REJECTED', 'REVISION_REQUIRED')
  ),
  advocate_reviewer_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  advocate_reviewer_email text,
  advocate_decided_at timestamptz,
  approved_wording_en text,
  approved_wording_mr text,
  advocate_rationale text,
  owner_decision text NOT NULL DEFAULT 'PENDING' CHECK (
    owner_decision IN ('PENDING', 'APPROVED', 'REJECTED', 'REVISION_REQUIRED')
  ),
  owner_reviewer_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  owner_reviewer_email text,
  owner_decided_at timestamptz,
  owner_rationale text,
  final_remediation_status text NOT NULL DEFAULT 'OPEN_FOR_ADVOCATE_REVIEW' CHECK (
    final_remediation_status IN (
      'OPEN_FOR_ADVOCATE_REVIEW',
      'APPROVED_PENDING_OWNER',
      'OWNER_APPROVED_READY_FOR_REMEDIATION',
      'REMEDIATION_APPLIED',
      'REVISION_REQUIRED',
      'REJECTED'
    )
  ),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT seo_finding_distinct_advocate_owner_chk CHECK (
    advocate_reviewer_user_id IS NULL
    OR owner_reviewer_user_id IS NULL
    OR advocate_reviewer_user_id <> owner_reviewer_user_id
  ),
  CONSTRAINT seo_finding_owner_requires_advocate_chk CHECK (
    owner_decision <> 'APPROVED' OR advocate_decision = 'APPROVED'
  )
);

CREATE INDEX IF NOT EXISTS seo_legal_finding_target_idx
  ON public.seo_legal_finding_adjudications (target_id, advocate_decision, owner_decision);

CREATE TABLE IF NOT EXISTS public.seo_legal_finding_adjudication_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  finding_id text NOT NULL REFERENCES public.seo_legal_finding_adjudications(finding_id) ON DELETE RESTRICT,
  target_id text NOT NULL,
  actor_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  actor_email text NOT NULL,
  actor_role text NOT NULL,
  review_lane text NOT NULL CHECK (review_lane IN ('advocate', 'owner')),
  previous_decision text NOT NULL,
  new_decision text NOT NULL CHECK (new_decision IN ('PENDING', 'APPROVED', 'REJECTED', 'REVISION_REQUIRED')),
  content_hash_reviewed text NOT NULL,
  approved_wording_en text,
  approved_wording_mr text,
  decision_reason text NOT NULL,
  request_id text NOT NULL UNIQUE,
  decided_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS seo_legal_finding_history_idx
  ON public.seo_legal_finding_adjudication_history (finding_id, decided_at DESC);

CREATE OR REPLACE FUNCTION public.prevent_finding_adjudication_history_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'seo_legal_finding_adjudication_history is append-only and immutable';
END;
$$;

DROP TRIGGER IF EXISTS trg_finding_adjudication_history_immutable
  ON public.seo_legal_finding_adjudication_history;
CREATE TRIGGER trg_finding_adjudication_history_immutable
  BEFORE UPDATE OR DELETE ON public.seo_legal_finding_adjudication_history
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_finding_adjudication_history_mutation();

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'seo_bilingual_draft_workflows',
    'seo_legal_finding_adjudications',
    'seo_legal_finding_adjudication_history'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated', t);
    EXECUTE format('GRANT ALL ON TABLE public.%I TO service_role', t);
  END LOOP;
END;
$$;

-- Rollback Guidance (if pre-publication removal is ever explicitly authorized):
-- DROP TRIGGER IF EXISTS trg_finding_adjudication_history_immutable ON public.seo_legal_finding_adjudication_history;
-- DROP FUNCTION IF EXISTS public.prevent_finding_adjudication_history_mutation();
-- DROP TABLE IF EXISTS public.seo_legal_finding_adjudication_history;
-- DROP TABLE IF EXISTS public.seo_legal_finding_adjudications;
-- DROP TABLE IF EXISTS public.seo_bilingual_draft_workflows;
