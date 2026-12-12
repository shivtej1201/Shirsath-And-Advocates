import React from 'react';
import { ArrowRight, FileText, ShieldCheck } from 'lucide-react';
import { LinkButton } from '@/components/common/Button';
import { SurfaceCard } from '@/components/common/SurfaceCard';
import { requireSeoAdminSession } from '@/lib/seo-intelligence/auth';
import {
  PHASE9_2_BILINGUAL_DRAFTS,
  PHASE9_2_EXPAND_BLUEPRINTS,
  auditPhase17BilingualSemanticParity,
  auditPhase92DraftQualityAndCompliance,
  auditPhase92ExpandBlueprints,
  buildPhase17FindingAdjudicationRegister,
  buildPhase92ContentApprovalRegister,
  summarizePhase92Expansion,
} from '@/lib/seo/phase9-2-bilingual-expansion';

export const dynamic = 'force-dynamic';

export default async function AdminSeoDraftsPage() {
  await requireSeoAdminSession('canViewDashboard');
  const summary = summarizePhase92Expansion();
  const draftAudits = auditPhase92DraftQualityAndCompliance();
  const blueprintAudits = auditPhase92ExpandBlueprints();
  const approvalRegister = buildPhase92ContentApprovalRegister();
  const findingRegister = buildPhase17FindingAdjudicationRegister();
  const semanticParity = auditPhase17BilingualSemanticParity();
  const pendingFindingsCount = findingRegister.filter(
    (f) => f.finalRemediationStatus !== 'REMEDIATION_APPLIED'
  ).length;
  const parityFlaggedCount = semanticParity.filter((p) => !p.overallSemanticParityPassed).length;

  const heldScopeItems = approvalRegister.filter((r) => r.itemType === 'LEGAL_REVIEW_HOLD');
  const heldLocationItems = approvalRegister.filter(
    (r) => r.itemType === 'LOCATION_VERIFICATION_HOLD'
  );

  return (
    <div className="space-y-6">
      <SurfaceCard>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-accessible">
              Phase 9.2 Bilingual Drafts &amp; In-Place Enrichment Previews
            </p>
            <h1 className="mt-1 font-serif text-3xl font-medium text-charcoal">
              Held EN / MR Draft Pages ({PHASE9_2_BILINGUAL_DRAFTS.length} Drafts +{' '}
              {PHASE9_2_EXPAND_BLUEPRINTS.length} Enrichments)
            </h1>
            <p className="mt-1.5 max-w-3xl text-xs text-muted">
              Detailed, BCI Rule 36–compliant bilingual previews generated from verified workbook
              clusters ({summary.reconciledKeywordsTotal}/{summary.workbookKeywordsTotal} keywords,{' '}
              {summary.reconciledCombosTotal} doorway combos blocked cleanly). Every preview remains
              non-indexable (<code className="font-mono text-charcoal">noindex, nofollow</code>) and strictly outside the{' '}
              {summary.existingPublicSitemapUrlsPreserved}-URL public sitemap until Advocate + Owner
              Stage-5 approval.
            </p>
          </div>
          <LinkButton href="/admin/seo/queries" variant="secondary" size="sm">
            Back to Queries &amp; Approvals
          </LinkButton>
        </div>
      </SurfaceCard>

      <section aria-label="Draft Inventory Counters" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-charcoal/14 bg-white p-4">
          <p className="text-xs text-muted">New Bilingual Topic Drafts</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">
            {PHASE9_2_BILINGUAL_DRAFTS.length} Pairs
          </p>
          <p className="mt-1 text-[11px] text-muted">DRAFT · noindex, nofollow · 5 EN+MR FAQs each</p>
        </div>
        <div className="border border-charcoal/14 bg-white p-4">
          <p className="text-xs text-muted">In-Place Canonical Enrichments</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">
            {PHASE9_2_EXPAND_BLUEPRINTS.length} Specs
          </p>
          <p className="mt-1 text-[11px] text-muted">REVIEW_PENDING · Zero URL cannibalization</p>
        </div>
        <div className="border border-charcoal/14 bg-white p-4">
          <p className="text-xs text-muted">Live Public Sitemap Preserved</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">
            {summary.existingPublicSitemapUrlsPreserved}
          </p>
          <p className="mt-1 text-[11px] text-muted">371 EN + 371 MR · 0 drafts exposed publicly</p>
        </div>
        <div className="border border-charcoal/14 bg-white p-4">
          <p className="text-xs text-muted">Rule 36 &amp; Phase 17 Legal Gate</p>
          <p className="mt-1 text-2xl font-semibold text-amber-800">
            {pendingFindingsCount} PENDING
          </p>
          <p className="mt-1 text-[11px] text-muted">
            Pimpalner 424306 · {parityFlaggedCount}/8 semantic parity hold(s)
          </p>
        </div>
      </section>

      <section className="border border-charcoal/14 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-medium text-charcoal">
              1. Held New Bilingual Draft Pages ({PHASE9_2_BILINGUAL_DRAFTS.length})
            </h2>
            <p className="mt-1 text-xs text-muted">
              Full EN + MR drafts with Statutory Framework, Taluka Courts -&gt; District Courts -&gt;
              Bombay High Court hierarchy matrix, 5 FAQs + DLSA 15100 reference, and JSON-LD `@graph`.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {PHASE9_2_BILINGUAL_DRAFTS.map((draft) => {
            const audit = draftAudits.find((a) => a.draftId === draft.draftId)!;
            const itemPendingCount = findingRegister.filter(
              (f) => f.targetId === draft.draftId && f.finalRemediationStatus !== 'REMEDIATION_APPLIED'
            ).length;
            const parity = semanticParity.find((p) => p.targetId === draft.draftId);
            return (
              <article
                key={draft.draftId}
                className="flex flex-col justify-between border border-charcoal/14 bg-ivory-soft p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="bg-charcoal px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                      {draft.draftId}
                    </span>
                    <span className="inline-flex items-center gap-1 border border-amber-700/20 bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                      {draft.publicationState} · noindex
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-xl font-medium text-charcoal">
                    {draft.en.h1}
                  </h3>
                  <p className="mt-1 font-sans text-xs text-muted">{draft.mr.h1}</p>

                  <div className="mt-3 space-y-1 font-mono text-[11px] text-charcoal">
                    <p>EN Draft Path: {draft.en.urlPath}</p>
                    <p>MR Draft Path: {draft.mr.urlPath}</p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-muted">
                    <span className="border border-charcoal/14 bg-white px-2 py-0.5">
                      EN {draft.en.wordCount} words
                    </span>
                    <span className="border border-charcoal/14 bg-white px-2 py-0.5">
                      MR {draft.mr.wordCount} words
                    </span>
                    <span className="border border-charcoal/14 bg-white px-2 py-0.5">
                      {draft.en.faqs.length}/{draft.mr.faqs.length} EN/MR FAQs
                    </span>
                    <span className="border border-charcoal/14 bg-white px-2 py-0.5">
                      Overlap {audit.semanticOverlapPct}%
                    </span>
                    <span className="inline-flex items-center gap-1 border border-emerald-700/20 bg-emerald-50 px-2 py-0.5 text-emerald-900">
                      <ShieldCheck aria-hidden="true" className="h-3 w-3" />
                      Rule 36 {audit.compliancePassed ? 'Clean' : 'Flagged'}
                    </span>
                    <span className="border border-amber-700/25 bg-amber-50 px-2 py-0.5 font-semibold text-amber-900">
                      {itemPendingCount} Finding(s) Pending
                    </span>
                    <span
                      className={`border px-2 py-0.5 font-semibold ${
                        parity?.overallSemanticParityPassed
                          ? 'border-emerald-700/20 bg-emerald-50 text-emerald-900'
                          : 'border-rose-700/25 bg-rose-50 text-rose-900'
                      }`}
                    >
                      Parity {parity?.overallSemanticParityPassed ? 'PASS' : 'BLOCKED'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 border-t border-charcoal/12 pt-4">
                  <LinkButton
                    href={`/admin/seo/drafts/${draft.draftId}`}
                    variant="primary"
                    size="sm"
                  >
                    <FileText aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Open Full Bilingual Draft Preview</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </LinkButton>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="border border-charcoal/14 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-charcoal">
          2. Held In-Place Bilingual Enrichment Specifications ({PHASE9_2_EXPAND_BLUEPRINTS.length})
        </h2>
        <p className="mt-1 text-xs text-muted">
          Full EN + MR educational blocks prepared to strengthen existing canonical pages without
          creating duplicate or Hinglish doorway URLs.
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {PHASE9_2_EXPAND_BLUEPRINTS.map((bp) => {
            const audit = blueprintAudits.find((a) => a.expansionId === bp.expansionId)!;
            const bpPendingCount = findingRegister.filter(
              (f) => f.targetId === bp.expansionId && f.finalRemediationStatus !== 'REMEDIATION_APPLIED'
            ).length;
            const parity = semanticParity.find((p) => p.targetId === bp.expansionId);
            return (
              <article
                key={bp.expansionId}
                className="flex flex-col justify-between border border-charcoal/14 bg-ivory-soft/75 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="bg-charcoal px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                      {bp.expansionId}
                    </span>
                    <span className="bg-ivory-deep px-2 py-0.5 text-[10px] font-semibold text-gold-accessible">
                      {bp.workflowState} · {bp.targetCanonicalUrlsEn.length} EN/MR Target(s)
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-serif text-lg font-medium text-charcoal">
                    {bp.enSectionTitle}
                  </h3>
                  <p className="mt-1 text-xs text-muted">{bp.mrSectionTitle}</p>

                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-muted">
                    <span className="border border-charcoal/14 bg-white px-2 py-0.5">
                      EN {audit.enWordCount} words
                    </span>
                    <span className="border border-charcoal/14 bg-white px-2 py-0.5">
                      MR {audit.mrWordCount} words
                    </span>
                    <span className="border border-charcoal/14 bg-white px-2 py-0.5">
                      {bp.enFaqs.length} EN/MR FAQs
                    </span>
                    <span className="border border-charcoal/14 bg-white px-2 py-0.5">
                      {bp.enDocumentsChecklist.length} Docs · {bp.enPreparationSteps.length} Steps
                    </span>
                    <span className="border border-amber-700/25 bg-amber-50 px-2 py-0.5 font-semibold text-amber-900">
                      {bpPendingCount} Finding(s) Pending
                    </span>
                    <span
                      className={`border px-2 py-0.5 font-semibold ${
                        parity?.overallSemanticParityPassed
                          ? 'border-emerald-700/20 bg-emerald-50 text-emerald-900'
                          : 'border-rose-700/25 bg-rose-50 text-rose-900'
                      }`}
                    >
                      Parity {parity?.overallSemanticParityPassed ? 'PASS' : 'BLOCKED'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-charcoal/12 pt-3">
                  <span className="font-mono text-[10px] text-muted">
                    {bp.targetCanonicalUrlsEn[0]}
                  </span>
                  <LinkButton
                    href={`/admin/seo/drafts/${bp.expansionId}`}
                    variant="outline"
                    size="sm"
                  >
                    <span>Inspect Full EN/MR Diff</span>
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </LinkButton>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="border border-charcoal/14 bg-white p-5">
          <h2 className="font-serif text-lg font-medium text-charcoal">
            Held Practice Scopes Awaiting Partner Confirmation ({heldScopeItems.length})
          </h2>
          <p className="mt-1 text-xs text-muted">
            These workbook categories require explicit Advocate practice-scope sign-off before any
            public copy or URLs may be authored:
          </p>
          <ul className="mt-3 space-y-2 text-xs">
            {heldScopeItems.map((h) => (
              <li key={h.itemId} className="border border-charcoal/12 bg-ivory-soft p-2.5">
                <span className="font-mono font-semibold text-charcoal">{h.itemId}</span>{' '}
                <span className="text-muted">— {h.officeAndComplianceGuard}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-charcoal/14 bg-white p-5">
          <h2 className="font-serif text-lg font-medium text-charcoal">
            Held Workbook Sub-Locations Outside 39 Registry ({heldLocationItems.length} Highlighted)
          </h2>
          <p className="mt-1 text-xs text-muted">
            Preserved strictly off-sitemap pending court &amp; Taluka verification under single
            verified Pimpalner 424306 attribution:
          </p>
          <ul className="mt-3 space-y-2 text-xs">
            {heldLocationItems.map((loc) => (
              <li key={loc.itemId} className="border border-charcoal/12 bg-ivory-soft p-2.5">
                <span className="font-mono font-semibold text-charcoal">{loc.itemId}</span>{' '}
                <span className="text-muted">
                  — Parent route: <span className="font-mono">{loc.enUrl}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
