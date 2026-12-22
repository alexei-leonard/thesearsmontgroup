import type { Metadata } from "next";
import {
  Aref_Ruqaa,
  IBM_Plex_Mono,
  Inter,
  Lateef,
  Noto_Nastaliq_Urdu,
  Noto_Sans_Devanagari,
  Noto_Sans_Khmer,
  Noto_Sans_Myanmar,
  Noto_Sans_Telugu,
  Noto_Sans_Thai,
  Noto_Serif_JP,
  Vazirmatn,
} from "next/font/google";
import { ArchiveProvider } from "@/lib/store";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const notoSerifJp = Noto_Serif_JP({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jp",
  display: "swap",
});

const notoTelugu = Noto_Sans_Telugu({
  subsets: ["telugu"],
  weight: ["200", "300"],
  variable: "--font-telugu",
  display: "swap",
});

const arefRuqaa = Aref_Ruqaa({
  subsets: ["arabic"],
  weight: ["400"],
  variable: "--font-arabic-ruqaa",
  display: "swap",
});

const lateef = Lateef({
  subsets: ["arabic"],
  weight: "300",
  variable: "--font-arabic-lateef",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["200", "300"],
  variable: "--font-devanagari",
  display: "swap",
});

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  weight: ["200", "300"],
  variable: "--font-persian",
  display: "swap",
});

const notoUrdu = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: ["400"],
  variable: "--font-urdu",
  display: "swap",
});

const notoKhmer = Noto_Sans_Khmer({
  subsets: ["khmer"],
  weight: ["200", "300"],
  variable: "--font-khmer",
  display: "swap",
});

const notoMyanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: "300",
  variable: "--font-myanmar",
  display: "swap",
});

const notoThai = Noto_Sans_Thai({
  subsets: ["thai"],
  weight: ["200", "300"],
  variable: "--font-thai",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "The Searsmont Group — Field Notes & Public Builds",
    template: "%s — The Searsmont Group",
  },
  description:
    "Independent research notes, napkin math, and public-record software terminals built under The Searsmont Group.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={[
        inter.variable,
        ibmPlexMono.variable,
        notoSerifJp.variable,
        notoTelugu.variable,
        arefRuqaa.variable,
        lateef.variable,
        notoDevanagari.variable,
        vazirmatn.variable,
        notoUrdu.variable,
        notoKhmer.variable,
        notoMyanmar.variable,
        notoThai.variable,
      ].join(" ")}
    >
      <body className="font-sans bg-paper text-ink min-h-screen antialiased selection:bg-swatch-orange selection:text-vellum">
        <div className="paper-grain" aria-hidden="true" />
        <ArchiveProvider>{children}</ArchiveProvider>
      </body>
    </html>
  );
}
