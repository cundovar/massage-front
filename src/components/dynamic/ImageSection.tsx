import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { EmptyBlockPlaceholder } from "@/components/dynamic/EmptyBlockPlaceholder";
import { RichText } from "@/components/dynamic/RichText";
import { getImageUrl } from "@/lib/api";
import { hasRichText } from "@/lib/richText";

interface ImageSectionProps {
  content: {
    image?: string | null;
    alt?: string;
    caption?: string;
  };
}

export function ImageSection({ content }: ImageSectionProps) {
  const imageUrl = content.image ? getImageUrl(content.image) : null;
  if (!imageUrl) return <EmptyBlockPlaceholder icon={ImageIcon} title="Image" hint="Choisissez une photo dans la section « Images » du bloc." />;

  return (
    <section className="band-base py-14 md:py-20">
      <figure className="site-container">
        <div className="relative mx-auto aspect-[16/9] max-w-[960px] overflow-hidden rounded-[var(--card-radius)]">
          <Image src={imageUrl} alt={content.alt || ""} fill className="object-cover" />
        </div>
        {hasRichText(content.caption) ? (
          <figcaption className="block-body mx-auto mt-4 max-w-[960px] text-center text-sm">
            <RichText value={content.caption} />
          </figcaption>
        ) : null}
      </figure>
    </section>
  );
}
