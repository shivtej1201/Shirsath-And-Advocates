import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { getPublishedTeamMembers } from '@/lib/advocate-directory';
import { LOCALES, SITE_CONFIG, getSiteUrl } from '@/lib/constants';
import { getAreasServedCopy, getPublishedDistricts, getPublishedServiceLocations, getServiceLocationUi } from '@/lib/location-directory';
import { getIndexablePracticeLocationEntries } from '@/lib/practice-directory';
import {
  buildLegalResourcesHubEntityGraph,
  buildLegalTopicEntityGraph,
  buildServiceLocationEntityGraph,
  buildServiceLocationMatrixEntityGraph,
  buildTopicLocationEntityGraph,
} from '@/lib/entities/entity-jsonld';
import {
  getIndexableLegalTopics,
  getIndexableTopicLocationEntries,
  getLegalResourcesUi,
} from '@/lib/legal-topics';
import { getIndexableServiceLocationMatrixEntries } from '@/lib/service-location-matrix';
import {
  buildAdvocatePersonJsonLd,
  buildBreadcrumbJsonLd,
  buildOrganizationAndLegalServiceJsonLd,
  buildPracticeAreaServiceJsonLd,
  buildWebPageJsonLd,
  buildWebsiteJsonLd,
} from '@/lib/seo';
import {
  detectKeywordStuffing,
  lintPageSnapshot,
  lintSiteSnapshots,
  type PageSeoSnapshot,
} from '@/lib/seo-content-linter';
import { localizedPath } from '@/lib/utils';

function makeValidSnapshot(overrides: Partial<PageSeoSnapshot> = {}): PageSeoSnapshot {
  return {
    path: '/about',
    title: 'About | Shirsath & Associates',
    description:
      'Overview of Shirsath & Associates, professional approach, and legal practice principles across Maharashtra districts.',
    canonical: `${getSiteUrl()}/about`,
    og: {
      title: 'About | Shirsath & Associates',
      description:
        'Overview of Shirsath & Associates, professional approach, and legal practice principles across Maharashtra districts.',
      type: 'website',
      url: `${getSiteUrl()}/about`,
      image: `${getSiteUrl()}${SITE_CONFIG.defaultOgImage}`,
    },
    h1Texts: ['About Shirsath & Associates'],
    headingLevels: [1, 2, 2],
    jsonLdPayloads: [
      buildWebPageJsonLd({
        locale: 'en',
        subpath: 'about',
        title: 'About | Shirsath & Associates',
        description:
          'Overview of Shirsath & Associates, professional approach, and legal practice principles across Maharashtra districts.',
      }),
      buildBreadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about' },
      ]),
    ],
    bodyText:
      'Shirsath & Associates addresses civil litigation, criminal defence, property disputes, and legal drafting through factual record review and statutory procedure.',
    internalLinks: ['/', '/advocates', '/practice', '/contact'],
    images: [
      {
        src: '/images/brand/sa-monogram.svg',
        alt: '',
        decorative: true,
      },
    ],
    ...overrides,
  };
}

describe('seo-content-linter configurable rule engine', () => {
  it('passes factual legal practice pages without flagging natural legal terms', () => {
    const result = lintPageSnapshot(makeValidSnapshot());
    expect(result.passed).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it('flags missing and multiple H1 headings and skipped heading hierarchy', () => {
    const missingH1 = lintPageSnapshot(makeValidSnapshot({ h1Texts: [] }));
    expect(missingH1.passed).toBe(false);
    expect(missingH1.errors.some((i) => i.ruleId === 'missing-h1')).toBe(true);

    const multipleH1 = lintPageSnapshot(
      makeValidSnapshot({ h1Texts: ['First Heading', 'Second Heading'] })
    );
    expect(multipleH1.passed).toBe(false);
    expect(multipleH1.errors.some((i) => i.ruleId === 'multiple-h1')).toBe(true);

    const skippedHeading = lintPageSnapshot(
      makeValidSnapshot({ headingLevels: [1, 3] })
    );
    expect(skippedHeading.passed).toBe(false);
    expect(skippedHeading.errors.some((i) => i.ruleId === 'skipped-heading-level')).toBe(true);
  });

  it('flags missing or /en/-prefixed canonicals and incomplete OG metadata', () => {
    const enCanonical = lintPageSnapshot(
      makeValidSnapshot({ canonical: `${getSiteUrl()}/en/about` })
    );
    expect(enCanonical.errors.some((i) => i.ruleId === 'en-prefix-canonical')).toBe(true);

    const trailingCanonical = lintPageSnapshot(
      makeValidSnapshot({ canonical: `${getSiteUrl()}/about/` })
    );
    expect(trailingCanonical.errors.some((i) => i.ruleId === 'invalid-canonical')).toBe(true);

    const missingOg = lintPageSnapshot(
      makeValidSnapshot({
        og: { title: 'About', description: 'Desc', type: 'website', url: '', image: '' },
      })
    );
    expect(missingOg.errors.some((i) => i.ruleId === 'missing-og-metadata')).toBe(true);
  });

  it('flags missing WebPage JSON-LD, invalid JSON-LD, and missing BreadcrumbList on subpages', () => {
    const invalidJson = lintPageSnapshot(
      makeValidSnapshot({ jsonLdPayloads: [], jsonLdRaw: ['{not-valid-json'] })
    );
    expect(invalidJson.errors.some((i) => i.ruleId === 'invalid-jsonld')).toBe(true);

    const missingWebPage = lintPageSnapshot(
      makeValidSnapshot({
        jsonLdPayloads: [
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'About', path: '/about/' },
          ]),
        ],
      })
    );
    expect(missingWebPage.errors.some((i) => i.ruleId === 'missing-webpage-jsonld')).toBe(true);

    const missingBreadcrumb = lintPageSnapshot(
      makeValidSnapshot({
        jsonLdPayloads: [
          buildWebPageJsonLd({
            locale: 'en',
            subpath: 'about',
            title: 'About Shirsath & Associates',
            description: 'Overview of Shirsath & Associates legal practice.',
          }),
        ],
      })
    );
    expect(missingBreadcrumb.errors.some((i) => i.ruleId === 'missing-breadcrumb')).toBe(true);
  });

  it('detects prohibited promotional claims and unnatural keyword stuffing while allowing configurable thresholds', () => {
    const promo = lintPageSnapshot(
      makeValidSnapshot({
        bodyText: 'Contact the best lawyer with guaranteed win and free legal consultation in Dhule.',
      })
    );
    expect(promo.errors.some((i) => i.ruleId === 'prohibited-promotional-term')).toBe(true);

    const consecutiveStuffing = detectKeywordStuffing(
      'Bail lawyer bail lawyer bail lawyer bail bail bail bail in Dhule court.'
    );
    expect(consecutiveStuffing.flagged).toBe(true);

    const stuffedBody = Array.from({ length: 12 }, () => 'dhule dhule').join(' ') +
      ' civil property suit documentation court representation office.';
    const stuffed = lintPageSnapshot(makeValidSnapshot({ bodyText: stuffedBody }));
    expect(stuffed.errors.some((i) => i.ruleId === 'keyword-stuffing')).toBe(true);

    const strictCustom = detectKeywordStuffing(
      'Civil suits and civil pleadings follow civil procedure before civil courts across civil jurisdictions in civil appeals and civil applications with documentary evidence and statutory limitation rules under civil jurisprudence.',
      {
        maxKeywordDensityRatio: 0.15,
        minWordsForDensityCheck: 20,
        minTokenCountForStuffing: 4,
        maxConsecutiveRepeat: 3,
      }
    );
    expect(strictCustom.flagged).toBe(true);
  });

  it('detects broken internal links, /en/ links, missing image alt, and cross-page duplicates', () => {
    const knownPaths = new Set(['/', '/about/', '/advocates/', '/practice/', '/contact/']);
    const badLinksAndImage = lintPageSnapshot(
      makeValidSnapshot({
        internalLinks: ['/en/about/', '/nonexistent-page/'],
        images: [{ src: '/images/office/office-placeholder.png', alt: '' }],
      }),
      {},
      knownPaths
    );
    expect(badLinksAndImage.errors.some((i) => i.ruleId === 'en-prefix-internal-link')).toBe(true);
    expect(badLinksAndImage.errors.some((i) => i.ruleId === 'broken-internal-link')).toBe(true);
    expect(badLinksAndImage.errors.some((i) => i.ruleId === 'missing-image-alt')).toBe(true);

    const dupReport = lintSiteSnapshots([
      makeValidSnapshot({ path: '/about/' }),
      makeValidSnapshot({ path: '/office/' }),
    ]);
    expect(dupReport.passed).toBe(false);
    expect(dupReport.errors.some((i) => i.ruleId === 'duplicate-title')).toBe(true);
    expect(dupReport.errors.some((i) => i.ruleId === 'duplicate-description')).toBe(true);
    expect(dupReport.errors.some((i) => i.ruleId === 'duplicate-h1')).toBe(true);
  });

  it('passes all 742 indexable bilingual pages cleanly without SEO or content errors', () => {
    const snapshots: PageSeoSnapshot[] = [];
    const baseUrl = getSiteUrl();

    for (const locale of LOCALES) {
      const content = getContent(locale);
      const areasCopy = getAreasServedCopy(locale);
      const homePath = localizedPath(locale);

      const pushPage = (
        subpath: string,
        title: string,
        description: string,
        h1: string,
        bodyText: string,
        extraJsonLd: Array<Record<string, unknown>> = [],
        breadcrumbLabel?: string
      ) => {
        const path = localizedPath(locale, subpath || undefined);
        const canonical = `${baseUrl}${path}`;
        const isHome = subpath === '';
        const breadcrumbs = isHome
          ? []
          : [
              buildBreadcrumbJsonLd([
                { name: content.breadcrumbs.home, path: homePath },
                { name: breadcrumbLabel ?? h1, path },
              ]),
            ];

        snapshots.push({
          path,
          isHome,
          title,
          description,
          canonical,
          og: {
            title,
            description,
            type: 'website',
            url: canonical,
            image: `${baseUrl}${SITE_CONFIG.defaultOgImage}`,
          },
          h1Texts: [h1],
          headingLevels: [1, 2, 2],
          jsonLdPayloads: [
            buildWebPageJsonLd({
              locale,
              subpath: subpath || undefined,
              title,
              description,
            }),
            ...breadcrumbs,
            ...extraJsonLd,
          ],
          bodyText,
          internalLinks: [homePath],
        });
      };

      pushPage(
        '',
        content.seo.pages.home.title,
        content.seo.pages.home.description,
        content.home.title,
        [content.home.factualDescription, content.home.introHeading, ...content.home.introBody].join(' '),
        [
          buildWebsiteJsonLd(locale),
          ...buildOrganizationAndLegalServiceJsonLd(locale),
          buildAdvocatePersonJsonLd(locale),
        ]
      );

      pushPage(
        'about',
        content.seo.pages.about.title,
        content.seo.pages.about.description,
        content.about.title,
        [
          content.about.lead,
          ...content.about.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
        ].join(' '),
        [],
        content.breadcrumbs.about
      );

      pushPage(
        'advocates',
        content.seo.pages.advocates.title,
        content.seo.pages.advocates.description,
        content.team.title,
        [content.team.lead, ...content.team.overviewParagraphs].join(' '),
        [],
        content.breadcrumbs.advocates
      );

      for (const member of getPublishedTeamMembers(locale)) {
        pushPage(
          `advocates/${member.slug}`,
          member.seoTitle ?? content.seo.pages.advocateProfile.title,
          member.seoDescription ?? content.seo.pages.advocateProfile.description,
          member.name,
          [content.advocate.pageLead, ...member.biographyParagraphs].join(' '),
          [buildAdvocatePersonJsonLd(locale, member.slug ?? undefined)],
          member.name
        );
      }

      pushPage(
        'practice',
        content.seo.pages.practice.title,
        content.seo.pages.practice.description,
        content.practice.title,
        [content.practice.lead, content.practice.complianceNote].join(' '),
        [],
        content.breadcrumbs.practice
      );

      for (const area of content.practice.areas) {
        pushPage(
          `practice/${area.slug}`,
          area.seoTitle,
          area.seoDescription,
          area.title,
          [area.overview, ...area.natureOfWork, ...area.servicesProvided, area.proceduralContext].join(' '),
          [
            buildPracticeAreaServiceJsonLd({
              locale,
              subpath: `practice/${area.slug}`,
              serviceName: area.title,
              description: area.seoDescription,
            }),
          ],
          area.title
        );
      }

      pushPage(
        'office',
        content.seo.pages.office.title,
        content.seo.pages.office.description,
        content.office.title,
        [content.office.lead, content.office.mapDescription, content.office.directionsValue].join(' '),
        [...buildOrganizationAndLegalServiceJsonLd(locale)],
        content.breadcrumbs.office
      );

      pushPage(
        'contact',
        content.seo.pages.contact.title,
        content.seo.pages.contact.description,
        content.contact.title,
        [content.contact.lead, content.contact.declarationReminder].join(' '),
        [],
        content.breadcrumbs.contact
      );

      pushPage(
        'declaration',
        content.seo.pages.declaration.title,
        content.seo.pages.declaration.description,
        content.declaration.title,
        [
          content.declaration.lead,
          ...content.declaration.statements.flatMap((s) => [s.heading, s.body]),
        ].join(' '),
        [],
        content.breadcrumbs.declaration
      );

      pushPage(
        'areas',
        areasCopy.seoTitle,
        areasCopy.seoDescription,
        areasCopy.title,
        [areasCopy.lead, areasCopy.activeSectionDescription, areasCopy.plannedSectionDescription].join(' '),
        [],
        areasCopy.breadcrumbLabel
      );

      for (const district of getPublishedDistricts(locale)) {
        pushPage(
          `areas-served/${district.slug}`,
          district.seoTitle,
          district.seoDescription,
          district.headline,
          [district.summary, district.judicialContext].join(' '),
          [...buildOrganizationAndLegalServiceJsonLd(locale)],
          district.name
        );
      }

      for (const entry of getIndexablePracticeLocationEntries(locale)) {
        if (!entry.copy) {
          throw new Error(`Missing localized copy for indexable entry ${entry.slug}`);
        }
        pushPage(
          entry.slug,
          entry.copy.seoTitle,
          entry.copy.seoDescription,
          entry.copy.h1,
          [
            entry.copy.subtitle,
            ...entry.copy.introParagraphs,
            ...entry.copy.workItems,
            entry.copy.forumParagraph,
            entry.copy.locationContextParagraph,
          ].join(' '),
          [
            buildPracticeAreaServiceJsonLd({
              locale,
              subpath: entry.slug,
              serviceName: entry.practiceAreaTitle,
              description: entry.copy.seoDescription,
            }),
          ],
          entry.copy.h1
        );
      }

      const ui = getServiceLocationUi(locale);
      for (const loc of getPublishedServiceLocations()) {
        const subpath = `areas-served/${loc.districtId}/${loc.slug}`;
        const locationName = locale === 'mr' ? loc.nameMr : loc.name;
        const stateName = locale === 'mr' ? loc.stateMr : loc.state;
        const h1 =
          locale === 'mr'
            ? `${locationName}, ${stateName} — विधी सेवा व कायदेशीर मार्गदर्शन`
            : `${ui.titlePrefix} ${locationName}, ${stateName}`;
        const graph = buildServiceLocationEntityGraph({
          locale,
          location: loc,
          breadcrumbs: [
            { name: content.breadcrumbs.home, path: homePath },
            { name: areasCopy.breadcrumbLabel, path: localizedPath(locale, 'areas') },
            {
              name: loc.districtName[locale],
              path: localizedPath(locale, `areas-served/${loc.districtId}`),
            },
            { name: locationName, path: localizedPath(locale, subpath) },
          ],
        });

        pushPage(
          subpath,
          loc.seoTitle[locale],
          loc.seoDescription[locale],
          h1,
          [
            loc.description[locale],
            loc.districtRelationshipNote[locale],
            loc.planningContext[locale],
            loc.serviceExplanation[locale],
            ...loc.faqs[locale].flatMap((faq) => [faq.question, faq.answer]),
          ].join(' '),
          graph,
          locationName
        );
      }

      // All 234 Service × Location pages per locale (468 total)
      for (const entry of getIndexableServiceLocationMatrixEntries(locale)) {
        const graph = buildServiceLocationMatrixEntityGraph({
          locale,
          entry,
          breadcrumbs: [
            { name: content.breadcrumbs.home, path: homePath },
            { name: content.breadcrumbs.practice, path: localizedPath(locale, 'practice') },
            { name: entry.serviceTitle, path: entry.serviceHref },
            { name: entry.locationName, path: entry.href },
          ],
        });

        pushPage(
          entry.subpath,
          entry.seoTitle,
          entry.seoDescription,
          entry.h1,
          [
            entry.subtitle,
            ...entry.introParagraphs,
            ...entry.workItems,
            entry.forumParagraph,
            ...entry.recordsItems,
            entry.recordsNote,
            ...entry.practicalConsiderations,
            entry.advocateRoleParagraph,
            entry.officeRelationNote,
            ...entry.faqs.flatMap((faq) => [faq.question, faq.answer]),
          ].join(' '),
          graph,
          `${entry.serviceTitle} ${entry.locationName}`
        );
      }

      // Legal Resources Hub
      const legalUi = getLegalResourcesUi(locale);
      const hubTopics = getIndexableLegalTopics(locale);
      const hubTopicLocations = getIndexableTopicLocationEntries(locale);
      const hubPath = localizedPath(locale, 'legal-resources');
      const hubGraph = buildLegalResourcesHubEntityGraph({
        locale,
        title: legalUi.hubSeoTitle,
        description: legalUi.hubSeoDescription,
        topics: hubTopics,
        topicLocations: hubTopicLocations,
        breadcrumbs: [
          { name: content.breadcrumbs.home, path: homePath },
          { name: content.breadcrumbs.legalResources ?? legalUi.backToHubLabel, path: hubPath },
        ],
      });
      pushPage(
        'legal-resources',
        legalUi.hubSeoTitle,
        legalUi.hubSeoDescription,
        legalUi.hubTitle,
        [legalUi.hubLead, legalUi.hubComplianceNote, legalUi.disclaimerNote].join(' '),
        hubGraph,
        content.breadcrumbs.legalResources ?? legalUi.backToHubLabel
      );

      // 18 Legal Topic pages per locale (36 total)
      for (const topic of hubTopics) {
        const topicGraph = buildLegalTopicEntityGraph({
          locale,
          entry: topic,
          breadcrumbs: [
            { name: content.breadcrumbs.home, path: homePath },
            { name: content.breadcrumbs.legalResources ?? legalUi.backToHubLabel, path: hubPath },
            { name: topic.title, path: topic.href },
          ],
        });
        pushPage(
          topic.subpath,
          topic.seoTitle,
          topic.seoDescription,
          topic.h1,
          topic.fullFingerprintText,
          topicGraph,
          topic.title
        );
      }

      // 18 Selective Topic x Location pages per locale (36 total)
      for (const tl of hubTopicLocations) {
        const tlGraph = buildTopicLocationEntityGraph({
          locale,
          entry: tl,
          breadcrumbs: [
            { name: content.breadcrumbs.home, path: homePath },
            { name: content.breadcrumbs.legalResources ?? legalUi.backToHubLabel, path: hubPath },
            { name: tl.topicTitle, path: tl.topicHref },
            { name: tl.locationDisplay, path: tl.href },
          ],
        });
        pushPage(
          tl.subpath,
          tl.seoTitle,
          tl.seoDescription,
          tl.h1,
          tl.fullFingerprintText,
          tlGraph,
          tl.locationDisplay
        );
      }
    }

    const report = lintSiteSnapshots(snapshots);
    expect(report.totalPages).toBe(742);
    expect(report.errors).toEqual([]);
    expect(report.warnings).toEqual([]);
    expect(report.passed).toBe(true);
  }, 30_000);
});
