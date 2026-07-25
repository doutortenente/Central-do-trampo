import { useEffect, useRef } from "react";

export function DumpEditor({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const lines = value.split("\n").filter((l) => l.trim().length > 0).length;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        onSubmit();
      }
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [onSubmit]);

  return (
    <div className="relative flex-1 bg-surface/10 border border-surface-light/10 p-6 animate-in-up min-h-[280px]">
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        placeholder="Despeja a bagunça aqui..."
        className="w-full h-full min-h-[240px] bg-transparent resize-none outline-none font-mono text-base leading-relaxed text-foreground/90 placeholder:text-foreground/20"
      />
      <div className="absolute bottom-4 right-6 font-mono text-[10px] text-muted-foreground uppercase tracking-widest pointer-events-none">
        {lines} linha{lines === 1 ? "" : "s"} detectada{lines === 1 ? "" : "s"}
      </div>
    </div>
  );
}
