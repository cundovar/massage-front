"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { getImageUrl } from "@/lib/api";
import { hasRichText, toPlainText } from "@/lib/richText";
import { RichText } from "@/components/dynamic/RichText";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { getAnimationMeta } from "@/lib/heroAnimations";
import { HERO_ANIMATION_COMPONENTS } from "@/components/animations/heroAnimationComponents";
import { ViewportAnimation } from "@/components/animations/ViewportAnimation";
import { AnimationWrapper, type AnimationEffect } from "@/components/animations/AnimationWrapper";
import type { HeroContent } from "@/lib/api";

interface HeroVisualOptions {
  siteSubtitle?: string;
  buttonText?: string;
  buttonLink?: string;
  backgroundType?: "image" | "gradient" | "transparent";
  gradientStart?: string;
  gradientEnd?: string;
  textColor?: string;
  backgroundBlur?: string | number;
  overlayOpacity?: string | number;
  animation?: string;
  entryAnimation?: AnimationEffect;
  entryAnimationDelay?: number | string;
}

interface HeroProps {
  content: HeroContent & HeroVisualOptions;
}

export function Hero({ content }: HeroProps) {
  const slides = useMemo(
    () =>
      content.slides?.length
        ? content.slides
        : [
            {
              image: "",
              title: "Une pause pour vous recentrer",
              subtitle: "Massages ayurvediques • Kobido • Reflexologie • Prenatal",
            },
          ],
    [content.slides],
  );
  const backgroundType = content.backgroundType === "gradient" || content.backgroundType === "transparent" ? content.backgroundType : "image";
  const isTransparent = backgroundType === "transparent";
  const imageSlides = useMemo(
    () =>
      slides
        .map((slide) => ({ ...slide, imageUrl: getImageUrl(slide.image) }))
        .filter((slide) => Boolean(slide.imageUrl)),
    [slides],
  );
  const useImageBackground = backgroundType === "image" && imageSlides.length > 0;
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const gradientStart = content.gradientStart || "var(--primary-start)";
  const gradientEnd = content.gradientEnd || "var(--primary-end)";
  const animationMeta = getAnimationMeta(content.animation);
  const AnimationComponent = HERO_ANIMATION_COMPONENTS[animationMeta.id];
  // Une animation "background" remplace le fond (image/gradient) : fond souvent clair -> texte foncé.
  const isBackgroundAnimation = animationMeta.mode === "background" && Boolean(AnimationComponent);

  const configuredTextColor = content.textColor || "#F5F5F4";
  const isWhiteish = ["#ffffff", "#fff", "#f5f5f4"].includes(configuredTextColor.toLowerCase());
  // Couleur choisie explicitement dans le back-office (hors valeur claire par défaut).
  const hasCustomText = Boolean(content.textColor) && !isWhiteish;
  // Fond d'animation sombre -> le texte reste clair (thème indépendant), sauf couleur perso.
  const isDarkAnimation = isBackgroundAnimation && animationMeta.surface === "dark";
  const useThemeText = (isTransparent || isBackgroundAnimation) && !isDarkAnimation;
  const textColor = isDarkAnimation
    ? (hasCustomText ? configuredTextColor : "#f1ece1")
    : useThemeText && isWhiteish
      ? "var(--color-text-primary)"
      : configuredTextColor;

  const blurValue = Number.parseInt(String(content.backgroundBlur ?? "0"), 10);
  const backgroundBlur = Number.isFinite(blurValue) ? Math.max(0, Math.min(8, blurValue)) : 0;

  const overlayValue = Number.parseInt(String(content.overlayOpacity ?? "45"), 10);
  const overlayOpacity = Number.isFinite(overlayValue) ? Math.max(0, Math.min(90, overlayValue)) / 100 : 0.45;
  const entryAnimation = content.entryAnimation ?? "none";
  const entryAnimationDelay = Number(content.entryAnimationDelay ?? 0);
  const normalizedActiveSlideIndex =
    useImageBackground && imageSlides.length > 0
      ? activeSlideIndex % imageSlides.length
      : 0;
  const activeSlide = useImageBackground ? imageSlides[normalizedActiveSlideIndex] : slides[0];
  // Textes par defaut seulement si le champ n'a jamais ete rempli ; un champ vide masque la ligne.
  const siteTitle = content.siteTitle ?? "Les Massages d'Helene";
  const slideTitle = activeSlide ? activeSlide.title ?? "Pause ayurvedique" : undefined;

  useEffect(() => {
    if (!useImageBackground || imageSlides.length < 2) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveSlideIndex((current) => (current + 1) % imageSlides.length);
    }, 7000);

    return () => window.clearInterval(timer);
  }, [useImageBackground, imageSlides.length]);

  // Voile sombre : horizontal sur ordinateur (texte à gauche), vertical sur téléphone (texte en bas).
  const shadeOpacity = Math.min(1, (useImageBackground ? overlayOpacity : overlayOpacity * 0.35) * 2.2);
  const onLightBackground = useThemeText;

  return (
    <section
      className={`banner-text relative flex min-h-[700px] w-full flex-col justify-end overflow-hidden md:min-h-[720px] md:justify-center ${isTransparent ? "bg-transparent" : ""}`}
      data-animate="section"
    >
      <div className="absolute inset-0">
        {isBackgroundAnimation ? (
          <ViewportAnimation className="absolute inset-0">
            <AnimationComponent />
          </ViewportAnimation>
        ) : (
          <>
            {isTransparent ? null : useImageBackground ? (
              imageSlides.map((slide, index) => (
                <div
                  key={`${slide.title ?? "slide"}-${index}`}
                  className={`absolute inset-0 transition-opacity duration-1200 ${index === normalizedActiveSlideIndex ? "opacity-100" : "opacity-0"}`}
                >
                  <Image
                    src={slide.imageUrl!}
                    alt={toPlainText(slide.title) || `Slide ${index + 1}`}
                    fill
                    priority={index === 0}
                    className="object-cover object-[center_30%]"
                    style={backgroundBlur > 0 ? { filter: `blur(${backgroundBlur}px)`, transform: "scale(1.03)" } : undefined}
                    sizes="100vw"
                  />
                </div>
              ))
            ) : (
              <div
                className="absolute inset-0"
                style={{
                  background: content.gradientStart || content.gradientEnd
                    ? `linear-gradient(135deg, ${gradientStart}, ${gradientEnd})`
                    : "var(--band-strong)",
                }}
              />
            )}
            {!isTransparent ? (
              <>
                <div
                  className="absolute inset-0 md:hidden"
                  style={{
                    opacity: shadeOpacity,
                    background: "linear-gradient(180deg, rgba(var(--photo-shade), 0.2) 0%, rgba(var(--photo-shade), 0.6) 40%, rgba(var(--photo-shade), 0.92) 100%)",
                  }}
                />
                <div
                  className="absolute inset-0 hidden md:block"
                  style={{
                    opacity: shadeOpacity,
                    background: "linear-gradient(90deg, rgba(var(--photo-shade), 0.88) 0%, rgba(var(--photo-shade), 0.55) 50%, rgba(var(--photo-shade), 0.1) 100%)",
                  }}
                />
              </>
            ) : null}
            {AnimationComponent && animationMeta.mode === "overlay" ? (
              <ViewportAnimation className="absolute inset-0">
                <AnimationComponent />
              </ViewportAnimation>
            ) : null}
          </>
        )}
      </div>

      <AnimationWrapper effect={entryAnimation} delay={Number.isFinite(entryAnimationDelay) ? entryAnimationDelay : 0}>
        <div className="js-hero-content site-container relative z-10 pt-24 pb-[50px] md:py-[72px]" style={{ color: textColor }}>
          {hasRichText(slideTitle) ? (
            <p
              data-animate="text"
              className="block-eyebrow"
              style={{ color: onLightBackground ? "var(--accent-text)" : "var(--primary-start)" }}
            >
              <RichText value={slideTitle} />
            </p>
          ) : null}
          {hasRichText(siteTitle) ? (
            <h1 data-animate="title" className="heading-hero-home mt-2.5 md:mt-3.5">
              <RichText value={siteTitle} />
            </h1>
          ) : null}
          <span className="gold-rule mt-4 w-12 md:mt-[18px] md:w-16" aria-hidden="true" />
          {hasRichText(content.siteSubtitle) ? (
            <p className="hero-caps mt-5 max-w-[260px] md:mt-[27px] md:max-w-none" style={{ color: "inherit", opacity: 0.9 }}>
              <RichText value={content.siteSubtitle} />
            </p>
          ) : null}
          {hasRichText(activeSlide?.subtitle) ? (
            <p data-animate="text" className="mt-[18px] max-w-[540px] text-base leading-[1.75] md:mt-[22px] md:text-[19px]" style={{ opacity: 0.92 }}>
              <RichText value={activeSlide?.subtitle} />
            </p>
          ) : null}
          {content.buttonText ? (
            <div className="mt-7 flex flex-col gap-3 md:mt-9 md:flex-row md:gap-5">
              {content.buttonLink ? (
                <TransitionLink href={content.buttonLink} className="site-btn site-btn--gold md:min-w-[220px]">
                  {content.buttonText}
                </TransitionLink>
              ) : (
                <span className="site-btn site-btn--gold md:min-w-[220px]">{content.buttonText}</span>
              )}
            </div>
          ) : null}
        </div>
      </AnimationWrapper>
    </section>
  );
}
