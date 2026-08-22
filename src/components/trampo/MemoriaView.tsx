import type { Pessoa, Projeto, Termo } from "@/lib/trampo/db";
import { Tabela, type Coluna } from "./Tabela";
import { Botao, Secao } from "./ui";
import { Micro } from "./ui";

let seq = 0;
const novoId = (p: string) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

const COL_PESSOAS: Coluna<Pessoa>[] = [
  { chave: "apelido", titulo: "Apelido", largura: "22%", dica: "como você chama" },
  { chave: "quem", titulo: "Quem é", largura: "38%", dica: "nome completo, papel" },
  { chave: "frente", titulo: "Frente", largura: "18%", tipo: "frente" },
  { chave: "canal", titulo: "Canal", largura: "22%", dica: "zap, e-mail, presencial" },
];

const COL_TERMOS: Coluna<Termo>[] = [
  { chave: "termo", titulo: "Termo", largura: "28%", dica: "sigla" },
  { chave: "significa", titulo: "Significa", largura: "72%", dica: "o que quer dizer" },
];

const COL_PROJETOS: Coluna<Projeto>[] = [
  { chave: "nome", titulo: "Projeto", largura: "19%", dica: "codinome" },
  { chave: "oQue", titulo: "O que é", largura: "29%", dica: "uma frase" },
  { chave: "frente", titulo: "Frente", largura: "14%", tipo: "frente" },
  {
    chave: "status",
    titulo: "Status",
    largura: "14%",
    tipo: "opcoes",
    opcoes: ["ativo", "parado", "concluído"],
  },
  {
    chave: "proximoPasso",
    titulo: "Próximo passo",
    largura: "24%",
    dica: "a próxima ação concreta",
  },
];

export function MemoriaView({
  pessoas,
  termos,
  projetos,
  sobreMim,
  aoMudarPessoas,
  aoMudarTermos,
  aoMudarProjetos,
  aoMudarSobreMim,
  porProjeto,
  aoAbrirProjeto,
}: {
  pessoas: Pessoa[];
  termos: Termo[];
  projetos: Projeto[];
  sobreMim: string;
  aoMudarPessoas: (l: Pessoa[]) => void;
  aoMudarTermos: (l: Termo[]) => void;
  aoMudarProjetos: (l: Projeto[]) => void;
  aoMudarSobreMim: (v: string) => void;
  /** id do projeto -> tarefas abertas nele */
  porProjeto: Map<string, number>;
  aoAbrirProjeto: (id: string) => void;
}) {
  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-[15px] font-medium tracking-tight text-foreground">Memória</h2>
        <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
          O decodificador. Sem isso, “manda o laudo pro Marcelo” é ruído. Com isso, vira instrução
          completa — e você para de reexplicar o próprio trabalho toda vez.
        </p>
      </header>

      <Secao titulo="Quem é você">
        <textarea
          value={sobreMim}
          onChange={(e) => aoMudarSobreMim(e.target.value)}
          placeholder="Ex: Intensivista, plantonista no Hospital X às terças e sábados, sócio de uma clínica e construo automações pro consultório nas horas vagas."
          className="h-24 w-full resize-y border border-border bg-surface/30 p-3 text-[13px] leading-relaxed outline-none transition-colors focus:border-ember placeholder:text-muted-foreground/70"
        />
      </Secao>

      <Secao
        titulo="Pessoas"
        direita={<Micro className="text-muted-foreground">apelido → quem é de verdade</Micro>}
      >
        <Tabela
          linhas={pessoas}
          colunas={COL_PESSOAS}
          aoMudar={aoMudarPessoas}
          rotuloAdicionar="Pessoa"
          vazio="Vazio. Comece pelos 5 nomes que mais aparecem no seu dia."
          novo={(): Pessoa => ({
            id: novoId("p"),
            apelido: "",
            quem: "",
            frente: "medicina",
            canal: "",
          })}
        />
      </Secao>

      <Secao
        titulo="Siglas e jargão"
        direita={<Micro className="text-muted-foreground">o que ninguém de fora entenderia</Micro>}
      >
        <Tabela
          linhas={termos}
          colunas={COL_TERMOS}
          aoMudar={aoMudarTermos}
          rotuloAdicionar="Termo"
          vazio="Vazio. Toda sigla que você digita sem pensar entra aqui."
          novo={(): Termo => ({ id: novoId("g"), termo: "", significa: "" })}
        />
      </Secao>

      <Secao
        titulo="Projetos"
        direita={
          <Micro className="text-muted-foreground">
            no despejo, `^nome-do-projeto` joga a linha dentro dele
          </Micro>
        }
      >
        {projetos.some((p) => p.nome.trim()) && (
          <div className="mb-3 flex flex-wrap gap-2">
            {projetos
              .filter((p) => p.nome.trim())
              .map((p) => (
                <Botao key={p.id} variante="contorno" onClick={() => aoAbrirProjeto(p.id)}>
                  {p.nome}
                  <span className="text-muted-foreground">
                    {String(porProjeto.get(p.id) ?? 0).padStart(2, "0")}
                  </span>
                </Botao>
              ))}
          </div>
        )}
        <Tabela
          linhas={projetos}
          colunas={COL_PROJETOS}
          aoMudar={aoMudarProjetos}
          rotuloAdicionar="Projeto"
          vazio="Vazio. Projeto é qualquer coisa que leva mais de uma tarefa pra terminar."
          novo={(): Projeto => ({
            id: novoId("j"),
            nome: "",
            oQue: "",
            frente: "dev",
            status: "ativo",
            proximoPasso: "",
          })}
        />
      </Secao>
    </div>
  );
}
