'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { SiteContent } from '@/lib/types';
import { Section } from '@/components/common/Section';
import { SectionHeading } from '@/components/common/SectionHeading';

interface FaqSectionProps {
  content: SiteContent;
}

export function FaqSection({ content }: FaqSectionProps) {
  const { home } = content;
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <Section surface="ivory">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <SectionHeading
            eyebrow={home.faqEyebrow}
            title={home.faqHeading}
            description={home.faqDescription}
          />
        </div>

        <div className="lg:col-span-8">
          <div className="divide-y divide-charcoal/14 border-y border-charcoal/14">
            {home.faqs.map((item, index) => {
              const isOpen = openIndex === index;
              const panelId = `practice-faq-panel-${index}`;
              const buttonId = `practice-faq-trigger-${index}`;

              return (
                <div key={item.question}>
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex min-h-[44px] w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-gold-accessible"
                    >
                      <span className="font-serif text-lg font-medium leading-snug text-charcoal sm:text-xl">
                        {item.question}
                      </span>
                      {isOpen ? (
                        <Minus
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-gold-accessible"
                        />
                      ) : (
                        <Plus
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-gold-accessible"
                        />
                      )}
                    </button>
                  </h3>

                  {isOpen ? (
                    <div id={panelId} role="region" aria-labelledby={buttonId} className="pb-6">
                      <p className="max-w-[65ch] font-sans text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
                        {item.answer}
                      </p>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Section>
  );
}
