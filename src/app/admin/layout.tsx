import type { Metadata } from "next";

// O painel não deve aparecer nas buscas.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
