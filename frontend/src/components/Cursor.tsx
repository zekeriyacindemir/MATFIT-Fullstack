import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useVelocity } from "motion/react";

const INTERACTIVE = 'a, button, [role="button"], [role="option"], label[for], select, summary, .chip, [data-cursor="hover"]';
const TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea, [contenteditable="true"]';

/**
 * Logodaki halteri taklit eden imleç: kırmızı nokta tam fare konumunda,
 * halter onu yumuşakça takip eder ve hızlanınca yana yatar.
 * Bağlantı üzerinde halter dikleşip büyür, yazı alanında ince çizgiye döner.
 * Dokunmatik cihazlarda devre dışı.
 */
export default function Cursor() {
  const [enabled] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const bx = useSpring(x, { stiffness: 900, damping: 45, mass: 0.4 });
  const by = useSpring(y, { stiffness: 900, damping: 45, mass: 0.4 });
  const vx = useVelocity(x);
  const tilt = useSpring(useTransform(vx, [-2500, 0, 2500], [-28, 0, 28], { clamp: true }), { stiffness: 200, damping: 20 });
  const bellRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-cursor");
    const els = () => [bellRef.current!, coreRef.current!];
    const toggle = (cls: string, on: boolean) => els().forEach((el) => el.classList.toggle(cls, on));
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      toggle("is-hidden", false);
    };
    const over = (e: PointerEvent) => {
      const t = e.target as Element | null;
      const hover = !!t?.closest(INTERACTIVE);
      toggle("is-hover", hover);
      toggle("is-text", !hover && !!t?.closest(TEXT));
    };
    const down = () => toggle("is-down", true);
    const up = () => toggle("is-down", false);
    const leave = () => toggle("is-hidden", true);

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  return (
    <>
      <motion.div ref={bellRef} className="cursor-bell is-hidden" style={{ x: bx, y: by }} aria-hidden>
        <motion.div className="cursor-bell__tilt" style={{ rotate: tilt }}>
          <svg className="cursor-bell__svg" viewBox="0 0 64 64" fill="none">
            <g stroke="#fff" strokeWidth="4" strokeLinecap="round">
              <path className="plate plate--l" d="M12 22v20M20 16v32" />
              <path className="plate plate--r" d="M44 16v32M52 22v20" />
              <path d="M20 32h24" />
            </g>
          </svg>
          <span className="cursor-bell__beam" />
        </motion.div>
      </motion.div>
      <motion.div ref={coreRef} className="cursor-core is-hidden" style={{ x, y }} aria-hidden />
    </>
  );
}
