import type { Locale } from "../features/technical-demo/anatomyData";

const labels = { fr: "Code source", en: "Source code", de: "Quellcode" };
const repository = process.env.NEXT_PUBLIC_ANATOMIA_SOURCE_URL || "https://github.com/jessicaNono/anatomia/tree/v0.1.0";

export function SourceLink({ locale }: { locale: Locale }) {
  return (
    <a href={repository} target="_blank" rel="noopener noreferrer">
      {labels[locale]} · AGPLv3 <span aria-hidden="true">↗</span>
    </a>
  );
}
