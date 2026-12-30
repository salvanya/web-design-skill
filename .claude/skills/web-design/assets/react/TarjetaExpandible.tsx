import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { superficie } from "./movimiento";

type Item = { id: string; titulo: string; imagen: string; texto: string };

// Elemento compartido: imagen y título viajan de la grilla al detalle.
export function TarjetasExpandibles({ items }: { items: Item[] }) {
  const [abierto, setAbierto] = useState<Item | null>(null);
  const uid = useId(), origen = useRef<HTMLButtonElement | null>(null), cerrarRef = useRef<HTMLButtonElement>(null);
  const cerrar = () => { setAbierto(null); origen.current?.focus({ preventScroll: true }); };
  useEffect(() => {
    if (!abierto) return;
    cerrarRef.current?.focus({ preventScroll: true });
    const esc = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [abierto]);
  return (
    <div className="relative">
      <div inert={!!abierto} className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-4">
        {items.map(it => (
          <button key={it.id} onClick={e => { origen.current = e.currentTarget; setAbierto(it); }} className="cursor-pointer text-left">
            <motion.img layoutId={`${uid}-img-${it.id}`} transition={superficie} src={it.imagen} alt="" width={400} height={300} style={{ borderRadius: 12 }} className="aspect-4/3 w-full object-cover" />
            <motion.h3 layoutId={`${uid}-t-${it.id}`} layout="position" transition={superficie} className="mt-2 w-fit font-semibold">{it.titulo}</motion.h3>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {abierto && (
          <motion.article key={abierto.id} aria-label={abierto.titulo} className="absolute inset-0 isolate z-10 grid content-start gap-4">
            <motion.div aria-hidden="true" className="absolute inset-0 -z-10 bg-white dark:bg-neutral-900" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.img layoutId={`${uid}-img-${abierto.id}`} transition={superficie} src={abierto.imagen} alt="" width={800} height={450} style={{ borderRadius: 16 }} className="aspect-video w-full object-cover" />
            <motion.h3 layoutId={`${uid}-t-${abierto.id}`} layout="position" transition={superficie} className="w-fit text-2xl font-semibold">{abierto.titulo}</motion.h3>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.12 } }} exit={{ opacity: 0, transition: { duration: 0.08 } }}>
              <p className="max-w-prose">{abierto.texto}</p>
              <button ref={cerrarRef} onClick={cerrar} className="mt-4 rounded-lg px-[calc(0.5rem_+_(1lh_-_1cap)/2)] py-2 font-semibold ring-1 ring-black/15 dark:ring-white/20">Volver</button>
            </motion.div>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  );
}
