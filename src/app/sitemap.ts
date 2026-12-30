import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/site";

// Gerado a cada pedido, para que matérias novas entrem no sitemap na hora.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const materias = await prisma.materia.findMany({
    where: { status: "PUBLICADO" },
    select: { id: true, updatedAt: true, imagemUrl: true, link: true },
    orderBy: { publicadoEm: "desc" },
  });

  return [
    { url: SITE_URL, lastModified: materias[0]?.updatedAt ?? new Date(), changeFrequency: "daily", priority: 1 },
    ...materias
      .filter((m) => !m.link)
      .map((m) => ({
        url: `${SITE_URL}/materias/${m.id}`,
        lastModified: m.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
        ...(m.imagemUrl ? { images: [m.imagemUrl] } : {}),
      })),
  ];
}
