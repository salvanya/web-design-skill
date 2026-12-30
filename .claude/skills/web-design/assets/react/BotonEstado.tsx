import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { entrar, pulsar, salir } from "./movimiento";

type Estado = "listo" | "espera" | "hecho" | "error";
type Props = { accion: () => Promise<unknown>; textos: Record<Estado, string> };

const Tilde = ({ dibujar = false }: { dibujar?: boolean }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-none stroke-current stroke-[2.4]" strokeLinecap="round" strokeLinejoin="round">
    <motion.path d="M3 8.5l3.5 3.5 6.5-7.5" initial={dibujar ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ ...entrar, duration: 0.3, delay: 0.1 }} />
  </svg>
);

// Un texto invisible con el más largo de los cuatro reserva el ancho: el botón no salta.
export function BotonEstado({ accion, textos }: Props) {
  const [estado, setEstado] = useState<Estado>("listo");
  const calmo = useReducedMotion();
  const correr = async () => {
    if (estado === "espera") return;
    const t = setTimeout(() => setEstado("espera"), 150); // si responde antes, el spinner solo molestaría
    try { await accion(); clearTimeout(t); setEstado("hecho"); setTimeout(() => setEstado("listo"), 1800); }
    catch { clearTimeout(t); setEstado("error"); }
  };
  return (
    <motion.button {...pulsar} onClick={correr} aria-busy={estado === "espera"} className="relative inline-grid cursor-pointer place-items-center rounded-lg bg-teal-800 px-[calc(0.75rem_+_(1lh_-_1cap)/2)] py-3 font-semibold whitespace-nowrap text-white dark:bg-teal-300 dark:text-teal-950">
      <span aria-hidden="true" className="invisible grid">{Object.values(textos).map(t => <span key={t} className="col-start-1 row-start-1">{t}</span>)}<span className="col-start-1 row-start-1 inline-flex items-center gap-2"><Tilde />{textos.hecho}</span></span>
      {estado === "hecho" && !calmo && <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] text-green-800 dark:text-green-400" initial={{ boxShadow: "0 0 0 0px currentColor", opacity: 0.6 }} animate={{ boxShadow: "0 0 0 10px currentColor", opacity: 0 }} transition={{ ...entrar, duration: 0.62, delay: 0.12 }} />}
      <span role="status" className="absolute inset-0 grid place-items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={estado} className="inline-flex items-center gap-2" initial={{ opacity: 0, y: 6, filter: "blur(3px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: entrar }} exit={{ opacity: 0, y: -6, filter: "blur(3px)", transition: salir }}>
            {estado === "hecho" && <Tilde dibujar={!calmo} />}{textos[estado]}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.button>
  );
}
