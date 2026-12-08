'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, ShieldAlert } from 'lucide-react';
import {
  LegalFindingAdjudicationPanel,
  type LegalFindingAdjudicationPanelProps,
} from '@/components/admin/LegalFindingAdjudicationPanel';
import type {
  Phase92DistrictForumEntry,
  Phase92DraftFaqItem,
  Phase92LocalizedDraftBody,
  Phase92RenderableDraftItem,
} from '@/lib/seo/phase9-2-bilingual-expansion';

type PreviewMode = 'en' | 'mr' | 'side_by_side';

export function isSafeHttpsExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function serializeSafePreviewJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
}

interface LocalizedPreviewContent {
  locale: 'en' | 'mr';
  badgeText: string;
  heading: string;
  subsummary: string;
  targetPaths: string[];
  targetCanonicalDisplay?: string;
  introductionParagraphs: string[];
  frameworkHeading: string;
  frameworkItems: string[];
  stepsHeading: string;
  steps: string[];
  docsHeading: string;
  documents: string[];
  courtHeading: string;
  courtSummary: string;
  limitsHeading: string;
  limitations: string[];
  faqsHeading: string;
  faqs: Phase92DraftFaqItem[];
  dlsaNote?: string;
  relatedLinks: Array<{ label: string; href: string }>;
  disclaimerNote: string;
}

function toDraftTopicLocaleContent(
  draft: Extract<Phase92RenderableDraftItem, { kind: 'draft_topic' }>['draft'],
  locale: 'en' | 'mr'
): LocalizedPreviewContent {
  const body: Phase92LocalizedDraftBody = locale === 'en' ? draft.en : draft.mr;
  const isMr = locale === 'mr';
  return {
    locale,
    badgeText: isMr ? 'मराठी आवृत्ती (mr-IN · DRAFT)' : 'English Edition (en-IN · DRAFT)',
    heading: body.h1,
    subsummary: body.eyebrow,
    targetPaths: [body.urlPath],
    targetCanonicalDisplay: body.canonicalUrl,
    introductionParagraphs: [body.introduction],
    frameworkHeading: isMr ? 'वैधानिक तरतुदी व कायदेशीर आधार' : 'Statutory Framework & Governing Law',
    frameworkItems: body.statutoryFramework,
    stepsHeading: isMr ? 'पायरीनिहाय कायदेशीर प्रक्रिया' : 'Step-by-Step Procedural Stages',
    steps: body.proceduralSteps,
    docsHeading: isMr ? 'आवश्यक कागदपत्र तपासणी यादी' : 'Documents Verification Checklist',
    documents: body.documentsChecklist,
    courtHeading: isMr ? 'सक्षम न्यायालयीन व महसुली कार्यक्षेत्र' : 'Competent Courts & Authorities',
    courtSummary: body.competentForumsAndAuthorities,
    limitsHeading: isMr ? 'महत्त्वाच्या कायदेशीर मर्यादा व अपवाद' : 'Important Statutory Limits & Exceptions',
    limitations: body.limitationsAndExceptions,
    faqsHeading: isMr
      ? `नेहमी विचारले जाणारे प्रश्न (${body.faqs.length})`
      : `Frequently Asked Legal Questions (${body.faqs.length})`,
    faqs: body.faqs,
    dlsaNote: body.dlsaHelplineNote,
    relatedLinks: body.relatedCanonicalLinks,
    disclaimerNote: body.disclaimerNote,
  };
}

function toBlueprintLocaleContent(
  blueprint: Extract<Phase92RenderableDraftItem, { kind: 'expand_blueprint' }>['blueprint'],
  locale: 'en' | 'mr'
): LocalizedPreviewContent {
  const isMr = locale === 'mr';
  return {
    locale,
    badgeText: isMr
      ? 'मराठी संवर्धन मसुदा (mr-IN · REVIEW_PENDING)'
      : 'English Enrichment Spec (en-IN · REVIEW_PENDING)',
    heading: isMr ? blueprint.mrSectionTitle : blueprint.enSectionTitle,
    subsummary: isMr ? blueprint.mrSummary : blueprint.enSummary,
    targetPaths: isMr ? blueprint.targetCanonicalUrlsMr : blueprint.targetCanonicalUrlsEn,
    introductionParagraphs: isMr ? blueprint.mrDetailedParagraphs : blueprint.enDetailedParagraphs,
    frameworkHeading: isMr ? 'सुधारणेतील मुख्य मुद्दे' : 'Key Statutory Additions Planned',
    frameworkItems: isMr ? blueprint.mrPoints : blueprint.enPoints,
    stepsHeading: isMr ? 'प्राथमिक तयारीचे टप्पे' : 'Preparation & Procedural Steps',
    steps: isMr ? blueprint.mrPreparationSteps : blueprint.enPreparationSteps,
    docsHeading: isMr ? 'संबंधित कागदपत्र यादी' : 'Supporting Documents Checklist',
    documents: isMr ? blueprint.mrDocumentsChecklist : blueprint.enDocumentsChecklist,
    courtHeading: isMr
      ? 'महाराष्ट्र न्यायालयीन स्तर व अधिकारक्षेत्र (तालुका -> जिल्हा -> उच्च न्यायालय)'
      : 'Maharashtra Court Hierarchy (Taluka Courts -> District Courts -> Bombay High Court)',
    courtSummary: isMr ? blueprint.mrCourtHierarchyNote : blueprint.enCourtHierarchyNote,
    limitsHeading: isMr ? 'पालन व प्रकाशन नियंत्रण' : 'Compliance & Publication Boundary',
    limitations: isMr
      ? [
          'हे संवर्धन विद्यमान प्रमाणित URL वरच जोडले जाईल; कोणतीही अतिरिक्त किंवा स्पर्धक URL तयार होणार नाही.',
          'अधिवक्ता व मालक मंजुरीशिवाय सार्वजनिक साइटवर प्रसारण केले जात नाही.',
        ]
      : [
          'Appends directly inside existing verified canonical pages without spawning competing URLs or Hinglish doorway clones.',
          'Remains staged in REVIEW_PENDING until Advocate legal review and Owner Stage-5 authorization.',
        ],
    faqsHeading: isMr
      ? `अतिरिक्त प्रश्नोत्तरे (${blueprint.mrFaqs.length})`
      : `Planned FAQ Additions (${blueprint.enFaqs.length})`,
    faqs: isMr ? blueprint.mrFaqs : blueprint.enFaqs,
    relatedLinks: (isMr ? blueprint.targetCanonicalUrlsMr : blueprint.targetCanonicalUrlsEn).map(
      (href) => ({
        label: isMr ? `लक्ष्य पृष्ठ: ${href}` : `Target Canonical Page: ${href}`,
        href,
      })
    ),
    disclaimerNote: isMr
      ? 'सामान्य शैक्षणिक कायदेशीर माहिती मसुदा — अंतिम प्रकाशन मालक व अधिवक्ता मंजुरीनंतरच.'
      : 'Educational legal enrichment preview awaiting Advocate verification and Owner approval prior to publication.',
  };
}

function DistrictForumMatrixCard({
  rows,
  locale,
}: {
  rows: Phase92DistrictForumEntry[];
  locale: 'en' | 'mr';
}) {
  const isMr = locale === 'mr';
  return (
    <section className="rounded-lg border border-[#171717]/12 bg-[#FAF7F2]/60 p-5">
      <h3 className="font-serif text-lg font-medium text-[#171717]">
        {isMr
          ? 'जिल्हावार तालुका -> जिल्हा -> उच्च न्यायालय कार्यक्षेत्र व जबाबदार अधिवक्ता'
          : 'District-Wise Court Hierarchy (Taluka -> District -> High Court) & Assigned Counsel'}
      </h3>
      <p className="mt-1 text-xs text-[#6F6A62]">
        {isMr
          ? 'प्रत्येक जिल्ह्यासाठी स्वतंत्र व निश्चित अधिवक्ता नेमणूक आणि चढत्या क्रमाने न्यायालयीन स्तर लागू आहेत.'
          : 'Strict single-district counsel isolation preserved across Dhule, Nandurbar, Nashik, and Pune with bottom-up court progression.'}
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div
            key={row.districtSlug}
            className="rounded border border-[#171717]/12 bg-white p-3.5 text-xs"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#171717]/8 pb-2">
              <span className="font-serif text-sm font-semibold text-[#171717]">
                {isMr ? row.districtNameMr : row.districtNameEn}
              </span>
              <Link
                href={isMr ? `/mr/advocates/${row.advocateSlug}` : `/advocates/${row.advocateSlug}`}
                className="font-medium text-[#7D5F32] underline decoration-[#B08D57]/60 underline-offset-4 hover:text-[#171717]"
              >
                {isMr ? row.advocateNameMr : row.advocateNameEn}
              </Link>
            </div>
            <p className="mt-2 leading-relaxed text-[#171717]/90">
              <span className="font-semibold">
                {isMr ? 'तालुका व स्थानिक स्तर: ' : 'Taluka & Local Tier: '}
              </span>
              {isMr ? row.talukaForumsMr : row.talukaForumsEn}
            </p>
            <p className="mt-1.5 leading-relaxed text-[#6F6A62]">
              <span className="font-semibold text-[#171717]">
                {isMr ? 'जिल्हा व अपिलीय स्तर: ' : 'District & Appellate Tier: '}
              </span>
              {isMr ? row.districtAndAppellateForumsMr : row.districtAndAppellateForumsEn}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function LocalizedContentArticle({
  content,
  districtMatrix,
}: {
  content: LocalizedPreviewContent;
  districtMatrix: Phase92DistrictForumEntry[];
}) {
  const isMr = content.locale === 'mr';
  return (
    <article
      lang={isMr ? 'mr-IN' : 'en-IN'}
      className="space-y-6 rounded-lg border border-[#171717]/14 bg-white p-6 shadow-xs"
    >
      <div className="border-b border-[#171717]/10 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[#F2EADF] px-3 py-1 text-[11px] font-semibold text-[#7D5F32]">
            {content.badgeText}
          </span>
          <span className="font-mono text-[11px] text-[#6F6A62]">
            robots: noindex, nofollow
          </span>
        </div>
        <p className="mt-3 text-xs font-medium uppercase tracking-[0.16em] text-[#7D5F32]">
          {content.subsummary}
        </p>
        <h2 className="mt-1 font-serif text-2xl font-medium leading-snug text-[#171717]">
          {content.heading}
        </h2>
        <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-[#6F6A62]">
          {content.targetPaths.map((p) => (
            <span key={p} className="rounded bg-[#FAF7F2] px-2 py-0.5 font-mono text-[#171717]">
              {p}
            </span>
          ))}
        </div>
        {content.targetCanonicalDisplay ? (
          <p className="mt-1 font-mono text-[11px] text-[#6F6A62]">
            Proposed Canonical: {content.targetCanonicalDisplay}
          </p>
        ) : null}
      </div>

      <div className="space-y-3 font-sans text-sm leading-relaxed text-[#171717]/90">
        {content.introductionParagraphs.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      {content.dlsaNote ? (
        <aside className="rounded border-l-2 border-[#B08D57] bg-[#FAF7F2] p-4 text-xs leading-relaxed text-[#171717]">
          {content.dlsaNote}
        </aside>
      ) : null}

      <section>
        <h3 className="font-serif text-lg font-medium text-[#171717]">
          {content.frameworkHeading}
        </h3>
        <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#171717]/90">
          {content.frameworkItems.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2 rounded border border-[#171717]/10 bg-[#FAF9F6] p-3">
              <span className="font-mono font-semibold text-[#7D5F32]">{idx + 1}.</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="font-serif text-lg font-medium text-[#171717]">{content.stepsHeading}</h3>
        <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#171717]/90">
          {content.steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-2.5 rounded border border-[#171717]/10 bg-white p-3">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#171717] text-[10px] font-semibold text-white">
                {idx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h3 className="font-serif text-lg font-medium text-[#171717]">{content.docsHeading}</h3>
        <ul className="mt-2.5 grid gap-2 sm:grid-cols-2 text-xs leading-relaxed text-[#171717]/90">
          {content.documents.map((doc, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 rounded border border-[#171717]/10 bg-[#FAF7F2]/50 p-3"
            >
              <CheckCircle2 aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7D5F32]" />
              <span>{doc}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded border border-[#171717]/12 bg-white p-4 text-xs">
        <h3 className="font-serif text-base font-medium text-[#171717]">{content.courtHeading}</h3>
        <p className="mt-1.5 leading-relaxed text-[#6F6A62]">{content.courtSummary}</p>
      </section>

      <DistrictForumMatrixCard rows={districtMatrix} locale={content.locale} />

      <section>
        <h3 className="font-serif text-lg font-medium text-[#171717]">{content.limitsHeading}</h3>
        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#6F6A62]">
          {content.limitations.map((lim, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="font-bold text-[#7D5F32]">•</span>
              <span>{lim}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="font-serif text-lg font-medium text-[#171717]">{content.faqsHeading}</h3>
        <div className="mt-2.5 space-y-2.5">
          {content.faqs.map((faq, idx) => (
            <div key={idx} className="rounded border border-[#171717]/12 bg-[#FAF9F6] p-3.5 text-xs">
              <p className="font-semibold text-[#171717]">
                Q{idx + 1}. {faq.question}
              </p>
              <p className="mt-1 leading-relaxed text-[#6F6A62]">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {content.relatedLinks.length > 0 ? (
        <section className="border-t border-[#171717]/10 pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6F6A62]">
            {isMr ? 'संबंधित प्रमाणित अंतर्गत दुवे' : 'Related Canonical Pages'}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {content.relatedLinks.map((lnk) => (
              <Link
                key={lnk.href}
                href={lnk.href}
                className="inline-flex items-center gap-1 rounded border border-[#171717]/15 bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-[#171717] hover:border-[#B08D57]"
              >
                <span>{lnk.label}</span>
                <ArrowRight aria-hidden="true" className="h-3 w-3" />
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <footer className="rounded border border-[#171717]/12 bg-[#F2EADF]/50 p-4 text-xs text-[#6F6A62]">
        <p>{content.disclaimerNote}</p>
        <p className="mt-1.5 font-medium text-[#171717]">
          {isMr
            ? 'अधिकृत कार्यालय: पिंपळनेर, ता. साक्री, जि. धुळे, महाराष्ट्र ४२४३०६ · दूरध्वनी / व्हॉट्सअ‍ॅप: +91 7887512383'
            : 'Verified Office: Pimpalner, Tal. Sakri, Dist. Dhule, Maharashtra 424306 · Phone / WhatsApp: +91 7887512383'}
        </p>
      </footer>
    </article>
  );
}

export function DraftBilingualPreview({
  item,
  adjudicationProps,
}: {
  item: Phase92RenderableDraftItem;
  adjudicationProps?: LegalFindingAdjudicationPanelProps;
}) {
  const [mode, setMode] = useState<PreviewMode>('side_by_side');
  const [showJsonLd, setShowJsonLd] = useState(false);

  const enContent =
    item.kind === 'draft_topic'
      ? toDraftTopicLocaleContent(item.draft, 'en')
      : toBlueprintLocaleContent(item.blueprint, 'en');
  const mrContent =
    item.kind === 'draft_topic'
      ? toDraftTopicLocaleContent(item.draft, 'mr')
      : toBlueprintLocaleContent(item.blueprint, 'mr');
  const districtMatrix =
    item.kind === 'draft_topic' ? item.draft.districtForumMatrix : item.districtForumMatrix;
  const legalSources =
    item.kind === 'draft_topic'
      ? item.draft.verifiedLegalSources
      : item.blueprint.verifiedLegalSources.map((url) => ({ label: url, url }));

  const isTopic = item.kind === 'draft_topic';
  const workflowState = isTopic ? item.draft.publicationState : item.blueprint.workflowState;
  const clusterId = isTopic ? item.draft.sourceClusterId : item.blueprint.sourceClusterId;
  const enWords = isTopic ? item.draft.en.wordCount : item.audit.enWordCount;
  const mrWords = isTopic ? item.draft.mr.wordCount : item.audit.mrWordCount;

  return (
    <div className="space-y-6">
      <div className="rounded-lg border-2 border-amber-700/40 bg-amber-50/70 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" />
            <div className="text-xs">
              <p className="font-semibold uppercase tracking-wider text-amber-900">
                {workflowState} · Non-Indexable (`noindex, nofollow`) · Excluded from 742-URL Public Sitemap
              </p>
              <p className="mt-1 text-[#171717]">
                Approval Gates: Advocate Legal Review <span className="font-semibold">PENDING</span>{' '}
                · Owner Publication Sign-Off <span className="font-semibold">PENDING</span> · Auto-Publish
                Lock: <span className="font-semibold">ENFORCED</span>
              </p>
              <p className="mt-1 text-[#171717]">
                <span className="font-mono font-semibold">{item.id}</span> ({clusterId}) — BCI Rule
                36 Compliance:{' '}
                <span className="font-semibold">
                  {item.audit.compliancePassed ? 'PASSED' : 'BLOCKED'}
                </span>{' '}
                · EN Words: <span className="tabular-nums font-semibold">{enWords}</span> · MR Words:{' '}
                <span className="tabular-nums font-semibold">{mrWords}</span> · Workbook Keywords
                Mapped: <span className="tabular-nums font-semibold">{item.mappedWorkbookKeywords.length}</span>
              </p>
              {isTopic ? (
                <p className="mt-1 text-[#6F6A62]">
                  Stage-12 Automated Criteria: {item.audit.criteriaPassedCount}/12 passed (awaiting{' '}
                  {item.audit.missingCriteria.join(', ')}). Semantic overlap with nearest live URL:{' '}
                  {item.audit.semanticOverlapPct}% ({item.audit.closestExistingPath}).
                </p>
              ) : (
                <p className="mt-1 text-[#6F6A62]">
                  In-place canonical enrichment targeting {item.blueprint.targetCanonicalUrlsEn.length}{' '}
                  EN + {item.blueprint.targetCanonicalUrlsMr.length} MR existing published routes (0
                  doorway URLs created).
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/seo/drafts"
              className="inline-flex items-center gap-1.5 rounded border border-[#171717]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#171717] hover:border-[#B08D57]"
            >
              <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
              <span>All Drafts (2+6)</span>
            </Link>
            <Link
              href="/admin/seo/queries"
              className="rounded bg-[#171717] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2a2a2a]"
            >
              Approval Queue
            </Link>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#171717]/12 bg-white p-4">
        <div role="group" aria-label="Draft language preview mode" className="flex flex-wrap gap-2">
          {(
            [
              ['en', 'English Preview (en-IN)'],
              ['mr', 'मराठी आवृत्ती (mr-IN)'],
              ['side_by_side', 'Side-by-Side EN / MR Parity'],
            ] as Array<[PreviewMode, string]>
          ).map(([key, label]) => {
            const active = mode === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(key)}
                className={`min-h-[44px] rounded-md border px-3 py-2 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] ${
                  active
                    ? 'border-[#171717] bg-[#171717] text-white'
                    : 'border-[#171717]/20 bg-[#FAF7F2] text-[#171717] hover:bg-[#F2EADF]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {isTopic ? (
          <button
            type="button"
            onClick={() => setShowJsonLd((v) => !v)}
            className="rounded border border-[#171717]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#171717] hover:border-[#B08D57]"
          >
            {showJsonLd ? 'Hide Schema JSON-LD (@graph)' : 'Inspect Schema JSON-LD (@graph)'}
          </button>
        ) : null}
      </div>

      {isTopic && showJsonLd ? (
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-lg border border-[#171717]/12 bg-white p-4">
            <h3 className="font-serif text-base font-medium text-[#171717]">
              English JSON-LD `@graph` ({item.draft.en.schemaGraphTypes.join(', ')})
            </h3>
            <pre className="mt-2 max-h-80 overflow-auto rounded bg-[#FAF9F6] p-3 text-[11px] text-[#171717]">
              {serializeSafePreviewJsonLd(item.draft.en.schemaJsonLd)}
            </pre>
          </div>
          <div className="rounded-lg border border-[#171717]/12 bg-white p-4">
            <h3 className="font-serif text-base font-medium text-[#171717]">
              Marathi JSON-LD `@graph` ({item.draft.mr.schemaGraphTypes.join(', ')})
            </h3>
            <pre className="mt-2 max-h-80 overflow-auto rounded bg-[#FAF9F6] p-3 text-[11px] text-[#171717]">
              {serializeSafePreviewJsonLd(item.draft.mr.schemaJsonLd)}
            </pre>
          </div>
        </section>
      ) : null}

      <div className={mode === 'side_by_side' ? 'grid gap-6 xl:grid-cols-2' : 'space-y-6'}>
        {mode === 'en' || mode === 'side_by_side' ? (
          <LocalizedContentArticle content={enContent} districtMatrix={districtMatrix} />
        ) : null}
        {mode === 'mr' || mode === 'side_by_side' ? (
          <LocalizedContentArticle content={mrContent} districtMatrix={districtMatrix} />
        ) : null}
      </div>

      {adjudicationProps ? <LegalFindingAdjudicationPanel {...adjudicationProps} /> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
          <h3 className="font-serif text-lg font-medium text-[#171717]">
            Verified Statutory Sources &amp; Official Portals ({legalSources.length})
          </h3>
          <ul className="mt-3 space-y-2 text-xs">
            {legalSources
              .filter((src) => isSafeHttpsExternalUrl(src.url))
              .map((src) => (
              <li key={src.url} className="flex items-center justify-between gap-2 rounded border border-[#171717]/10 bg-[#FAF7F2]/40 p-2.5">
                <span className="font-medium text-[#171717]">{src.label}</span>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[#7D5F32] underline"
                >
                  <span>{src.url}</span>
                  <ExternalLink aria-hidden="true" className="h-3 w-3" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-[#171717]/12 bg-white p-5">
          <h3 className="font-serif text-lg font-medium text-[#171717]">
            Workbook Queries Mapped Cleanly Here ({item.mappedWorkbookKeywords.length})
          </h3>
          <p className="mt-1 text-xs text-[#6F6A62]">
            These imported spreadsheet queries resolve directly to this bilingual draft/enrichment
            without spawning duplicate Hinglish doorway pages.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.mappedWorkbookKeywords.map((kw) => (
              <span
                key={`${kw.rowNumber}-${kw.rawKeyword}`}
                className="rounded border border-[#171717]/12 bg-[#FAF7F2] px-2 py-0.5 text-[11px] text-[#171717]"
              >
                {kw.rawKeyword} <span className="text-[#6F6A62]">({kw.phase92Action})</span>
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
