// Formatação leve do corpo da matéria, pensada para ser digitada no painel:
//   ## Título          → título de seção (com "★" no título, os cards ganham destaque)
//   - A | B | C        → card; a 1ª parte é o nome, as demais viram linhas.
//                        Nota ("4,7 (103)") vira selo, telefone vira link, @perfil vira link do Instagram.
//   > texto            → nota em destaque
//   qualquer outra     → parágrafo
// Matérias sem esses marcadores continuam como parágrafos simples.

type Bloco =
  | { tipo: "p"; texto: string }
  | { tipo: "nota"; texto: string }
  | { tipo: "secao"; titulo: string; destaque: boolean; itens: string[][] };

const RE_NOTA = /^★?\s*(\d,\d)\s*\((\d[\d.]*)\)$/;
const RE_TEL = /^\(?(\d{2})\)?\s*(\d{4,5})-?(\d{4})$/;
const RE_INSTA = /^@([\w.]+)$/;

function parse(texto: string): Bloco[] {
  const blocos: Bloco[] = [];
  let secao: Extract<Bloco, { tipo: "secao" }> | null = null;

  for (const bruta of texto.split(/\n+/)) {
    const linha = bruta.trim();
    if (!linha) continue;

    if (linha.startsWith("## ")) {
      const titulo = linha.slice(3).trim();
      secao = { tipo: "secao", titulo, destaque: titulo.includes("★"), itens: [] };
      blocos.push(secao);
    } else if (linha.startsWith("- ")) {
      const partes = linha.slice(2).split("|").map((p) => p.trim()).filter(Boolean);
      if (!secao) {
        secao = { tipo: "secao", titulo: "", destaque: false, itens: [] };
        blocos.push(secao);
      }
      secao.itens.push(partes);
    } else if (linha.startsWith("> ")) {
      blocos.push({ tipo: "nota", texto: linha.slice(2).trim() });
      secao = null;
    } else {
      blocos.push({ tipo: "p", texto: linha });
      secao = null;
    }
  }
  return blocos;
}

function Detalhe({ texto }: { texto: string }) {
  const nota = texto.match(RE_NOTA);
  if (nota) {
    return (
      <span className="nota-google" title="Nota no Google">
        ★ {nota[1]} <small>({nota[2]} avaliações)</small>
      </span>
    );
  }
  const tel = texto.match(RE_TEL);
  if (tel) {
    return (
      <a className="tel" href={`tel:+55${tel[1]}${tel[2]}${tel[3]}`}>
        ({tel[1]}) {tel[2]}-{tel[3]}
      </a>
    );
  }
  const insta = texto.match(RE_INSTA);
  if (insta) {
    return (
      <a className="insta" href={`https://instagram.com/${insta[1]}`} target="_blank" rel="noopener noreferrer">
        @{insta[1]}
      </a>
    );
  }
  return <span>{texto}</span>;
}

export function Corpo({ texto }: { texto: string }) {
  return (
    <div className="corpo">
      {parse(texto).map((b, i) => {
        if (b.tipo === "p") return <p key={i}>{b.texto}</p>;
        if (b.tipo === "nota") return <p key={i} className="nota-rodape">{b.texto}</p>;
        return (
          <section key={i} className={b.destaque ? "guia-secao destaque" : "guia-secao"}>
            {b.titulo && <h2>{b.titulo}</h2>}
            <div className="guia-grid">
              {b.itens.map(([nome, ...detalhes], j) => (
                <div key={j} className="guia-card">
                  <h3>{nome}</h3>
                  {detalhes.map((d, k) => (
                    <Detalhe key={k} texto={d} />
                  ))}
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
