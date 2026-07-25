export type Frente = "medicina" | "dev" | "estudo" | "gestao" | "sistema";

export type Task = {
  id: string;
  texto: string;
  frente: Frente;
  prazo?: string;
  urgencia?: boolean;
  bloqueio?: string;
  algumDia?: boolean;
};

const FRENTE_VOCAB: Record<Frente, RegExp> = {
  medicina: /\b(plant[ãa]o|consulta|paciente|receita|dermato|anatomia|farmaco|patologia|cl[íi]nica|hospital)\b/i,
  dev: /\b(deploy|pr|api|bug|c[óo]digo|refator|middleware|dashboard|frontend|backend|build|typescript|node|react)\b/i,
  estudo: /\b(estudar|ler|revisar|cap[íi]tulo|prova|curso|aula|resumo|flashcard)\b/i,
  gestao: /\b(boleto|das|contrato|reuni[ãa]o|contador|marcelo|rafael|nota|pagar|cobrar|reembolso|fatura)\b/i,
  sistema: /\b(backup|export|import|organizar|arquivar|sistema)\b/i,
};

const RE_TAG_FRENTE = /(?:frente:|\+|#)(medicina|dev|tech|estudo|gest[ãa]o|sistema)\b/i;
const RE_PRAZO = /\b(hoje|amanh[ãa]|depois de amanh[ãa]|segunda|ter[çc]a|quarta|quinta|sexta|s[áa]bado|domingo|dia\s?\d{1,2}(?:\/\d{1,2})?|\d{1,2}\/\d{1,2}|[àa]s?\s?\d{1,2}h\d{0,2})\b/i;
const RE_URGENCIA = /(!!|!urgente|\burgente\b|pra ontem|importante)/i;
const RE_BLOQUEIO = /\b(?:esperando|aguardando|bloq(?:ueado)? por|bloq:)\s+([A-ZÁÉÍÓÚ][\wÀ-ÿ]+(?:\s+[A-ZÁÉÍÓÚ][\wÀ-ÿ]+)?|\w+)/i;
const RE_ALGUM_DIA = /\b(quando der|talvez|se sobrar tempo|algum dia)\b/i;

function normalizeFrenteTag(tag: string): Frente {
  const t = tag.toLowerCase();
  if (t === "tech") return "dev";
  if (t.startsWith("gest")) return "gestao";
  return t as Frente;
}

function detectFrente(line: string): Frente {
  const tag = line.match(RE_TAG_FRENTE);
  if (tag) return normalizeFrenteTag(tag[1]);
  for (const [f, re] of Object.entries(FRENTE_VOCAB) as [Frente, RegExp][]) {
    if (re.test(line)) return f;
  }
  return "sistema";
}

function cleanTexto(line: string): string {
  return line
    .replace(RE_TAG_FRENTE, "")
    .replace(RE_URGENCIA, "")
    .replace(RE_ALGUM_DIA, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function sliceDump(raw: string): Task[] {
  return raw
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && l !== "…")
    .map((line, i) => {
      const frente = detectFrente(line);
      const prazo = line.match(RE_PRAZO)?.[1];
      const urgencia = RE_URGENCIA.test(line);
      const bloqueio = line.match(RE_BLOQUEIO)?.[1];
      const algumDia = RE_ALGUM_DIA.test(line);
      return {
        id: `t${i}-${Date.now().toString(36)}`,
        texto: cleanTexto(line),
        frente,
        prazo,
        urgencia: urgencia || undefined,
        bloqueio,
        algumDia: algumDia || undefined,
      };
    });
}

export const FRENTE_LABEL: Record<Frente, string> = {
  medicina: "Medicina",
  dev: "Dev/Tech",
  estudo: "Estudo",
  gestao: "Gestão",
  sistema: "Sistema",
};

export const FRENTE_COLOR: Record<Frente, string> = {
  medicina: "var(--frente-medicina)",
  dev: "var(--frente-dev)",
  estudo: "var(--frente-estudo)",
  gestao: "var(--frente-gestao)",
  sistema: "var(--frente-sistema)",
};

export function exportMarkdown(tasks: Task[]): string {
  const lines = ["# Central do Trampo — export", ""];
  for (const t of tasks) {
    const meta = [
      `+${FRENTE_LABEL[t.frente]}`,
      t.prazo && `@${t.prazo}`,
      t.urgencia && "!urgente",
      t.bloqueio && `bloq:${t.bloqueio}`,
      t.algumDia && "~algum-dia",
    ]
      .filter(Boolean)
      .join(" ");
    lines.push(`- [ ] ${t.texto}  ${meta}`);
  }
  return lines.join("\n");
}
