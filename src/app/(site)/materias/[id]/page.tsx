import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SECOES, labelFor } from "@/lib/constants";
import { Corpo } from "./Corpo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const materia = await prisma.materia.findUnique({ where: { id } });
  if (!materia || materia.status !== "PUBLICADO") return {};
  const url = `/materias/${materia.id}`;
  return {
    title: `${materia.titulo} · Águaclareza`,
    description: materia.resumo,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "pt_BR",
      siteName: SITE_NAME,
      url,
      title: materia.titulo,
      description: materia.resumo,
      publishedTime: materia.publicadoEm.toISOString(),
      modifiedTime: materia.updatedAt.toISOString(),
      ...(materia.imagemUrl ? { images: [{ url: materia.imagemUrl, alt: materia.titulo }] } : {}),
    },
  };
}

export default async function MateriaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const materia = await prisma.materia.findUnique({ where: { id } });

  if (!materia || materia.status !== "PUBLICADO") notFound();

  // Dados estruturados (schema.org) para o Google entender que é uma notícia.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: materia.titulo,
    description: materia.resumo,
    datePublished: materia.publicadoEm.toISOString(),
    dateModified: materia.updatedAt.toISOString(),
    mainEntityOfPage: `${SITE_URL}/materias/${materia.id}`,
    ...(materia.imagemUrl ? { image: [materia.imagemUrl] } : {}),
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };

  return (
    <section className="block materia">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="wrap">
        <Link className="voltar" href="/">
          ← Voltar para a home
        </Link>
        <span className="meta">
          {labelFor(SECOES, materia.secao)}
          {materia.tag ? ` · ${materia.tag}` : ""}
        </span>
        <h1>{materia.titulo}</h1>
        {materia.imagemUrl && (
          <Image
            src={materia.imagemUrl}
            alt={materia.titulo}
            width={1200}
            height={1200}
            className="capa"
            style={{ width: "100%", height: "auto" }}
            sizes="(max-width: 800px) 100vw, 760px"
          />
        )}
        <Corpo texto={materia.corpo || materia.resumo} />
      </div>
    </section>
  );
}
