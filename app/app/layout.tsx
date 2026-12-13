import type { Metadata } from "next";
import { Suspense } from "react";
import { Cinzel, Montserrat } from "next/font/google";
import "./globals.css";
import { CurrencyProvider } from "@/lib/currency/CurrencyContext";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-cinzel",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: "Vint'ART — Maison d'Art & de Création Tunisienne",
  description:
    "Vint'ART raconte la culture et l'histoire de la Tunisie à travers des objets du quotidien raffinés : Tote Bags, carnets de voyage, objets d'art et de décoration.",
  keywords: [
    "Vint'ART",
    "Tunisie",
    "tote bags",
    "carnets de voyage",
    "objets d'art",
    "décoration tunisienne",
    "artisanat tunisien",
    "maison d'art",
    "culture tunisienne",
  ],
  openGraph: {
    title: "Vint'ART — La culture racontée par l'art dans du matériel",
    description:
      "Maison d'art et de création tunisienne. Tote Bags, carnets de voyage et objets d'art qui racontent l'histoire et la culture de la Tunisie.",
    type: 'website',
    locale: 'fr_FR',
    siteName: "Vint'ART",
  },
  twitter: {
    card: 'summary_large_image',
    title: "Vint'ART — Maison d'Art & de Création Tunisienne",
    description:
      "Tote Bags, carnets de voyage et objets d'art tunisiens, façonnés avec élégance.",
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: "Vint'ART",
  description:
    "Maison d'art et de création tunisienne qui raconte la culture et l'histoire de la Tunisie à travers des objets du quotidien raffinés.",
  url: 'https://vintart.tn',
  knowsAbout: [
    'Tote Bags',
    'Carnets de voyage',
    'Objets d’art',
    'Décoration tunisienne',
    'Artisanat tunisien',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${cinzel.variable} ${montserrat.variable} antialiased min-h-screen flex flex-col`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Suspense fallback={null}>
          <CurrencyProvider>{children}</CurrencyProvider>
        </Suspense>
      </body>
    </html>
  );
}