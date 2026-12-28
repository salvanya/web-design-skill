import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

// Escribe directo en el DOM: contar no provoca un render por cuadro.
export function Contador({ valor, locale = "es-AR", className = "" }: { valor: number; locale?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null), mv = useMotionValue(valor), calmo = useReducedMotion();
  const fmt = (n: number) => new Intl.NumberFormat(locale).format(Math.round(n));
  useMotionValueEvent(mv, "change", v => { if (ref.current) ref.current.textContent = fmt(v); });
  useEffect(() => {
    if (calmo) { mv.set(valor); return; }
    const a = animate(mv, valor, { duration: 0.7, ease: [0.22, 1, 0.36, 1] });
    return () => a.stop();
  }, [valor, calmo, mv]);
  const inicial = useRef(fmt(valor));
  return <span className={`tabular-nums ${className}`}><span ref={ref} aria-hidden="true">{inicial.current}</span><span className="sr-only">{fmt(valor)}</span></span>;
}
