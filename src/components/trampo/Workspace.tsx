import { useCallback, useState } from "react";
import { DumpEditor } from "./DumpEditor";
import { LegendCard } from "./LegendCard";
import { PreviewColumn } from "./PreviewColumn";
import { Sidebar } from "./Sidebar";
import { FooterBar } from "./FooterBar";
import { exportMarkdown, sliceDump, type Task } from "@/lib/trampo/slice";

const EXAMPLE = `plantão sábado, trocar com o Rafael URGENTE
esperando o Marcelo mandar o contrato
pagar o DAS até 20/08
subir a API dia 12, ainda tem 2 bugs
revisar capítulo 4 de patologia p/ amanhã`;

export function Workspace() {
  const [active, setActive] = useState("despejo");
  const [raw, setRaw] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);

  const fatiar = useCallback(() => {
    setTasks(sliceDump(raw));
  }, [raw]);

  const handleExport = () => {
    const md = exportMarkdown(tasks.length ? tasks : sliceDump(raw));
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trampo-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen w-full bg-background text-foreground font-sans overflow-hidden">
      <Sidebar active={active} onSelect={setActive} />

      <main className="flex-1 flex flex-col bg-[#141414] min-w-0">
        <header className="h-16 border-b border-surface-light/20 flex items-center px-8 justify-between flex-shrink-0">
          <div>
            <h1 className="font-mono text-sm uppercase tracking-tight">
              Despejo
              <span className="text-muted-foreground font-normal ml-2 normal-case">
                — Bagunça crua vira tarefa
              </span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setRaw(EXAMPLE)}
              className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
            >
              Ver com exemplo
            </button>
            <button
              onClick={fatiar}
              disabled={raw.trim().length === 0}
              className="bg-ember text-primary-foreground font-mono text-xs uppercase tracking-widest px-4 py-2 hover:brightness-110 active:scale-95 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(232,93,58,0.25)] disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
            >
              Fatiar <span className="opacity-60 text-[9px]">⌘↵</span>
            </button>
          </div>
        </header>

        <div className="flex-1 flex min-h-0">
          <div className="flex-1 p-8 flex flex-col overflow-y-auto">
            <DumpEditor value={raw} onChange={setRaw} onSubmit={fatiar} />
            <LegendCard />
          </div>
          <PreviewColumn tasks={tasks} />
        </div>

        <FooterBar onExport={handleExport} onImport={(text) => setRaw(text)} />
      </main>
    </div>
  );
}
