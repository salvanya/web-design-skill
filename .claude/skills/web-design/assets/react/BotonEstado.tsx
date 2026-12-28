import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { entrar, pulsar, salir } from "./movimiento";

type Estado = "listo" | "espera" | "hecho" | "error";
type Props = { accion: () => Promise<unknown>; textos: Record<Estado, string> };

// Un texto invisible con el más largo de los cuatro reserva el ancho: el botón no salta.
export function BotonEstado({ accion, textos }: Props) {
  const [estado, setEstado] = useState<Estado>("listo");
  const correr = async () => {
    if (estado === "espera") return;
    const t = setTimeout(() => setEstado("espera"), 150); // si responde antes, el spinner solo molestaría
    try { await accion(); clearTimeout(t); setEstado("hecho"); setTimeout(() => setEstado("listo"), 1800); }
    catch { clearTimeout(t); setEstado("error"); }
  };
  return (
    <motion.button {...pulsar} onClick={correr} aria-busy={estado === "espera"} className="relative inline-grid cursor-pointer place-items-center rounded-lg bg-teal-800 px-5 py-3 font-semibold whitespace-nowrap text-white">
      <span aria-hidden="true" className="invisible grid">{Object.values(textos).map(t => <span key={t} className="col-start-1 row-start-1">{t}</span>)}</span>
      <span role="status" className="absolute inset-0 grid place-items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={estado} initial={{ opacity: 0, y: 6, filter: "blur(3px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: entrar }} exit={{ opacity: 0, y: -6, filter: "blur(3px)", transition: salir }}>
            {textos[estado]}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.button>
  );
}
