import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Noto_Serif_JP } from "next/font/google";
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

export const metadata: Metadata = {
  title: {
    default: "The Searsmont Group — Field Notes & Public Builds",
    template: "%s — The Searsmont Group",
  },
  description:
    "Independent research notes, napkin math, and public-record software terminals built under The Searsmont Group.",
  other: {
    "color-scheme": "only light",
    "darkreader-lock": "true",
  },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#F2EFE9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${ibmPlexMono.variable} ${notoSerifJp.variable}`}
      style={{ colorScheme: "only light" }}
    >
      <body className="font-sans bg-paper text-ink min-h-screen antialiased selection:bg-swatch-orange selection:text-vellum">
        <div className="paper-grain" aria-hidden="true" />
        <ArchiveProvider>{children}</ArchiveProvider>
      </body>
    </html>
  );
}
