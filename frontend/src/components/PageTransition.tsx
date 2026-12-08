import { motion } from "motion/react";
import type { ReactNode } from "react";

const ease = [0.76, 0, 0.24, 1] as const;

/** Sayfa değişiminde koyu perde aşağıdan kapanır, yukarı açılır */
export default function PageTransition({ children }: { children: ReactNode }) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.35, ease: [0.22, 1, 0.36, 1] } }}
        exit={{ opacity: 0, transition: { duration: 0.25 } }}
      >
        {children}
      </motion.div>
      <motion.div
        aria-hidden
        className="curtain"
        initial={{ scaleY: 1, transformOrigin: "top" }}
        animate={{ scaleY: 0, transformOrigin: "top", transition: { duration: 0.55, ease } }}
        exit={{ scaleY: 1, transformOrigin: "bottom", transition: { duration: 0.45, ease } }}
      >
        <span>MATFIT</span>
      </motion.div>
    </>
  );
}
