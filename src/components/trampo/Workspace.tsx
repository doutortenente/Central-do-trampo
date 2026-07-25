import { useCallback, useEffect, useState } from "react";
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
  const [slicing, setSlicing] = useState(false);

  const fatiar = useCallback(() => {
    if (raw.trim().length === 0) return;
    setSlicing(true);
    setTasks(sliceDump(raw));
    setTimeout(() => setSlicing(false), 700);
  }, [raw]);

  useEffect(() => {
    if (raw.trim() === "") setTasks([]);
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

  const canSlice = raw.trim().length > 0;

  return (
    <div className="flex h-screen w-full bg-background text-foreground font-sans overflow-hidden">
      <Sidebar active={active} onSelect={setActive} />

      <main className="flex-1 flex flex-col bg-canvas min-w-0 relative">
        {/* subtle grid backdrop */}
        <div className="absolute inset-0 grid-canvas opacity-[0.35] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-canvas pointer-events-none" />

        <header className="relative h-14 border-b border-border flex items-center px-6 justify-between flex-shrink-0 bg-background/60 backdrop-blur">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground/60">
              /despejo
            </span>
            <span className="w-px h-4 bg-border" />
            <h1 className="font-mono text-[13px] tracking-tight text-foreground">
              Bagunça crua
              <span className="text-muted-foreground/50 mx-2">→</span>
              <span className="text-ember">tarefa</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setRaw(EXAMPLE)}
              className="text-[10px] font-mono uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors px-2 py-1"
            >
              Ver com exemplo
            </button>
            <button
              onClick={fatiar}
              disabled={!canSlice}
              className={`relative bg-ember text-primary-foreground font-mono text-[11px] uppercase tracking-[0.2em] px-4 py-2 transition-all duration-200 flex items-center gap-2.5 disabled:opacity-30 disabled:cursor-not-allowed ${
                canSlice
                  ? "hover:bg-ember-glow active:scale-[0.97] shadow-[0_0_0_1px_var(--ember),0_10px_30px_-10px_var(--ember)] hover:shadow-[0_0_0_1px_var(--ember-glow),0_14px_40px_-8px_var(--ember)]"
                  : ""
              } ${slicing ? "animate-ember" : ""}`}
            >
              <span>Fatiar</span>
              <span className="opacity-70 text-[9px] border border-primary-foreground/25 px-1 py-0.5 rounded-sm">
                ⌘↵
              </span>
            </button>
          </div>
        </header>

        <div className="relative flex-1 flex min-h-0">
          <div className="flex-1 p-6 flex flex-col overflow-y-auto min-w-0">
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
