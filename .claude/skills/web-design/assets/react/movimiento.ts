// Mismos valores que tokens.css, en el formato de Motion (motion/react).
// En la raíz de la app: <MotionConfig reducedMotion="user" transition={entrar}>
// Con eso, quien pide menos movimiento conserva la opacidad y pierde los desplazamientos.
import type { Transition } from "motion/react";

export const entrar: Transition = { duration: 0.22, ease: [0.22, 1, 0.36, 1] };
export const salir: Transition = { duration: 0.14, ease: [0.22, 1, 0.36, 1] };
export const superficie: Transition = { duration: 0.32, ease: [0.32, 0.72, 0, 1] };
export const resorte: Transition = { type: "spring", stiffness: 420, damping: 34 };
export const pulsar = { whileTap: { scale: 0.97 }, transition: { type: "spring", stiffness: 600, damping: 26 } } as const;
