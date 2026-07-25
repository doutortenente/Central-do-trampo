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
    <footer className="h-11 border-t border-border flex items-center px-6 justify-between bg-background/90 backdrop-blur flex-shrink-0">
      <div className="flex items-center gap-5">
        <button
          onClick={onExport}
          className="group flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-ember hover:text-ember-glow transition-colors"
        >
          <span className="size-1 bg-ember rounded-full group-hover:scale-150 transition-transform" />
          Exportar
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          className="text-[10px] font-mono uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors"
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
      <div className="flex items-center gap-2">
        <div className="size-1 rounded-full bg-frente-gestao/60 animate-status" />
        <span className="text-[9px] font-mono text-muted-foreground/60 uppercase tracking-[0.2em]">
          Local · nada sai daqui
        </span>
      </div>
    </footer>
  );
}
