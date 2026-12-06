import React from 'react';
import { GeoObservationsClient } from '@/components/admin/GeoObservationsClient';
import { getOptionalSeoSession } from '@/lib/seo-intelligence/auth';
import { getGeoBenchmarkSummary } from '@/lib/seo-intelligence/geo-monitor';

export const dynamic = 'force-dynamic';

export default async function AdminSeoGeoPage() {
  const session = await getOptionalSeoSession();
  const geo = getGeoBenchmarkSummary();

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#171717]/12 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-[#171717]">
          GEO / AEO &amp; AI Search Visibility Intelligence
        </h1>
        <p className="mt-1 text-xs text-[#6F6A62]">
          {geo.totalQueries} benchmark prompts ({geo.enCount} EN · {geo.mrCount} MR). SSR retrieval
          and `/llms.txt` + `/llms-full.txt` readiness are verified automatically; AI citations on
          ChatGPT, Perplexity, Gemini, Claude, and AI Overviews are recorded exclusively via manual
          evidence inspection (`UNMEASURED_PENDING_VERIFIED_OBSERVATION` until logged).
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
