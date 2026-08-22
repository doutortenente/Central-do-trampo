import { useEffect, useState } from "react";
import {
  FRENTES,
  FRENTE_COLOR,
  FRENTE_LABEL,
  type Frente,
  type RefProjeto,
} from "@/lib/trampo/slice";
import type { Aba } from "./Workspace";

const NAV: { chave: Aba; rotulo: string }[] = [
  { chave: "hoje", rotulo: "Hoje" },
  { chave: "quadro", rotulo: "Quadro" },
  { chave: "despejo", rotulo: "Despejo" },
  { chave: "stack", rotulo: "Stack" },
  { chave: "memoria", rotulo: "Memória" },
];

function hojeFormatado() {
  const d = new Date();
  const dias = ["DOMINGO", "SEGUNDA", "TERÇA", "QUARTA", "QUINTA", "SEXTA", "SÁBADO"];
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dias[d.getDay()]} · ${dd}/${mm}`;
}

export function Sidebar({
  aba,
  aoTrocarAba,
  filtro,
  aoFiltrar,
  contagens,
  porFrente,
  projetos,
  porProjeto,
  filtroProjeto,
  aoFiltrarProjeto,
  statusTexto,
}: {
  aba: Aba;
  aoTrocarAba: (a: Aba) => void;
  filtro: Frente | "tudo";
  aoFiltrar: (f: Frente | "tudo") => void;
  /** contadores reais por aba */
  contagens: Record<Aba, number>;
  porFrente: Record<Frente, number>;
  /** projetos da Memória, na ordem em que ele os escreveu */
  projetos: RefProjeto[];
  /** id do projeto -> quantas tarefas abertas ele tem */
  porProjeto: Map<string, number>;
  filtroProjeto: string | "tudo";
  aoFiltrarProjeto: (id: string | "tudo") => void;
  statusTexto: string;
}) {
  // a data só existe no cliente — evita divergência de hidratação
  const [hoje, setHoje] = useState("");
  useEffect(() => setHoje(hojeFormatado()), []);

  return (
    <aside className="relative flex w-60 shrink-0 flex-col border-r border-border bg-background max-lg:hidden">
      <div
        className="pointer-events-none absolute right-0 top-0 h-full w-px bg-gradient-to-b from-transparent via-ember/30 to-transparent"
        aria-hidden
      />

      <div className="p-6 pb-8">
        <div className="mb-2 flex items-center gap-2">
          <span
            className="size-1.5 rounded-full bg-ember shadow-[0_0_8px_var(--ember)]"
            aria-hidden
          />
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-foreground">
            Central do Trampo
          </span>
        </div>
        <span className="block pl-3.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {hoje || " "}
        </span>
      </div>

      <nav className="flex-1 space-y-0.5 px-3" aria-label="Seções">
        {NAV.map((n) => {
          const ativo = aba === n.chave;
          const c = contagens[n.chave];
          return (
            <button
              key={n.chave}
              type="button"
              onClick={() => aoTrocarAba(n.chave)}
              aria-current={ativo ? "page" : undefined}
              className={`group relative flex w-full items-center justify-between py-2 pl-4 pr-3 text-[13px] transition-all duration-200 ${
                ativo
                  ? "bg-surface/80 font-medium text-foreground"
                  : "text-muted-foreground hover:translate-x-0.5 hover:bg-surface/40 hover:text-foreground"
              }`}
            >
              <span
                className={`absolute left-0 top-1/2 w-[2px] -translate-y-1/2 bg-ember transition-all duration-300 ${
                  ativo ? "h-6 opacity-100 shadow-[0_0_8px_var(--ember)]" : "h-0 opacity-0"
                }`}
                aria-hidden
              />
              <span className="tracking-tight">{n.rotulo}</span>
              {c > 0 && (
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 ${
                    ativo ? "bg-ember/20 text-ember" : "bg-surface-light/25 text-muted-foreground"
                  }`}
                >
                  {String(c).padStart(2, "0")}
                </span>
              )}
            </button>
          );
        })}

        <div className="px-3 pt-10">
          <h3 className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Frentes
          </h3>
          <div className="space-y-1">
            <BotaoFrente
              rotulo="Tudo"
              cor="var(--frente-sistema)"
              n={Object.values(porFrente).reduce((a, b) => a + b, 0)}
              ativo={filtro === "tudo"}
              onClick={() => aoFiltrar("tudo")}
            />
            {FRENTES.map((f) => (
              <BotaoFrente
                key={f}
                rotulo={FRENTE_LABEL[f]}
                cor={FRENTE_COLOR[f]}
                n={porFrente[f]}
                ativo={filtro === f}
                onClick={() => aoFiltrar(filtro === f ? "tudo" : f)}
              />
            ))}
          </div>
        </div>

        {projetos.length > 0 && (
          <div className="px-3 pt-8 pb-6">
            <h3 className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Projetos
            </h3>
            <div className="space-y-1">
              {projetos.map((p) => {
                const ativo = filtroProjeto === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => aoFiltrarProjeto(ativo ? "tudo" : p.id)}
                    className={`flex w-full items-center gap-2 px-2 py-1.5 text-left text-[12px] transition-colors ${
                      ativo
                        ? "bg-surface/70 text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span
                      className={`h-3 w-[2px] shrink-0 ${ativo ? "bg-ember" : "bg-surface-light"}`}
                      aria-hidden
                    />
                    <span className="flex-1 truncate tracking-tight" title={p.nome}>
                      {p.nome}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {String(porProjeto.get(p.id) ?? 0).padStart(2, "0")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      <div className="border-t border-border p-6">
        <div className="flex items-center gap-2">
          <span className="size-1 animate-status rounded-full bg-frente-gestao" aria-hidden />
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {statusTexto}
          </span>
        </div>
      </div>
    </aside>
  );
}

function BotaoFrente({
  rotulo,
  cor,
  n,
  ativo,
  onClick,
}: {
  rotulo: string;
  cor: string;
  n: number;
  ativo: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`flex w-full items-center gap-3 px-2 py-1.5 text-left text-[12px] transition-colors ${
        ativo ? "bg-surface/70 text-foreground" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      <span className="size-1.5 shrink-0 rounded-full" style={{ background: cor }} aria-hidden />
      <span className="flex-1 tracking-tight">{rotulo}</span>
      <span className="font-mono text-[10px] text-muted-foreground">
        {String(n).padStart(2, "0")}
      </span>
    </button>
  );
}
