import type { Metadata } from "next";
import { Caveat, Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Oficina de Casos Navideños",
  description:
    "Envía tu carta confidencial al Polo Norte y recibe una postal manuscrita de Santa Detective.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${fraunces.variable} ${jakarta.variable} ${caveat.variable}`}
    >
      <body className="min-h-screen bg-[#0B0F17] text-[#F8FAFC] antialiased">
        {children}
      </body>
    </html>
  );
}
