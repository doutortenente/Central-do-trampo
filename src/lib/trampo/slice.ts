export type Frente = "medicina" | "dev" | "estudo" | "gestao" | "sistema";

export type Status = "ativo" | "esperando" | "algumDia" | "feito";

export type Task = {
  id: string;
  texto: string;
  nota?: string;
  frente: Frente;
  /** data ISO yyyy-mm-dd, já resolvida a partir do texto */
  prazo?: string;
  /** como o prazo estava escrito ("sexta", "dia 12") — só pra exibir */
  prazoBruto?: string;
  urgencia?: boolean;
  /** prioridade alta, abaixo de urgente */
  alta?: boolean;
  bloqueio?: string;
  algumDia?: boolean;
  /** id do projeto ao qual a tarefa pertence, quando ela pertence a algum */
  projeto?: string;
  status: Status;
  /** o que disparou cada classificação, pra tela poder justificar */
  porque: string[];
};

/* ------------------------------------------------------------------ *
 * normalização
 * ------------------------------------------------------------------ */

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** "Substituir o Claude OSS" -> "substituir-o-claude-oss" */
export const slug = (s: string) =>
  norm(s)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/* ------------------------------------------------------------------ *
 * projeto — a tarefa sabe a que trabalho maior ela pertence
 * ------------------------------------------------------------------ */

/** o mínimo que o parser precisa saber de um projeto pra reconhecê-lo */
export type RefProjeto = { id: string; nome: string };

/** `^hermes` ou `proj:hermes` — marcador explícito de projeto numa linha */
const RE_TAG_PROJETO = /(?:\bproj(?:eto)?:|(?:^|\s)\^)([\wÀ-ÿ-]{2,40})/i;

/** casa o marcador (ou um cabeçalho de bloco) contra a lista de projetos */
function casarProjeto(bruto: string, projetos: RefProjeto[]): RefProjeto | null {
  const alvo = slug(bruto);
  if (alvo.length < 2) return null;
  return (
    projetos.find((p) => slug(p.nome) === alvo) ??
    projetos.find((p) => slug(p.nome).startsWith(alvo)) ??
    null
  );
}

function acharProjeto(linha: string, projetos: RefProjeto[]): RefProjeto | null {
  const tag = linha.match(RE_TAG_PROJETO);
  return tag ? casarProjeto(tag[1], projetos) : null;
}

/* ------------------------------------------------------------------ *
 * vocabulário por frente
 * Sem nomes próprios aqui — nome de pessoa não define assunto.
 * ------------------------------------------------------------------ */

const FRENTE_VOCAB: Record<Exclude<Frente, "sistema">, string[]> = {
  medicina: [
    "plantao",
    "escala",
    "paciente",
    "prontuario",
    "prescricao",
    "receita",
    "uti",
    "cti",
    "ambulatorio",
    "consulta",
    "consultorio",
    "clinica",
    "hospital",
    "enfermaria",
    "leito",
    "laudo",
    "parecer",
    "atestado",
    "protocolo",
    "sepse",
    "exame",
    "cirurgia",
    "visita",
    "evolucao",
    "internacao",
    "obito",
    "triagem",
    "anamnese",
    "diagnostic",
    "sintoma",
    "medicamento",
    "antibiotico",
    "dose",
    "ecg",
    "tomografia",
    "hemograma",
    "gasometria",
    "intubac",
    "sedacao",
    "dermato",
    "anatomia",
    "farmaco",
    "patologia",
    "crm",
    "cfm",
    "telemedicina",
    "convenio",
    "sus",
    "anvisa",
    "guideline",
    "enfermeir",
    "medico",
  ],
  dev: [
    "deploy",
    "repo",
    "git",
    "api",
    "bug",
    "codigo",
    "refator",
    "servidor",
    "docker",
    "banco de dados",
    "sql",
    "mongo",
    "front",
    "backend",
    "back-end",
    "frontend",
    "mcp",
    "script",
    "build",
    "pull request",
    "merge",
    "branch",
    "commit",
    "endpoint",
    "middleware",
    "supabase",
    "vercel",
    "netlify",
    "cloudflare",
    "react",
    "typescript",
    "javascript",
    "python",
    "node",
    "npm",
    "bundle",
    "lint",
    "regex",
    "cache",
    "webhook",
    "cron",
    "automacao",
    "automatizar",
    "integracao",
    "json",
    "cli",
    "terminal",
    "dns",
    "ssl",
    "staging",
    "prod",
    "issue",
    "dashboard",
    "componente",
  ],
  estudo: [
    "estudar",
    "estudo",
    "ler",
    "leitura",
    "revisar",
    "revisao",
    "capitulo",
    "livro",
    "prova",
    "simulado",
    "questao",
    "curso",
    "aula",
    "resumo",
    "flashcard",
    "anki",
    "artigo",
    "paper",
    "referencia",
    "bibliografia",
    "congresso",
    "residencia",
    "banca",
    "edital",
    "monografia",
    "tcc",
    "mestrado",
    "doutorado",
    "slide",
    "apresentacao",
    "seminario",
    "abstract",
    "poster",
    "submissao",
    "publicar",
    "titulo de especialista",
  ],
  gestao: [
    "boleto",
    "das",
    "simples nacional",
    "contrato",
    "reuniao",
    "contador",
    "nota fiscal",
    "pagar",
    "cobrar",
    "receber",
    "faturar",
    "fatura",
    "reembolso",
    "orcamento",
    "proposta",
    "cliente",
    "fornecedor",
    "financeiro",
    "imposto",
    "cnpj",
    "socio",
    "salario",
    "equipe",
    "contratar",
    "planilha",
    "meta",
    "assinatura",
    "renovar",
    "cancelar plano",
    "fluxo de caixa",
    "precificacao",
    "venda",
    "lead",
    "onboarding",
  ],
};

const RE_TAG_FRENTE =
  /(?:frente:|\+|#)(medicina|med|dev|tech|estudo|est|gest[ãa]o|ges|sistema|sis)\b/i;

const TAG_MAP: Record<string, Frente> = {
  medicina: "medicina",
  med: "medicina",
  dev: "dev",
  tech: "dev",
  estudo: "estudo",
  est: "estudo",
  gestao: "gestao",
  ges: "gestao",
  sistema: "sistema",
  sis: "sistema",
};

/* ------------------------------------------------------------------ *
 * prazo — vira Date de verdade, não string solta
 * ------------------------------------------------------------------ */

const SEMANA = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(
    2,
    "0",
  )}`;

function emDias(n: number, base: Date): string {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return iso(d);
}

type Achado = { prazo: string; bruto: string; re: RegExp; sempreLimpa: boolean };

/** `hoje` é injetável pra o teste não depender do calendário da máquina */
function acharPrazo(texto: string, hoje: Date): Achado | null {
  const t = norm(texto);

  // 20/08 · 20/08/2026 · 20-08
  const data = t.match(/\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/);
  if (data) {
    const dia = +data[1];
    const mes = +data[2];
    let ano = data[3] ? +data[3] : hoje.getFullYear();
    if (ano < 100) ano += 2000;
    if (dia >= 1 && dia <= 31 && mes >= 1 && mes <= 12) {
      const d = new Date(ano, mes - 1, dia);
      // sem ano explícito e já passou → assume ano que vem
      if (!data[3] && d.getTime() < hoje.getTime() - 86400000) d.setFullYear(ano + 1);
      const lit = data[0].replace(/[/-]/g, "[/-]");
      return {
        prazo: iso(d),
        bruto: data[0],
        re: new RegExp(
          `(at[eé]\\s+|no\\s+dia\\s+|dia\\s+|em\\s+|p/\\s*|pra\\s+|para\\s+)?${lit}`,
          "i",
        ),
        sempreLimpa: true,
      };
    }
  }

  const fixas: [RegExp, number, RegExp][] = [
    [/\bdepois de amanha\b/, 2, /(at[eé]\s+|p\/\s*|pra\s+|para\s+)?depois de amanh[ãa]/i],
    [/\bamanha\b/, 1, /(at[eé]\s+|p\/\s*|pra\s+|para\s+)?amanh[ãa]/i],
    [/\bhoje\b/, 0, /(at[eé]\s+|p\/\s*|pra\s+|para\s+)?hoje/i],
  ];
  for (const [teste, delta, limpeza] of fixas) {
    if (teste.test(t)) {
      return {
        prazo: emDias(delta, hoje),
        bruto: texto.match(limpeza)?.[0].trim() ?? "",
        re: limpeza,
        sempreLimpa: true,
      };
    }
  }

  if (/\b(essa|esta) semana\b/.test(t)) {
    return {
      prazo: emDias(Math.max(0, 5 - hoje.getDay()), hoje),
      bruto: "essa semana",
      re: /(at[eé]\s+)?(essa|esta) semana/i,
      sempreLimpa: false,
    };
  }
  if (/\b(semana que vem|proxima semana)\b/.test(t)) {
    return {
      prazo: emDias(7, hoje),
      bruto: "semana que vem",
      re: /(at[eé]\s+)?(semana que vem|pr[óo]xima semana)/i,
      sempreLimpa: false,
    };
  }
  if (/\b(mes que vem|proximo mes)\b/.test(t)) {
    return {
      prazo: emDias(30, hoje),
      bruto: "mês que vem",
      re: /(at[eé]\s+)?(m[êe]s que vem|pr[óo]ximo m[êe]s)/i,
      sempreLimpa: false,
    };
  }
  if (/\bfim de semana\b/.test(t)) {
    return {
      prazo: emDias((6 - hoje.getDay() + 7) % 7, hoje),
      bruto: "fim de semana",
      re: /(at[eé]\s+|no\s+)?fim de semana/i,
      sempreLimpa: false,
    };
  }

  for (let i = 0; i < SEMANA.length; i++) {
    if (new RegExp(`\\b${SEMANA[i]}(-?feira)?\\b`).test(t)) {
      const delta = (i - hoje.getDay() + 7) % 7;
      return {
        prazo: emDias(delta, hoje),
        bruto: SEMANA[i],
        re: new RegExp(
          `(at[eé]\\s+|na\\s+|no\\s+|essa\\s+|p/\\s*|pra\\s+|para\\s+)?${SEMANA[i]}(-? ?feira)?`,
          "i",
        ),
        sempreLimpa: false,
      };
    }
  }

  const diaN = t.match(/\bdia (\d{1,2})\b/);
  if (diaN) {
    const dia = +diaN[1];
    if (dia >= 1 && dia <= 31) {
      const d = new Date(hoje.getFullYear(), hoje.getMonth(), dia);
      if (dia < hoje.getDate()) d.setMonth(d.getMonth() + 1);
      return {
        prazo: iso(d),
        bruto: `dia ${dia}`,
        re: /(at[eé] o\s+|at[eé]\s+|no\s+)?dia \d{1,2}/i,
        sempreLimpa: true,
      };
    }
  }
  return null;
}

/* ------------------------------------------------------------------ *
 * urgência · bloqueio · algum dia
 * ------------------------------------------------------------------ */

const RE_URGENTE =
  /(!!|\burgent[ea]\w*\b|\bpra ontem\b|\basap\b|\bemerg[êe]ncia\b|\bcr[íi]tico\b)/i;
const RE_ALTA = /(\bimportante\b|\bprioridade\b|\bn[ãa]o esquecer\b|\bn[ãa]o pode atrasar\b)/i;
const RE_ALGUM_DIA = /\b(quando der|talvez|se sobrar tempo|algum dia|um dia desses|backlog)\b/i;

/** artigos e genéricos que não são nome de gente */
const NAO_E_NOME = new Set([
  "o",
  "a",
  "os",
  "as",
  "um",
  "uma",
  "de",
  "do",
  "da",
  "dos",
  "das",
  "em",
  "no",
  "na",
  "meu",
  "minha",
  "seu",
  "sua",
  "esse",
  "essa",
  "este",
  "esta",
  "aquele",
  "aquela",
  "resposta",
  "retorno",
  "aprovacao",
  "confirmacao",
  "resultado",
  "documento",
]);

const RE_BLOQUEIO =
  /\b(?:esperando|aguardando|bloq(?:ueado)?\s+por|bloq:|dependo d[eoa]|depende d[eoa]|cobrar|falta\s+[oa])\s+((?:[\wÀ-ÿ.'-]+\s+){0,3}[\wÀ-ÿ.'-]+)/i;

/** verbos que marcam o fim do "quem" e o começo do "o quê" */
const FIM_DO_QUEM = new Set([
  "mandar",
  "enviar",
  "responder",
  "assinar",
  "aprovar",
  "confirmar",
  "liberar",
  "devolver",
  "retornar",
  "avisar",
  "pagar",
  "fechar",
  "soltar",
  "sobre",
  "que",
]);

/**
 * "esperando o Marcelo mandar" → Marcelo, não "o".
 * Pula artigo e genérico até achar nome próprio ou substantivo com conteúdo.
 */
function extrairBloqueio(linha: string): string | undefined {
  const m = linha.match(RE_BLOQUEIO);
  if (!m) return undefined;

  const limpar = (p: string) => p.replace(/[^\wÀ-ÿ.-]/g, "");
  const todas = m[1].trim().split(/\s+/);

  // corta no primeiro verbo — dali pra frente é o "o quê", não o "quem"
  const corte = todas.findIndex((p) => FIM_DO_QUEM.has(norm(limpar(p))));
  const palavras = corte > 0 ? todas.slice(0, corte) : todas;

  // nome próprio ganha: "esperando resposta da Ana" → Ana
  const proprios = palavras.filter((p) => /^[A-ZÀ-Ý]/.test(p) && !NAO_E_NOME.has(norm(limpar(p))));
  if (proprios.length) {
    // "Dra. Silva" → junta título com o nome
    const i = palavras.indexOf(proprios[0]);
    const seguinte = palavras[i + 1];
    if (/^(dr|dra|prof|profa|sr|sra)\.?$/i.test(limpar(proprios[0])) && seguinte) {
      return `${limpar(proprios[0])} ${limpar(seguinte)}`.trim();
    }
    return limpar(proprios[0]);
  }

  const conteudo = palavras.find((p) => {
    const n = norm(limpar(p));
    return n.length > 2 && !NAO_E_NOME.has(n);
  });
  return conteudo ? limpar(conteudo) : undefined;
}

/* ------------------------------------------------------------------ *
 * frente
 * ------------------------------------------------------------------ */

type Melhor = { frente: Frente; acertos: number; palavra: string };

function detectarFrente(linha: string, dica: Frente | null): { frente: Frente; porque: string } {
  const tag = linha.match(RE_TAG_FRENTE);
  if (tag) {
    const chave = norm(tag[1]);
    return { frente: TAG_MAP[chave] ?? "sistema", porque: `marcador ${tag[0]}` };
  }

  const t = ` ${norm(linha)} `;
  let melhor: Melhor | null = null;

  (Object.keys(FRENTE_VOCAB) as (keyof typeof FRENTE_VOCAB)[]).forEach((f) => {
    let acertos = 0;
    let primeira = "";
    for (const termo of FRENTE_VOCAB[f]) {
      if (t.includes(termo)) {
        acertos++;
        if (!primeira) primeira = termo.trim();
      }
    }
    if (acertos > 0 && (melhor === null || acertos > melhor.acertos)) {
      melhor = { frente: f, acertos, palavra: primeira };
    }
  });

  if (melhor !== null) {
    const m = melhor as Melhor;
    return { frente: m.frente, porque: `"${m.palavra}"` };
  }
  if (dica) return { frente: dica, porque: "contexto do bloco" };
  return { frente: "sistema", porque: "sem pista" };
}

/* ------------------------------------------------------------------ *
 * limpeza do texto
 * ------------------------------------------------------------------ */

/** sem flag `i` de propósito: "DAS" e "NF" são siglas, "das" e "no" são sobra */
const SOBRAS =
  /\s+(de|da|do|das|dos|at[ée]|pra|para|em|no|na|nos|nas|com|antes|depois|e|a|o|p|De|Da|Do|At[ée]|Pra|Para|Em|No|Na|Com)$/;

function aparar(s: string): string {
  let out = s
    .replace(/\s+([,;.:!?])/g, "$1") // "API , ainda" -> "API, ainda"
    .replace(/([([])\s+/g, "$1")
    .replace(/\s{2,}/g, " ");
  for (let i = 0; i < 3; i++) {
    out = out
      .replace(/[\s,;.:\-–—/]+$/g, "")
      .replace(SOBRAS, "")
      .trim();
  }
  return out.replace(/^[\s,;.:\-–—]+/, "").trim();
}

/** só apaga a expressão de prazo quando está no fim ou logo após preposição de prazo */
function limparPrazo(linha: string, achado: Achado): string {
  const m = linha.match(achado.re);
  if (!m || m.index === undefined) return linha;
  const antes = norm(linha.slice(0, m.index)).trim();
  const noFim = m.index >= linha.length * 0.5;
  const aposPreposicao = /\b(ate|pra|para|em|no|na|dia|prazo|entregar|marcado|p)$/.test(antes);
  if (achado.sempreLimpa || noFim || aposPreposicao) return linha.replace(achado.re, " ");
  return linha;
}

/* ------------------------------------------------------------------ *
 * entrada
 * ------------------------------------------------------------------ */

const MARCADOR = /^\s*(?:[-*•–—]|\d+[.)]|\[\s*[xX]?\s*\]|☐|✓|>)\s*/;

let contador = 0;
const novoId = () => `t${Date.now().toString(36)}${(contador++).toString(36)}`;

export type ContextoSlice = {
  /** projeto aplicado a toda linha que não trouxer marcador próprio */
  projetoPadrao?: string;
  /** projetos conhecidos, pra resolver `^marcador` e cabeçalho de bloco */
  projetos?: RefProjeto[];
};

export function sliceDump(bruto: string, hoje: Date = new Date(), ctx: ContextoSlice = {}): Task[] {
  const base = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const conhecidos = ctx.projetos ?? [];
  const saida: Task[] = [];
  let dica: Frente | null = null;
  const projetoPadrao = conhecidos.find((p) => p.id === ctx.projetoPadrao) ?? null;
  let dicaProjeto: RefProjeto | null = projetoPadrao;

  for (const linhaBruta of bruto.split("\n")) {
    const linha = linhaBruta.trim();
    if (!linha || linha === "…" || /^#+\s*$/.test(linha)) continue;

    // cabeçalho de bloco: "Hospital:" ou "## Dev" — vira contexto, não vira tarefa
    const semHash = linha.replace(/^#+\s*/, "");
    if (/^#+\s/.test(linha) || (/:$/.test(semHash) && semHash.length <= 34)) {
      const rotulo = semHash.replace(/:$/, "").trim();
      // cabeçalho novo zera o contexto do bloco anterior: se ele não nomeia
      // projeto, volta pro padrão escolhido na tela, não pro projeto de cima
      dicaProjeto =
        acharProjeto(rotulo, conhecidos) ?? casarProjeto(rotulo, conhecidos) ?? projetoPadrao;
      const d = detectarFrente(semHash, null);
      dica = d.porque === "sem pista" ? null : d.frente;
      continue;
    }

    const jaFeito = /^\s*\[\s*[xX]\s*\]/.test(linha);
    const corpo = linha.replace(MARCADOR, "").trim();
    if (corpo.length < 2) continue;

    const achado = acharPrazo(corpo, base);
    const urgencia = RE_URGENTE.test(corpo);
    const alta = !urgencia && RE_ALTA.test(corpo);
    const bloqueio = extrairBloqueio(corpo);
    const algumDia = RE_ALGUM_DIA.test(corpo);
    const { frente, porque: porqueFrente } = detectarFrente(corpo, dica);
    const projeto = acharProjeto(corpo, conhecidos) ?? dicaProjeto;

    let texto = corpo;
    if (achado) texto = limparPrazo(texto, achado);
    texto = aparar(
      texto
        .replace(RE_TAG_FRENTE, " ")
        .replace(RE_TAG_PROJETO, " ")
        .replace(RE_URGENTE, " ")
        .replace(RE_ALTA, " ")
        .replace(RE_ALGUM_DIA, " ")
        .replace(/\s{2,}/g, " "),
    );
    if (!texto) texto = corpo;
    texto = texto.charAt(0).toUpperCase() + texto.slice(1);

    // parte longa vira nota, pra o card não virar parágrafo
    let nota: string | undefined;
    const corte = texto.match(/\s+[-–—]\s+/);
    if (corte?.index !== undefined && corte.index > 14) {
      nota = texto.slice(corte.index + corte[0].length).trim();
      texto = texto.slice(0, corte.index).trim();
    } else if (texto.length > 76) {
      const p = texto.lastIndexOf(" ", 72);
      if (p > 26) {
        nota = texto.slice(p).trim();
        texto = texto.slice(0, p).trim();
      }
    }

    const status: Status = jaFeito
      ? "feito"
      : bloqueio
        ? "esperando"
        : algumDia
          ? "algumDia"
          : "ativo";

    const porque = [porqueFrente];
    if (projeto) porque.push(`projeto ${projeto.nome}`);
    if (achado) porque.push(achado.bruto || "prazo");
    if (bloqueio) porque.push(`esperando ${bloqueio}`);
    if (urgencia) porque.push("urgente");
    else if (alta) porque.push("prioridade alta");
    if (algumDia && !bloqueio) porque.push("algum dia");

    saida.push({
      id: novoId(),
      texto,
      nota,
      frente,
      prazo: achado?.prazo,
      prazoBruto: achado?.bruto,
      urgencia: urgencia || undefined,
      alta: alta || undefined,
      bloqueio,
      algumDia: algumDia || undefined,
      projeto: projeto?.id,
      status,
      porque,
    });
  }

  return saida;
}

/* ------------------------------------------------------------------ *
 * rótulos e cores
 * ------------------------------------------------------------------ */

export const FRENTES: Frente[] = ["medicina", "dev", "estudo", "gestao", "sistema"];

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

export const STATUS_LABEL: Record<Status, string> = {
  ativo: "Ativo",
  esperando: "Esperando",
  algumDia: "Algum dia",
  feito: "Feito",
};

export const STATUS_ORDEM: Status[] = ["ativo", "esperando", "algumDia", "feito"];

/* ------------------------------------------------------------------ *
 * datas pra tela
 * ------------------------------------------------------------------ */

export function diasAte(prazo: string | undefined, hoje: Date = new Date()): number | null {
  if (!prazo) return null;
  const [a, m, d] = prazo.split("-").map(Number);
  const alvo = new Date(a, m - 1, d).getTime();
  const base = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).getTime();
  return Math.round((alvo - base) / 86400000);
}

export function prazoHumano(prazo: string | undefined, hoje: Date = new Date()): string {
  const n = diasAte(prazo, hoje);
  if (n === null || prazo === undefined) return "";
  if (n < -1) return `${Math.abs(n)} dias atrás`;
  if (n === -1) return "ontem";
  if (n === 0) return "hoje";
  if (n === 1) return "amanhã";
  if (n <= 7) return `em ${n} dias`;
  const [, m, d] = prazo.split("-");
  return `${d}/${m}`;
}

export function estaAtrasada(t: Task, hoje: Date = new Date()): boolean {
  if (t.status === "feito") return false;
  const n = diasAte(t.prazo, hoje);
  return n !== null && n < 0;
}

export function pegandoFogo(t: Task, hoje: Date = new Date()): boolean {
  if (t.status === "feito" || t.status === "algumDia") return false;
  const n = diasAte(t.prazo, hoje);
  return Boolean(t.urgencia) || (n !== null && n <= 0);
}

/* ------------------------------------------------------------------ *
 * markdown — exporta e reimporta sem perder nada
 * ------------------------------------------------------------------ */

const CABECALHO = "# Central do Trampo";

export function exportMarkdown(tasks: Task[], projetos: RefProjeto[] = []): string {
  const nomeDoProjeto = new Map(projetos.map((p) => [p.id, p.nome]));
  const linhas = [CABECALHO, ""];
  for (const s of STATUS_ORDEM) {
    const doStatus = tasks.filter((t) => t.status === s);
    linhas.push(`## ${STATUS_LABEL[s]}`, "");
    if (doStatus.length === 0) linhas.push("_vazio_", "");
    for (const t of doStatus) {
      const doProjeto = t.projeto && nomeDoProjeto.get(t.projeto);
      const meta = [
        `+${t.frente}`,
        doProjeto && `^${slug(doProjeto)}`,
        t.prazo && `@${t.prazo}`,
        t.urgencia && "!!",
        t.alta && "!",
        t.bloqueio && `bloq:${t.bloqueio}`,
        t.nota && `// ${t.nota}`,
      ]
        .filter(Boolean)
        .join(" ");
      linhas.push(`- [${t.status === "feito" ? "x" : " "}] ${t.texto} ${meta}`.trimEnd());
    }
    if (doStatus.length) linhas.push("");
  }
  return linhas.join("\n").trimEnd() + "\n";
}

const RE_META =
  /\s\+(\w+)\b|\s@(\d{4}-\d{2}-\d{2})|\s(!!|!)(?=\s|$)|\sbloq:(\S+)|\s\^([\w-]+)|\s\/\/\s(.+)$/g;

/** lê de volta o que exportMarkdown escreveu, sem re-parsear com heurística */
export function importMarkdown(md: string, projetos: RefProjeto[] = []): Task[] | null {
  if (!md.includes(CABECALHO)) return null;
  const saida: Task[] = [];
  let status: Status = "ativo";

  for (const linha of md.split("\n")) {
    const cab = linha.match(/^##\s+(.+?)\s*$/);
    if (cab) {
      const achado = STATUS_ORDEM.find((s) => norm(STATUS_LABEL[s]) === norm(cab[1].trim()));
      if (achado) status = achado;
      continue;
    }
    const item = linha.match(/^- \[([ xX])\]\s*(.*)$/);
    if (!item) continue;

    let frente: Frente = "sistema";
    let prazo: string | undefined;
    let urgencia = false;
    let alta = false;
    let bloqueio: string | undefined;
    let nota: string | undefined;
    let projeto: string | undefined;

    const resto = ` ${item[2]}`.replace(
      RE_META,
      (_all, f?: string, p?: string, bang?: string, bloq?: string, proj?: string, n?: string) => {
        if (f && (FRENTES as string[]).includes(f)) frente = f as Frente;
        if (p) prazo = p;
        if (bang === "!!") urgencia = true;
        else if (bang === "!") alta = true;
        if (bloq) bloqueio = bloq;
        if (proj) projeto = casarProjeto(proj, projetos)?.id;
        if (n) nota = n.trim();
        return " ";
      },
    );

    const texto = resto.replace(/\s{2,}/g, " ").trim();
    if (!texto) continue;

    const feito = /[xX]/.test(item[1]);
    saida.push({
      id: novoId(),
      texto,
      nota,
      frente,
      prazo,
      urgencia: urgencia || undefined,
      alta: alta || undefined,
      bloqueio,
      algumDia: status === "algumDia" || undefined,
      projeto,
      status: feito ? "feito" : status,
      porque: ["importado"],
    });
  }
  return saida.length ? saida : null;
}

/** aceita tanto um export nosso quanto texto cru */
export function lerArquivo(
  conteudo: string,
  ctx: ContextoSlice = {},
): { tasks: Task[]; origem: "export" | "cru" } {
  const importado = importMarkdown(conteudo, ctx.projetos ?? []);
  if (importado) return { tasks: importado, origem: "export" };
  return { tasks: sliceDump(conteudo, new Date(), ctx), origem: "cru" };
}
