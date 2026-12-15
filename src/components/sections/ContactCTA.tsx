import { RichText } from "@/components/dynamic/RichText";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { hasRichText } from "@/lib/richText";

interface ContactCTAContent {
  title?: string;
  subtitle?: string;
  buttonText?: string;
  buttonLink?: string;
}

interface ContactCTAProps {
  content?: ContactCTAContent;
}

export function ContactCTA({ content }: ContactCTAProps) {
  const title = content?.title ?? "Pret(e) a vous offrir une pause bien-etre ?";
  const subtitle =
    content?.subtitle ??
    "Reservez votre seance et decouvrez les bienfaits d'un massage personnalise";
  const buttonText = content?.buttonText ?? "Prendre rendez-vous";
  const buttonLink = content?.buttonLink?.trim() || "/contact";

  return (
    <section className="band-strong py-16 text-center md:py-[104px]" data-animate="section">
      <div className="site-container">
        {hasRichText(title) ? (
          <h2 data-animate="title" className="block-title block-title--on-accent mx-auto max-w-[900px]">
            <RichText value={title} />
          </h2>
        ) : null}
        {hasRichText(subtitle) ? (
          <p data-animate="text" className="block-body block-body--on-accent mx-auto mt-[18px] max-w-[640px]">
            <RichText value={subtitle} />
          </p>
        ) : null}
        {buttonText.trim() ? (
          <TransitionLink href={buttonLink} className="site-btn site-btn--gold mt-8 w-full md:w-auto">
            {buttonText}
          </TransitionLink>
        ) : null}
      </div>
    </section>
  );
}
