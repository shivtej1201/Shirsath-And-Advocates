-- Phase 18: Atomic Adjudication Transactions, Row Locks, and Immutable Workflow History
-- Depends on: 202612060001_seo_command_center.sql, 202612080001_bilingual_adjudication_and_workflow.sql
-- Additive, non-destructive migration validated against disposable PostgreSQL 19.
-- DO NOT execute against production Supabase without explicit Owner authorization.

-- Harden Phase 17 trigger helper execution scope
REVOKE ALL ON FUNCTION public.prevent_finding_adjudication_history_mutation()
  FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.seo_bilingual_workflow_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_id text NOT NULL REFERENCES public.seo_bilingual_draft_workflows(target_id) ON DELETE RESTRICT,
  actor_user_id uuid REFERENCES public.seo_admin_users(id) ON DELETE SET NULL,
  actor_email text NOT NULL,
  actor_role text NOT NULL,
  from_state text NOT NULL,
  to_state text NOT NULL CHECK (
    to_state IN (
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
  workflow_version_after integer NOT NULL CHECK (workflow_version_after >= 1),
  version_reviewed text NOT NULL,
  content_hash_reviewed text NOT NULL,
  comments text NOT NULL,
  changes_requested jsonb NOT NULL DEFAULT '[]'::jsonb,
  request_id text NOT NULL UNIQUE,
  decided_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS seo_bilingual_workflow_history_target_idx
  ON public.seo_bilingual_workflow_history (target_id, decided_at DESC);

CREATE OR REPLACE FUNCTION public.prevent_bilingual_workflow_history_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'seo_bilingual_workflow_history is append-only and immutable';
END;
$$;

DROP TRIGGER IF EXISTS trg_bilingual_workflow_history_immutable
  ON public.seo_bilingual_workflow_history;
CREATE TRIGGER trg_bilingual_workflow_history_immutable
  BEFORE UPDATE OR DELETE ON public.seo_bilingual_workflow_history
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_bilingual_workflow_history_mutation();

ALTER TABLE public.seo_bilingual_workflow_history ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.seo_bilingual_workflow_history FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.seo_bilingual_workflow_history TO service_role;

CREATE OR REPLACE FUNCTION public.rpc_adjudicate_legal_finding(
  p_finding_id text,
  p_target_id text,
  p_category text,
  p_severity text,
  p_affected_sections_en text,
  p_affected_sections_mr text,
  p_statutory_source text,
  p_source_verification_status text,
  p_existing_wording text,
  p_proposed_wording text,
  p_reviewed_content_hash text,
  p_current_content_hash text,
  p_expected_version integer,
  p_review_lane text,
  p_decision text,
  p_actor_user_id uuid,
  p_approved_wording_en text,
  p_approved_wording_mr text,
  p_decision_reason text,
  p_request_id text
)
RETURNS TABLE (
  finding_id text,
  target_id text,
  adjudication_version integer,
  advocate_decision text,
  advocate_reviewer_user_id uuid,
  advocate_reviewer_email text,
  advocate_decided_at timestamptz,
  approved_wording_en text,
  approved_wording_mr text,
  advocate_rationale text,
  owner_decision text,
  owner_reviewer_user_id uuid,
  owner_reviewer_email text,
  owner_decided_at timestamptz,
  owner_rationale text,
  final_remediation_status text,
  content_hash_reviewed text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
#variable_conflict use_column
DECLARE
  v_actor record;
  v_wf record;
  v_existing record;
  v_now timestamptz := timezone('utc', now());
  v_prev_decision text;
  v_next_adv_decision text;
  v_next_adv_user uuid;
  v_next_adv_email text;
  v_next_adv_at timestamptz;
  v_next_adv_rationale text;
  v_next_own_decision text;
  v_next_own_user uuid;
  v_next_own_email text;
  v_next_own_at timestamptz;
  v_next_own_rationale text;
  v_next_wording_en text;
  v_next_wording_mr text;
  v_next_status text;
  v_reason text := btrim(coalesce(p_decision_reason, ''));
BEGIN
  IF p_review_lane NOT IN ('advocate', 'owner') THEN
    RAISE EXCEPTION 'VALIDATION_ERROR: Invalid review lane %', p_review_lane USING ERRCODE = 'P0400';
  END IF;

  IF p_decision NOT IN ('APPROVED', 'REJECTED', 'REVISION_REQUIRED') THEN
    RAISE EXCEPTION 'VALIDATION_ERROR: Invalid finding decision %', p_decision USING ERRCODE = 'P0400';
  END IF;

  IF length(v_reason) < 8 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR: Decision reason must be at least 8 characters' USING ERRCODE = 'P0400';
  END IF;

  IF p_reviewed_content_hash IS DISTINCT FROM p_current_content_hash THEN
    RAISE EXCEPTION 'STALE_CONTENT_REVISION: Reviewed content hash does not match live revision' USING ERRCODE = 'P0409';
  END IF;

  SELECT id, email, role, active
  INTO v_actor
  FROM public.seo_admin_users
  WHERE id = p_actor_user_id AND active = true;

  IF NOT FOUND OR v_actor.role NOT IN ('owner', 'admin', 'reviewer') THEN
    RAISE EXCEPTION 'INSUFFICIENT_ROLE: Active reviewer or owner user required' USING ERRCODE = 'P0403';
  END IF;

  IF p_review_lane = 'owner' AND v_actor.role <> 'owner' THEN
    RAISE EXCEPTION 'OWNER_ROLE_REQUIRED: Owner review lane strictly requires owner role' USING ERRCODE = 'P0403';
  END IF;

  -- Ensure parent workflow row exists before locking child finding row
  INSERT INTO public.seo_bilingual_draft_workflows (
    target_id, target_kind, current_state, workflow_version, version_reviewed, content_hash
  )
  VALUES (
    p_target_id,
    CASE WHEN p_target_id LIKE 'P9_2-DRAFT-%' THEN 'draft_topic' ELSE 'expand_blueprint' END,
    'DRAFT',
    1,
    'p17-v1',
    p_current_content_hash
  )
  ON CONFLICT ON CONSTRAINT seo_bilingual_draft_workflows_pkey DO NOTHING;

  SELECT *
  INTO v_wf
  FROM public.seo_bilingual_draft_workflows w
  WHERE w.target_id = p_target_id
  FOR UPDATE;

  INSERT INTO public.seo_legal_finding_adjudications (
    finding_id,
    target_id,
    category,
    severity,
    affected_sections_en,
    affected_sections_mr,
    statutory_source,
    source_verification_status,
    existing_wording,
    proposed_wording,
    content_hash_reviewed,
    adjudication_version
  )
  VALUES (
    p_finding_id,
    p_target_id,
    p_category,
    p_severity,
    p_affected_sections_en,
    p_affected_sections_mr,
    p_statutory_source,
    p_source_verification_status,
    p_existing_wording,
    p_proposed_wording,
    p_current_content_hash,
    1
  )
  ON CONFLICT ON CONSTRAINT seo_legal_finding_adjudications_pkey DO NOTHING;

  SELECT *
  INTO v_existing
  FROM public.seo_legal_finding_adjudications a
  WHERE a.finding_id = p_finding_id
  FOR UPDATE;

  IF EXISTS (
    SELECT 1 FROM public.seo_legal_finding_adjudication_history h WHERE h.request_id = p_request_id
  ) THEN
    RAISE EXCEPTION 'REPLAYED_REQUEST: Duplicate adjudication requestId rejected' USING ERRCODE = 'P0409';
  END IF;

  IF p_expected_version IS NOT NULL AND v_existing.adjudication_version <> p_expected_version THEN
    RAISE EXCEPTION 'CONCURRENT_MODIFICATION: Expected adjudication version %, found %',
      p_expected_version, v_existing.adjudication_version USING ERRCODE = 'P0409';
  END IF;

  IF p_review_lane = 'advocate' THEN
    IF v_wf.author_user_id IS NOT NULL AND v_actor.id = v_wf.author_user_id THEN
      RAISE EXCEPTION 'SELF_APPROVAL_FORBIDDEN: Content author cannot adjudicate own finding as advocate' USING ERRCODE = 'P0409';
    END IF;
    IF v_existing.owner_reviewer_user_id = v_actor.id
      OR (v_existing.owner_reviewer_email IS NOT NULL AND lower(v_existing.owner_reviewer_email) = lower(v_actor.email))
    THEN
      RAISE EXCEPTION 'SELF_APPROVAL_FORBIDDEN: Same user cannot hold both advocate and owner roles' USING ERRCODE = 'P0409';
    END IF;
  ELSE
    IF p_decision = 'APPROVED' AND v_existing.advocate_decision <> 'APPROVED' THEN
      RAISE EXCEPTION 'ADVOCATE_APPROVAL_REQUIRED: Separate advocate APPROVED decision required before owner approval' USING ERRCODE = 'P0409';
    END IF;
    IF v_existing.advocate_reviewer_user_id = v_actor.id
      OR (v_existing.advocate_reviewer_email IS NOT NULL AND lower(v_existing.advocate_reviewer_email) = lower(v_actor.email))
    THEN
      RAISE EXCEPTION 'SELF_APPROVAL_FORBIDDEN: Owner cannot self-approve a finding adjudicated by the same user as advocate' USING ERRCODE = 'P0409';
    END IF;
  END IF;

  v_next_wording_en := coalesce(nullif(btrim(p_approved_wording_en), ''), v_existing.approved_wording_en);
  v_next_wording_mr := coalesce(nullif(btrim(p_approved_wording_mr), ''), v_existing.approved_wording_mr);

  IF p_review_lane = 'advocate' AND p_decision = 'APPROVED' AND (v_next_wording_en IS NULL OR v_next_wording_mr IS NULL) THEN
    RAISE EXCEPTION 'APPROVED_WORDING_REQUIRED: Advocate approval requires exact approved EN and MR wording' USING ERRCODE = 'P0400';
  END IF;

  IF p_review_lane = 'advocate' THEN
    v_prev_decision := v_existing.advocate_decision;
    v_next_adv_decision := p_decision;
    v_next_adv_user := v_actor.id;
    v_next_adv_email := v_actor.email;
    v_next_adv_at := v_now;
    v_next_adv_rationale := v_reason;
    v_next_own_decision := 'PENDING';
    v_next_own_user := NULL;
    v_next_own_email := NULL;
    v_next_own_at := NULL;
    v_next_own_rationale := NULL;
    v_next_status := CASE
      WHEN p_decision = 'APPROVED' THEN 'APPROVED_PENDING_OWNER'
      WHEN p_decision = 'REVISION_REQUIRED' THEN 'REVISION_REQUIRED'
      ELSE 'REJECTED'
    END;
  ELSE
    v_prev_decision := v_existing.owner_decision;
    v_next_adv_decision := v_existing.advocate_decision;
    v_next_adv_user := v_existing.advocate_reviewer_user_id;
    v_next_adv_email := v_existing.advocate_reviewer_email;
    v_next_adv_at := v_existing.advocate_decided_at;
    v_next_adv_rationale := v_existing.advocate_rationale;
    v_next_own_decision := p_decision;
    v_next_own_user := v_actor.id;
    v_next_own_email := v_actor.email;
    v_next_own_at := v_now;
    v_next_own_rationale := v_reason;
    v_next_status := CASE
      WHEN p_decision = 'APPROVED' THEN 'OWNER_APPROVED_READY_FOR_REMEDIATION'
      WHEN p_decision = 'REVISION_REQUIRED' THEN 'REVISION_REQUIRED'
      ELSE 'REJECTED'
    END;
  END IF;

  UPDATE public.seo_legal_finding_adjudications
  SET
    content_hash_reviewed = p_current_content_hash,
    adjudication_version = v_existing.adjudication_version + 1,
    advocate_decision = v_next_adv_decision,
    advocate_reviewer_user_id = v_next_adv_user,
    advocate_reviewer_email = v_next_adv_email,
    advocate_decided_at = v_next_adv_at,
    approved_wording_en = v_next_wording_en,
    approved_wording_mr = v_next_wording_mr,
    advocate_rationale = v_next_adv_rationale,
    owner_decision = v_next_own_decision,
    owner_reviewer_user_id = v_next_own_user,
    owner_reviewer_email = v_next_own_email,
    owner_decided_at = v_next_own_at,
    owner_rationale = v_next_own_rationale,
    final_remediation_status = v_next_status,
    updated_at = v_now
  WHERE public.seo_legal_finding_adjudications.finding_id = p_finding_id;

  INSERT INTO public.seo_legal_finding_adjudication_history (
    finding_id,
    target_id,
    actor_user_id,
    actor_email,
    actor_role,
    review_lane,
    previous_decision,
    new_decision,
    content_hash_reviewed,
    approved_wording_en,
    approved_wording_mr,
    decision_reason,
    request_id,
    decided_at
  )
  VALUES (
    p_finding_id,
    p_target_id,
    v_actor.id,
    v_actor.email,
    v_actor.role,
    p_review_lane,
    v_prev_decision,
    p_decision,
    p_current_content_hash,
    v_next_wording_en,
    v_next_wording_mr,
    v_reason,
    p_request_id,
    v_now
  );

  INSERT INTO public.seo_audit_logs (
    actor_user_id,
    action,
    resource_type,
    resource_id,
    metadata,
    request_id,
    created_at
  )
  VALUES (
    v_actor.id,
    'LEGAL_FINDING_ADJUDICATED',
    'seo_legal_finding_adjudication',
    p_finding_id,
    jsonb_build_object(
      'reviewLane', p_review_lane,
      'newDecision', p_decision,
      'contentHashReviewed', p_current_content_hash,
      'adjudicationVersion', v_existing.adjudication_version + 1
    ),
    p_request_id,
    v_now
  );

  RETURN QUERY
  SELECT
    a.finding_id,
    a.target_id,
    a.adjudication_version,
    a.advocate_decision,
    a.advocate_reviewer_user_id,
    a.advocate_reviewer_email,
    a.advocate_decided_at,
    a.approved_wording_en,
    a.approved_wording_mr,
    a.advocate_rationale,
    a.owner_decision,
    a.owner_reviewer_user_id,
    a.owner_reviewer_email,
    a.owner_decided_at,
    a.owner_rationale,
    a.final_remediation_status,
    a.content_hash_reviewed
  FROM public.seo_legal_finding_adjudications a
  WHERE a.finding_id = p_finding_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_transition_bilingual_draft_workflow(
  p_target_id text,
  p_target_state text,
  p_version_reviewed text,
  p_reviewed_content_hash text,
  p_current_content_hash text,
  p_expected_version integer,
  p_actor_user_id uuid,
  p_comments text,
  p_changes_requested jsonb,
  p_next_advocate_approval jsonb,
  p_next_owner_approval jsonb,
  p_next_changes_log jsonb,
  p_next_revision_history jsonb,
  p_next_processed_request_ids text[],
  p_is_public_indexable boolean,
  p_in_sitemap boolean,
  p_request_id text
)
RETURNS TABLE (
  target_id text,
  current_state text,
  workflow_version integer,
  content_hash text,
  is_public_indexable boolean,
  in_sitemap boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
#variable_conflict use_column
DECLARE
  v_actor record;
  v_wf record;
  v_now timestamptz := timezone('utc', now());
  v_unresolved_count integer := 0;
BEGIN
  IF p_reviewed_content_hash IS DISTINCT FROM p_current_content_hash THEN
    RAISE EXCEPTION 'STALE_CONTENT_REVISION: Content revision hash mismatch' USING ERRCODE = 'P0409';
  END IF;

  SELECT id, email, role, active
  INTO v_actor
  FROM public.seo_admin_users
  WHERE id = p_actor_user_id AND active = true;

  IF NOT FOUND OR v_actor.role NOT IN ('owner', 'admin', 'reviewer') THEN
    RAISE EXCEPTION 'INSUFFICIENT_ROLE: Active approver or owner required' USING ERRCODE = 'P0403';
  END IF;

  INSERT INTO public.seo_bilingual_draft_workflows (
    target_id,
    target_kind,
    current_state,
    workflow_version,
    version_reviewed,
    content_hash,
    author_user_id
  )
  VALUES (
    p_target_id,
    CASE WHEN p_target_id LIKE 'P9_2-DRAFT-%' THEN 'draft_topic' ELSE 'expand_blueprint' END,
    'DRAFT',
    1,
    p_version_reviewed,
    p_current_content_hash,
    v_actor.id
  )
  ON CONFLICT ON CONSTRAINT seo_bilingual_draft_workflows_pkey DO NOTHING;

  SELECT *
  INTO v_wf
  FROM public.seo_bilingual_draft_workflows w
  WHERE w.target_id = p_target_id
  FOR UPDATE;

  IF EXISTS (
    SELECT 1 FROM public.seo_bilingual_workflow_history h WHERE h.request_id = p_request_id
  ) THEN
    RAISE EXCEPTION 'REPLAYED_REQUEST: Duplicate workflow requestId rejected' USING ERRCODE = 'P0409';
  END IF;

  IF p_expected_version IS NOT NULL AND v_wf.workflow_version <> p_expected_version THEN
    RAISE EXCEPTION 'CONCURRENT_MODIFICATION: Expected workflowVersion %, found %',
      p_expected_version, v_wf.workflow_version USING ERRCODE = 'P0409';
  END IF;

  IF p_target_state IN ('READY_FOR_PUBLICATION', 'PUBLISHED') THEN
    SELECT count(*)
    INTO v_unresolved_count
    FROM public.seo_legal_finding_adjudications a
    WHERE a.target_id = p_target_id
      AND a.final_remediation_status <> 'REMEDIATION_APPLIED';

    IF v_unresolved_count > 0 THEN
      RAISE EXCEPTION 'UNRESOLVED_LEGAL_FINDINGS: Unresolved legal findings block promotion' USING ERRCODE = 'P0409';
    END IF;
  END IF;

  UPDATE public.seo_bilingual_draft_workflows
  SET
    current_state = p_target_state,
    workflow_version = v_wf.workflow_version + 1,
    version_reviewed = p_version_reviewed,
    content_hash = p_current_content_hash,
    advocate_approval = p_next_advocate_approval,
    owner_approval = p_next_owner_approval,
    changes_requested_log = p_next_changes_log,
    revision_history = p_next_revision_history,
    processed_request_ids = p_next_processed_request_ids,
    is_public_indexable = p_is_public_indexable,
    in_sitemap = p_in_sitemap,
    updated_at = v_now
  WHERE public.seo_bilingual_draft_workflows.target_id = p_target_id;

  INSERT INTO public.seo_bilingual_workflow_history (
    target_id,
    actor_user_id,
    actor_email,
    actor_role,
    from_state,
    to_state,
    workflow_version_after,
    version_reviewed,
    content_hash_reviewed,
    comments,
    changes_requested,
    request_id,
    decided_at
  )
  VALUES (
    p_target_id,
    v_actor.id,
    v_actor.email,
    v_actor.role,
    v_wf.current_state,
    p_target_state,
    v_wf.workflow_version + 1,
    p_version_reviewed,
    p_current_content_hash,
    p_comments,
    coalesce(p_changes_requested, '[]'::jsonb),
    p_request_id,
    v_now
  );

  INSERT INTO public.seo_audit_logs (
    actor_user_id,
    action,
    resource_type,
    resource_id,
    metadata,
    request_id,
    created_at
  )
  VALUES (
    v_actor.id,
    'BILINGUAL_DRAFT_WORKFLOW_TRANSITIONED',
    'seo_bilingual_draft_workflow',
    p_target_id,
    jsonb_build_object(
      'fromState', v_wf.current_state,
      'toState', p_target_state,
      'workflowVersion', v_wf.workflow_version + 1,
      'contentHash', p_current_content_hash
    ),
    p_request_id,
    v_now
  );

  RETURN QUERY
  SELECT
    w.target_id,
    w.current_state,
    w.workflow_version,
    w.content_hash,
    w.is_public_indexable,
    w.in_sitemap
  FROM public.seo_bilingual_draft_workflows w
  WHERE w.target_id = p_target_id;
END;
$$;

REVOKE ALL ON FUNCTION
  public.prevent_bilingual_workflow_history_mutation(),
  public.rpc_adjudicate_legal_finding(text, text, text, text, text, text, text, text, text, text, text, text, integer, text, text, uuid, text, text, text, text),
  public.rpc_transition_bilingual_draft_workflow(text, text, text, text, text, integer, uuid, text, jsonb, jsonb, jsonb, jsonb, jsonb, text[], boolean, boolean, text)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
  public.rpc_adjudicate_legal_finding(text, text, text, text, text, text, text, text, text, text, text, text, integer, text, text, uuid, text, text, text, text),
  public.rpc_transition_bilingual_draft_workflow(text, text, text, text, text, integer, uuid, text, jsonb, jsonb, jsonb, jsonb, jsonb, text[], boolean, boolean, text)
  TO service_role;

-- Rollback Guidance (only when explicitly authorized before live publication):
-- DROP FUNCTION IF EXISTS public.rpc_transition_bilingual_draft_workflow(text, text, text, text, text, integer, uuid, text, jsonb, jsonb, jsonb, jsonb, jsonb, text[], boolean, boolean, text);
-- DROP FUNCTION IF EXISTS public.rpc_adjudicate_legal_finding(text, text, text, text, text, text, text, text, text, text, text, text, integer, text, text, uuid, text, text, text, text);
-- DROP TRIGGER IF EXISTS trg_bilingual_workflow_history_immutable ON public.seo_bilingual_workflow_history;
-- DROP FUNCTION IF EXISTS public.prevent_bilingual_workflow_history_mutation();
-- DROP TABLE IF EXISTS public.seo_bilingual_workflow_history;
