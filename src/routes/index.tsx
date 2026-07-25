import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/components/trampo/Workspace";
import { EstadoProvider } from "@/lib/trampo/estado";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Central do Trampo — Bagunça crua vira tarefa" },
      {
        name: "description",
        content:
          "Despeja tudo do jeito que sai da cabeça e o Central fatia em tarefas com frente, prazo, urgência e bloqueio.",
      },
      { property: "og:title", content: "Central do Trampo" },
      {
        property: "og:description",
        content: "Bagunça crua vira tarefa. Local, rápido, sem cadastro.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <EstadoProvider>
      <Workspace />
    </EstadoProvider>
  );
}
