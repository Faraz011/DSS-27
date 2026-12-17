import type { Metadata, Viewport } from "next";
import PageTransition from "@/components/layout/PageTransition";
import SecretSignature from "@/components/layout/SecretSignature";
import { SITE } from "@/content/site";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: SITE.title,
  description: SITE.description,
  openGraph: {
    title: SITE.title,
    description: SITE.description,
    siteName: SITE.name,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0c0c",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <PageTransition />
        {children}
        <SecretSignature />
      </body>
    </html>
  );
}
