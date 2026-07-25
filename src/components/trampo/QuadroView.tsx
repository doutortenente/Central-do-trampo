import { useState } from "react";
import {
  STATUS_LABEL,
  STATUS_ORDEM,
  type Frente,
  type Status,
  type Task,
} from "@/lib/trampo/slice";
import { TaskCard } from "./TaskCard";
import { Micro, Vazio } from "./ui";

export function QuadroView({
  tasks,
  filtro,
  aoMudar,
  aoApagar,
  aoCriar,
}: {
  tasks: Task[];
  filtro: Frente | "tudo";
  aoMudar: (id: string, p: Partial<Task>) => void;
  aoApagar: (id: string) => void;
  aoCriar: (texto: string) => void;
}) {
  const [sobre, setSobre] = useState<Status | null>(null);
  const [novo, setNovo] = useState("");

  const visiveis = filtro === "tudo" ? tasks : tasks.filter((t) => t.frente === filtro);

  const criar = () => {
    const v = novo.trim();
    if (!v) return;
    aoCriar(v);
    setNovo("");
  };

  return (
    <div className="flex h-full flex-col gap-5">
      <div className="flex items-center gap-3 border border-border bg-surface/30 px-4 py-2.5">
        <Micro className="shrink-0 text-muted-foreground">nova</Micro>
        <input
          value={novo}
          onChange={(e) => setNovo(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && criar()}
          placeholder="Uma tarefa solta. Pra despejar um monte de uma vez, usa o Despejo."
          className="flex-1 bg-transparent font-mono text-[13px] outline-none placeholder:text-muted-foreground/70"
        />
        <Micro className="shrink-0 border border-surface-light px-1.5 py-0.5 text-muted-foreground">
          ↵
        </Micro>
      </div>

      <div className="grid flex-1 grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STATUS_ORDEM.map((s) => {
          const lista = visiveis.filter((t) => t.status === s);
          return (
            <section
              key={s}
              onDragOver={(e) => {
                e.preventDefault();
                setSobre(s);
              }}
              onDragLeave={() => setSobre((v) => (v === s ? null : v))}
              onDrop={(e) => {
                e.preventDefault();
                setSobre(null);
                const id = e.dataTransfer.getData("text/plain");
                if (id) aoMudar(id, { status: s });
              }}
              className={`border p-3 transition-colors ${
                sobre === s ? "border-ember bg-ember/5" : "border-border bg-background/60"
              }`}
            >
              <header className="mb-3 flex items-center gap-2">
                <Micro as="h2" className="text-muted-foreground">
                  {STATUS_LABEL[s]}
                </Micro>
                <span className="flex-1" />
                <Micro className="border border-surface-light px-1.5 py-0.5 text-muted-foreground">
                  {String(lista.length).padStart(2, "0")}
                </Micro>
              </header>

              <div className="space-y-3">
                {lista.length ? (
                  lista.map((t) => (
                    <TaskCard
                      key={t.id}
                      t={t}
                      arrastavel
                      compacto
                      aoMudar={(p) => aoMudar(t.id, p)}
                      aoApagar={() => aoApagar(t.id)}
                    />
                  ))
                ) : (
                  <Vazio>vazio</Vazio>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
