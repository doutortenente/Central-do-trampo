const RULES = [
  { code: "+frente / #tag", desc: "Categoriza por área de foco.", hint: "+medicina, #dev" },
  { code: "urgente · !!", desc: "Marca prioridade imediata.", hint: "pra ontem · importante" },
  {
    code: "hoje · sexta · 20/08",
    desc: "Vira data de verdade, com atraso e ordenação.",
    hint: "dia 12 · semana que vem",
  },
  {
    code: "esperando · cobrar",
    desc: "Manda pra Esperando e guarda quem trava.",
    hint: "esperando o Marcelo → Marcelo",
  },
  {
    code: "^projeto",
    desc: "Amarra a linha a um projeto da Memória.",
    hint: "^hermes-webui · um cabeçalho 'Hermes:' vale pro bloco",
  },
];

export function LegendCard() {
  return (
    <div className="mt-6 border border-border bg-surface/10 animate-in-up">
      <div className="px-5 py-3 border-b border-border/70 flex items-center justify-between">
        <h4 className="font-mono text-[10px] uppercase text-muted-foreground tracking-[0.2em]">
          O que ele pesca sozinho
        </h4>
        <span className="font-mono text-[10px] text-muted-foreground tracking-widest">
          {String(RULES.length).padStart(2, "0")} regras
        </span>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-5 divide-x divide-border/60">
        {RULES.map((r, i) => (
          <div
            key={r.code}
            className="group p-4 hover:bg-surface/30 transition-colors duration-200 cursor-default"
            style={{
              animation: `slide-up 0.4s cubic-bezier(0.16,1,0.3,1) both`,
              animationDelay: `${i * 60}ms`,
            }}
          >
            <div className="text-[11px] font-mono text-ember mb-1.5 group-hover:text-ember-glow transition-colors">
              {r.code}
            </div>
            <p className="text-[12px] text-muted-foreground leading-snug mb-2">{r.desc}</p>
            <div className="text-[10px] font-mono text-muted-foreground italic opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              → {r.hint}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
