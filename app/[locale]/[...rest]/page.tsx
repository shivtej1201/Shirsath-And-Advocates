import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { buildNotFoundMetadata } from '@/lib/seo';
import { resolveLocale } from '@/lib/utils';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; rest: string[] }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildNotFoundMetadata(resolveLocale(locale));
}

export default function CatchAllNotFoundPage() {
  notFound();
}
