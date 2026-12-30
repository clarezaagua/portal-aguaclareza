import type { Metadata } from "next";
import { Inter, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const DESCRICAO =
  "Canal independente de notícias e utilidade pública para Água Clara e a região, no estado de Mato Grosso do Sul. Notícia limpa, informação que serve.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Águaclareza · Notícias e utilidade pública — Água Clara e Região (MS)",
  description: DESCRICAO,
  keywords: ["Água Clara", "Água Clara MS", "notícias Água Clara", "Mato Grosso do Sul", "utilidade pública", "Águaclareza"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: SITE_NAME,
    title: "Águaclareza · Notícias de Água Clara e Região (MS)",
    description: DESCRICAO,
    url: "/",
  },
  // Código de verificação do Google Search Console (variável na Vercel).
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${bricolage.variable}`}>
      <body>{children}</body>
    </html>
  );
}
