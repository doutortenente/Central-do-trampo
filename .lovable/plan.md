# Central do Trampo — Redesign "Machinist's workbench"

Reimplementar o app inteiro no projeto TanStack Start atual seguindo a direção dark escolhida, preservando toda a funcionalidade do HTML original (bagunça → fatiar → tarefas estruturadas, tudo client-side, sem backend).

## Tokens de design (src/styles.css)

- Trocar o esquema light por dark charcoal como base:
  - `--background: #1a1a1a`, `--card/popover: #2d2d2d`, `--border: #4a4a4a`, `--muted-foreground: #a1a1a1`, `--foreground: #ffffff`
  - `--primary: #e85d3a` (ember) com `--primary-foreground: #ffffff`
  - Cores das Frentes: medicina (red-500), dev/tech (ember), estudo (amber), gestão (green-500), sistema (zinc)
- Registrar famílias em `@theme`: `--font-mono: 'JetBrains Mono'`, `--font-sans: 'Work Sans'`
- Definir `.dark` como classe padrão no `<html>` (via __root.tsx) — o app é dark-first
- Keyframes `blink` e `slide-up` + utilitários `.animate-blink`, `.animate-in`

## Carregamento de fontes

Em `src/routes/__root.tsx`, adicionar `<link>` para Google Fonts (JetBrains Mono 400/700 + Work Sans 400/500/600) via `head().links`. Nunca `@import` remoto no CSS.

## Metadados

`__root.tsx` `head()`: title "Central do Trampo — Bagunça crua vira tarefa", description, og:title/description, twitter:card. Remover placeholders "Lovable App".

## Estrutura de rotas

Substituir `src/routes/index.tsx` (é o placeholder) pela home real: workspace do Despejo. Rotas futuras (Hoje, Quadro, Stack, Memória) ficam como itens de sidebar sem navegação real por ora — botões visuais que trocam a "seção ativa" via estado local. Sem novas rotas nesta iteração; a intenção do usuário é redesenhar a tela existente.

## Componentes

Criar em `src/components/trampo/`:

- `AppShell.tsx` — flex h-screen com Sidebar + Main + Footer
- `Sidebar.tsx` — brand mark ("CENTRAL DO TRAMPO / SÁBADO · 25/07"), nav (Hoje/Quadro/Despejo/Stack/Memória) com contadores, seção Frentes com bolinhas coloridas, status "Pronto para fatiar" no rodapé
- `Workspace.tsx` — header ("Despejo — Bagunça crua vira tarefa" + botões "Ver com exemplo" e "Fatiar ⌘↵"), coluna esquerda com DumpEditor + LegendCard, coluna direita PreviewColumn
- `DumpEditor.tsx` — `<textarea>` mono grande, contador "N LINHAS DETECTADAS" no canto, atalho ⌘/Ctrl+Enter dispara fatiamento
- `LegendCard.tsx` — grid 4 colunas com as regras de parsing
- `PreviewColumn.tsx` — lista de cards fatiados (borda direita colorida por frente, badge de urgência/prazo) ou estado vazio "Aguardando fatiamento"
- `FooterBar.tsx` — Salvar/Exportar (ember), Importar JSON, indicador de status, toggle tema

## Lógica de fatiamento (`src/lib/trampo/slice.ts`)

Função pura `sliceDump(raw: string): Task[]` que quebra por linha e detecta:

- **Frente**: vocabulário ("plantão/consulta" → Medicina; "deploy/PR/API/bug" → Dev/Tech; "estudar/ler/revisar" → Estudo; "boleto/DAS/contrato/reunião" → Gestão) e marcador explícito `frente:xxx` ou `+Xxx` ou `#xxx`
- **Prazo**: regex para "hoje/amanhã/sexta", "dia N", "N/N", "às HHh"
- **Urgência**: "urgente", "pra ontem", "!urgente", "!!"
- **Bloqueio**: "esperando X", "bloqueado por X", "bloq: X"
- **Algum dia**: "quando der", "talvez", "se sobrar tempo"

Retorna `{ id, texto, frente, prazo?, urgencia?, bloqueio?, algumDia? }[]`.

## Estado

Zustand não é necessário — um `useState` no `Workspace` guarda o texto bruto e o array fatiado. `useMemo` para preview em tempo real após clicar Fatiar. Persistência opcional em `localStorage` lida dentro de `useEffect` (regra hydration).

## Exportar / Importar

- Salvar/Exportar: gera `.md` (uma linha por tarefa com metadados) via Blob download
- Importar: `<input type="file" accept=".md,.json">` que preenche o textarea

## QA final

- Rodar preview headless com Playwright, screenshot 1440×900, comparar com o protótipo escolhido
- Verificar: caret piscando, contador de linhas, botão Fatiar com glow ember, layout sidebar preservado, textarea funcional, atalho ⌘↵ dispara
- Confirmar `<html class="dark">` para tokens dark aplicarem
- Sem `text-white`/`bg-black` hardcoded — só tokens

## Fora de escopo (nesta iteração)

Rotas Hoje/Quadro/Stack/Memória funcionais, backend/Cloud, autenticação, sincronização entre dispositivos. Tudo permanece client-side como o original.