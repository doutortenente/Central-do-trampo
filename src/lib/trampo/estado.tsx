import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Ferramenta, Pessoa, Projeto, Termo } from "./db";
import type { Task } from "./slice";
import { carregarEspaco, salvarEspaco } from "./store.server";

export type Dados = {
  tasks: Task[];
  stack: Ferramenta[];
  pessoas: Pessoa[];
  termos: Termo[];
  projetos: Projeto[];
  sobreMim: string;
};

export const VAZIO: Dados = {
  tasks: [],
  stack: [],
  pessoas: [],
  termos: [],
  projetos: [],
  sobreMim: "",
};

export type ModoSync = "carregando" | "mongo" | "local" | "erro";

export type Sync = {
  modo: ModoSync;
  salvando: boolean;
  ultimoSalvo: string | null;
  motivo?: string;
};

const CHAVE_ID = "trampo:espaco-id";
const CHAVE_DADOS = "trampo:dados";
const ESPERA_MS = 800;

/**
 * Sem tela de login: o "espaço" é identificado por um id aleatório de 128 bits
 * guardado neste navegador. Quem não tem o id não alcança os dados, e a
 * connection string nunca sai do servidor. Pra abrir no celular, é só levar
 * o id (botão "copiar link do meu espaço").
 */
function lerOuCriarId(): string {
  // link compartilhado (?espaco=<id>) tem prioridade: adota o espaço e limpa a URL
  try {
    const url = new URL(window.location.href);
    const daUrl = url.searchParams.get("espaco");
    if (daUrl && /^[a-z0-9-]{8,64}$/i.test(daUrl)) {
      localStorage.setItem(CHAVE_ID, daUrl);
      url.searchParams.delete("espaco");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      return daUrl;
    }
  } catch {
    /* SSR ou URL malformada: segue pro localStorage */
  }
  const guardado = localStorage.getItem(CHAVE_ID);
  if (guardado && /^[a-z0-9-]{8,64}$/i.test(guardado)) return guardado;
  const novo =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `esp-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  localStorage.setItem(CHAVE_ID, novo);
  return novo;
}

type Ctx = {
  dados: Dados;
  setDados: (fn: (d: Dados) => Dados) => void;
  sync: Sync;
  espacoId: string | null;
  salvarAgora: () => void;
};

const C = createContext<Ctx | null>(null);

export function EstadoProvider({ children }: { children: ReactNode }) {
  const [dados, setDadosRaw] = useState<Dados>(VAZIO);
  const [espacoId, setEspacoId] = useState<string | null>(null);
  const [sync, setSync] = useState<Sync>({
    modo: "carregando",
    salvando: false,
    ultimoSalvo: null,
  });

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendente = useRef<Dados | null>(null);
  const carregou = useRef(false);

  /* -------- carga inicial: Mongo primeiro, localStorage como rede -------- */
  useEffect(() => {
    let vivo = true;

    (async () => {
      const id = lerOuCriarId();
      if (!vivo) return;
      setEspacoId(id);

      const doLocal = (): Dados => {
        try {
          const cru = localStorage.getItem(CHAVE_DADOS);
          return cru ? { ...VAZIO, ...(JSON.parse(cru) as Partial<Dados>) } : VAZIO;
        } catch {
          return VAZIO;
        }
      };

      try {
        const r = await carregarEspaco({ data: { id } });
        if (!vivo) return;

        if (r.modo === "mongo") {
          const vindo = r.espaco;
          const local = doLocal();
          // banco vazio + rascunho local = primeira sincronização, sobe o local
          const usarLocal = vindo.tasks.length === 0 && local.tasks.length > 0;
          setDadosRaw(
            usarLocal
              ? local
              : {
                  tasks: vindo.tasks ?? [],
                  stack: vindo.stack ?? [],
                  pessoas: vindo.pessoas ?? [],
                  termos: vindo.termos ?? [],
                  projetos: vindo.projetos ?? [],
                  sobreMim: vindo.sobreMim ?? "",
                },
          );
          setSync({ modo: "mongo", salvando: false, ultimoSalvo: vindo.atualizadoEm ?? null });
        } else {
          setDadosRaw(doLocal());
          setSync({ modo: "local", salvando: false, ultimoSalvo: null, motivo: r.motivo });
        }
      } catch (e) {
        if (!vivo) return;
        setDadosRaw(doLocal());
        setSync({
          modo: "local",
          salvando: false,
          ultimoSalvo: null,
          motivo: e instanceof Error ? e.message : "servidor indisponível",
        });
      } finally {
        carregou.current = true;
      }
    })();

    return () => {
      vivo = false;
    };
  }, []);

  /* -------------------------- gravação -------------------------- */
  const gravar = useCallback(async (d: Dados, id: string) => {
    // localStorage sempre, mesmo com Mongo: é o que salva quando cai a rede
    try {
      localStorage.setItem(CHAVE_DADOS, JSON.stringify(d));
    } catch {
      /* cota cheia — segue */
    }

    setSync((s) => (s.modo === "mongo" ? { ...s, salvando: true } : s));
    try {
      const r = await salvarEspaco({ data: { id, dados: d } });
      setSync((s) =>
        r.ok
          ? { modo: "mongo", salvando: false, ultimoSalvo: r.atualizadoEm }
          : { ...s, modo: "local", salvando: false, motivo: r.motivo },
      );
    } catch (e) {
      setSync((s) => ({
        ...s,
        modo: "local",
        salvando: false,
        motivo: e instanceof Error ? e.message : "falha ao salvar",
      }));
    }
  }, []);

  const setDados = useCallback(
    (fn: (d: Dados) => Dados) => {
      setDadosRaw((atual) => {
        const novo = fn(atual);
        pendente.current = novo;
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          const id = espacoId;
          const p = pendente.current;
          if (id && p) void gravar(p, id);
        }, ESPERA_MS);
        return novo;
      });
    },
    [espacoId, gravar],
  );

  const salvarAgora = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    if (espacoId) void gravar(pendente.current ?? dados, espacoId);
  }, [dados, espacoId, gravar]);

  /* grava o que estiver pendente antes de fechar a aba */
  useEffect(() => {
    const aoSair = () => {
      if (pendente.current) {
        try {
          localStorage.setItem(CHAVE_DADOS, JSON.stringify(pendente.current));
        } catch {
          /* ignora */
        }
      }
    };
    window.addEventListener("beforeunload", aoSair);
    return () => {
      window.removeEventListener("beforeunload", aoSair);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const valor = useMemo<Ctx>(
    () => ({ dados, setDados, sync, espacoId, salvarAgora }),
    [dados, setDados, sync, espacoId, salvarAgora],
  );

  return <C.Provider value={valor}>{children}</C.Provider>;
}

export function useEstado(): Ctx {
  const v = useContext(C);
  if (!v) throw new Error("useEstado fora do EstadoProvider");
  return v;
}
