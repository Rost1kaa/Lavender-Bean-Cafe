import type {Metadata} from "next";
import {Inter, Noto_Sans_Georgian, Playfair_Display} from "next/font/google";
import "./globals.css";

const fontKa = Noto_Sans_Georgian({
  variable: "--font-ka",
  weight: ["400", "500", "600", "700"],
  subsets: ["georgian", "latin"],
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const fontEn = Inter({
  variable: "--font-en",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const fontDisplay = Playfair_Display({
  variable: "--font-display",
  weight: ["600", "700"],
  subsets: ["latin"],
  display: "swap",
  fallback: ["Georgia", "serif"],
});

export const metadata: Metadata = {
  title: "Lavender Bean Cafe",
  description: "Modern cafe e-commerce website",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ka" suppressHydrationWarning>
      <body
        className={`${fontKa.variable} ${fontEn.variable} ${fontDisplay.variable} bg-white text-zinc-900 antialiased font-sans`}
      >
        {children}
      </body>
    </html>
  );
}
