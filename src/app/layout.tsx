import type { Metadata, Viewport } from "next";
// Weight files declare every subset with a unicode-range, so the browser only
// downloads the Arabic or Latin file a character actually needs.
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import "@fontsource/aref-ruqaa/700.css";
import "@fontsource/ibm-plex-sans-arabic/300.css";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
// Fully vowelled Qur'anic text: Scheherazade New positions every mark correctly.
import "@fontsource/scheherazade-new/400.css";
import "@fontsource/scheherazade-new/600.css";
import "lenis/dist/lenis.css";
import "./globals.css";
import { CursorLight } from "@/components/effects/CursorLight";
import { ScrollProgress } from "@/components/effects/ScrollProgress";
import { Providers } from "@/components/providers/Providers";
import { Footer } from "@/components/sections/Footer";
import { Navbar } from "@/components/sections/Navbar";

export const metadata: Metadata = {
  title: "مِشكاة — مساحة آمنة للأسئلة الكبرى",
  description:
    "منصة هادئة وسرية لمن يحمل أسئلة عن الله والدين والمعنى: مسارات قراءة مرتّبة، ومساعد يجيب من مصادر موثقة، ومرشدون يسمعونك قبل أن يجيبوك.",
  openGraph: {
    title: "مِشكاة — مساحة آمنة للأسئلة الكبرى",
    description: "كلُّ سؤالٍ صادق، بدايةُ طريقٍ إلى النور.",
    locale: "ar",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#071317",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <Providers>
          <ScrollProgress />
          <Navbar />
          {children}
          <Footer />
          <CursorLight />
        </Providers>
        <div aria-hidden="true" className="bg-grain pointer-events-none fixed inset-0 z-[80] opacity-[0.045]" />
      </body>
    </html>
  );
}
