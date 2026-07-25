import { useEffect, useState } from "react";

const NAV = [
  { key: "hoje", label: "Hoje", count: 4 },
  { key: "quadro", label: "Quadro", count: 2 },
  { key: "despejo", label: "Despejo", count: 9 },
  { key: "stack", label: "Stack", count: 4 },
  { key: "memoria", label: "Memória", count: 5 },
];

const FRENTES = [
  { key: "tudo", label: "Tudo", color: "bg-frente-sistema" },
  { key: "medicina", label: "Medicina", color: "bg-frente-medicina" },
  { key: "dev", label: "Dev/Tech", color: "bg-frente-dev" },
  { key: "estudo", label: "Estudo", color: "bg-frente-estudo" },
  { key: "gestao", label: "Gestão", color: "bg-frente-gestao" },
  { key: "sistema", label: "Sistema", color: "bg-frente-sistema" },
];

function formatToday() {
  const d = new Date();
  const dias = ["DOMINGO", "SEGUNDA", "TERÇA", "QUARTA", "QUINTA", "SEXTA", "SÁBADO"];
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dias[d.getDay()]} · ${dd}/${mm}`;
}

export function Sidebar({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (k: string) => void;
}) {
  const [today, setToday] = useState("SÁBADO · 25/07");
  const [hoveredFrente, setHoveredFrente] = useState<string | null>(null);
  useEffect(() => setToday(formatToday()), []);

  return (
    <aside className="w-60 flex-shrink-0 border-r border-border flex flex-col bg-background relative">
      {/* Vertical ember accent line */}
      <div className="absolute top-0 right-0 h-full w-px bg-gradient-to-b from-transparent via-ember/30 to-transparent pointer-events-none" />

      <div className="p-6 pb-8">
        <div className="flex items-center gap-2 mb-2">
          <div className="size-1.5 bg-ember animate-status rounded-full shadow-[0_0_8px_var(--ember)]" />
          <div className="font-mono text-[10px] tracking-widest text-foreground font-bold uppercase">
            Central do Trampo
          </div>
        </div>
        <div className="font-mono text-[9px] tracking-widest text-muted-foreground uppercase pl-3.5">
          {today}
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-0.5">
        {NAV.map((n) => {
          const isActive = active === n.key;
          return (
            <button
              key={n.key}
              onClick={() => onSelect(n.key)}
              className={`group relative w-full flex items-center justify-between pl-4 pr-3 py-2 text-[13px] transition-all duration-200 ease-out ${
                isActive
                  ? "text-foreground bg-surface/80 font-medium"
                  : "text-muted-foreground hover:bg-surface/40 hover:text-foreground hover:translate-x-0.5"
              }`}
            >
              <span
                className={`absolute left-0 top-1/2 -translate-y-1/2 w-[2px] bg-ember transition-all duration-300 ease-out ${
                  isActive ? "h-6 opacity-100 shadow-[0_0_8px_var(--ember)]" : "h-0 opacity-0"
                }`}
              />
              <span className="tracking-tight">{n.label}</span>
              <span
                className={`font-mono text-[9px] px-1.5 py-0.5 rounded transition-colors ${
                  isActive
                    ? "bg-ember/15 text-ember"
                    : "bg-surface-light/15 text-muted-foreground group-hover:bg-surface-light/25"
                }`}
              >
                {String(n.count).padStart(2, "0")}
              </span>
            </button>
          );
        })}

        <div className="pt-10 px-3">
          <h3 className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground/70 mb-4">
            Frentes
          </h3>
          <div className="space-y-2.5">
            {FRENTES.map((f) => {
              const hovered = hoveredFrente === f.key;
              return (
                <button
                  key={f.key}
                  onMouseEnter={() => setHoveredFrente(f.key)}
                  onMouseLeave={() => setHoveredFrente(null)}
                  className="group flex items-center gap-3 text-[11px] text-muted-foreground hover:text-foreground w-full text-left transition-colors duration-200"
                >
                  <span
                    className={`size-1.5 rounded-full ${f.color} transition-all duration-300 ${
                      hovered ? "scale-150 shadow-[0_0_6px_currentColor]" : ""
                    }`}
                  />
                  <span className="tracking-tight">{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <div className="p-6 border-t border-border">
        <div className="flex items-center gap-2">
          <div className="size-1 bg-frente-gestao rounded-full animate-status" />
          <div className="font-mono text-[9px] text-muted-foreground/70 tracking-widest uppercase">
            Pronto para fatiar
          </div>
        </div>
      </div>
    </aside>
  );
}
