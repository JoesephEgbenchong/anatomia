import type { Metadata } from "next";

export const siteUrl = new URL("https://anatomia.filparty.com");

type LinkPreview = {
  path: string;
  title: string;
  description: string;
  image: string;
  alt: string;
};

export function shareMetadata({ path, title, description, image, alt }: LinkPreview): Metadata {
  const imageUrl = new URL(image, siteUrl);
  return {
    title: `${title} — Anatomia`,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: "Anatomia",
      url: path,
      title,
      description,
      images: [{ url: imageUrl, secureUrl: imageUrl, type: "image/jpeg", width: 1200, height: 630, alt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: imageUrl, alt }],
    },
  };
}
