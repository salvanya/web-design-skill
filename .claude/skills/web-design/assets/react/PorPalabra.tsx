import { motion } from "motion/react";

// Sirve para texto que llega por partes: las palabras ya mostradas no se vuelven a animar.
export function PorPalabra({ texto, className }: { texto: string; className?: string }) {
  return (
    <p className={className}>
      <span className="sr-only">{texto}</span>
      <span aria-hidden="true">
        {texto.trim().split(/\s+/).map((p, i) => (
          <span key={i}><motion.span className="inline-block" initial={{ opacity: 0, y: 5, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.42, delay: Math.min(i * 0.04, 0.7), ease: [0.22, 1, 0.36, 1] }}>{p}</motion.span>{" "}</span>
        ))}
      </span>
    </p>
  );
}
