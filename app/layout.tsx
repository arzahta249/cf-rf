import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Selamat Datang di Museum",
  description:
    "Galeri Pameran & Arsip Foto Digital. Jelajahi setiap ruang dan koleksi lukisan di dalam museum.",
  openGraph: {
    title: "Selamat Datang di Museum",
    description:
      "Galeri Pameran & Arsip Foto Digital. Jelajahi setiap ruang dan koleksi di dalam museum.",
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "Selamat Datang di Museum",
    description:
      "Galeri Pameran & Arsip Foto Digital. Jelajahi setiap ruang dan koleksi di dalam museum.",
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
