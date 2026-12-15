import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { RichText } from "@/components/dynamic/RichText";
import { hasRichText } from "@/lib/richText";

interface GenericTextContent {
  title?: string;
  paragraphs?: string[];
  quote?: string;
}

export function GenericTextSection({ content }: { content: GenericTextContent }) {
  return (
    <section className="band-base py-14 md:py-24">
      <div className="site-container">
        <div className="mx-auto max-w-[800px]">
          {hasRichText(content.title) ? (
            <ScrollReveal>
              <h2 className="block-title"><RichText value={content.title} /></h2>
              <span className="gold-rule mb-7 mt-5" aria-hidden="true" />
            </ScrollReveal>
          ) : null}

          {content.paragraphs?.filter((paragraph) => hasRichText(paragraph)).map((paragraph, index) => (
            <ScrollReveal key={`${paragraph.slice(0, 24)}-${index}`} delay={index * 0.1}>
              <p className="block-body mb-4"><RichText value={paragraph} /></p>
            </ScrollReveal>
          ))}

          {hasRichText(content.quote) ? (
            <ScrollReveal delay={0.3}>
              <blockquote className="block-quote mt-10 border-l border-[var(--primary-start)] pl-7"><RichText value={content.quote} /></blockquote>
            </ScrollReveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
