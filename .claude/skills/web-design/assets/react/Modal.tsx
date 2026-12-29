import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { entrar, salir } from "./movimiento";

// <dialog> nativo (foco, Escape, capa superior) + salida animada antes de desmontar.
// Si el proyecto ya usa Radix o shadcn, conviene su Dialog y copiar solo tiempos y escala.
type Props = { abierto: boolean; alCerrar: () => void; titulo: string; children: ReactNode };

export function Modal(p: Props) {
  return <AnimatePresence>{p.abierto && <Contenido {...p} />}</AnimatePresence>;
}

function Contenido({ alCerrar, titulo, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!, antes = document.activeElement as HTMLElement | null;
    if (!d.open) d.showModal();
    return () => { d.close(); antes?.focus({ preventScroll: true }); };
  }, []);
  return (
    <motion.dialog ref={ref} aria-label={titulo} onCancel={e => { e.preventDefault(); alCerrar(); }}
      onClick={e => e.target === e.currentTarget && alCerrar()}
      initial={{ opacity: 0 }} animate={{ opacity: 1, transition: entrar }} exit={{ opacity: 0, transition: salir }}
      className="fixed inset-0 m-0 grid h-dvh max-h-none w-screen max-w-none place-items-center bg-black/45 dark:bg-black/60 p-4 backdrop:bg-transparent">
      <motion.div initial={{ scale: 0.96, y: 8 }} animate={{ scale: 1, y: 0, transition: entrar }} exit={{ scale: 0.97, y: 4, transition: salir }}
        className="w-full max-w-md rounded-2xl bg-white p-6 text-neutral-900 shadow-2xl dark:bg-neutral-800 dark:text-neutral-100 dark:ring-1 dark:ring-white/10">
        <h2 className="text-lg font-semibold">{titulo}</h2>
        {children}
      </motion.div>
    </motion.dialog>
  );
}
