import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { entrar, salir } from "./movimiento";

type Fila = { id: string; texto: string };

// La fila sale, el hueco se cierra y al deshacer vuelve a su mismo lugar.
export function ListaDeshacer({ inicial, alBorrar }: { inicial: Fila[]; alBorrar?: (id: string) => void }) {
  const [borrados, setBorrados] = useState<string[]>([]);
  const botones = useRef(new Map<string, HTMLButtonElement>());
  const ultimo = borrados.at(-1);
  const deshacer = () => { setBorrados(b => b.slice(0, -1)); requestAnimationFrame(() => ultimo && botones.current.get(ultimo)?.focus()); };
  return (
    <div>
      <ul className="grid">
        <AnimatePresence initial={false}>
          {inicial.filter(f => !borrados.includes(f.id)).map(f => (
            <motion.li key={f.id} className="overflow-hidden" initial={{ height: 0, opacity: 0, x: -24 }}
              animate={{ height: "auto", opacity: 1, x: 0, transition: entrar }}
              exit={{ height: 0, opacity: 0, x: -24, transition: { ...salir, height: { duration: 0.18, delay: 0.06 } } }}>
              <div className="mb-2 flex items-center justify-between rounded-xl bg-white p-2 pl-4 ring-1 ring-black/10 ring-inset dark:bg-neutral-800 dark:ring-white/10">
                {f.texto}
                <button ref={el => { el ? botones.current.set(f.id, el) : botones.current.delete(f.id); }} aria-label={`Borrar ${f.texto}`}
                  onClick={() => { setBorrados(b => [...b, f.id]); alBorrar?.(f.id); }} className="rounded-md px-3 py-2 font-semibold">Borrar</button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <div role="status" className="min-h-10">
        {ultimo && <>Borrado. <button onClick={deshacer} className="px-2 py-2 font-semibold underline">Deshacer</button></>}
      </div>
    </div>
  );
}
