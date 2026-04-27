import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Agency OS | V4 Company",
  description: "Torre de Controle Operacional",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-br" className={`${montserrat.variable} h-full antialiased dark`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}

