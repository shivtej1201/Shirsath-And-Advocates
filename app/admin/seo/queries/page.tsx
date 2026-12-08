import React from 'react';
import Link from 'next/link';
import {
  ExpansionReviewClient,
  type EnrichedExpansionCluster,
} from '@/components/admin/ExpansionReviewClient';
import { getOptionalSeoSession } from '@/lib/seo-intelligence/auth';
import { querySeedCatalogWithFilters } from '@/lib/seo-intelligence/inventory-service';
import { detectCannibalizationGroups } from '@/lib/seo-intelligence/cannibalization';
import {
  buildTopicalAuthorityClusters,
  evaluateAllExpansionCandidates,
} from '@/lib/seo/coverage-expansion';
import {
  computeWorkbookSourceChecksum,
  createDefaultApprovalPreconditions,
  type ExpansionApprovalRecord,
} from '@/lib/seo/expansion-governance';
import {
  evaluatePdfTemplateCompliance,
  evaluateResearchClustersForExpansion,
  inspectImportedWorkbook,
  reconcileWorkbookLocations,
} from '@/lib/seo/research-import';
import {
  STAGE11_DRAFT_TOPICS,
  STAGE11_INPLACE_EXPANSIONS,
} from '@/lib/seo/stage11-expansion';
import {
  buildStage12ProviderStatus,
  evaluateStage12PublicationEligibility,
  simulateRollbackScenario,
} from '@/lib/seo/stage12-publication';
import { summarizePhase8Combinations } from '@/lib/seo/phase8-combinations';
import { summarizePhase92Expansion } from '@/lib/seo/phase9-2-bilingual-expansion';
import { createSupabaseServiceClient, isSupabaseConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminSeoQueriesPage() {
  const session = await getOptionalSeoSession();
  const catalog = querySeedCatalogWithFilters({ limit: 150 });
  const clusters = buildTopicalAuthorityClusters();
  const candidateEvaluations = evaluateAllExpansionCandidates();
  const workbookAudit = inspectImportedWorkbook();
  const reconciledLocations = reconcileWorkbookLocations();
  const researchClusters = evaluateResearchClustersForExpansion();
  const pdfAudit = evaluatePdfTemplateCompliance();
  const talukaMismatches = reconciledLocations.filter((l) => l.talukaMismatch);
  const workbookChecksum = computeWorkbookSourceChecksum();

  const dbApprovalMap = new Map<string, ExpansionApprovalRecord>();
  let persistedBatches = 0;

  if (isSupabaseConfigured()) {
    try {
      const service = createSupabaseServiceClient();
      const [{ data: batches }, { data: rows }] = await Promise.all([
        service.from('seo_research_import_batches').select('id').limit(1),
        service.from('seo_expansion_opportunities').select('*'),
      ]);
      persistedBatches = batches?.length ?? 0;
      for (const row of rows ?? []) {
        const id = String(row.cluster_id);
        dbApprovalMap.set(id, {
          clusterId: id,
          decision: row.decision,
          releaseStatus: row.release_status,
          preconditions: {
            contentPrepared: Boolean(row.content_prepared),
            legalSourcesVerified: Boolean(row.legal_sources_verified),
            advocateScopeConfirmed: Boolean(row.advocate_scope_confirmed),
            bilingualReviewPassed: Boolean(row.bilingual_review_passed),
            cannibalizationCheckPassed: Boolean(row.cannibalization_check_passed),
            complianceApproved: Boolean(row.compliance_approved),
          },
          reviewNotes: String(row.review_notes ?? ''),
          reviewedByUserId:
            typeof row.reviewed_by_user_id === 'string' ? row.reviewed_by_user_id : null,
          reviewedByEmail:
            typeof row.reviewed_by_email === 'string' ? row.reviewed_by_email : null,
          reviewedAt: typeof row.reviewed_at === 'string' ? row.reviewed_at : null,
          approvalHistory: Array.isArray(row.approval_history) ? row.approval_history : [],
        });
      }
    } catch {
      // Fall back cleanly to static snapshot baseline
    }
  }

  const enrichedResearchClusters: EnrichedExpansionCluster[] = researchClusters.map((c) => {
    const saved = dbApprovalMap.get(c.clusterId);
    return {
      ...c,
      decision: saved?.decision ?? c.decision,
      releaseStatus: saved?.releaseStatus ?? c.releaseStatus,
      approvalState: saved ?? {
        clusterId: c.clusterId,
        decision: c.decision,
        releaseStatus: c.releaseStatus,
        preconditions: createDefaultApprovalPreconditions(c),
        reviewNotes: '',
        reviewedByUserId: null,
        reviewedByEmail: null,
        reviewedAt: null,
        approvalHistory: [],
      },
    };
  });

  const persistenceMode = isSupabaseConfigured()
    ? persistedBatches > 0
      ? 'postgresql_synced'
      : 'postgresql_ready_pending_sync'
    : 'static_snapshot_read_only';

  const stage12Eligibility = evaluateStage12PublicationEligibility();
  const stage12Providers = buildStage12ProviderStatus();
  const stage12RollbackCheck = simulateRollbackScenario({
    scenarioId: 'UI-BASELINE-ROLLBACK-CHECK',
    scope: 'sitemap',
    targetIdentifier: 'app/sitemap.ts',
  });
  const phase8Summary = summarizePhase8Combinations();
  const phase92Summary = summarizePhase92Expansion();

  const cannibalizationGsc = detectCannibalizationGroups({
    providerCode: 'google_search_console',
    observations: [],
  });

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-[#171717]">
          Query Registry &amp; Cannibalization Detection
        </h1>
        <p className="mt-1 text-xs text-[#6F6A62]">
          Tracking {catalog.total.toLocaleString('en-IN')} English &amp; Marathi search queries
          mapped to canonical URLs across 4 districts and 8 practice areas. Live rank positions stay
          `not_observed` until GSC/Bing sync completes.
        </p>
      </div>

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Keyword Cannibalization Groups ({cannibalizationGsc.length})
        </h2>
        {cannibalizationGsc.length === 0 ? (
          <p className="mt-2 text-xs text-[#6F6A62]">
            No verified multi-URL impression splits detected yet — connect Google Search Console or
            Bing Webmaster to analyze live query impression overlap.
          </p>
        ) : null}
      </section>

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Topical Authority Map ({clusters.length} Practice Clusters)
        </h2>
        <p className="mt-1 text-xs text-[#6F6A62]">
          Hierarchy across all 8 practice pillars, 26 published legal resource hubs, 10 merged
          withheld candidates, and gated draft expansion topics (`DRAFT_AWAITING_APPROVAL`).
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-[#171717]/12 bg-[#F2EADF]/60 text-[11px] uppercase tracking-wider text-[#6F6A62]">
              <tr>
                <th className="px-3 py-2 font-semibold">Practice Cluster</th>
                <th className="px-3 py-2 font-semibold">EN Pillar Path</th>
                <th className="px-3 py-2 font-semibold">Published Topics</th>
                <th className="px-3 py-2 font-semibold">Withheld / Merged</th>
                <th className="px-3 py-2 font-semibold">Draft Candidates</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#171717]/8">
              {clusters.map((cluster) => (
                <tr key={cluster.clusterId}>
                  <td className="px-3 py-2 font-medium text-[#171717]">
                    {cluster.practiceTitleEn}
                  </td>
                  <td className="px-3 py-2 font-mono text-[11px] text-[#171717]">
                    {cluster.pillarPathEn}
                  </td>
                  <td className="px-3 py-2 text-[#6F6A62]">{cluster.publishedTopicsCount}</td>
                  <td className="px-3 py-2 text-[#6F6A62]">
                    {cluster.withheldMergedSlugs.length > 0
                      ? cluster.withheldMergedSlugs.join(', ')
                      : 'None'}
                  </td>
                  <td className="px-3 py-2 text-[#6F6A62]">
                    {cluster.draftExpansionKeys.length > 0
                      ? cluster.draftExpansionKeys.join(', ')
                      : 'None'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          10-Criteria Page Eligibility &amp; Cannibalization Register ({candidateEvaluations.length}{' '}
          Evaluated)
        </h2>
        <p className="mt-1 text-xs text-[#6F6A62]">
          Every candidate page is scored against 742 canonical EN/MR routes and Bar Council Rule 36
          before any `CREATE` draft leaves `DRAFT_AWAITING_APPROVAL`.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-[#171717]/12 bg-[#F2EADF]/60 text-[11px] uppercase tracking-wider text-[#6F6A62]">
              <tr>
                <th className="px-3 py-2 font-semibold">Candidate</th>
                <th className="px-3 py-2 font-semibold">Decision</th>
                <th className="px-3 py-2 font-semibold">Score / 100</th>
                <th className="px-3 py-2 font-semibold">Release Gate</th>
                <th className="px-3 py-2 font-semibold">Closest 742-Page URL</th>
                <th className="px-3 py-2 font-semibold">Semantic Overlap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#171717]/8">
              {candidateEvaluations.map((candidate) => (
                <tr key={candidate.candidateKey}>
                  <td className="px-3 py-2 text-[#171717]">
                    <div className="font-medium">{candidate.candidateKey}</div>
                    <div className="font-mono text-[10px] text-[#6F6A62]">
                      {candidate.proposedPathEn}
                    </div>
                  </td>
                  <td className="px-3 py-2 font-semibold text-[#171717]">{candidate.decision}</td>
                  <td className="px-3 py-2 text-[#6F6A62]">
                    {candidate.totalEligibilityScore}/100 ({candidate.complianceStatus})
                  </td>
                  <td className="px-3 py-2 font-mono text-[10px] text-[#6F6A62]">
                    {candidate.releaseStatus}
                  </td>
                  <td className="px-3 py-2 font-mono text-[10px] text-[#171717]">
                    {candidate.closestExistingPath}
                  </td>
                  <td className="px-3 py-2 text-[#6F6A62]">
                    {(candidate.maxContentSemanticOverlap * 100).toFixed(0)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Search Research Workbook Import &amp; 55-to-39 Geographic Reconciliation
        </h2>
        <p className="mt-1 text-xs text-[#6F6A62]">
          Imported {workbookAudit.sheetCounts.keywords} keywords,{' '}
          {workbookAudit.sheetCounts.locations} locations ({workbookAudit.locationsMissingLocalCourtCount}{' '}
          missing Local Court, {workbookAudit.locationsWithVerifyTagCount} marked verify),{' '}
          {workbookAudit.sheetCounts.pageCombos} doorway combinations (100% blocked), and{' '}
          {pdfAudit.length} PDF template controls ({pdfAudit.filter((p) => p.verdict === 'REJECTED').length}{' '}
          rejected). Single verified office stays Pimpalner, Tal. Sakri, Dist. Dhule 424306.
          {talukaMismatches.length > 0
            ? ` Taluka mismatch flagged: ${talukaMismatches.map((t) => t.cityOrArea).join(', ')}.`
            : ''}
        </p>
      </section>

      <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h2 className="font-serif text-xl font-medium text-[#171717]">
          Stage 11 Drafts, Stage 12 Publication Gate &amp; 920-Combination Individual Evaluation
        </h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3 text-xs">
          <div className="rounded border border-[#171717]/10 bg-[#FBF9F5] p-3">
            <p className="font-semibold text-[#171717]">Stage 11 Authoring Baseline</p>
            <p className="mt-1 text-[#6F6A62]">
              {STAGE11_DRAFT_TOPICS.length} bilingual EN/MR draft ({STAGE11_DRAFT_TOPICS[0]?.draftId}) held
              as non-indexable (`inSitemap: false`) + {STAGE11_INPLACE_EXPANSIONS.length} in-place enrichment
              specs awaiting legal &amp; owner review.
            </p>
          </div>
          <div className="rounded border border-[#171717]/10 bg-[#FBF9F5] p-3">
            <p className="font-semibold text-[#171717]">Stage 12 Eligibility &amp; Providers</p>
            <p className="mt-1 text-[#6F6A62]">
              {stage12Eligibility.filter((r) => r.currentState === 'PUBLISHED').length} live EN/MR baseline
              pairs published; {stage12Eligibility.filter((r) => !r.indexableInPublicSite).length} candidates
              blocked pending Owner approval. Rollback check:{' '}
              {stage12RollbackCheck.rollbackVerified ? 'VERIFIED' : 'FAILED'}. Providers:{' '}
              {stage12Providers.map((p) => `${p.providerKey}=${p.status}`).join(', ')}.
            </p>
          </div>
          <div className="rounded border border-[#171717]/10 bg-[#FBF9F5] p-3">
            <p className="font-semibold text-[#171717]">Phase 8 &amp; Phase 9.2 Bilingual Expansion</p>
            <p className="mt-1 text-[#6F6A62]">
              {phase8Summary.totalRows} workbook combos ({phase8Summary.uniqueCitiesCount} cities &times;{' '}
              {phase8Summary.uniqueKeywordsCount} keywords) + {phase92Summary.reconciledKeywordsTotal}/
              {phase92Summary.workbookKeywordsTotal} keywords mapped ({phase92Summary.bilingualCreateDraftsCount}{' '}
              EN/MR drafts held off-sitemap, {phase92Summary.bilingualExpandBlueprintsCount} enrichments).
              Search volume &amp; GSC/Bing metrics: null / NOT_CONFIGURED.
            </p>
            <Link
              href="/admin/seo/drafts"
              className="mt-2 inline-flex items-center rounded bg-[#171717] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#2a2a2a]"
            >
              Inspect Full EN/MR Drafts &amp; Enrichments (2 + 6)
            </Link>
          </div>
        </div>
      </section>

      <ExpansionReviewClient
        initialClusters={enrichedResearchClusters}
        persisted={persistedBatches > 0}
        persistenceMode={persistenceMode}
        workbookChecksum={workbookChecksum}
        canApprove={session.permissions?.canApproveChanges ?? false}
        canGenerate={session.permissions?.canGenerateProposals ?? false}
      />

      <div className="overflow-x-auto rounded-lg border border-[#171717]/12 bg-white shadow-xs">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="border-b border-[#171717]/12 bg-[#F2EADF]/60 text-[11px] uppercase tracking-wider text-[#6F6A62]">
            <tr>
              <th className="px-4 py-3 font-semibold">Query</th>
              <th className="px-3 py-3 font-semibold">Locale</th>
              <th className="px-3 py-3 font-semibold">Brand</th>
              <th className="px-3 py-3 font-semibold">Intent</th>
              <th className="px-3 py-3 font-semibold">Target Canonical Path</th>
              <th className="px-3 py-3 font-semibold">Ranking Bucket</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#171717]/8">
            {catalog.items.map((item, idx) => (
              <tr key={`${item.locale}-${item.normalizedQuery}-${idx}`}>
                <td className="px-4 py-2.5 text-[#171717]">{item.queryText}</td>
                <td className="px-3 py-2.5 uppercase text-[#6F6A62]">{item.locale}</td>
                <td className="px-3 py-2.5 text-[#6F6A62]">{item.brandClass}</td>
                <td className="px-3 py-2.5 text-[#6F6A62]">{item.searchIntent}</td>
                <td className="px-3 py-2.5 font-mono text-[11px] text-[#171717]">
                  {item.targetPath}
                </td>
                <td className="px-3 py-2.5">
                  <span className="rounded bg-[#F2EADF] px-2 py-0.5 text-[10px] font-medium text-[#7D5F32]">
                    not_observed
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
