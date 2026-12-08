import React from 'react';
import { notFound } from 'next/navigation';
import { DraftBilingualPreview } from '@/components/seo/DraftBilingualPreview';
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

  return <DraftBilingualPreview item={item} />;
}
