import React from 'react';
import { GeoObservationsClient } from '@/components/admin/GeoObservationsClient';
import { requireSeoAdminSession } from '@/lib/seo-intelligence/auth';
import { getGeoBenchmarkSummary } from '@/lib/seo-intelligence/geo-monitor';

export const dynamic = 'force-dynamic';

export default async function AdminSeoGeoPage() {
  const session = await requireSeoAdminSession('canViewDashboard');
  const geo = getGeoBenchmarkSummary();

  return (
    <div className="space-y-6">
      <div className="border border-charcoal/14 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-charcoal">
          GEO / AEO &amp; AI Search Visibility Intelligence
        </h1>
        <p className="mt-1 text-xs text-muted">
          {geo.totalQueries} benchmark prompts ({geo.enCount} EN · {geo.mrCount} MR). SSR retrieval
          and <code className="font-mono text-charcoal">/llms.txt</code> +{' '}
          <code className="font-mono text-charcoal">/llms-full.txt</code> readiness are verified
          automatically; AI citations on ChatGPT, Perplexity, Gemini, Claude, and AI Overviews are
          recorded exclusively via manual evidence inspection (
          <code className="font-mono text-charcoal">UNMEASURED_PENDING_VERIFIED_OBSERVATION</code>{' '}
          until logged).
        </p>
      </div>

      <GeoObservationsClient
        benchmarks={geo.items}
        canVerify={session.permissions?.canVerifyAiObservations ?? false}
        persisted={session.configured}
      />
    </div>
  );
}
