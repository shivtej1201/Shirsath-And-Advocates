import React from 'react';
import { PagesDirectoryClient } from '@/components/admin/PagesDirectoryClient';
import { requireSeoAdminSession } from '@/lib/seo-intelligence/auth';
import { getPageIntelligenceDirectory } from '@/lib/seo-intelligence/inventory-service';

export const dynamic = 'force-dynamic';

export default async function AdminSeoPagesPage() {
  await requireSeoAdminSession('canViewDashboard');
  const dir = getPageIntelligenceDirectory({ page: 1, pageSize: 200 });
  // Load full canonical 742-page list cleanly via buildCanonicalSeoPageRecords-backed service
  const page1 = dir.items;
  const page2 = getPageIntelligenceDirectory({ page: 2, pageSize: 200 }).items;
  const page3 = getPageIntelligenceDirectory({ page: 3, pageSize: 200 }).items;
  const page4 = getPageIntelligenceDirectory({ page: 4, pageSize: 200 }).items;
  const allPages = [...page1, ...page2, ...page3, ...page4];

  return (
    <div className="space-y-6">
      <div className="border border-charcoal/14 bg-white p-5">
        <h1 className="font-serif text-3xl font-medium text-charcoal">
          742-Page Bilingual Directory &amp; Explainable Health Scorer
        </h1>
        <p className="mt-1 text-xs text-muted">
          Every indexable route ({dir.enCount} English + {dir.mrCount} Marathi) evaluated across 7
          weighted pillars (25 / 20 / 20 / 10 / 10 / 10 / 5). Search Performance stays Unavailable
          rather than failing when GSC/Bing credentials are disconnected.
        </p>
      </div>

      <PagesDirectoryClient initialPages={allPages} facets={dir.facets} />
    </div>
  );
}
