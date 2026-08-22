/**
 * Arquivo de espaço (.trampo.json) — o espaço inteiro num arquivo só.
 *
 * O export em markdown carrega só as tarefas. Projeto, stack, pessoas e
 * siglas não cabem nele, e sem isso não dá pra carregar um projeto pronto
 * no app nem levar o espaço de um navegador pro outro sem o Mongo no meio.
 *
 * A leitura é deliberadamente paranoica: arquivo é entrada de fora, e um
 * campo com o tipo errado aqui vira tela branca lá na frente.
 */
import type { Ferramenta, Pessoa, Projeto, Termo } from "./db";
import { FRENTES, STATUS_ORDEM, type Frente, type Status, type Task } from "./slice";

export type Espaco = {
  tasks: Task[];
  stack: Ferramenta[];
  pessoas: Pessoa[];
  termos: Termo[];
  projetos: Projeto[];
  sobreMim: string;
};

const MARCA = "central-do-trampo/espaco";
const VERSAO = 1;

/** teto por lista: arquivo maior que isso é engano ou ataque, não trabalho */
const TETO = 5000;

export function exportarEspaco(e: Espaco): string {
  return JSON.stringify({ marca: MARCA, versao: VERSAO, ...e }, null, 2);
}

/* ------------------------- leitura defensiva ------------------------- */

let seq = 0;
const novoId = (p: string) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

const texto = (v: unknown, max = 400): string => (typeof v === "string" ? v.slice(0, max) : "");

const umDe = <T extends string>(v: unknown, opcoes: readonly T[], padrao: T): T =>
  typeof v === "string" && (opcoes as readonly string[]).includes(v) ? (v as T) : padrao;

const lista = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v)
    ? v
        .slice(0, TETO)
        .filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null)
    : [];

const SAUDE = ["ativo", "subutilizado", "avaliar", "abandonar", "duplicado"] as const;
const CICLO = ["grátis", "mensal", "anual", "avulso"] as const;
const STATUS_PROJETO = ["ativo", "parado", "concluído"] as const;

function lerTask(o: Record<string, unknown>): Task | null {
  const t = texto(o.texto, 400).trim();
  if (!t) return null;
  const prazo = texto(o.prazo, 10);
  return {
    id: texto(o.id, 64) || novoId("t"),
    texto: t,
    nota: texto(o.nota, 1000).trim() || undefined,
    frente: umDe<Frente>(o.frente, FRENTES, "sistema"),
    prazo: /^\d{4}-\d{2}-\d{2}$/.test(prazo) ? prazo : undefined,
    prazoBruto: texto(o.prazoBruto, 40) || undefined,
    urgencia: o.urgencia === true || undefined,
    alta: o.alta === true || undefined,
    bloqueio: texto(o.bloqueio, 80).trim() || undefined,
    algumDia: o.algumDia === true || undefined,
    projeto: texto(o.projeto, 64) || undefined,
    status: umDe<Status>(o.status, STATUS_ORDEM, "ativo"),
    porque: Array.isArray(o.porque)
      ? o.porque
          .slice(0, 12)
          .map((p) => texto(p, 120))
          .filter(Boolean)
      : [],
  };
}

/**
 * Devolve o espaço lido, ou null quando o arquivo não é nosso.
 * Nunca lança: um `.json` qualquer arrastado pra dentro vira null, não erro.
 */
export function lerEspaco(conteudo: string): Espaco | null {
  let cru: unknown;
  try {
    cru = JSON.parse(conteudo);
  } catch {
    return null;
  }
  if (typeof cru !== "object" || cru === null) return null;
  const o = cru as Record<string, unknown>;
  if (o.marca !== MARCA) return null;

  return {
    tasks: lista(o.tasks)
      .map(lerTask)
      .filter((t): t is Task => t !== null),
    stack: lista(o.stack).map(
      (f): Ferramenta => ({
        id: texto(f.id, 64) || novoId("f"),
        nome: texto(f.nome, 80),
        frente: umDe<Frente>(f.frente, FRENTES, "dev"),
        proQue: texto(f.proQue, 200),
        ondeMora: texto(f.ondeMora, 200),
        saude: umDe(f.saude, SAUDE, "ativo"),
        custo: texto(f.custo, 40),
        ciclo: umDe(f.ciclo, CICLO, "mensal"),
      }),
    ),
    pessoas: lista(o.pessoas).map(
      (p): Pessoa => ({
        id: texto(p.id, 64) || novoId("p"),
        apelido: texto(p.apelido, 60),
        quem: texto(p.quem, 200),
        frente: umDe<Frente>(p.frente, FRENTES, "medicina"),
        canal: texto(p.canal, 80),
      }),
    ),
    termos: lista(o.termos).map(
      (t): Termo => ({
        id: texto(t.id, 64) || novoId("g"),
        termo: texto(t.termo, 60),
        significa: texto(t.significa, 400),
      }),
    ),
    projetos: lista(o.projetos).map(
      (j): Projeto => ({
        id: texto(j.id, 64) || novoId("j"),
        nome: texto(j.nome, 80),
        oQue: texto(j.oQue, 300),
        frente: umDe<Frente>(j.frente, FRENTES, "dev"),
        status: umDe(j.status, STATUS_PROJETO, "ativo"),
        proximoPasso: texto(j.proximoPasso, 300),
      }),
    ),
    sobreMim: texto(o.sobreMim, 4000),
  };
}

/** junta o que veio do arquivo com o que já existe, sem apagar nada */
export function mesclar(atual: Espaco, novo: Espaco): Espaco {
  const juntar = <T extends { id: string }>(a: T[], b: T[]): T[] => {
    const vistos = new Set(a.map((x) => x.id));
    return [...a, ...b.filter((x) => !vistos.has(x.id))];
  };
  return {
    tasks: juntar(novo.tasks, atual.tasks),
    stack: juntar(atual.stack, novo.stack),
    pessoas: juntar(atual.pessoas, novo.pessoas),
    termos: juntar(atual.termos, novo.termos),
    projetos: juntar(atual.projetos, novo.projetos),
    sobreMim: atual.sobreMim.trim() || novo.sobreMim,
  };
}
