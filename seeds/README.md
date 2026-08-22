# seeds — espaços prontos pra carregar

Um `.trampo.json` é o **espaço inteiro** num arquivo só: tarefas, projetos, stack,
pessoas e siglas. Pra carregar, é o botão **Importar** no rodapé do app.

A importação **mescla**: nada do que já está lá é apagado. Item com o mesmo `id`
não entra duas vezes.

## `hermes.trampo.json`

O decodificador do projeto de trocar o assistente geral: Claude vira ferramenta,
Hermes assume o papel de assistente.

| O que traz      | Quantos | De onde saiu                                            |
| --------------- | ------: | ------------------------------------------------------- |
| Projetos        |       4 | `pyproject.toml` e `README.md` dos três repos hermes-\* |
| Siglas e jargão |      12 | docstring do `acp_adapter`, READMEs, `vite.config.ts`   |
| Ferramentas     |       8 | repos, `.env.example`, painel da Vercel                 |
| Tarefas         |       0 | **de propósito**                                        |

**Por que zero tarefa:** tarefa é o que sai da sua cabeça, não do meu chute.
Carrega o arquivo e joga a bagunça no Despejo — com os projetos já carregados,
`^hermes-webui` numa linha, ou um cabeçalho `Substituir o Claude OSS:` num bloco,
amarra tudo sozinho.

**O que veio em branco de propósito:** `custo` de toda ferramenta (não sei o que
você paga) e `próximo passo` de todo projeto. As duas que não consegui confirmar
o plano estão marcadas `avaliar` — Claude Code e Lovable.
