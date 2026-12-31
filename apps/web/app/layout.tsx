import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { BRAND } from "@convertonlinething/shared";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: BRAND.metadata.defaultTitle,
    template: BRAND.metadata.titleTemplate,
  },
  description: BRAND.metadata.description,
  openGraph: {
    title: BRAND.metadata.defaultTitle,
    description: BRAND.metadata.description,
    siteName: BRAND.metadata.siteName,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND.metadata.defaultTitle,
    description: BRAND.metadata.description,
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('convertonlinething-theme');
    var theme = stored === 'light' || stored === 'dark' ? stored : 'dark';
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col font-sans antialiased">
        <Script id="convertonlinething-theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        <Header />
        <main className="flex-1 w-full">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
