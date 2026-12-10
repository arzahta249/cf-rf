import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "A Special Letter — Just For You",
  description: "A special love letter made just for you.",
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
