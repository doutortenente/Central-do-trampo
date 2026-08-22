import { useState } from "react";
import { FRENTE_COLOR, FRENTE_LABEL, FRENTES, type Frente, type Task } from "@/lib/trampo/slice";
import { Botao, Chip, Micro, PrazoChip } from "./ui";

export function PreviewColumn({
  tasks,
  aoConfirmar,
  aoDescartar,
  aoMudar,
  nomeDoProjeto,
}: {
  tasks: Task[];
  aoConfirmar: (escolhidas: Task[]) => void;
  aoDescartar: () => void;
  aoMudar: (id: string, p: Partial<Task>) => void;
  nomeDoProjeto: Map<string, string>;
}) {
  const [fora, setFora] = useState<Set<string>>(new Set());
  const escolhidas = tasks.filter((t) => !fora.has(t.id));

  const alternar = (id: string) =>
    setFora((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="flex w-80 shrink-0 flex-col overflow-hidden border-l border-border bg-background/60 max-xl:w-72 max-lg:w-full max-lg:border-l-0 max-lg:border-t">
      <header className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="size-1 animate-status rounded-full bg-ember" aria-hidden />
          <Micro className="text-muted-foreground">output.sliced</Micro>
        </div>
        <Micro className="text-muted-foreground">
          {String(escolhidas.length).padStart(2, "0")}
          {escolhidas.length !== tasks.length && `/${String(tasks.length).padStart(2, "0")}`}
        </Micro>
      </header>

      <div className="flex-1 overflow-y-auto p-5">
        {tasks.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <div className="max-w-[220px] space-y-3 text-center">
              <div className="inline-flex items-center gap-1.5" aria-hidden>
                <span className="h-px w-3 bg-surface-light" />
                <span className="size-1 animate-pulse rounded-full bg-surface-light" />
                <span className="h-px w-3 bg-surface-light" />
              </div>
              <p className="font-mono text-[12px] leading-relaxed text-muted-foreground">
                A leitura aparece aqui.
              </p>
              <Micro className="block text-muted-foreground">
                Escreve e manda <span className="text-ember">Fatiar</span>
              </Micro>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((t, i) => {
              const dentro = !fora.has(t.id);
              return (
                <article
                  key={t.id}
                  style={{
                    animation: "card-in 0.4s cubic-bezier(0.16,1,0.3,1) both",
                    animationDelay: `${Math.min(i, 12) * 40}ms`,
                  }}
                  className={`group relative border bg-surface/40 p-4 pr-5 transition-all duration-200 ${
                    dentro
                      ? "border-border hover:border-surface-light hover:bg-surface/70"
                      : "border-dashed border-surface-light/50 opacity-45"
                  }`}
                >
                  <div
                    className="absolute right-0 top-0 h-full w-[3px] transition-all duration-300 group-hover:w-[5px]"
                    style={{ background: FRENTE_COLOR[t.frente] }}
                    aria-hidden
                  />

                  <div className="mb-2 flex items-center gap-2">
                    <select
                      value={t.frente}
                      aria-label="Frente"
                      onChange={(e) => aoMudar(t.id, { frente: e.target.value as Frente })}
                      className="cursor-pointer border border-transparent bg-transparent font-mono text-[10px] uppercase tracking-[0.18em] outline-none hover:border-surface-light focus:border-ember"
                      style={{ color: FRENTE_COLOR[t.frente] }}
                    >
                      {FRENTES.map((f) => (
                        <option key={f} value={f} className="bg-card text-foreground">
                          {FRENTE_LABEL[f]}
                        </option>
                      ))}
                    </select>
                    <span className="flex-1" />
                    <button
                      type="button"
                      onClick={() => alternar(t.id)}
                      aria-pressed={dentro}
                      title={dentro ? "Tirar desta leva" : "Trazer de volta"}
                      className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-ember"
                    >
                      {dentro ? "tirar" : "voltar"}
                    </button>
                  </div>

                  <p className="mb-3 text-[13px] font-medium leading-snug text-foreground">
                    {t.texto}
                  </p>
                  {t.nota && (
                    <p className="mb-3 text-[12px] leading-snug text-muted-foreground">{t.nota}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-1.5">
                    {t.projeto && nomeDoProjeto.has(t.projeto) && (
                      <Chip>▣ {nomeDoProjeto.get(t.projeto)}</Chip>
                    )}
                    <PrazoChip prazo={t.prazo} />
                    {t.urgencia && <Chip tom="fogo">! urgente</Chip>}
                    {t.alta && !t.urgencia && <Chip tom="alerta">↑ alta</Chip>}
                    {t.bloqueio && <Chip>⇢ {t.bloqueio}</Chip>}
                    {t.algumDia && <Chip tracejado>~ algum dia</Chip>}
                  </div>

                  {t.porque.length > 0 && (
                    <Micro className="mt-3 block text-muted-foreground">
                      li por: {t.porque.join(" · ")}
                    </Micro>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {tasks.length > 0 && (
        <footer className="flex shrink-0 items-center gap-2 border-t border-border px-5 py-3">
          <Botao
            variante="ember"
            disabled={escolhidas.length === 0}
            onClick={() => {
              aoConfirmar(escolhidas);
              setFora(new Set());
            }}
          >
            Jogar {String(escolhidas.length).padStart(2, "0")} no quadro
          </Botao>
          <Botao onClick={aoDescartar}>Descartar</Botao>
        </footer>
      )}
    </div>
  );
}
