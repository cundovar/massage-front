import Image from "next/image";

interface HeroCompactProps {
  title: string;
  subtitle?: string;
  imageUrl?: string | null;
}

export function HeroCompact({ title, subtitle, imageUrl }: HeroCompactProps) {
  return (
    <section
      className="banner-text band-strong relative flex min-h-[240px] items-center justify-center overflow-hidden text-center md:min-h-[300px]"
      data-animate="section"
    >
      {imageUrl ? (
        <>
          <Image src={imageUrl} alt="" fill className="object-cover" sizes="100vw" priority />
          <div className="absolute inset-0" style={{ background: "rgba(var(--photo-shade), 0.55)" }} />
        </>
      ) : null}

      <div className="relative px-6 py-12 text-[var(--on-photo)]">
        <h1 data-animate="title" className="heading-hero">{title}</h1>
        {subtitle ? (
          <p data-animate="text" className="hero-caps mt-5">{subtitle}</p>
        ) : null}
      </div>
    </section>
  );
}
