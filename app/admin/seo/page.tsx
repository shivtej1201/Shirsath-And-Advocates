import React from 'react';
import { HorizontalDistributionChart } from '@/components/admin/AdminCharts';
import { getCommandCenterOverviewData } from '@/lib/seo-intelligence/inventory-service';
import { detectContentOpportunities } from '@/lib/seo-intelligence/content-gap';
import { getTechnicalMonitorSnapshot } from '@/lib/seo-intelligence/technical-monitor';

export const dynamic = 'force-dynamic';

export default async function AdminSeoOverviewPage() {
  const overview = await getCommandCenterOverviewData();
  const opportunities = detectContentOpportunities({});
  const technical = getTechnicalMonitorSnapshot();

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7D5F32]">
              Executive Overview
            </p>
            <h1 className="mt-1 font-serif text-3xl font-medium text-[#171717]">
              SEO Intelligence &amp; Ranking Command Center
            </h1>
            <p className="mt-1.5 max-w-3xl text-xs text-[#6F6A62]">{overview.dataFreshnessNote}</p>
          </div>
          <span className="rounded-full bg-[#F2EADF] px-3 py-1 text-xs font-medium text-[#7D5F32]">
            Verified Inventory: {overview.summary.totalIndexablePages} Canonical Pages
          </span>
        </div>
      </div>

      <section aria-label="Key SEO KPIs" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[#171717]/12 bg-white p-4">
          <p className="text-xs text-[#6F6A62]">Indexable Canonical Pages</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#171717]">
            {overview.summary.totalIndexablePages}
          </p>
          <p className="mt-1 text-[11px] text-[#6F6A62]">
            {overview.summary.enPagesCount} English · {overview.summary.mrPagesCount} Marathi
          </p>
        </div>

        <div className="rounded-lg border border-[#171717]/12 bg-white p-4">
          <p className="text-xs text-[#6F6A62]">Tracked Search Queries</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#171717]">
            {overview.summary.trackedQueriesCount.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-[11px] text-[#6F6A62]">GEO benchmarks + local intent matrix</p>
        </div>

        <div className="rounded-lg border border-[#171717]/12 bg-white p-4">
          <p className="text-xs text-[#6F6A62]">Structural Health Baseline</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[#171717]">
            {overview.summary.averageStructuralHealthScore}
            <span className="text-base font-normal text-[#6F6A62]">/100</span>
          </p>
          <p className="mt-1 text-[11px] text-[#6F6A62]">
            0/20 search weight unmeasured (GSC/Bing offline)
          </p>
        </div>

        <div className="rounded-lg border border-[#171717]/12 bg-white p-4">
          <p className="text-xs text-[#6F6A62]">Live Search Impressions (GSC/Bing)</p>
          <p className="mt-2 text-2xl font-semibold text-amber-800">
            {overview.summary.telemetryImpressions ?? 'NOT_CONFIGURED'}
          </p>
          <p className="mt-1 text-[11px] text-[#6F6A62]">
            GSC: {overview.summary.gscStatus} · Bing: {overview.summary.bingStatus}
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <HorizontalDistributionChart
          title="Search Provider Connection Status"
          subtitle="Google Search Console & Bing Webmaster stay separated until authorized"
          items={[
            {
              label: 'Google Search Console',
              value: overview.summary.gscStatus === 'connected' ? 100 : 10,
              hint: overview.summary.gscStatus,
              tone: overview.summary.gscStatus === 'connected' ? 'emerald' : 'amber',
            },
            {
              label: 'Bing Webmaster Tools',
              value: overview.summary.bingStatus === 'connected' ? 100 : 10,
              hint: overview.summary.bingStatus,
              tone: overview.summary.bingStatus === 'connected' ? 'emerald' : 'amber',
            },
            {
              label: 'GEO / AI Benchmark Ledger',
              value: 100,
              hint: 'Manual evidence active',
              tone: 'gold',
            },
          ]}
        />

        <HorizontalDistributionChart
          title="Priority Readiness & Opportunity Queue"
          subtitle="Deterministic baseline checks across 742 bilingual pages"
          items={[
            {
              label: 'Open Content Opportunities',
              value: opportunities.length,
              tone: 'gold',
            },
            {
              label: 'Open Technical Issues',
              value: technical.openIssuesCount,
              tone: technical.openIssuesCount === 0 ? 'emerald' : 'amber',
            },
            {
              label: 'Pages Audited Without Structural Errors',
              value: technical.checkedPagesCount - technical.openIssuesCount,
              tone: 'charcoal',
            },
          ]}
        />
      </div>
    </div>
  );
}
