import { useEffect, useRef, useState } from "react";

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
  const [focused, setFocused] = useState(false);
  const lines = value.split("\n").filter((l) => l.trim().length > 0).length;
  const chars = value.length;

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
    <div
      className={`group relative flex-1 min-h-[280px] bg-surface/20 border transition-all duration-300 ease-out ${
        focused
          ? "border-ember/50 shadow-[0_0_0_1px_var(--ember),0_20px_60px_-20px_color-mix(in_oklab,var(--ember)_40%,transparent)]"
          : "border-border hover:border-surface-light/50"
      }`}
    >
      {/* Corner brackets */}
      <span
        className={`absolute top-0 left-0 w-3 h-3 border-t border-l transition-colors ${focused ? "border-ember" : "border-surface-light/40"}`}
      />
      <span
        className={`absolute top-0 right-0 w-3 h-3 border-t border-r transition-colors ${focused ? "border-ember" : "border-surface-light/40"}`}
      />
      <span
        className={`absolute bottom-0 left-0 w-3 h-3 border-b border-l transition-colors ${focused ? "border-ember" : "border-surface-light/40"}`}
      />
      <span
        className={`absolute bottom-0 right-0 w-3 h-3 border-b border-r transition-colors ${focused ? "border-ember" : "border-surface-light/40"}`}
      />

      {/* Header strip */}
      <div className="flex items-center justify-between px-6 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <span
            className={`size-1 rounded-full transition-all duration-300 ${focused ? "bg-ember animate-status" : "bg-surface-light/60"}`}
          />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            input.raw
          </span>
        </div>
        <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {chars} chars
        </div>
      </div>

      <textarea
        ref={ref}
        aria-label="Despejo de texto cru"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        spellCheck={false}
        placeholder={`plantão sábado, trocar com o Rafael URGENTE\nesperando o Marcelo mandar o contrato\npagar o DAS até 20/08\n...`}
        className="w-full min-h-[220px] px-6 pb-10 bg-transparent resize-none outline-none font-mono text-[14px] leading-[1.7] text-foreground placeholder:text-muted-foreground/80 caret-ember"
      />

      <div className="absolute bottom-3 right-6 flex items-center gap-3 pointer-events-none">
        <span
          className={`font-mono text-[10px] uppercase tracking-[0.2em] transition-colors ${lines > 0 ? "text-ember" : "text-muted-foreground"}`}
        >
          {String(lines).padStart(2, "0")} linha{lines === 1 ? "" : "s"}
        </span>
        <span
          className={`w-1.5 h-3 transition-colors ${focused ? "bg-ember animate-blink" : "bg-transparent"}`}
        />
      </div>
    </div>
  );
}
