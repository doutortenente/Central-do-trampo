import { useRef, useState } from "react";
import type { Sync } from "@/lib/trampo/estado";
import { Micro } from "./ui";

const TOM: Record<Sync["modo"], string> = {
  carregando: "bg-surface-light",
  mongo: "bg-frente-gestao",
  local: "bg-frente-estudo",
  erro: "bg-frente-medicina",
};

function texto(sync: Sync): string {
  if (sync.modo === "carregando") return "conectando…";
  if (sync.salvando) return "salvando no mongo…";
  if (sync.modo === "mongo") {
    if (!sync.ultimoSalvo) return "mongo conectado";
    const h = new Date(sync.ultimoSalvo);
    return `salvo ${String(h.getHours()).padStart(2, "0")}:${String(h.getMinutes()).padStart(2, "0")}`;
  }
  return "só neste navegador";
}

export function FooterBar({
  sync,
  espacoId,
  aoExportarTarefas,
  aoExportarTudo,
  aoImportar,
}: {
  sync: Sync;
  espacoId: string | null;
  aoExportarTarefas: () => void;
  aoExportarTudo: () => void;
  aoImportar: (conteudo: string) => void;
}) {
  const arquivo = useRef<HTMLInputElement>(null);
  const [copiado, setCopiado] = useState(false);

  const copiarEspaco = async () => {
    if (!espacoId) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/?espaco=${espacoId}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* clipboard bloqueado */
    }
  };

  return (
    <footer className="flex h-11 shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border bg-background/90 px-6 backdrop-blur">
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={aoExportarTudo}
          title="Espaço inteiro num arquivo: tarefas, projetos, stack, pessoas e siglas"
          className="group flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ember transition-colors hover:text-ember-glow"
        >
          <span
            className="size-1 rounded-full bg-ember transition-transform group-hover:scale-150"
            aria-hidden
          />
          Exportar tudo
        </button>

        <button
          type="button"
          onClick={aoExportarTarefas}
          title="Só as tarefas, em markdown legível"
          className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
        >
          só tarefas
        </button>

        <button
          type="button"
          onClick={() => arquivo.current?.click()}
          className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
        >
          Importar
        </button>
        <input
          ref={arquivo}
          type="file"
          accept=".md,.txt,.json"
          className="hidden"
          aria-label="Importar arquivo"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            aoImportar(await f.text());
            e.target.value = "";
          }}
        />

        {sync.modo === "mongo" && (
          <button
            type="button"
            onClick={copiarEspaco}
            title="Abre o mesmo espaço em outro aparelho"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
          >
            {copiado ? "link copiado" : "link do meu espaço"}
          </button>
        )}
      </div>

      <div className="flex items-center gap-2" title={sync.motivo ?? undefined}>
        <span
          className={`size-1 rounded-full ${TOM[sync.modo]} ${
            sync.salvando ? "animate-status" : ""
          }`}
          aria-hidden
        />
        <Micro className="text-muted-foreground">{texto(sync)}</Micro>
      </div>
    </footer>
  );
}
