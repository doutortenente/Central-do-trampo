import { FRENTES, FRENTE_COLOR, FRENTE_LABEL, type Frente } from "@/lib/trampo/slice";
import { Botao, Micro } from "./ui";

export type Coluna<T> = {
  chave: Extract<keyof T, string>;
  titulo: string;
  largura?: string;
  tipo?: "texto" | "frente" | "opcoes";
  opcoes?: readonly string[];
  dica?: string;
};

export function Tabela<T extends { id: string }>({
  linhas,
  colunas,
  aoMudar,
  rotuloAdicionar,
  novo,
  vazio,
}: {
  linhas: T[];
  colunas: Coluna<T>[];
  aoMudar: (l: T[]) => void;
  rotuloAdicionar: string;
  novo: () => T;
  vazio: string;
}) {
  const set = (id: string, chave: string, valor: string) =>
    aoMudar(linhas.map((l) => (l.id === id ? { ...l, [chave]: valor } : l)));

  return (
    <div>
      <div className="overflow-x-auto border border-border bg-surface/30">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-border bg-background/60">
              {colunas.map((c) => (
                <th
                  key={c.chave}
                  scope="col"
                  style={{ width: c.largura }}
                  className="px-3 py-2 text-left font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground"
                >
                  {c.titulo}
                </th>
              ))}
              <th className="w-9" />
            </tr>
          </thead>
          <tbody>
            {linhas.length === 0 && (
              <tr>
                <td
                  colSpan={colunas.length + 1}
                  className="px-3 py-6 text-center font-mono text-[12px] text-muted-foreground"
                >
                  {vazio}
                </td>
              </tr>
            )}

            {linhas.map((l) => (
              <tr
                key={l.id}
                className="group border-b border-border/70 transition-colors last:border-0 hover:bg-surface/50"
              >
                {colunas.map((c) => {
                  const v = String(l[c.chave] ?? "");

                  if (c.tipo === "frente") {
                    return (
                      <td key={c.chave} className="px-2 py-1.5">
                        <select
                          value={v}
                          aria-label={c.titulo}
                          onChange={(e) => set(l.id, c.chave, e.target.value)}
                          className="w-full cursor-pointer border border-transparent bg-transparent px-1 py-1 font-mono text-[10px] uppercase tracking-[0.16em] outline-none hover:border-surface-light focus:border-ember"
                          style={{ color: FRENTE_COLOR[v as Frente] ?? "inherit" }}
                        >
                          {FRENTES.map((f) => (
                            <option key={f} value={f} className="bg-card text-foreground">
                              {FRENTE_LABEL[f]}
                            </option>
                          ))}
                        </select>
                      </td>
                    );
                  }

                  if (c.tipo === "opcoes") {
                    return (
                      <td key={c.chave} className="px-2 py-1.5">
                        <select
                          value={v}
                          aria-label={c.titulo}
                          onChange={(e) => set(l.id, c.chave, e.target.value)}
                          className="w-full cursor-pointer border border-transparent bg-transparent px-1 py-1 font-mono text-[11px] text-muted-foreground outline-none hover:border-surface-light focus:border-ember"
                        >
                          {c.opcoes?.map((o) => (
                            <option key={o} value={o} className="bg-card text-foreground">
                              {o}
                            </option>
                          ))}
                        </select>
                      </td>
                    );
                  }

                  return (
                    <td key={c.chave} className="px-1 py-1">
                      <input
                        value={v}
                        aria-label={c.titulo}
                        placeholder={c.dica}
                        onChange={(e) => set(l.id, c.chave, e.target.value)}
                        className="w-full border border-transparent bg-transparent px-2 py-1 outline-none transition-colors hover:border-surface-light/60 focus:border-ember focus:bg-background placeholder:text-muted-foreground/70"
                      />
                    </td>
                  );
                })}

                <td className="px-1 text-center">
                  <button
                    type="button"
                    onClick={() => aoMudar(linhas.filter((x) => x.id !== l.id))}
                    aria-label="Remover linha"
                    className="grid size-6 place-items-center text-muted-foreground opacity-0 transition-opacity hover:text-ember focus:opacity-100 group-hover:opacity-100"
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Botao variante="contorno" className="mt-3" onClick={() => aoMudar([...linhas, novo()])}>
        + <Micro>{rotuloAdicionar}</Micro>
      </Botao>
    </div>
  );
}
