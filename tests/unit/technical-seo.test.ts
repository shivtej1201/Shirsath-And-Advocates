import { afterEach, describe, expect, it } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { getSiteUrl } from '@/lib/constants';
import { evaluatePracticeLocationIndexability } from '@/lib/indexation-validator';
import { buildNotFoundMetadata, buildPageMetadata } from '@/lib/seo';
import {
  computeCrawlDepths,
  detectHostLeakage,
  validateBreadcrumbParity,
  validateCanonicalUrl,
  validateExternalLink,
  validateRobotsTxt,
  validateSitemapXml,
} from '@/lib/technical-seo-audit';
import { normalizeRequestPathname } from '@/lib/utils';

describe('US-04 technical SEO hardening & validation', () => {
  const originalEnv = {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    VERCEL_ENV: process.env.VERCEL_ENV,
    VERCEL_URL: process.env.VERCEL_URL,
    VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  };

  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_URL = originalEnv.NEXT_PUBLIC_SITE_URL;
    process.env.VERCEL_ENV = originalEnv.VERCEL_ENV;
    process.env.VERCEL_URL = originalEnv.VERCEL_URL;
    process.env.VERCEL_PROJECT_PRODUCTION_URL = originalEnv.VERCEL_PROJECT_PRODUCTION_URL;
  });

  it('derives production base URL safely and prefers production domain over deployment URL', () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    process.env.VERCEL_ENV = 'production';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'shirsathassociates.in/';
    process.env.VERCEL_URL = 'shirsath-git-main.vercel.app';
    expect(getSiteUrl()).toBe('https://shirsathassociates.in');

    process.env.NEXT_PUBLIC_SITE_URL = 'https://www.shirsathassociates.in///';
    expect(getSiteUrl()).toBe('https://www.shirsathassociates.in');
  });

  it('normalizes legacy /en/, uppercase, duplicate slashes, and missing trailing slashes in one idempotent pass', () => {
    const cases: Array<[string, string]> = [
      ['/', '/'],
      ['/en', '/'],
      ['/en/', '/'],
      ['/EN/', '/'],
      ['/EN/About', '/about'],
      ['/en//about/', '/about'],
      ['//about//', '/about'],
      ['/About', '/about'],
      ['/about/', '/about'],
      ['/CRIMINAL-LAWYERS-IN-DHULE', '/criminal-lawyers-in-dhule'],
      ['/mr', '/mr'],
      ['/mr/', '/mr'],
      ['/MR/About', '/mr/about'],
      ['/mr//criminal-lawyers-in-dhule/', '/mr/criminal-lawyers-in-dhule'],
      ['/images/og-default.png', '/images/og-default.png'],
    ];

    for (const [input, expected] of cases) {
      const normalized = normalizeRequestPathname(input);
      expect(normalized).toBe(expected);
      expect(normalizeRequestPathname(normalized)).toBe(normalized);
    }
  });

  it('builds localized noindex 404 metadata with zero canonical or hreflang tags', () => {
    const en404 = buildNotFoundMetadata('en');
    expect(en404.robots).toEqual({ index: false, follow: false });
    expect(en404.alternates).toBeUndefined();
    expect(String(en404.title)).toContain('404');

    const mr404 = buildNotFoundMetadata('mr');
    expect(mr404.robots).toEqual({ index: false, follow: false });
    expect(mr404.alternates).toBeUndefined();
    expect(String(mr404.title)).toContain('४०४');
  });

  it('validates canonical URLs and rejects query params, HTTP on HTTPS origin, or /en/ leakage', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathassociates.in';
    const meta = buildPageMetadata({
      locale: 'en',
      subpath: 'about',
      title: 'About | Shirsath & Associates',
      description: 'Organization overview.',
    });

    const ok = validateCanonicalUrl({
      requestedUrl: 'https://shirsathassociates.in/about/?utm_source=test&page=1',
      canonicalUrl: String(meta.alternates?.canonical),
      expectedOrigin: 'https://shirsathassociates.in',
      requireHttps: true,
    });
    expect(ok.valid).toBe(true);

    const withEn = validateCanonicalUrl({
      requestedUrl: 'https://shirsathassociates.in/about/',
      canonicalUrl: 'https://shirsathassociates.in/en/about/',
      expectedOrigin: 'https://shirsathassociates.in',
      requireHttps: true,
    });
    expect(withEn.valid).toBe(false);

    const withQuery = validateCanonicalUrl({
      requestedUrl: 'https://shirsathassociates.in/about/?utm_source=test',
      canonicalUrl: 'https://shirsathassociates.in/about/?utm_source=test',
      expectedOrigin: 'https://shirsathassociates.in',
      requireHttps: true,
    });
    expect(withQuery.valid).toBe(false);

    const withTrailingSlash = validateCanonicalUrl({
      requestedUrl: 'https://shirsathassociates.in/about/',
      canonicalUrl: 'https://shirsathassociates.in/about/',
      expectedOrigin: 'https://shirsathassociates.in',
      requireHttps: true,
    });
    expect(withTrailingSlash.valid).toBe(false);
  });

  it('validates robots.txt and sitemap XML alternates cleanly', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://shirsathassociates.in';
    process.env.VERCEL_ENV = 'production';

    const rConfig = robots();
    const renderedRobots = [
      'User-agent: *',
      'Allow: /',
      ...(Array.isArray(rConfig.rules)
        ? []
        : Array.isArray(rConfig.rules.disallow)
          ? rConfig.rules.disallow.map((d) => `Disallow: ${d}`)
          : []),
      `Sitemap: ${rConfig.sitemap}`,
    ].join('\n');

    expect(
      validateRobotsTxt(renderedRobots, 'https://shirsathassociates.in/sitemap.xml', true).valid
    ).toBe(true);
    expect(
      validateRobotsTxt('User-agent: *\nDisallow: /', 'https://shirsathassociates.in/sitemap.xml', true).valid
    ).toBe(false);
    expect(
      validateRobotsTxt(
        'User-agent: *\nAllow: /\nDisallow: /_next/',
        'https://shirsathassociates.in/sitemap.xml',
        true
      ).valid
    ).toBe(false);

    const entries = sitemap();
    const xml = `<urlset>${entries
      .map((entry) => {
        const langs = entry.alternates?.languages ?? {};
        const links = Object.entries(langs)
          .map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}" />`)
          .join('');
        return `<url><loc>${entry.url}</loc>${links}</url>`;
      })
      .join('')}</urlset>`;

    const sitemapReport = validateSitemapXml(xml, 'https://shirsathassociates.in');
    expect(sitemapReport.valid).toBe(true);
    expect(sitemapReport.entries).toHaveLength(742);
  });

  it('detects host leakage and validates external URLs', () => {
    expect(detectHostLeakage('https://shirsath-git.vercel.app/about/')).toContain(
      'https://shirsath-git.vercel.app'
    );
    expect(detectHostLeakage('https://qa.shirsathassociates.in/')).toContain(
      'https://qa.shirsathassociates.in'
    );
    expect(detectHostLeakage('https://shirsathassociates.in/about/')).toEqual([]);

    expect(
      validateExternalLink('https://www.google.com/maps/search/?api=1&query=Dhule,+Maharashtra').valid
    ).toBe(true);
    expect(validateExternalLink('https://uat.example.com/').valid).toBe(false);
  });

  it('handles forward publication and reverse revocation cleanly in the approval pipeline', () => {
    const sampleCopy = {
      slug: 'civil-lawyers-in-dhule',
      eyebrow: 'Legal Practice',
      h1: 'Civil Lawyers in Dhule',
      subtitle: 'Civil representation in Dhule.',
      introParagraphs: [
        'Shirsath & Associates addresses civil suits, contracts, injunctions, and appellate matters before civil courts in Dhule, Maharashtra.',
        'Matters are examined through statutory limitation analysis, pleadings review, and documentary title records.',
      ],
      workHeading: 'Scope',
      workItems: [
        'Original civil suits and declaratory plaints.',
        'Injunction applications and appeals.',
        'Contractual recovery and execution proceedings.',
      ],
      forumHeading: 'Forums',
      forumParagraph: 'Proceedings appear before Civil Judge Senior Division, Civil Judge Junior Division, and District Courts in Dhule.',
      recordsHeading: 'Records',
      recordsItems: ['Executed contracts and correspondence.', 'Revenue extracts and pleadings.'],
      locationContextHeading: 'Context',
      locationContextParagraph: 'District representation covers Dhule district civil courts.',
      officeRelationNote: 'Dhule verified jurisdiction.',
      seoTitle: 'Civil Lawyers in Dhule | Shirsath & Associates',
      seoDescription: 'Factual overview of civil litigation representation in Dhule District by Adv. Chandan D. Shirsath.',
    };

    const advocateMap = new Map([
      [
        'chandan-shirsath',
        {
          id: 'chandan-shirsath',
          editorialStatus: 'published' as const,
          approved: true,
          enrolmentStatus: 'pending_verification' as const,
        },
      ],
    ]);
    const coverage = [
      {
        advocateId: 'chandan-shirsath',
        districtSlug: 'dhule' as const,
        citySlugs: ['dhule'],
        practiceAreaSlugs: ['civil-law' as const],
        availabilityStatus: 'active' as const,
        approved: true,
      },
    ];
    const district = {
      slug: 'dhule' as const,
      editorialStatus: 'published' as const,
      approved: true,
      talukas: ['dhule'],
      activeTalukas: ['dhule'],
    };

    const draftEval = evaluatePracticeLocationIndexability({
      record: {
        slug: 'civil-lawyers-in-dhule',
        practiceAreaSlug: 'civil-law',
        districtSlug: 'dhule',
        locationSlug: 'dhule',
        phase: 2,
        editorialStatus: 'draft',
        approved: false,
      },
      districtRecord: district,
      coverages: coverage,
      advocatesById: advocateMap,
      enCopy: sampleCopy,
      mrCopy: sampleCopy,
      peerEnCopies: [],
      peerMrCopies: [],
    });
    expect(draftEval.state).toBe('DRAFT');
    expect(draftEval.indexable).toBe(false);

    const pendingEval = evaluatePracticeLocationIndexability({
      record: {
        slug: 'civil-lawyers-in-dhule',
        practiceAreaSlug: 'civil-law',
        districtSlug: 'dhule',
        locationSlug: 'dhule',
        phase: 2,
        editorialStatus: 'pending_review',
        approved: false,
      },
      districtRecord: district,
      coverages: coverage,
      advocatesById: advocateMap,
      enCopy: sampleCopy,
      mrCopy: sampleCopy,
      peerEnCopies: [],
      peerMrCopies: [],
    });
    expect(pendingEval.state).toBe('PENDING_REVIEW');
    expect(pendingEval.indexable).toBe(false);

    const publishedEval = evaluatePracticeLocationIndexability({
      record: {
        slug: 'civil-lawyers-in-dhule',
        practiceAreaSlug: 'civil-law',
        districtSlug: 'dhule',
        locationSlug: 'dhule',
        phase: 2,
        editorialStatus: 'published',
        approved: true,
      },
      districtRecord: district,
      coverages: coverage,
      advocatesById: advocateMap,
      enCopy: sampleCopy,
      mrCopy: sampleCopy,
      peerEnCopies: [],
      peerMrCopies: [],
    });
    expect(publishedEval.state).toBe('INDEXABLE');
    expect(publishedEval.indexable).toBe(true);
    expect(publishedEval.httpBehavior).toBe('200_INDEXABLE');

    const unpublishedEval = evaluatePracticeLocationIndexability({
      record: {
        slug: 'civil-lawyers-in-dhule',
        practiceAreaSlug: 'civil-law',
        districtSlug: 'dhule',
        locationSlug: 'dhule',
        phase: 2,
        editorialStatus: 'published',
        approved: false,
      },
      districtRecord: district,
      coverages: coverage,
      advocatesById: advocateMap,
      enCopy: sampleCopy,
      mrCopy: sampleCopy,
      peerEnCopies: [],
      peerMrCopies: [],
    });
    expect(unpublishedEval.indexable).toBe(false);
    expect(unpublishedEval.httpBehavior).toBe('200_NOINDEX');

    const withdrawnDraftEval = evaluatePracticeLocationIndexability({
      record: {
        slug: 'civil-lawyers-in-dhule',
        practiceAreaSlug: 'civil-law',
        districtSlug: 'dhule',
        locationSlug: 'dhule',
        phase: 2,
        editorialStatus: 'draft',
        approved: false,
      },
      districtRecord: district,
      coverages: coverage,
      advocatesById: advocateMap,
      enCopy: sampleCopy,
      mrCopy: sampleCopy,
      peerEnCopies: [],
      peerMrCopies: [],
    });
    expect(withdrawnDraftEval.indexable).toBe(false);
    expect(withdrawnDraftEval.httpBehavior).toBe('404_NOT_FOUND');
  });

  it('validates breadcrumb JSON-LD parity and BFS crawl depths without orphans', () => {
    const parity = validateBreadcrumbParity(
      [
        { label: 'Home', href: '/' },
        { label: 'Areas', href: '/areas/' },
        { label: 'Dhule', href: '/areas-served/dhule/' },
        { label: 'Criminal Lawyers in Dhule' },
      ],
      [
        { position: 1, name: 'Home', item: 'https://shirsathassociates.in/' },
        { position: 2, name: 'Areas', item: 'https://shirsathassociates.in/areas/' },
        { position: 3, name: 'Dhule', item: 'https://shirsathassociates.in/areas-served/dhule/' },
        {
          position: 4,
          name: 'Criminal Lawyers in Dhule',
          item: 'https://shirsathassociates.in/criminal-lawyers-in-dhule/',
        },
      ],
      'https://shirsathassociates.in/criminal-lawyers-in-dhule/'
    );
    expect(parity.valid).toBe(true);

    const adj = new Map<string, string[]>([
      ['/', ['/about/', '/practice']],
      ['/about/', ['/']],
      ['/practice', ['/practice/civil-law/']],
      ['/practice/civil-law', ['/']],
    ]);
    const bfs = computeCrawlDepths(['/'], adj, ['/', '/about/', '/practice', '/practice/civil-law/', '/orphan/']);
    expect(bfs.orphans).toEqual(['/orphan']);
    expect(bfs.entries.find((e) => e.path === '/practice/civil-law')?.depth).toBe(2);
  });
});
