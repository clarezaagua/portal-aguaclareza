// Endereço público do portal, usado no sitemap, no robots.txt e nos links canônicos.
// Para trocar de endereço, defina NEXT_PUBLIC_SITE_URL na Vercel.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.aguaclareza.com.br").replace(/\/$/, "");

export const SITE_NAME = "Águaclareza";
