import type {Metadata} from "next";
import {Manrope, Playfair_Display} from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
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
      <body className={`${manrope.variable} ${playfair.variable} bg-white text-zinc-900 antialiased`}>
        {children}
      </body>
    </html>
  );
}
