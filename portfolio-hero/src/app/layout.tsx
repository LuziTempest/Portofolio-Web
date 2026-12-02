import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

const geist = localFont({
  src: "../assets/fonts/geist-latin.woff2",
  variable: "--font-geist",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Zulkarnaen Ramdhani | Portofolio",
  description: "The portfolio of Zulkarnaen Ramdhani, Software Developer.",
};

const prepareIntro = `
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && scrollY < 2) {
  document.documentElement.dataset.heroBoot = 'pending';
  setTimeout(() => delete document.documentElement.dataset.heroBoot, 3000);
}`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={geist.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: prepareIntro }} />
        {children}
      </body>
    </html>
  );
}
