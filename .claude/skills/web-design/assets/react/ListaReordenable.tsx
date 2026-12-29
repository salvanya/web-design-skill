import { Reorder, useDragControls } from "motion/react";
import { useState, type KeyboardEvent } from "react";
import { resorte } from "./movimiento";

type Tarea = { id: string; texto: string };
type Props = { tareas: Tarea[]; alCambiar: (t: Tarea[]) => void };

// Arrastre con hueco que se abre, más flechas del teclado sobre la manija.
export function ListaReordenable({ tareas, alCambiar }: Props) {
  const [aviso, setAviso] = useState("");
  const mover = (id: string, d: number) => {
    const de = tareas.findIndex(t => t.id === id), a = de + d;
    if (a < 0 || a >= tareas.length) return;
    const copia = [...tareas]; copia.splice(a, 0, ...copia.splice(de, 1));
    alCambiar(copia); setAviso(`${tareas[de].texto}: posición ${a + 1} de ${tareas.length}`);
  };
  return (
    <>
      <Reorder.Group axis="y" values={tareas} onReorder={alCambiar} className="grid gap-2">
        {tareas.map(t => <Fila key={t.id} tarea={t} mover={mover} />)}
      </Reorder.Group>
      <span role="status" className="sr-only">{aviso}</span>
    </>
  );
}

function Fila({ tarea, mover }: { tarea: Tarea; mover: (id: string, d: number) => void }) {
  const control = useDragControls();
  const tecla = (e: KeyboardEvent) => {
    const d = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
    if (d) { e.preventDefault(); mover(tarea.id, d); }
  };
  return (
    <Reorder.Item value={tarea} dragListener={false} dragControls={control} transition={resorte}
      whileDrag={{ scale: 1.02, boxShadow: "0 12px 24px rgb(20 40 36 / 0.16)" }}
      className="flex items-center gap-2 rounded-xl bg-white p-2 ring-1 ring-black/10 select-none dark:bg-neutral-800 dark:ring-white/10">
      <button aria-label={`Mover ${tarea.texto}`} onPointerDown={e => control.start(e)} onKeyDown={tecla} className="size-9 cursor-grab touch-none text-neutral-600 dark:text-neutral-400">⠿</button>
      {tarea.texto}
    </Reorder.Item>
  );
}
