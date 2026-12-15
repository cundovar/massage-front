import { ContactInfoList } from "@/components/shared/ContactInfoList";
import type { ContactInfosContent } from "@/types";

interface ContactInfoProps {
  content: ContactInfosContent;
}

export function ContactInfo({ content }: ContactInfoProps) {
  return (
    <section className="band-strong py-14 md:py-24">
      <div className="site-container">
        <h2 className="block-title block-title--on-accent">Informations pratiques</h2>
        <ContactInfoList content={content} className="mt-9" />
      </div>
    </section>
  );
}
