import type { Metadata, Viewport } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const appUrl = process.env.APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    template: "%s | FRANCY & RACIEL",
    default: "FRANCY & RACIEL — Boutique Premium",
  },
  description:
    "Tienda online premium de FRANCY & RACIEL. Moda, accesorios y artículos de calidad con entrega rápida y atención personalizada.",
  keywords: ["francy raciel", "tienda online", "moda", "ecommerce", "compras"],
  authors: [{ name: "FRANCY & RACIEL" }],
  openGraph: {
    title: "FRANCY & RACIEL — Boutique Premium",
    description: "Moda y accesorios de calidad con entrega rápida.",
    type: "website",
    locale: "es_MX",
    siteName: "FRANCY & RACIEL",
  },
  twitter: {
    card: "summary_large_image",
    title: "FRANCY & RACIEL — Boutique Premium",
    description: "Moda y accesorios de calidad con entrega rápida.",
  },
  robots: { index: true, follow: true },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml", sizes: "any" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#72243A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${playfairDisplay.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-background text-foreground">
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
