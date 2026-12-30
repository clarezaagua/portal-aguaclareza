import Parser from "rss-parser";

// Fontes de notícias de terceiros para Cidade & Região, em ordem de prioridade.
// 1) Google Notícias: tudo o que os veículos publicaram citando Água Clara (MS).
// 2) Campo Grande News: manchetes de MS, para completar quando houver pouca
//    notícia local.
const FEEDS = [
  {
    url: "https://news.google.com/rss/search?q=%22%C3%81gua+Clara%22+MS+when:30d&hl=pt-BR&gl=BR&ceid=BR:pt-419",
    fonte: "Google Notícias",
    local: true,
  },
  { url: "https://www.campograndenews.com.br/rss", fonte: "Campo Grande News", local: false },
];

const MAX_ITEMS = 6;
const MAX_IDADE_DIAS = 30;

// Itens automáticos que não são notícia (ex.: previsão diária do G1) ou que
// vêm de redes sociais.
const IGNORAR = [/^previs[aã]o do tempo/i, /facebook|instagram|youtube/i];

export type NoticiaExterna = {
  titulo: string;
  resumo: string;
  link: string;
  data: string | undefined;
  fonte: string;
};

type Item = { title?: string; link?: string; isoDate?: string; pubDate?: string; contentSnippet?: string; source?: string };

const parser = new Parser<Record<string, never>, Item>({ customFields: { item: ["source"] } });

// O Google Notícias coloca " - Veículo" no fim do título.
function separarFonte(titulo: string, fonte?: string) {
  const m = titulo.match(/^(.*)\s+-\s+([^-]+)$/);
  if (m && (!fonte || m[2].trim() === fonte.trim())) return { titulo: m[1].trim(), fonte: m[2].trim() };
  return { titulo, fonte };
}

const chave = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9 ]/g, "")
    .split(" ")
    .slice(0, 6)
    .join(" ");

async function lerFeed(feed: (typeof FEEDS)[number]): Promise<(NoticiaExterna & { local: boolean })[]> {
  try {
    const res = await fetch(feed.url, {
      next: { revalidate: 900 },
      headers: { "User-Agent": "Mozilla/5.0 (compatible; Aguaclareza/1.0)" },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const parsed = await parser.parseString(xml);
    return (parsed.items ?? []).map((item) => {
      const fonteItem = typeof item.source === "string" ? item.source : undefined;
      const { titulo, fonte } = separarFonte(item.title?.trim() ?? "", fonteItem);
      return {
        titulo,
        // O resumo do Google Notícias é só a lista de links; nesse caso não mostramos.
        resumo: feed.local ? "" : (item.contentSnippet ?? "").trim().slice(0, 160),
        link: item.link ?? "",
        data: item.isoDate ?? item.pubDate,
        fonte: fonte || feed.fonte,
        local: feed.local,
      };
    });
  } catch {
    return [];
  }
}

// Notícias de terceiros: só título + resumo curto + link para a fonte
// original (nunca o conteúdo completo) — evita republicar matéria alheia
// como se fosse nossa.
export async function getNoticiasExternas(): Promise<NoticiaExterna[]> {
  const listas = await Promise.all(FEEDS.map(lerFeed));
  const limite = Date.now() - MAX_IDADE_DIAS * 24 * 60 * 60 * 1000;
  const vistos = new Set<string>();
  const resultado: NoticiaExterna[] = [];

  for (const lista of listas) {
    const validos = lista
      .filter((n) => n.titulo && n.link)
      .filter((n) => !IGNORAR.some((re) => re.test(n.titulo) || re.test(n.fonte)))
      .filter((n) => n.data && new Date(n.data).getTime() >= limite)
      .sort((a, b) => new Date(b.data!).getTime() - new Date(a.data!).getTime());

    for (const n of validos) {
      if (resultado.length >= MAX_ITEMS) break;
      const k = chave(n.titulo);
      if (vistos.has(k)) continue;
      vistos.add(k);
      resultado.push({ titulo: n.titulo, resumo: n.resumo, link: n.link, data: n.data, fonte: n.fonte });
    }
  }
  return resultado;
}
