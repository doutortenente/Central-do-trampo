/**
 * Server functions — a ponte entre o navegador e o MongoDB.
 *
 * Tudo aqui roda no servidor. O `import` do `./db` está dentro dos handlers
 * de propósito: assim o driver do Mongo nunca entra no grafo do bundle do
 * cliente, mesmo que alguém importe este arquivo por engano.
 */
import { createServerFn } from "@tanstack/react-start";
import type { Espaco } from "./db";

export type Payload = Omit<Espaco, "_id" | "atualizadoEm">;

/** rejeita id fora do formato antes de encostar no banco */
const ID_VALIDO = /^[a-z0-9-]{8,64}$/i;

function validarId(bruto: unknown): string {
  const id = typeof bruto === "string" ? bruto.trim() : "";
  if (!ID_VALIDO.test(id)) throw new Error("id de espaço inválido");
  return id;
}

function validarPayload(bruto: unknown): { id: string; dados: Payload } {
  const o = bruto as { id?: unknown; dados?: unknown };
  const id = validarId(o?.id);
  const d = (o?.dados ?? {}) as Partial<Payload>;

  const lista = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

  return {
    id,
    dados: {
      tasks: lista(d.tasks),
      stack: lista(d.stack),
      pessoas: lista(d.pessoas),
      termos: lista(d.termos),
      projetos: lista(d.projetos),
      sobreMim: typeof d.sobreMim === "string" ? d.sobreMim.slice(0, 4000) : "",
    },
  };
}

export type Resultado = { modo: "mongo"; espaco: Espaco } | { modo: "local"; motivo: string };

/** true quando MONGODB_URI existe e o banco responde */
export const statusBanco = createServerFn({ method: "GET" }).handler(async () => {
  const { temMongo, pingar } = await import("./db");
  if (!temMongo()) {
    return { configurado: false, ok: false, motivo: "MONGODB_URI não configurada" };
  }
  const p = await pingar();
  return { configurado: true, ok: p.ok, motivo: p.erro };
});

export const carregarEspaco = createServerFn({ method: "GET" })
  .validator((d: unknown) => validarId((d as { id?: unknown })?.id))
  .handler(async ({ data: id }): Promise<Resultado> => {
    const { temMongo, lerEspaco } = await import("./db");
    if (!temMongo()) return { modo: "local", motivo: "MONGODB_URI não configurada" };
    try {
      return { modo: "mongo", espaco: await lerEspaco(id) };
    } catch (e) {
      // banco fora do ar não pode branquear a tela — o cliente cai pro localStorage
      return { modo: "local", motivo: e instanceof Error ? e.message : "falha ao ler" };
    }
  });

export const salvarEspaco = createServerFn({ method: "POST" })
  .validator(validarPayload)
  .handler(async ({ data }) => {
    const { temMongo, gravarEspaco } = await import("./db");
    if (!temMongo()) {
      return { ok: false as const, modo: "local" as const, motivo: "MONGODB_URI não configurada" };
    }
    try {
      const r = await gravarEspaco(data.id, data.dados);
      return { ok: true as const, modo: "mongo" as const, atualizadoEm: r.atualizadoEm };
    } catch (e) {
      return {
        ok: false as const,
        modo: "local" as const,
        motivo: e instanceof Error ? e.message : "falha ao gravar",
      };
    }
  });
