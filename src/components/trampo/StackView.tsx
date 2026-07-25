import type { Ferramenta } from "@/lib/trampo/db";
import { FRENTES, FRENTE_COLOR, FRENTE_LABEL } from "@/lib/trampo/slice";
import { Tabela, type Coluna } from "./Tabela";
import { Micro, Numero, Secao } from "./ui";

const SAUDE = ["ativo", "subutilizado", "avaliar", "abandonar", "duplicado"] as const;
const CICLO = ["grátis", "mensal", "anual", "avulso"] as const;

const COLUNAS: Coluna<Ferramenta>[] = [
  { chave: "nome", titulo: "Ferramenta", largura: "19%", dica: "nome" },
  { chave: "frente", titulo: "Frente", largura: "13%", tipo: "frente" },
  { chave: "proQue", titulo: "Pra quê", largura: "23%", dica: "pra que serve" },
  { chave: "ondeMora", titulo: "Onde mora", largura: "19%", dica: "conta, url, pasta" },
  { chave: "saude", titulo: "Saúde", largura: "13%", tipo: "opcoes", opcoes: SAUDE },
  { chave: "custo", titulo: "Custo", largura: "8%", dica: "R$" },
  { chave: "ciclo", titulo: "Ciclo", largura: "10%", tipo: "opcoes", opcoes: CICLO },
];

let seq = 0;
const novaFerramenta = (): Ferramenta => ({
  id: `f${Date.now().toString(36)}${(seq++).toString(36)}`,
  nome: "",
  frente: "dev",
  proQue: "",
  ondeMora: "",
  saude: "ativo",
  custo: "",
  ciclo: "mensal",
});

const emReais = (v: string) =>
  parseFloat(
    v
      .replace(/[^\d,.]/g, "")
      .replace(/\.(?=\d{3})/g, "")
      .replace(",", "."),
  ) || 0;

export function StackView({
  stack,
  aoMudar,
}: {
  stack: Ferramenta[];
  aoMudar: (l: Ferramenta[]) => void;
}) {
  const duplicadas = stack.filter((f) => f.saude === "duplicado").length;
  const paradas = stack.filter((f) => f.saude === "subutilizado" || f.saude === "abandonar").length;

  const mensal = stack
    .filter((f) => f.ciclo === "mensal")
    .reduce((a, f) => a + emReais(f.custo), 0);
  const anual = stack.filter((f) => f.ciclo === "anual").reduce((a, f) => a + emReais(f.custo), 0);
  const porAno = mensal * 12 + anual;

  return (
    <div className="space-y-7">
      <header>
        <h2 className="text-[15px] font-medium tracking-tight text-foreground">
          Inventário da stack
        </h2>
        <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
          Toda ferramenta que você usa, em qual frente, e se ainda vale a pena. É essa tabela que
          responde as perguntas caras: o que está duplicado, o que você paga e não abre, e onde
          diabos mora aquela conta.
        </p>
      </header>

      {stack.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Numero n={stack.length} rotulo="ferramentas" />
          <Numero
            n={duplicadas}
            rotulo="duplicadas"
            cor={duplicadas ? "var(--ember)" : undefined}
          />
          <Numero
            n={paradas}
            rotulo="paradas ou subusadas"
            cor={paradas ? "var(--frente-estudo)" : undefined}
          />
          <Numero
            n={porAno ? `R$ ${porAno.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}` : "—"}
            rotulo="por ano"
          />
        </div>
      )}

      <Tabela
        linhas={stack}
        colunas={COLUNAS}
        aoMudar={aoMudar}
        rotuloAdicionar="Nova ferramenta"
        novo={novaFerramenta}
        vazio="Vazio. Começa pelas 5 que você abre todo dia — depois as que você paga."
      />

      {stack.length > 0 && (
        <Secao titulo="Por frente">
          <div className="flex flex-wrap gap-2">
            {FRENTES.map((f) => {
              const n = stack.filter((x) => x.frente === f).length;
              if (!n) return null;
              return (
                <span
                  key={f}
                  className="border px-2.5 py-1.5"
                  style={{ borderColor: FRENTE_COLOR[f], color: FRENTE_COLOR[f] }}
                >
                  <Micro>
                    {FRENTE_LABEL[f]} · {String(n).padStart(2, "0")}
                  </Micro>
                </span>
              );
            })}
          </div>
        </Secao>
      )}
    </div>
  );
}
