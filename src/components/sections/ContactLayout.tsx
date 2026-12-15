"use client";

import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { ContactInfoList } from "@/components/shared/ContactInfoList";
import { ContactForm } from "./ContactForm";
import type { ContactInfosContent } from "@/types";

interface ContactLayoutProps {
  content: ContactInfosContent;
}

export function ContactLayout({ content }: ContactLayoutProps) {
  return (
    <section className="band-strong py-14 md:py-24" data-animate="section">
      {/* Infos à gauche, formulaire à droite dès la tablette */}
      <div className="site-container grid gap-12 md:grid-cols-2 md:gap-16 xl:grid-cols-[420px_560px] xl:justify-between">
        <div className="min-w-0">
          <ScrollReveal>
            <h2 className="block-title block-title--on-accent">Informations pratiques</h2>
            <ContactInfoList content={content} className="mt-9" />
          </ScrollReveal>
        </div>

        <div className="min-w-0">
          <ScrollReveal delay={0.1}>
            <ContactForm embedded />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
