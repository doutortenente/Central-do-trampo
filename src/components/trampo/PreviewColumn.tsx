import { FRENTE_COLOR, FRENTE_LABEL, type Task } from "@/lib/trampo/slice";

export function PreviewColumn({ tasks }: { tasks: Task[] }) {
  return (
    <div className="w-80 flex-shrink-0 border-l border-border flex flex-col bg-background/60 overflow-hidden">
      <div className="px-6 pt-6 pb-4 border-b border-border/60 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="size-1 bg-ember rounded-full animate-status" />
          <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
            output.sliced
          </div>
        </div>
        <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground/60">
          {String(tasks.length).padStart(2, "0")}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {tasks.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center max-w-[220px] space-y-3">
              <div className="inline-flex items-center gap-1.5">
                <span className="w-3 h-px bg-surface-light/60" />
                <span className="size-1 bg-surface-light/60 rounded-full animate-pulse" />
                <span className="w-3 h-px bg-surface-light/60" />
              </div>
              <div className="text-[11px] font-mono text-muted-foreground/60 leading-relaxed">
                A leitura aparece aqui.
              </div>
              <div className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-widest">
                Escreve e manda <span className="text-ember">Fatiar</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((t, i) => (
              <div
                key={t.id}
                className="group relative bg-surface/40 border border-border hover:border-surface-light/60 hover:bg-surface/60 p-4 pr-5 transition-all duration-200 hover:-translate-y-px cursor-default"
                style={{ animation: `card-in 0.4s cubic-bezier(0.16,1,0.3,1) both`, animationDelay: `${i * 40}ms` }}
              >
                {/* Colored accent bar */}
                <div
                  className="absolute top-0 right-0 w-[3px] h-full transition-all duration-300 group-hover:w-[5px]"
                  style={{
                    background: FRENTE_COLOR[t.frente],
                    boxShadow: `0 0 12px 0 ${FRENTE_COLOR[t.frente]}`,
                  }}
                />
                <div
                  className="text-[9px] font-mono mb-2 uppercase tracking-[0.2em]"
                  style={{ color: FRENTE_COLOR[t.frente] }}
                >
                  {FRENTE_LABEL[t.frente]}
                </div>
                <div className="text-[13px] font-medium mb-3 text-foreground/95 leading-snug">
                  {t.texto}
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {t.prazo && (
                    <span className="text-[9px] font-mono border border-surface-light/40 px-1.5 py-0.5 text-muted-foreground uppercase tracking-wider">
                      ⏱ {t.prazo}
                    </span>
                  )}
                  {t.urgencia && (
                    <span className="text-[9px] font-mono bg-ember/15 border border-ember/30 px-1.5 py-0.5 text-ember uppercase tracking-wider">
                      ! urgente
                    </span>
                  )}
                  {t.bloqueio && (
                    <span className="text-[9px] font-mono border border-surface-light/40 px-1.5 py-0.5 text-muted-foreground uppercase tracking-wider">
                      ⇢ {t.bloqueio}
                    </span>
                  )}
                  {t.algumDia && (
                    <span className="text-[9px] font-mono border border-dashed border-surface-light/40 px-1.5 py-0.5 text-muted-foreground/70 uppercase tracking-wider">
                      ~ algum dia
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
