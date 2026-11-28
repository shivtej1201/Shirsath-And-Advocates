import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getContent } from '@/content';
import { areasServedEn } from '@/content/locations/en';
import { areasServedMr } from '@/content/locations/mr';
import { ALL_NON_DHULE_LOCATION_SEEDS } from '@/content/locations/service-locations';
import { practiceLocationEn } from '@/content/practice-location/en';
import { practiceLocationMr } from '@/content/practice-location/mr';
import { getMatrixAdvocates } from '@/lib/advocate-directory';
import { getContactChannels, resolveQuickContactContext } from '@/lib/contact-directory';
import { getDistrictBySlug } from '@/lib/location-directory';
import { getPracticeLocationEntry } from '@/lib/practice-directory';
import {
  buildAdvocatePersonJsonLd,
  buildOrganizationAndLegalServiceJsonLd,
  buildPracticeAreaServiceJsonLd,
} from '@/lib/seo';
import { detectHostLeakage } from '@/lib/technical-seo-audit';

const PROHIBITED_AFFIRMATIVE_PATTERNS: RegExp[] = [
  /\b(?:best|topmost|top\s+(?:lawyer|advocate|law\s+firm))\b/gi,
  /\b(?:no\.?\s*1|number\s+one|#1|highest\s+rated|ranked)\b/gi,
  /\bleading\s+(?:lawyer|advocate|firm|counsel|chamber|attorney)\b/gi,
  /\b(?:trusted\s+(?:advocate|lawyer|firm)|expert\s+(?:lawyer|advocate)|specialist)\b/gi,
  /\b(?:100%\s+(?:success|win)|guaranteed\s+(?:win|bail|relief|settlement|recovery|results?|outcome)|sure\s+win)\b/gi,
  /\b(?:cheapest|lowest\s+fees?|free\s+(?:legal\s+)?(?:consultation|advice|case\s+evaluation)|limited\s+offer|special\s+offer)\b/gi,
  /\b(?:hire\s+now|hire\s+us|act\s+now|call\s+now|book\s+now|claim\s+your)\b/gi,
  /(?:★★★★★|5-star|google\s+rating|client\s+testimonials?|happy\s+clients?|cases?\s+won)/gi,
];

function isSafeNegatedUsage(text: string, index: number): boolean {
  const before = text.slice(Math.max(0, index - 45), index).toLowerCase();
  return /\b(without|no|not|never|avoid|prohibited|do not|non-)\b/.test(before);
}

function findComplianceViolations(text: string): string[] {
  const hits: string[] = [];
  for (const pattern of PROHIBITED_AFFIRMATIVE_PATTERNS) {
    pattern.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = pattern.exec(text)) !== null) {
      if (!isSafeNegatedUsage(text, m.index)) {
        hits.push(m[0]);
      }
    }
  }
  return hits;
}

describe('US-06 legal compliance, professional identity & data boundaries', () => {
  it('flags affirmative promotional/outcome claims while permitting safe legal/negated explanations', () => {
    expect(findComplianceViolations('Hire us today for the best lawyer and guaranteed bail!')).toEqual([
      'best',
      'guaranteed bail',
      'Hire us',
    ]);
    expect(
      findComplianceViolations(
        'Legal representation proceeds without guarantees and does not guarantee outcomes; leading-relaxed CSS.'
      )
    ).toEqual([]);
  });

  it('keeps all EN & MR site content, location bundles, and SEO metadata free of prohibited claims', () => {
    const bundles = [
      getContent('en'),
      getContent('mr'),
      areasServedEn,
      areasServedMr,
      ALL_NON_DHULE_LOCATION_SEEDS,
      practiceLocationEn,
      practiceLocationMr,
    ];
    for (const bundle of bundles) {
      const serialized = JSON.stringify(bundle);
      expect(findComplianceViolations(serialized)).toEqual([]);
    }
  });

  it('maintains consistent advocate identity and keeps pending credentials honest until verified', () => {
    const en = getContent('en');
    const mr = getContent('mr');

    expect(en.brand.name).toBe('Shirsath & Associates');
    expect(mr.brand.name).toBe('शिरसाठ अँड असोसिएट्स');
    expect(en.brand.principalAdvocate).toBe('Adv. Chandan D. Shirsath');
    expect(mr.brand.principalAdvocate).toBe('अ‍ॅड. चंदन डी. शिरसाठ');
    expect(en.advocate.name).toBe('Adv. Chandan D. Shirsath');
    expect(mr.advocate.name).toBe('अ‍ॅड. चंदन डी. शिरसाठ');
    expect(en.footer.organizationName).toBe('Shirsath & Associates');
    expect(mr.footer.organizationName).toBe('शिरसाठ अँड असोसिएट्स');

    const [advRecord] = getMatrixAdvocates();
    expect(advRecord.enrolmentStatus).toBe('pending_verification');
    expect(en.advocate.enrolmentNumberValue.toLowerCase()).toContain('pending');
    expect(en.home.teamSummary.toLowerCase()).toContain('verification');
    expect(mr.home.teamSummary).toContain('पडताळणी');
  });

  it('preserves US-02 regional gates and isolates unapproved locations cleanly', () => {
    expect(getDistrictBySlug('en', 'dhule')?.isIndexable).toBe(true);
    expect(getDistrictBySlug('en', 'pune')?.isIndexable).toBe(false);
    expect(getDistrictBySlug('en', 'nashik')?.isIndexable).toBe(false);
    expect(getDistrictBySlug('en', 'nandurbar')?.isIndexable).toBe(false);

    expect(getPracticeLocationEntry('en', 'criminal-lawyers-in-dhule')?.isIndexable).toBe(true);
    expect(getPracticeLocationEntry('en', 'criminal-lawyers-in-pune')?.isIndexable).toBe(false);
    expect(getPracticeLocationEntry('en', 'criminal-lawyers-in-sakri')).toBeUndefined();
  });

  it('rejects unverified/placeholder phone or email channels and binds Quick Contact context accurately', () => {
    const unverified = getContactChannels('en', { phone: null, email: null });
    expect(unverified.hasVerifiedPhone).toBe(false);
    expect(unverified.phoneHref).toBeNull();
    expect(unverified.hasVerifiedEmail).toBe(false);
    expect(unverified.emailHref).toBeNull();

    const placeholderRejected = getContactChannels('en', {
      phone: '0000000000',
      email: 'pending@example.com',
    });
    expect(placeholderRejected.phoneHref).toBeNull();
    expect(placeholderRejected.emailHref).toBeNull();

    const dhuleCrim = resolveQuickContactContext({
      locale: 'en',
      pathname: '/criminal-lawyers-in-dhule/',
    });
    expect(dhuleCrim.districtSlug).toBe('dhule');
    expect(dhuleCrim.practiceAreaSlug).toBe('criminal-law');
    expect(dhuleCrim.advocates).toHaveLength(1);

    const punePending = resolveQuickContactContext({
      locale: 'en',
      pathname: '/criminal-lawyers-in-pune/',
    });
    expect(punePending.districtSlug).toBe('pune');
    expect(punePending.isCoverageVerified).toBe(false);
    expect(punePending.advocates).toHaveLength(0);
  });

  it('emits strictly factual JSON-LD and leaks zero secrets or non-production hosts in client files', () => {
    const ld = JSON.stringify([
      ...buildOrganizationAndLegalServiceJsonLd('en'),
      buildAdvocatePersonJsonLd('en'),
      buildPracticeAreaServiceJsonLd({
        locale: 'en',
        subpath: 'practice/criminal-law',
        serviceName: 'Criminal Law',
        description: 'Factual criminal law scope in Dhule.',
      }),
    ]);

    expect(ld).not.toMatch(/AggregateRating|"Review"|Award|"telephone"|"email"|"openingHours"/i);

    const clientDirs = ['app/[locale]', 'components', 'content'];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (/\.(ts|tsx|json)$/.test(entry.name)) {
          const text = fs.readFileSync(full, 'utf8');
          expect(detectHostLeakage(text)).toEqual([]);
          expect(text).not.toMatch(/\bre_[A-Za-z0-9_]{12,}\b/);
          expect(text).not.toMatch(/process\.env\.RESEND_API_KEY/);
        }
      }
    };
    for (const d of clientDirs) walk(path.join(process.cwd(), d));
  });
});
