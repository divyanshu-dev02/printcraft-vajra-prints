import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import BagDrawer from "@/components/ui/BagDrawer";
import MobileBottomNav from "@/components/ui/MobileBottomNav";

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  title: {
    default: "PrintCraft | Vajra Prints - Bespoke Printing, Laser Engraving & Custom Name Plates",
    template: "%s | PrintCraft — Vajra Prints",
  },
  description:
    "Official digital atelier for Vajra Prints, Cottonpet, Bengaluru. Wedding Cards & Customized Envelopes, Laser Engraving & Cutting, Custom Name Plates (Gold, Silver, Copper, Pink), Visiting Cards, Event Invitations, Certificates, & Brochures.",
  keywords: [
    "PrintCraft",
    "Vajra Prints",
    "Printers in Cottonpet Bengaluru",
    "Wedding Cards Bengaluru",
    "Laser Engraving Bengaluru",
    "Custom Name Plates Gold Silver Copper Pink",
    "Visiting Cards",
    "Customized Envelopes",
    "Brochures and Certificates",
  ],
  openGraph: {
    title: "PrintCraft | Vajra Prints — Digital Prepress & Bespoke Printing",
    description:
      "Design wedding suites, visiting cards, 3D rigid packaging, and laser-cut acrylic/wood/brass products online with Vajra Prints, Bengaluru.",
    type: "website",
    locale: "en_IN",
    siteName: "PrintCraft — Vajra Prints",
  },
  twitter: {
    card: "summary_large_image",
    title: "PrintCraft | Vajra Prints — Bespoke Printing & Laser Studio",
    description:
      "2D Prepress Studio, 3D Packaging Customizer, and Sub-Millimeter Laser Cutting in Cottonpet, Bengaluru.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-[#FDFBF7] text-[#12161A]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#12161A] focus:text-[#FDFBF7] focus:text-xs focus:font-semibold focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Navbar />
        <BagDrawer />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
        <MobileBottomNav />
      </body>
    </html>
  );
}
