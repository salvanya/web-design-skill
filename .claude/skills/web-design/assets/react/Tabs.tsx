import { AnimatePresence, motion } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { entrar, resorte, salir } from "./movimiento";

type Tab = { id: string; titulo: string; contenido: ReactNode };

// Indicador que viaja + contenido que entra del lado hacia donde se avanza.
export function Tabs({ tabs, etiqueta }: { tabs: Tab[]; etiqueta: string }) {
  const [[i, dir], setEstado] = useState<[number, number]>([0, 0]);
  const uid = useId(), refs = useRef<(HTMLButtonElement | null)[]>([]);
  const ir = (n: number) => setEstado(([a]) => [n, Math.sign(n - a)]);
  const tecla = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const n = (i + d + tabs.length) % tabs.length;
    ir(n); refs.current[n]?.focus();
  };
  const actual = tabs[i];
  return (
    <div>
      <div role="tablist" aria-label={etiqueta} onKeyDown={tecla} className="inline-flex rounded-xl bg-black/5 p-1 dark:bg-white/10">
        {tabs.map((t, n) => (
          <button key={t.id} ref={el => { refs.current[n] = el; }} role="tab" id={`${uid}-${t.id}`} aria-selected={n === i} aria-controls={`${uid}-panel`}
            tabIndex={n === i ? 0 : -1} onClick={() => ir(n)} className="relative rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap">
            {n === i && <motion.span layoutId={`${uid}-ind`} transition={resorte} className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-neutral-600" />}
            <span className="relative">{t.titulo}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-${actual.id}`} className="relative overflow-x-clip pt-4">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div key={actual.id} custom={dir} initial="fuera" animate="dentro" exit="sale"
            variants={{ fuera: (d: number) => ({ opacity: 0, x: d * 24 }), dentro: { opacity: 1, x: 0, transition: entrar }, sale: (d: number) => ({ opacity: 0, x: d * -24, transition: salir }) }}>
            {actual.contenido}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
