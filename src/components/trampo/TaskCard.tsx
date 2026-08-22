import { useState } from "react";
import {
  FRENTE_COLOR,
  FRENTES,
  STATUS_LABEL,
  STATUS_ORDEM,
  type Status,
  type Task,
} from "@/lib/trampo/slice";
import { Chip, FrenteTag, Micro, PrazoChip } from "./ui";

export function TaskCard({
  t,
  aoMudar,
  aoApagar,
  arrastavel,
  compacto,
  projeto,
}: {
  t: Task;
  aoMudar: (p: Partial<Task>) => void;
  aoApagar: () => void;
  arrastavel?: boolean;
  compacto?: boolean;
  /** nome do projeto da tarefa, quando ela tem um */
  projeto?: string;
}) {
  const [editando, setEditando] = useState(false);
  const [rascunho, setRascunho] = useState(t.texto);
  const feito = t.status === "feito";

  const proximaFrente = () => {
    const i = FRENTES.indexOf(t.frente);
    aoMudar({ frente: FRENTES[(i + 1) % FRENTES.length] });
  };

  const confirmar = () => {
    setEditando(false);
    const v = rascunho.trim();
    if (v && v !== t.texto) aoMudar({ texto: v });
    else setRascunho(t.texto);
  };

  return (
    <article
      draggable={arrastavel}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", t.id);
        e.dataTransfer.effectAllowed = "move";
      }}
      className={`group relative border border-border bg-surface/40 p-4 pr-5 transition-all duration-200 hover:border-surface-light hover:bg-surface/70 ${
        arrastavel ? "cursor-grab active:cursor-grabbing" : ""
      } ${feito ? "opacity-55" : ""}`}
    >
      <div
        className="absolute right-0 top-0 h-full w-[3px] transition-all duration-300 group-hover:w-[5px]"
        style={{ background: FRENTE_COLOR[t.frente] }}
        aria-hidden
      />

      <div className="mb-2 flex items-center gap-2">
        <button
          type="button"
          onClick={proximaFrente}
          title="Trocar de frente"
          className="transition-opacity hover:opacity-70"
        >
          <FrenteTag frente={t.frente} />
        </button>
        <span className="flex-1" />
        <select
          value={t.status}
          onChange={(e) => aoMudar({ status: e.target.value as Status })}
          aria-label="Situação da tarefa"
          className="cursor-pointer border border-transparent bg-transparent font-mono text-[10px] uppercase tracking-wider text-muted-foreground outline-none hover:border-surface-light focus:border-ember"
        >
          {STATUS_ORDEM.map((s) => (
            <option key={s} value={s} className="bg-card text-foreground">
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </div>

      {editando ? (
        <input
          autoFocus
          value={rascunho}
          onChange={(e) => setRascunho(e.target.value)}
          onBlur={confirmar}
          onKeyDown={(e) => {
            if (e.key === "Enter") confirmar();
            if (e.key === "Escape") {
              setRascunho(t.texto);
              setEditando(false);
            }
          }}
          className="mb-3 w-full border border-ember bg-background px-1 py-0.5 text-[13px] leading-snug outline-none"
        />
      ) : (
        <button
          type="button"
          onClick={() => setEditando(true)}
          className={`mb-3 block w-full text-left text-[13px] font-medium leading-snug text-foreground ${
            feito ? "line-through decoration-1" : ""
          }`}
        >
          {t.texto}
        </button>
      )}

      {t.nota && !compacto && (
        <p className="mb-3 text-[12px] leading-snug text-muted-foreground">{t.nota}</p>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {projeto && <Chip>▣ {projeto}</Chip>}
        <PrazoChip prazo={t.prazo} />
        {t.urgencia && <Chip tom="fogo">! urgente</Chip>}
        {t.alta && !t.urgencia && <Chip tom="alerta">↑ alta</Chip>}
        {t.bloqueio && <Chip>⇢ {t.bloqueio}</Chip>}
        {t.status === "algumDia" && <Chip tracejado>~ algum dia</Chip>}
      </div>

      {t.porque.length > 0 && !compacto && (
        <Micro className="mt-3 block text-muted-foreground/90">
          li por: {t.porque.join(" · ")}
        </Micro>
      )}

      <button
        type="button"
        onClick={aoApagar}
        title="Apagar tarefa"
        aria-label={`Apagar ${t.texto}`}
        className="absolute right-2 top-2 grid size-5 place-items-center text-muted-foreground opacity-0 transition-opacity hover:text-ember focus:opacity-100 group-hover:opacity-100"
      >
        ×
      </button>
    </article>
  );
}
