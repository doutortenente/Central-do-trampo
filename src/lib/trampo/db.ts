/**
 * Cliente MongoDB — SÓ RODA NO SERVIDOR.
 *
 * Este arquivo nunca deve ser importado por componente. Ele é alcançado
 * exclusivamente pelas server functions em `store.server.ts`, que o TanStack
 * Start compila fora do bundle do navegador. Assim a MONGODB_URI não vaza.
 */
import { MongoClient, type Collection, type Db } from "mongodb";
import type { Task } from "./slice";

export type Ferramenta = {
  id: string;
  nome: string;
  frente: string;
  proQue: string;
  ondeMora: string;
  saude: "ativo" | "subutilizado" | "avaliar" | "abandonar" | "duplicado";
  custo: string;
  ciclo: "grátis" | "mensal" | "anual" | "avulso";
};

export type Pessoa = { id: string; apelido: string; quem: string; frente: string; canal: string };
export type Termo = { id: string; termo: string; significa: string };
export type Projeto = {
  id: string;
  nome: string;
  oQue: string;
  frente: string;
  status: "ativo" | "parado" | "concluído";
  proximoPasso: string;
};

export type Espaco = {
  _id: string;
  tasks: Task[];
  stack: Ferramenta[];
  pessoas: Pessoa[];
  termos: Termo[];
  projetos: Projeto[];
  sobreMim: string;
  atualizadoEm: string;
};

export const ESPACO_VAZIO = (id: string): Espaco => ({
  _id: id,
  tasks: [],
  stack: [],
  pessoas: [],
  termos: [],
  projetos: [],
  sobreMim: "",
  atualizadoEm: new Date().toISOString(),
});

const DB_NAME = process.env.MONGODB_DB ?? "central_do_trampo";
const COLECAO = "espacos";

/**
 * Em serverless cada invocação pode reusar o mesmo processo. Sem cachear o
 * client, cada request abre uma conexão nova e o Atlas derruba por limite.
 * O globalThis sobrevive ao hot-reload do dev também.
 */
const cacheGlobal = globalThis as typeof globalThis & {
  __trampoMongo?: Promise<MongoClient>;
};

export function temMongo(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

async function conectar(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI não configurada");

  if (!cacheGlobal.__trampoMongo) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
      retryWrites: true,
    });
    cacheGlobal.__trampoMongo = client.connect().catch((e) => {
      // não deixa uma falha temporária envenenar o cache pra sempre
      cacheGlobal.__trampoMongo = undefined;
      throw e;
    });
  }
  return cacheGlobal.__trampoMongo;
}

async function colecao(): Promise<Collection<Espaco>> {
  const client = await conectar();
  const db: Db = client.db(DB_NAME);
  return db.collection<Espaco>(COLECAO);
}

/** cria o índice uma vez por processo, sem custo nas chamadas seguintes */
let indicePronto: Promise<void> | undefined;
async function garantirIndice(col: Collection<Espaco>): Promise<void> {
  if (!indicePronto) {
    indicePronto = col
      .createIndex({ atualizadoEm: -1 })
      .then(() => undefined)
      .catch(() => undefined); // índice é otimização, não pode derrubar a request
  }
  return indicePronto;
}

export async function lerEspaco(id: string): Promise<Espaco> {
  const col = await colecao();
  await garantirIndice(col);
  const achado = await col.findOne({ _id: id });
  return achado ?? ESPACO_VAZIO(id);
}

export async function gravarEspaco(
  id: string,
  dados: Omit<Espaco, "_id" | "atualizadoEm">,
): Promise<{ ok: true; atualizadoEm: string }> {
  const col = await colecao();
  const atualizadoEm = new Date().toISOString();
  await col.updateOne(
    { _id: id },
    { $set: { ...dados, atualizadoEm }, $setOnInsert: { _id: id } },
    { upsert: true },
  );
  return { ok: true, atualizadoEm };
}

export async function apagarEspaco(id: string): Promise<void> {
  const col = await colecao();
  await col.deleteOne({ _id: id });
}

/** usado pelo endpoint de saúde pra dizer se o banco responde */
export async function pingar(): Promise<{ ok: boolean; erro?: string }> {
  try {
    const client = await conectar();
    await client.db(DB_NAME).command({ ping: 1 });
    return { ok: true };
  } catch (e) {
    return { ok: false, erro: e instanceof Error ? e.message : String(e) };
  }
}
