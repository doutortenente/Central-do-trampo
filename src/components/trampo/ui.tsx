import type { CSSProperties, ReactNode } from "react";
import { FRENTE_COLOR, FRENTE_LABEL, diasAte, prazoHumano, type Frente } from "@/lib/trampo/slice";

/** rótulo mono maiúsculo — a assinatura visual do app */
export function Micro({
  children,
  className = "",
  style,
  as: Tag = "span",
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  as?: "span" | "div" | "h2" | "h3";
}) {
  return (
    <Tag style={style} className={`font-mono text-[10px] uppercase tracking-[0.2em] ${className}`}>
      {children}
    </Tag>
  );
}

export function FrenteDot({ frente }: { frente: Frente }) {
  return (
    <span
      className="size-1.5 shrink-0 rounded-full"
      style={{ background: FRENTE_COLOR[frente] }}
      aria-hidden
    />
  );
}

export function FrenteTag({ frente }: { frente: Frente }) {
  return (
    <Micro style={{ color: FRENTE_COLOR[frente] }} className="shrink-0">
      {FRENTE_LABEL[frente]}
    </Micro>
  );
}

export function Chip({
  children,
  tom = "neutro",
  tracejado,
}: {
  children: ReactNode;
  tom?: "neutro" | "fogo" | "alerta" | "ok";
  tracejado?: boolean;
}) {
  const tons = {
    neutro: "border-surface-light text-muted-foreground",
    fogo: "border-ember/50 bg-ember/15 text-ember",
    alerta: "border-frente-estudo/50 bg-frente-estudo/10 text-frente-estudo",
    ok: "border-frente-gestao/50 bg-frente-gestao/10 text-frente-gestao",
  } as const;
  return (
    <span
      className={`font-mono text-[10px] uppercase tracking-wider border px-1.5 py-0.5 ${
        tracejado ? "border-dashed" : ""
      } ${tons[tom]}`}
    >
      {children}
    </span>
  );
}

export function PrazoChip({ prazo }: { prazo?: string }) {
  if (!prazo) return null;
  const n = diasAte(prazo);
  const tom = n === null ? "neutro" : n < 0 ? "fogo" : n === 0 ? "alerta" : "neutro";
  return <Chip tom={tom}>⏱ {prazoHumano(prazo)}</Chip>;
}

export function Vazio({ children }: { children: ReactNode }) {
  return (
    <div className="border border-dashed border-surface-light/70 px-5 py-8 text-center">
      <p className="font-mono text-[12px] leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}

export function Secao({
  titulo,
  direita,
  children,
}: {
  titulo: string;
  direita?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-baseline gap-3">
        <Micro as="h2" className="text-muted-foreground">
          {titulo}
        </Micro>
        <span className="h-px flex-1 bg-border" />
        {direita}
      </div>
      {children}
    </section>
  );
}

export function Numero({ n, rotulo, cor }: { n: number | string; rotulo: string; cor?: string }) {
  return (
    <div className="border border-border bg-surface/40 px-4 py-3">
      <div
        className="font-mono text-[22px] leading-none tracking-tight"
        style={cor ? { color: cor } : undefined}
      >
        {typeof n === "number" ? String(n).padStart(2, "0") : n}
      </div>
      <Micro className="mt-2 block text-muted-foreground">{rotulo}</Micro>
    </div>
  );
}

/** botão no idioma visual do app: mono, maiúsculo, sem cantos arredondados */
export function Botao({
  children,
  onClick,
  variante = "fantasma",
  disabled,
  titulo,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variante?: "ember" | "fantasma" | "contorno";
  disabled?: boolean;
  titulo?: string;
  className?: string;
}) {
  const base =
    "font-mono text-[11px] uppercase tracking-[0.18em] px-3 py-1.5 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-2";
  const variantes = {
    ember:
      "bg-ember text-primary-foreground hover:bg-ember-glow active:scale-[0.98] shadow-[0_0_0_1px_var(--ember)]",
    contorno: "border border-surface-light text-foreground hover:border-ember hover:text-ember",
    fantasma: "text-muted-foreground hover:text-foreground",
  } as const;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={titulo}
      className={`${base} ${variantes[variante]} ${className}`}
    >
      {children}
    </button>
  );
}

/** campo de texto editável no clique, sem virar formulário */
export function CampoInline({
  valor,
  aoMudar,
  placeholder,
  className = "",
  mono,
}: {
  valor: string;
  aoMudar: (v: string) => void;
  placeholder?: string;
  className?: string;
  mono?: boolean;
}) {
  return (
    <input
      value={valor}
      placeholder={placeholder}
      onChange={(e) => aoMudar(e.target.value)}
      className={`w-full bg-transparent outline-none transition-colors focus:bg-surface/60 placeholder:text-muted-foreground/70 ${
        mono ? "font-mono" : ""
      } ${className}`}
    />
  );
}
