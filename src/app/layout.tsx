import type { Metadata } from "next";
import { TouchFeedback } from "../components/TouchFeedback";
import { siteUrl } from "./share-metadata";
import "./styles.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "Anatomia",
  icons: {
    icon: { url: "/share/anatomia-icon-v1.png", sizes: "180x180", type: "image/png" },
    apple: { url: "/share/anatomia-icon-v1.png", sizes: "180x180", type: "image/png" },
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      {/* Browser extensions can add attributes to body before React hydrates it. */}
      <body suppressHydrationWarning>
        <TouchFeedback />
        {children}
      </body>
    </html>
  );
}
