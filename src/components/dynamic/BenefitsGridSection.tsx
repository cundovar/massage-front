import { AnimationWrapper, type AnimationEffect } from "@/components/animations/AnimationWrapper";
import { RichText } from "@/components/dynamic/RichText";
import { hasRichText } from "@/lib/richText";
import { getBlockLayout, getCardGrid } from "@/components/dynamic/responsiveLayout";
import { BENEFIT_COLUMN_DIVIDER, BenefitColumn, RoundFeature } from "@/components/shared/BenefitBlocks";

export interface BenefitsGridContent {
  leftTitle?: string;
  leftSubtitle?: string;
  leftItems?: string[];
  rightTitle?: string;
  rightSubtitle?: string;
  rightItems?: string[];
  tags?: string[];
  quote?: string;
  animation?: AnimationEffect;
  animationDelay?: number;
}

interface BenefitsGridSectionProps {
  content: BenefitsGridContent;
}

export function BenefitsGridSection({ content }: BenefitsGridSectionProps) {
  const {
    leftTitle = "Pour vos equipes",
    leftSubtitle = "Avantages",
    leftItems = [],
    rightTitle = "Pour votre entreprise",
    rightSubtitle = "Benefices",
    rightItems = [],
    tags = [],
    quote,
    animation = "fade-up",
    animationDelay = 0,
  } = content;
  const visibleTags = tags.filter((tag) => hasRichText(tag));
  const grid = getCardGrid(getBlockLayout(content), { defaultTablet: 2, defaultDesktop: 2, max: 2 });

  // Filet vertical entre les colonnes seulement quand elles sont côte à côte sur tablette et ordinateur.
  const divided = grid.tabletColumns === 2 && grid.desktopColumns === 2;

  return (
    <AnimationWrapper effect={animation} delay={animationDelay}>
      <section className="band-card py-14 md:py-24">
        <div className="site-container">
          <div className={`mx-auto grid max-w-[1000px] gap-y-10 ${grid.className}`}>
            <BenefitColumn subtitle={leftSubtitle} title={leftTitle} items={leftItems} className="md:px-10" />
            <BenefitColumn
              subtitle={rightSubtitle}
              title={rightTitle}
              items={rightItems}
              className={`md:px-10 ${divided ? BENEFIT_COLUMN_DIVIDER : ""}`}
            />
          </div>

          {visibleTags.length > 0 ? (
            <ul className="mt-12 flex flex-col items-center gap-8 md:mt-16 md:flex-row md:flex-wrap md:items-start md:justify-center md:gap-y-10">
              {visibleTags.map((tag, index) => (
                <li
                  key={`${index}-${tag.slice(0, 24)}`}
                  className="flex w-full max-w-[270px] flex-col items-center gap-5 text-center md:w-[270px]"
                >
                  <RoundFeature icon="✦">
                    <RichText value={tag} />
                  </RoundFeature>
                </li>
              ))}
            </ul>
          ) : null}

          {hasRichText(quote) ? (
            <>
              <span className="gold-rule mx-auto mt-12 md:mt-16" aria-hidden="true" />
              <blockquote className="block-quote mx-auto mt-6 max-w-[800px] text-center">
                <RichText value={quote} />
              </blockquote>
            </>
          ) : null}
        </div>
      </section>
    </AnimationWrapper>
  );
}
