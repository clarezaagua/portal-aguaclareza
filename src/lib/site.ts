// Endereço público do portal, usado no sitemap, no robots.txt e nos links canônicos.
// Se o portal ganhar um domínio próprio, basta definir NEXT_PUBLIC_SITE_URL na Vercel.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://portal-aguaclareza.vercel.app").replace(/\/$/, "");

export const SITE_NAME = "Águaclareza";
