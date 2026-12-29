import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { superficie } from "./movimiento";

// Hoja inferior: resistencia hacia arriba, cierre por distancia o por velocidad.
export function Hoja({ abierta, alCerrar, titulo, children }: { abierta: boolean; alCerrar: () => void; titulo: string; children: ReactNode }) {
  return <AnimatePresence>{abierta && <Panel alCerrar={alCerrar} titulo={titulo}>{children}</Panel>}</AnimatePresence>;
}

function Panel({ alCerrar, titulo, children }: { alCerrar: () => void; titulo: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!, antes = document.activeElement as HTMLElement | null; if (!d.open) d.showModal(); return () => { d.close(); antes?.focus({ preventScroll: true }); }; }, []);
  const soltar = (_: unknown, i: PanInfo) => { if (i.offset.y + i.velocity.y * 0.15 > 140) alCerrar(); };
  return (
    <motion.dialog ref={ref} aria-label={titulo} onCancel={e => { e.preventDefault(); alCerrar(); }} onClick={e => e.target === e.currentTarget && alCerrar()}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 m-0 flex h-dvh max-h-none w-screen max-w-none items-end overflow-hidden bg-black/40 dark:bg-black/60 backdrop:bg-transparent">
      <motion.div drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.12, bottom: 1 }} dragTransition={{ bounceStiffness: 500, bounceDamping: 42 }} onDragEnd={soltar}
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={superficie}
        className="-mb-24 w-full cursor-grab touch-none rounded-t-3xl bg-white p-6 pb-30 text-neutral-900 shadow-2xl dark:bg-neutral-800 dark:text-neutral-100">
        <div aria-hidden="true" className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-neutral-300 dark:bg-neutral-600" />
        <h2 className="text-lg font-semibold">{titulo}</h2>
        {children}
      </motion.div>
    </motion.dialog>
  );
}
