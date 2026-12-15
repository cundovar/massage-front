"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getImageUrl } from "@/lib/api";
import type { ApprocheContent } from "@/lib/api";
import { hasRichText } from "@/lib/richText";
import { RichText } from "@/components/dynamic/RichText";
import { getBlockLayout, getSplitLayout } from "@/components/dynamic/responsiveLayout";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ApprocheProps {
  content: ApprocheContent;
}

export function Approche({ content }: ApprocheProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const leftRef = useRef<HTMLDivElement | null>(null);
  const rightRef = useRef<HTMLDivElement | null>(null);

  const imageSources =
    Array.isArray(content.images) && content.images.length > 0
      ? content.images
      : content.image
        ? [content.image]
        : [];
  const imageUrls = imageSources
    .map((src) => getImageUrl(src))
    .filter((src): src is string => Boolean(src));
  const split = getSplitLayout(getBlockLayout(content), {
    tabletColumns: "md:grid-cols-2",
    desktopColumns: "lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)]",
    defaultTablet: "stacked",
    defaultDesktop: "two-columns",
    mediaFirstByDefault: true,
  });
  // Photo seule quand le bloc est empilé, collage de photos quand il est sur 2 colonnes.
  const collageVisibility = split.tabletSplit
    ? split.desktopSplit
      ? "hidden md:block"
      : "hidden md:block lg:hidden"
    : split.desktopSplit
      ? "hidden lg:block"
      : "hidden";
  const singleImageVisibility = split.tabletSplit
    ? split.desktopSplit
      ? "md:hidden"
      : "md:hidden lg:block"
    : split.desktopSplit
      ? "lg:hidden"
      : "";
  // Titre vide = titre par defaut (ancien comportement, le titre etait fixe).
  const title = hasRichText(content.title) ? content.title : "Approche";
  const bulletsTitle = content.bulletsTitle ?? "Ce qui guide mes mains :";
  const bullets = (content.bullets ?? []).filter((bullet) => hasRichText(bullet));
  const quote = content.quote ?? "Chaque soin est pense comme une pause pour vous recentrer et vous alleger.";

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let ctx: gsap.Context | null = null;

    // Attendre que le DOM soit prêt
    const timeout = setTimeout(() => {
      ctx = gsap.context(() => {
        // Animation du bloc gauche (images)
        if (leftRef.current) {
          gsap.fromTo(
            leftRef.current,
            { opacity: 0, x: -50 },
            {
              opacity: 1,
              x: 0,
              duration: 0.8,
              ease: "power2.out",
              scrollTrigger: {
                trigger: leftRef.current,
                start: "top 85%",
                toggleActions: "play none none none",
              },
            },
          );
        }

        // Animation du bloc droit (texte)
        if (rightRef.current) {
          const children = rightRef.current.querySelectorAll("[data-anim-child]");
          gsap.fromTo(
            children,
            { opacity: 0, x: 50 },
            {
              opacity: 1,
              x: 0,
              duration: 0.6,
              ease: "power2.out",
              stagger: 0.1,
              scrollTrigger: {
                trigger: rightRef.current,
                start: "top 85%",
                toggleActions: "play none none none",
              },
            },
          );
        }
      }, section);
    }, 100);

    return () => {
      clearTimeout(timeout);
      ctx?.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} id="parcours" className="band-base overflow-hidden py-14 md:py-24">
      <div className={`site-container grid items-start gap-12 md:gap-[72px] xl:gap-[100px] ${split.container}`}>
        {/* Bloc empilé : une seule photo encadrée du filet doré */}
        <div className={`${singleImageVisibility} ${split.media}`}>
          {imageUrls.length > 0 ? (
            <div className="portrait-frame mb-[14px] mr-[14px] h-[420px] md:mb-6 md:mr-6">
              <div className="relative h-full w-full overflow-hidden rounded-[2px]">
                <Image src={imageUrls[0]} alt="Approche" fill className="object-cover" sizes="100vw" />
              </div>
            </div>
          ) : (
            <div className="band-card h-[420px] rounded-[var(--card-radius)]" />
          )}
        </div>

        {/* Bloc sur 2 colonnes : photo encadrée, ou mosaïque s'il y a plusieurs photos */}
        <div ref={leftRef} className={`${collageVisibility} ${split.media}`}>
          {imageUrls.length > 0 ? (
            imageUrls.length === 1 ? (
              <div className="portrait-frame mb-6 mr-6 h-[500px] xl:h-[600px]" data-approche-card>
                <div className="relative h-full w-full overflow-hidden rounded-[2px]">
                  <Image
                    src={imageUrls[0]}
                    alt="Approche"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 45vw"
                  />
                </div>
              </div>
            ) : (
              <div className="grid h-[500px] grid-cols-2 grid-rows-2 gap-3 xl:h-[600px]">
                {imageUrls.slice(0, 4).map((url, index) => (
                  <div
                    key={`approche-img-${index}`}
                    className="relative overflow-hidden rounded-[var(--card-radius)]"
                    data-approche-card
                  >
                    <Image
                      src={url}
                      alt={`Approche ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 50vw, 25vw"
                    />
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="grid h-[500px] grid-cols-6 grid-rows-4 gap-1">
              <div className="band-soft rounded-[var(--card-radius)] [grid-area:1/1/4/5]" data-approche-card />
              <div className="band-card rounded-[var(--card-radius)] [grid-area:1/5/3/7]" data-approche-card />
              <div className="band-soft rounded-[var(--card-radius)] [grid-area:3/5/5/7]" data-approche-card />
              <div className="band-card rounded-[var(--card-radius)] [grid-area:4/1/5/5]" data-approche-card />
            </div>
          )}
        </div>

        <div ref={rightRef} className={`min-w-0 ${split.text}`}>
          <span className="gold-rule" data-anim-child aria-hidden="true" />
          <h2 className="block-title mt-5" data-anim-child>
            <RichText value={title} />
          </h2>
          {hasRichText(bulletsTitle) || bullets.length > 0 ? (
            <div className="mt-6" data-anim-child>
              {hasRichText(bulletsTitle) ? (
                <h3 className="block-lead">
                  <RichText value={bulletsTitle} />
                </h3>
              ) : null}
              {bullets.length > 0 ? (
                <ul className={`dot-list block-body space-y-3 ${hasRichText(bulletsTitle) ? "mt-5" : ""}`}>
                  {bullets.map((bullet, index) => (
                    <li key={`${index}-${bullet.slice(0, 24)}`}>
                      <RichText value={bullet} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
          {hasRichText(quote) ? (
            <blockquote
              className="band-card block-quote mt-8 border-l-2 border-[var(--primary-start)] px-5 py-[22px] md:px-8 md:py-7"
              data-anim-child
            >
              <RichText value={quote} />
            </blockquote>
          ) : null}
        </div>
      </div>
    </section>
  );
}
