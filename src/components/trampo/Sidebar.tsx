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
  useEffect(() => setToday(formatToday()), []);

  return (
    <aside className="w-60 flex-shrink-0 border-r border-surface-light/30 flex flex-col bg-background">
      <div className="p-6">
        <div className="font-mono text-[10px] tracking-tighter text-muted-foreground leading-none uppercase space-y-1">
          <div className="text-foreground font-bold">Central do Trampo</div>
          <div>{today}</div>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAV.map((n) => {
          const isActive = active === n.key;
          return (
            <button
              key={n.key}
              onClick={() => onSelect(n.key)}
              className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded transition-colors ${
                isActive
                  ? "text-foreground bg-surface border-l-2 border-ember font-medium"
                  : "text-muted-foreground hover:bg-surface/50 hover:text-foreground"
              }`}
            >
              <span>{n.label}</span>
              <span className="font-mono text-[10px] bg-surface-light/20 px-1.5 py-0.5 rounded">
                {n.count}
              </span>
            </button>
          );
        })}

        <div className="pt-8 px-3">
          <h3 className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-4">
            Frentes
          </h3>
          <div className="space-y-3">
            {FRENTES.map((f) => (
              <div
                key={f.key}
                className="flex items-center gap-3 text-xs text-muted-foreground"
              >
                <span className={`size-1.5 rounded-full ${f.color}`} />
                {f.label}
              </div>
            ))}
          </div>
        </div>
      </nav>

      <div className="p-6 border-t border-surface-light/20">
        <div className="font-mono text-[10px] text-muted-foreground/60 italic leading-tight uppercase">
          Status: Pronto para fatiar
        </div>
      </div>
    </aside>
  );
}
