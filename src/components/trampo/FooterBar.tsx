import { useRef } from "react";

export function FooterBar({
  onExport,
  onImport,
}: {
  onExport: () => void;
  onImport: (text: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const text = await f.text();
    onImport(text);
    e.target.value = "";
  };

  return (
    <footer className="h-14 border-t border-surface-light/20 flex items-center px-8 justify-between bg-background/80">
      <div className="flex items-center gap-6">
        <button
          onClick={onExport}
          className="text-[11px] font-mono uppercase tracking-widest text-ember font-bold hover:underline"
        >
          Salvar / Exportar
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
        >
          Importar
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".md,.txt,.json"
          className="hidden"
          onChange={handleFile}
        />
      </div>
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2">
          <div className="size-2 rounded-full bg-frente-gestao/60" />
          <span className="text-[9px] font-mono text-muted-foreground/70 uppercase tracking-tighter">
            Nada fica salvo no navegador sozinho
          </span>
        </div>
      </div>
    </footer>
  );
}
