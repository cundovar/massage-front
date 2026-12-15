import { Quote } from "lucide-react";
import { EmptyBlockPlaceholder } from "@/components/dynamic/EmptyBlockPlaceholder";
import { RichText } from "@/components/dynamic/RichText";
import { hasRichText } from "@/lib/richText";

interface QuoteSectionProps {
  content: {
    text?: string;
    author?: string;
  };
}

export function QuoteSection({ content }: QuoteSectionProps) {
  if (!hasRichText(content.text)) {
    return <EmptyBlockPlaceholder icon={Quote} title="Citation" hint="Écrivez la citation dans la section « Textes » du bloc." />;
  }

  return (
    <section className="band-base py-12 text-center md:py-[70px]">
      <div className="site-container">
        <blockquote className="mx-auto max-w-[900px]">
          <p className="block-quote">
            <RichText value={content.text} />
          </p>
          {hasRichText(content.author) ? (
            <footer className="block-eyebrow mt-4">
              — <RichText value={content.author} />
            </footer>
          ) : null}
        </blockquote>
      </div>
    </section>
  );
}
