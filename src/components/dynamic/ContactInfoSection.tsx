"use client";

import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { RichText } from "@/components/dynamic/RichText";
import { ContactInfoList } from "@/components/shared/ContactInfoList";
import { hasRichText } from "@/lib/richText";

interface ContactInfoContent {
  title?: string;
  address?: {
    street?: string;
    city?: string;
  };
  addresses?: Array<{ label?: string; street: string; city: string }>;
  phone?: string;
  email?: string;
  hours?: Array<{
    days: string;
    hours: string;
  }>;
}

interface ContactInfoSectionProps {
  content: ContactInfoContent;
}

export function ContactInfoSection({ content }: ContactInfoSectionProps) {
  const title = content.title ?? "Informations pratiques";

  return (
    <section className="band-strong py-14 md:py-24" data-animate="section">
      <div className="site-container">
        <ScrollReveal>
          {hasRichText(title) ? (
            <h2 className="block-title block-title--on-accent">
              <RichText value={title} />
            </h2>
          ) : null}

          <ContactInfoList content={content} className="mt-9 md:grid-cols-2 md:gap-x-16" />
        </ScrollReveal>
      </div>
    </section>
  );
}
