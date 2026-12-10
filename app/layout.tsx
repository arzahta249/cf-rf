import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Selamat Datang di Museum — Untuk Harum Refa Rakhmawati",
  description:
    "Sebuah galeri kecil berisi sepuluh kenangan. Berjalanlah perlahan, buka setiap kenangannya, dan temukan sesuatu di ujung lorong.",
  openGraph: {
    title: "Selamat Datang di Museum",
    description:
      "Sebuah galeri kecil berisi sepuluh kenangan untuk Harum Refa Rakhmawati.",
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "Selamat Datang di Museum",
    description:
      "Sebuah galeri kecil berisi sepuluh kenangan untuk Harum Refa Rakhmawati.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased scroll-smooth">
      <body className="min-h-full bg-[#36050b] text-[#f9f1ed] font-sans selection:bg-[#9c1c2c] selection:text-white overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
