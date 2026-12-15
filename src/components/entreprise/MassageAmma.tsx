"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import type { EntrepriseContent } from "@/types";
import { RichText } from "@/components/dynamic/RichText";
import { hasRichText } from "@/lib/richText";
import { getBlockLayout, getCardGrid } from "@/components/dynamic/responsiveLayout";
import { BENEFIT_COLUMN_DIVIDER, BenefitColumn, RoundFeature } from "@/components/shared/BenefitBlocks";

gsap.registerPlugin(ScrollTrigger);

const characteristics = [
  {
    label: "10-20 min",
    path: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    label: "Dans vos locaux",
    path: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
  },
  {
    label: "Sans huile",
    path: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    label: "Chaise ergo",
    path: "M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z",
  },
];

interface MassageAmmaProps {
  content: EntrepriseContent;
}

export function MassageAmma({ content }: MassageAmmaProps) {
  const iconContainerRef = useRef<HTMLDivElement | null>(null);
  const filledCharacteristics = (content.characteristics ?? []).filter((item) => hasRichText(item));
  const characteristicItems =
    filledCharacteristics.length > 0 ? filledCharacteristics : characteristics.map((item) => item.label);
  const teamBenefits = (content.teamBenefits ?? []).filter((item) => hasRichText(item));
  const companyBenefits = (content.companyBenefits ?? []).filter((item) => hasRichText(item));

  useEffect(() => {
    const container = iconContainerRef.current;
    if (!container) return;

    const mediaQuery = window.matchMedia("(max-width: 1023px)");
    if (!mediaQuery.matches) return;

    const icons = Array.from(container.querySelectorAll<HTMLElement>("[data-amma-icon]"));
    if (icons.length === 0) return;

    const context = gsap.context(() => {
      icons.forEach((icon, index) => {
        gsap.fromTo(
          icon,
          { autoAlpha: 0, x: -50, scale: 0.8 },
          {
            autoAlpha: 1,
            x: 0,
            scale: 1,
            duration: 0.6,
            delay: index * 0.1,
            ease: "back.out(1.2)",
            scrollTrigger: {
              trigger: icon,
              start: "top 85%",
              end: "top 20%",
              toggleActions: "play reverse play reverse",
            },
          },
        );
      });
    }, container);

    return () => {
      context.revert();
    };
  }, []);

  const grid = getCardGrid(getBlockLayout(content), { defaultTablet: 2, defaultDesktop: 2, max: 2 });

  // Filet vertical entre les colonnes seulement quand elles sont côte à côte sur tablette et ordinateur.
  const divided = grid.tabletColumns === 2 && grid.desktopColumns === 2;

  return (
    <section className="scroll-mt-28 overflow-hidden" aria-labelledby="entreprise">
      {/* Présentation + caractéristiques : bande crème */}
      <div className="band-base pb-12 pt-14 md:pb-14 md:pt-24">
        <div className="site-container">
          <ScrollReveal>
            <div className="text-center">
              {hasRichText(content.title) ? (
                <h2 id="entreprise" className="block-title">
                  <RichText value={content.title} />
                </h2>
              ) : null}
              <span className="gold-rule mx-auto mt-5" aria-hidden="true" />
              {hasRichText(content.subtitle) ? (
                <p className="block-body mx-auto mt-6 max-w-[800px]">
                  <RichText value={content.subtitle} />
                </p>
              ) : null}
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <div ref={iconContainerRef} className="mt-10 flex flex-wrap justify-center gap-y-8 md:mt-14">
              {characteristicItems.slice(0, 4).map((label, index) => (
                <div
                  key={`${index}-${label.slice(0, 24)}`}
                  data-amma-icon
                  className="flex flex-col items-center gap-5 px-3 text-center max-lg:w-1/2 lg:w-[270px]"
                >
                  <RoundFeature
                    icon={
                      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.25} d={characteristics[index]?.path ?? characteristics[0].path} />
                      </svg>
                    }
                  >
                    <RichText value={label} />
                  </RoundFeature>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </div>

      {/* Bénéfices : bande carte, deux colonnes séparées d'un filet */}
      <div className="band-card py-14 md:py-24">
        <div className="site-container">
          <div className={`mx-auto grid max-w-[1000px] gap-y-10 ${grid.className}`}>
            <ScrollReveal>
              <BenefitColumn title={content.teamTitle} items={teamBenefits} className="md:px-10" />
            </ScrollReveal>
            <ScrollReveal className={divided ? BENEFIT_COLUMN_DIVIDER : ""}>
              <BenefitColumn title={content.companyTitle} items={companyBenefits} className="md:px-10" />
            </ScrollReveal>
          </div>
        </div>
      </div>

      {hasRichText(content.quote) ? (
        <div className="band-base py-14 md:py-24">
          <div className="site-container">
            <ScrollReveal>
              <span className="gold-rule mx-auto" aria-hidden="true" />
              <p className="block-quote mx-auto mt-6 max-w-[800px] text-center">
                <RichText value={content.quote} />
              </p>
            </ScrollReveal>
          </div>
        </div>
      ) : null}
    </section>
  );
}
