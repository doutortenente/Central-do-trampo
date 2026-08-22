import {
  FRENTES,
  FRENTE_COLOR,
  FRENTE_LABEL,
  diasAte,
  estaAtrasada,
  pegandoFogo,
  prazoHumano,
  type Frente,
  type Task,
} from "@/lib/trampo/slice";
import { TaskCard } from "./TaskCard";
import { Micro, Numero, Secao, Vazio } from "./ui";

export function HojeView({
  tasks,
  filtro,
  filtroProjeto,
  nomeDoProjeto,
  aoMudar,
  aoApagar,
  aoFiltrar,
  irParaDespejo,
}: {
  tasks: Task[];
  filtro: Frente | "tudo";
  filtroProjeto: string | "tudo";
  nomeDoProjeto: Map<string, string>;
  aoMudar: (id: string, p: Partial<Task>) => void;
  aoApagar: (id: string) => void;
  aoFiltrar: (f: Frente) => void;
  irParaDespejo: () => void;
}) {
  const visiveis = tasks.filter(
    (t) =>
      (filtro === "tudo" || t.frente === filtro) &&
      (filtroProjeto === "tudo" || t.projeto === filtroProjeto),
  );
  const abertas = visiveis.filter((t) => t.status !== "feito");

  const fogo = abertas.filter((t) => pegandoFogo(t));
  const travadas = abertas.filter((t) => t.status === "esperando");
  const atrasadas = abertas.filter((t) => estaAtrasada(t));

  // uma sugestão por frente, a mais próxima do prazo
  const resto = abertas.filter((t) => t.status === "ativo" && !fogo.includes(t));
  const vistas = new Set<Frente>();
  const sugestoes: Task[] = [];
  for (const t of [...resto].sort((a, b) => {
    const d = (diasAte(a.prazo) ?? 9999) - (diasAte(b.prazo) ?? 9999);
    return d !== 0 ? d : Number(Boolean(b.alta)) - Number(Boolean(a.alta));
  })) {
    if (!vistas.has(t.frente)) {
      vistas.add(t.frente);
      sugestoes.push(t);
    }
    if (sugestoes.length >= 4) break;
  }

  if (tasks.length === 0) {
    return (
      <div className="mx-auto max-w-lg pt-16">
        <Vazio>
          Nada aqui ainda. Vai no <strong className="text-ember">Despejo</strong>, joga a bagunça
          toda de uma vez e deixa ela virar tarefa.
          <br />
          <button
            type="button"
            onClick={irParaDespejo}
            className="mt-4 border border-surface-light px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-foreground transition-colors hover:border-ember hover:text-ember"
          >
            Ir pro despejo
          </button>
        </Vazio>
      </div>
    );
  }

  const carga = FRENTES.map((f) => ({
    frente: f,
    n: abertas.filter((t) => t.frente === f).length,
  }));
  const pico = Math.max(1, ...carga.map((c) => c.n));

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Numero
            n={fogo.length}
            rotulo="pegando fogo"
            cor={fogo.length ? "var(--ember)" : undefined}
          />
          <Numero n={travadas.length} rotulo="travado em alguém" />
          <Numero n={abertas.length} rotulo="em aberto" />
          <Numero
            n={atrasadas.length}
            rotulo="atrasadas"
            cor={atrasadas.length ? "var(--frente-medicina)" : undefined}
          />
        </div>

        <Secao
          titulo="Fogo"
          direita={<Micro className="text-muted-foreground">urgente, vencendo ou atrasado</Micro>}
        >
          {fogo.length ? (
            <div className="space-y-3">
              {fogo.map((t) => (
                <TaskCard
                  key={t.id}
                  t={t}
                  compacto
                  projeto={
                    filtroProjeto === "tudo" && t.projeto ? nomeDoProjeto.get(t.projeto) : undefined
                  }
                  aoMudar={(p) => aoMudar(t.id, p)}
                  aoApagar={() => aoApagar(t.id)}
                />
              ))}
            </div>
          ) : (
            <Vazio>Nada pegando fogo. Raro — aproveita.</Vazio>
          )}
        </Secao>

        <Secao
          titulo="Se sobrar tempo"
          direita={<Micro className="text-muted-foreground">uma de cada frente</Micro>}
        >
          {sugestoes.length ? (
            <div className="space-y-3">
              {sugestoes.map((t) => (
                <TaskCard
                  key={t.id}
                  t={t}
                  compacto
                  projeto={
                    filtroProjeto === "tudo" && t.projeto ? nomeDoProjeto.get(t.projeto) : undefined
                  }
                  aoMudar={(p) => aoMudar(t.id, p)}
                  aoApagar={() => aoApagar(t.id)}
                />
              ))}
            </div>
          ) : (
            <Vazio>Sem sugestão — o resto está em Esperando ou Algum dia.</Vazio>
          )}
        </Secao>
      </div>

      <div className="space-y-8">
        <Secao titulo="Travado em outra pessoa">
          {travadas.length ? (
            <ul className="space-y-2">
              {travadas.map((t) => (
                <li key={t.id} className="border border-border bg-surface/40 px-3 py-2.5">
                  <p className="text-[13px] leading-snug text-foreground">{t.texto}</p>
                  <Micro className="mt-1.5 block text-muted-foreground">
                    esperando {t.bloqueio ?? "alguém"}
                    {t.prazo ? ` · ${prazoHumano(t.prazo)}` : ""}
                  </Micro>
                </li>
              ))}
            </ul>
          ) : (
            <Vazio>Nada travado em ninguém.</Vazio>
          )}
        </Secao>

        <Secao titulo="Carga por frente">
          <ul className="space-y-2">
            {carga.map(({ frente, n }) => (
              <li key={frente}>
                <button
                  type="button"
                  onClick={() => aoFiltrar(frente)}
                  className={`flex w-full items-center gap-3 px-1 py-1 text-left transition-opacity hover:opacity-100 ${
                    n ? "" : "opacity-50"
                  }`}
                >
                  <Micro className="w-[68px] shrink-0 text-foreground">
                    {FRENTE_LABEL[frente]}
                  </Micro>
                  <span className="h-[5px] flex-1 bg-surface-light/40">
                    <span
                      className="block h-full transition-all duration-500"
                      style={{ width: `${(n / pico) * 100}%`, background: FRENTE_COLOR[frente] }}
                    />
                  </span>
                  <span className="w-5 shrink-0 text-right font-mono text-[11px] text-muted-foreground">
                    {String(n).padStart(2, "0")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Secao>
      </div>
    </div>
  );
}
