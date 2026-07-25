import { FRENTE_COLOR, FRENTE_LABEL, type Task } from "@/lib/trampo/slice";

export function PreviewColumn({ tasks }: { tasks: Task[] }) {
  return (
    <div className="w-80 flex-shrink-0 border-l border-surface-light/20 p-6 flex flex-col animate-in-up overflow-y-auto">
      <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-6">
        Preview do fatiamento
      </div>

      {tasks.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-[220px]">
            <div className="inline-block size-1 bg-surface-light mb-3 animate-pulse" />
            <div className="text-[11px] font-mono text-muted-foreground/70 leading-relaxed italic">
              A leitura aparece aqui. Escreve e manda <span className="text-ember not-italic font-bold">Fatiar</span>.
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((t) => (
            <div
              key={t.id}
              className="bg-surface/30 border border-surface-light/20 p-4 relative overflow-hidden"
            >
              <div
                className="absolute top-0 right-0 w-1 h-full"
                style={{ background: FRENTE_COLOR[t.frente] }}
              />
              <div
                className="text-[10px] font-mono mb-1 uppercase tracking-wider"
                style={{ color: FRENTE_COLOR[t.frente] }}
              >
                Frente: {FRENTE_LABEL[t.frente]}
              </div>
              <div className="text-sm font-medium mb-3 text-foreground leading-snug">
                {t.texto}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {t.prazo && (
                  <span className="text-[9px] font-mono bg-foreground/5 px-1.5 py-0.5 text-muted-foreground uppercase">
                    {t.prazo}
                  </span>
                )}
                {t.urgencia && (
                  <span className="text-[9px] font-mono bg-ember/15 px-1.5 py-0.5 text-ember uppercase">
                    Urgente
                  </span>
                )}
                {t.bloqueio && (
                  <span className="text-[9px] font-mono bg-foreground/5 px-1.5 py-0.5 text-muted-foreground uppercase">
                    Esperando {t.bloqueio}
                  </span>
                )}
                {t.algumDia && (
                  <span className="text-[9px] font-mono bg-foreground/5 px-1.5 py-0.5 text-muted-foreground uppercase">
                    Algum dia
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
