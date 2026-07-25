const RULES = [
  { code: "+frente / #tag", desc: "Categoriza por área de foco." },
  { code: "!urgente / !!", desc: "Marca prioridade imediata." },
  { code: "hoje · dia 12 · 20/08", desc: "Define o prazo de entrega." },
  { code: "esperando · bloq:", desc: "Relaciona dependências." },
];

export function LegendCard() {
  return (
    <div className="mt-6 p-5 border border-surface-light/20 bg-surface/5 animate-in-up">
      <h4 className="font-mono text-[10px] uppercase text-muted-foreground mb-4 tracking-widest">
        O que ele pesca sozinho
      </h4>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {RULES.map((r) => (
          <div key={r.code} className="space-y-1.5">
            <div className="text-[10px] font-mono text-ember">{r.code}</div>
            <p className="text-[11px] text-muted-foreground leading-snug">
              {r.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
