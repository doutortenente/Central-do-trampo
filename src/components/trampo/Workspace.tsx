import { useCallback, useEffect, useMemo, useState } from "react";
import { useEstado } from "@/lib/trampo/estado";
import {
  FRENTES,
  exportMarkdown,
  lerArquivo,
  pegandoFogo,
  sliceDump,
  type Frente,
  type Task,
} from "@/lib/trampo/slice";
import { DumpEditor } from "./DumpEditor";
import { FooterBar } from "./FooterBar";
import { HojeView } from "./HojeView";
import { LegendCard } from "./LegendCard";
import { MemoriaView } from "./MemoriaView";
import { PreviewColumn } from "./PreviewColumn";
import { QuadroView } from "./QuadroView";
import { Sidebar } from "./Sidebar";
import { StackView } from "./StackView";
import { Botao, Micro } from "./ui";

export type Aba = "hoje" | "quadro" | "despejo" | "stack" | "memoria";

const EXEMPLO = `plantão sábado, trocar com o Rafael URGENTE
esperando o Marcelo mandar o contrato
pagar o DAS até 20/08
subir a API dia 12, ainda tem 2 bugs
revisar capítulo 4 de patologia p/ amanhã
cobrar o contador da nota fiscal
automatizar o backup do banco, quando der`;

const TITULO: Record<Aba, { rota: string; frase: string; destaque: string }> = {
  hoje: { rota: "/hoje", frase: "O que importa", destaque: "agora" },
  quadro: { rota: "/quadro", frase: "Tudo, por", destaque: "situação" },
  despejo: { rota: "/despejo", frase: "Bagunça crua →", destaque: "tarefa" },
  stack: { rota: "/stack", frase: "Ferramentas e", destaque: "custos" },
  memoria: { rota: "/memoria", frase: "Pessoas, siglas e", destaque: "projetos" },
};

export function Workspace() {
  const { dados, setDados, sync, espacoId } = useEstado();
  const [aba, setAba] = useState<Aba>("despejo");
  const [filtro, setFiltro] = useState<Frente | "tudo">("tudo");
  const [bruto, setBruto] = useState("");
  const [previa, setPrevia] = useState<Task[]>([]);
  const [fatiando, setFatiando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  /* ------------------------------ ações ------------------------------ */

  const fatiar = useCallback(() => {
    if (!bruto.trim()) return;
    setFatiando(true);
    setPrevia(sliceDump(bruto));
    setTimeout(() => setFatiando(false), 600);
  }, [bruto]);

  const confirmarPrevia = (escolhidas: Task[]) => {
    setDados((d) => ({ ...d, tasks: [...escolhidas, ...d.tasks] }));
    setPrevia([]);
    setBruto("");
    setAba("quadro");
  };

  const mudarTask = (id: string, p: Partial<Task>) =>
    setDados((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, ...p } : t)) }));

  const apagarTask = (id: string) =>
    setDados((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }));

  const criarTask = (texto: string) => {
    const [nova] = sliceDump(texto);
    if (nova) setDados((d) => ({ ...d, tasks: [nova, ...d.tasks] }));
  };

  const exportar = () => {
    const md = exportMarkdown(dados.tasks);
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `trampo-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const importar = (conteudo: string) => {
    const { tasks, origem } = lerArquivo(conteudo);
    if (!tasks.length) {
      setAviso("Não achei nenhuma tarefa nesse arquivo.");
      return;
    }
    if (origem === "export") {
      setDados((d) => ({ ...d, tasks }));
      setAviso(`${tasks.length} tarefas restauradas do export.`);
      setAba("quadro");
    } else {
      setBruto(conteudo);
      setPrevia(tasks);
      setAba("despejo");
      setAviso("Texto cru — confere a leitura antes de jogar no quadro.");
    }
  };

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  /* --------------------------- contadores --------------------------- */

  const abertas = useMemo(() => dados.tasks.filter((t) => t.status !== "feito"), [dados.tasks]);

  const contagens = useMemo<Record<Aba, number>>(
    () => ({
      hoje: abertas.filter((t) => pegandoFogo(t)).length,
      quadro: abertas.length,
      despejo: previa.length,
      stack: dados.stack.length,
      memoria: dados.pessoas.length + dados.termos.length + dados.projetos.length,
    }),
    [
      abertas,
      previa.length,
      dados.stack.length,
      dados.pessoas.length,
      dados.termos.length,
      dados.projetos.length,
    ],
  );

  const porFrente = useMemo(() => {
    const m = Object.fromEntries(FRENTES.map((f) => [f, 0])) as Record<Frente, number>;
    for (const t of abertas) m[t.frente] += 1;
    return m;
  }, [abertas]);

  const titulo = TITULO[aba];

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background font-sans text-foreground">
      <Sidebar
        aba={aba}
        aoTrocarAba={setAba}
        filtro={filtro}
        aoFiltrar={setFiltro}
        contagens={contagens}
        porFrente={porFrente}
        statusTexto={previa.length ? "leitura pronta" : "pronto para fatiar"}
      />

      <main className="relative flex min-w-0 flex-1 flex-col bg-canvas">
        <div
          className="pointer-events-none absolute inset-0 grid-canvas opacity-[0.35]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-canvas"
          aria-hidden
        />

        <header className="relative flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-background/60 px-6 py-2 backdrop-blur">
          <div className="flex min-w-0 items-center gap-3">
            <Micro className="text-muted-foreground max-sm:hidden">{titulo.rota}</Micro>
            <span className="h-4 w-px bg-border max-sm:hidden" aria-hidden />
            <h1 className="truncate font-mono text-[13px] tracking-tight text-foreground">
              {titulo.frase} <span className="text-ember">{titulo.destaque}</span>
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={aba}
              aria-label="Seção"
              onChange={(e) => setAba(e.target.value as Aba)}
              className="cursor-pointer border border-surface-light bg-background px-2 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-foreground outline-none focus:border-ember lg:hidden"
            >
              <option value="hoje">Hoje</option>
              <option value="quadro">Quadro</option>
              <option value="despejo">Despejo</option>
              <option value="stack">Stack</option>
              <option value="memoria">Memória</option>
            </select>

            {aba === "despejo" && (
              <>
                <Botao onClick={() => setBruto(EXEMPLO)}>Ver com exemplo</Botao>
                <Botao
                  variante="ember"
                  disabled={!bruto.trim()}
                  onClick={fatiar}
                  className={fatiando ? "animate-ember" : ""}
                >
                  Fatiar
                  <span className="border border-primary-foreground/40 px-1 py-0.5 text-[10px]">
                    ⌘↵
                  </span>
                </Botao>
              </>
            )}
          </div>
        </header>

        {aviso && (
          <div
            role="status"
            className="relative border-b border-ember/40 bg-ember/10 px-6 py-2 font-mono text-[11px] text-ember"
          >
            {aviso}
          </div>
        )}

        <div className="relative flex min-h-0 flex-1 max-lg:flex-col">
          {aba === "despejo" ? (
            <>
              <div className="flex min-w-0 flex-1 flex-col overflow-y-auto p-6">
                <DumpEditor value={bruto} onChange={setBruto} onSubmit={fatiar} />
                <LegendCard />
              </div>
              <PreviewColumn
                tasks={previa}
                aoConfirmar={confirmarPrevia}
                aoDescartar={() => setPrevia([])}
                aoMudar={(id, p) =>
                  setPrevia((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x)))
                }
              />
            </>
          ) : (
            <div className="min-w-0 flex-1 overflow-y-auto p-6">
              {aba === "hoje" && (
                <HojeView
                  tasks={dados.tasks}
                  filtro={filtro}
                  aoMudar={mudarTask}
                  aoApagar={apagarTask}
                  aoFiltrar={setFiltro}
                  irParaDespejo={() => setAba("despejo")}
                />
              )}
              {aba === "quadro" && (
                <QuadroView
                  tasks={dados.tasks}
                  filtro={filtro}
                  aoMudar={mudarTask}
                  aoApagar={apagarTask}
                  aoCriar={criarTask}
                />
              )}
              {aba === "stack" && (
                <StackView
                  stack={dados.stack}
                  aoMudar={(stack) => setDados((d) => ({ ...d, stack }))}
                />
              )}
              {aba === "memoria" && (
                <MemoriaView
                  pessoas={dados.pessoas}
                  termos={dados.termos}
                  projetos={dados.projetos}
                  sobreMim={dados.sobreMim}
                  aoMudarPessoas={(pessoas) => setDados((d) => ({ ...d, pessoas }))}
                  aoMudarTermos={(termos) => setDados((d) => ({ ...d, termos }))}
                  aoMudarProjetos={(projetos) => setDados((d) => ({ ...d, projetos }))}
                  aoMudarSobreMim={(sobreMim) => setDados((d) => ({ ...d, sobreMim }))}
                />
              )}
            </div>
          )}
        </div>

        <FooterBar sync={sync} espacoId={espacoId} aoExportar={exportar} aoImportar={importar} />
      </main>
    </div>
  );
}
