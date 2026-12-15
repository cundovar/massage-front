import Image from "next/image";
import { getImageUrl } from "@/lib/api";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { HERO_ANIMATION_COMPONENTS } from "@/components/animations/heroAnimationComponents";
import { ViewportAnimation } from "@/components/animations/ViewportAnimation";
import { RichText } from "@/components/dynamic/RichText";
import { getAnimationMeta } from "@/lib/heroAnimations";
import { hasRichText } from "@/lib/richText";

export interface GenericHeroContent {
  title?: string;
  subtitle?: string;
  image?: string;
  compact?: boolean;
  backgroundType?: "image" | "gradient" | "transparent";
  gradientStart?: string;
  gradientEnd?: string;
  textColor?: string;
  backgroundBlur?: string | number;
  overlayOpacity?: string | number;
  animation?: string;
  backgroundAnimation?: string;
}

export function GenericHeroSection({ content }: { content: GenericHeroContent }) {
  const imageUrl = getImageUrl(content.image);
  const isCompact = content.compact ?? false;
  const hasImage = Boolean(imageUrl);
  const backgroundType = content.backgroundType === "gradient" || content.backgroundType === "transparent" ? content.backgroundType : "image";
  const isTransparent = backgroundType === "transparent";
  const useImageBackground = backgroundType === "image" && hasImage;
  const gradientStart = content.gradientStart || "var(--primary-start)";
  const gradientEnd = content.gradientEnd || "var(--primary-end)";
  const animationMeta = getAnimationMeta(content.backgroundAnimation ?? content.animation);
  const AnimationComponent = HERO_ANIMATION_COMPONENTS[animationMeta.id];
  const isBackgroundAnimation = animationMeta.mode === "background" && Boolean(AnimationComponent);
  const configuredTextColor = content.textColor || (isTransparent ? "var(--color-text-primary)" : "var(--on-photo)");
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

  const overlayValue = Number.parseInt(String(content.overlayOpacity ?? (isCompact ? "35" : "45")), 10);
  const overlayOpacity = Number.isFinite(overlayValue) ? Math.max(0, Math.min(90, overlayValue)) / 100 : 0.45;

  const onPhoto = !isTransparent && !isBackgroundAnimation;
  const fallbackBackground = content.gradientStart || content.gradientEnd
    ? `linear-gradient(135deg, ${gradientStart}, ${gradientEnd})`
    : "var(--band-strong)";

  // Bannière de page de la maquette : photo assombrie, titre en capitales centré.
  // « compact » réduit seulement la hauteur.
  return (
    <section
      className={`banner-text relative flex w-full items-center justify-center overflow-hidden text-center ${
        isCompact ? "min-h-[240px] md:min-h-[300px]" : "min-h-[360px] md:min-h-[440px]"
      }`}
    >
      <div className="absolute inset-0">
        {isBackgroundAnimation ? (
          <ViewportAnimation className="absolute inset-0">
            <AnimationComponent />
          </ViewportAnimation>
        ) : isTransparent ? null : useImageBackground ? (
          <Image
            src={imageUrl!}
            alt=""
            fill
            className="object-cover"
            style={backgroundBlur > 0 ? { filter: `blur(${backgroundBlur}px)`, transform: "scale(1.03)" } : undefined}
            sizes="100vw"
            priority
          />
        ) : (
          <div className="h-full w-full" style={{ background: fallbackBackground }} />
        )}
        {onPhoto ? (
          <div
            className="absolute inset-0"
            style={{
              background: "rgb(var(--photo-shade))",
              opacity: useImageBackground ? Math.min(0.9, overlayOpacity * 1.25) : overlayOpacity * 0.35,
            }}
          />
        ) : null}
        {AnimationComponent && animationMeta.mode === "overlay" ? (
          <ViewportAnimation className="absolute inset-0">
            <AnimationComponent />
          </ViewportAnimation>
        ) : null}
      </div>
      <div className="relative z-10 px-6 py-12" style={{ color: textColor }}>
        {hasRichText(content.title) ? (
          <ScrollReveal>
            <h1 className="heading-hero">
              <RichText value={content.title} />
            </h1>
          </ScrollReveal>
        ) : null}
        {hasRichText(content.subtitle) ? (
          <ScrollReveal delay={0.2}>
            <p className="hero-caps mt-5" style={{ color: "inherit", opacity: 0.9 }}>
              <RichText value={content.subtitle} />
            </p>
          </ScrollReveal>
        ) : null}
      </div>
    </section>
  );
}
