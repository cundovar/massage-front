"use client";

import { RichText } from "@/components/dynamic/RichText";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { hasRichText } from "@/lib/richText";

export interface NeutralSectionContent {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  paragraphs?: string[];
  buttonText?: string;
  buttonLink?: string;
  align?: "left" | "center";
  width?: "narrow" | "normal" | "wide";
  background?: "transparent" | "soft" | "card";
  spacing?: "compact" | "normal" | "large";
}

const widthClasses: Record<NonNullable<NeutralSectionContent["width"]>, string> = {
  narrow: "max-w-[800px]",
  normal: "max-w-[1000px]",
  wide: "max-w-none",
};

const spacingClasses: Record<NonNullable<NeutralSectionContent["spacing"]>, string> = {
  compact: "py-10 md:py-14",
  normal: "py-14 md:py-24",
  large: "py-20 md:py-32",
};

const backgroundClasses: Record<NonNullable<NeutralSectionContent["background"]>, string> = {
  transparent: "band-base",
  soft: "band-soft",
  card: "band-card",
};

export function NeutralSection({ content }: { content: NeutralSectionContent }) {
  const align = content.align ?? "left";
  const width = content.width ?? "normal";
  const background = content.background ?? "transparent";
  const spacing = content.spacing ?? "normal";
  const paragraphs = content.paragraphs?.filter((paragraph) => hasRichText(paragraph)) ?? [];
  const isCentered = align === "center";

  return (
    <section className={`${backgroundClasses[background]} ${spacingClasses[spacing]}`}>
      <div className="site-container">
        <div className={`mx-auto ${widthClasses[width]} ${isCentered ? "text-center" : "text-left"}`}>
          {hasRichText(content.eyebrow) ? (
            <p className="block-eyebrow mb-3">
              <RichText value={content.eyebrow} />
            </p>
          ) : null}

          {hasRichText(content.title) ? (
            <>
              <h2 className="block-title">
                <RichText value={content.title} />
              </h2>
              <span className={`gold-rule mt-5 ${isCentered ? "mx-auto" : ""}`} aria-hidden="true" />
            </>
          ) : null}

          {hasRichText(content.subtitle) ? (
            <p className={`block-body mt-5 ${isCentered ? "mx-auto max-w-[800px]" : "max-w-[800px]"}`}>
              <RichText value={content.subtitle} />
            </p>
          ) : null}

          {paragraphs.length > 0 ? (
            <div className={`block-body mt-7 space-y-4 ${isCentered ? "mx-auto max-w-[800px]" : "max-w-[800px]"}`}>
              {paragraphs.map((paragraph, index) => (
                <p key={`${index}-${paragraph.slice(0, 24)}`}>
                  <RichText value={paragraph} />
                </p>
              ))}
            </div>
          ) : null}

          {content.buttonText?.trim() && content.buttonLink ? (
            <TransitionLink
              href={content.buttonLink}
              className="site-btn site-btn--gold mt-8"
            >
              {content.buttonText}
            </TransitionLink>
          ) : null}
        </div>
      </div>
    </section>
  );
}
