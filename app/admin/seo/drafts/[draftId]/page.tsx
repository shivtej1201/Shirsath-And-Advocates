import React from 'react';
import { notFound } from 'next/navigation';
import { DraftBilingualPreview } from '@/components/seo/DraftBilingualPreview';
import { getOptionalSeoSession } from '@/lib/seo-intelligence/auth';
import { recordSeoAuditLog } from '@/lib/seo-intelligence/db';
import { getPhase92RenderableDraftItem } from '@/lib/seo/phase9-2-bilingual-expansion';

export const dynamic = 'force-dynamic';

export default async function AdminSeoDraftDetailPage({
  params,
}: {
  params: Promise<{ draftId: string }>;
}) {
  const { draftId } = await params;
  const item = getPhase92RenderableDraftItem(draftId);
  if (!item) {
    notFound();
  }

  const session = await getOptionalSeoSession();
  await recordSeoAuditLog({
    actorUserId: session.user?.id ?? null,
    action: 'DRAFT_PREVIEW_VIEWED',
    resourceType: 'bilingual_draft_preview',
    resourceId: item.id,
    metadata: {
      kind: item.kind,
      publicationState:
        item.kind === 'draft_topic' ? item.draft.publicationState : item.blueprint.workflowState,
      indexable: false,
      inSitemap: false,
    },
  });

  return <DraftBilingualPreview item={item} />;
}
