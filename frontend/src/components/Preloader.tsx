import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const WORD = "MATFIT";
const KEY = "matfit-intro-seen";

/** Oturum başına bir kez oynayan açılış: harfler tek tek belirir, perde yukarı kalkar */
export default function Preloader() {
  const [show, setShow] = useState(() => !sessionStorage.getItem(KEY));

  useEffect(() => {
    if (!show) return;
    sessionStorage.setItem(KEY, "1");
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => setShow(false), 2100);
    return () => {
      clearTimeout(t);
      document.documentElement.style.overflow = "";
    };
  }, [show]);

  useEffect(() => {
    if (!show) document.documentElement.style.overflow = "";
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="preloader"
          role="status"
          aria-label="Yükleniyor"
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9500,
            background: "#000",
            display: "grid",
            placeItems: "center",
            overflow: "hidden",
          }}
        >
          <Shape d="M10 10 L90 90 M90 10 L10 90 M50 4 V96" top="14%" left="22%" rotate={-140} />
          <Shape d="M15 15 H85 V85 H15 Z M28 28 H72 V72 H28 Z" top="22%" left="72%" rotate={90} />
          <Shape circle top="62%" left="76%" rotate={180} />
          <Shape d="M50 6 L94 50 L50 94 L6 50 Z M50 22 L78 50 L50 78 L22 50 Z" top="64%" left="14%" rotate={-90} />

          <motion.div
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            style={{ position: "absolute", left: "33%", top: "12%", bottom: "12%", width: 1, background: "rgba(255,255,255,.14)", transformOrigin: "top" }}
          />
          <motion.div
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            style={{ position: "absolute", right: "33%", top: "18%", bottom: "18%", width: 1, background: "rgba(255,255,255,.14)", transformOrigin: "bottom" }}
          />

          <div style={{ display: "flex", fontWeight: 700, fontSize: "clamp(2.6rem, 8vw, 5rem)", letterSpacing: "0.06em" }}>
            {WORD.split("").map((ch, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: 0.15 + i * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                {ch}
              </motion.span>
            ))}
          </div>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.7, ease: "easeInOut" }}
            style={{ position: "absolute", bottom: 48, left: "50%", width: 160, marginLeft: -80, height: 1, background: "#fff", transformOrigin: "left" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Shape({ d, circle, top, left, rotate }: { d?: string; circle?: boolean; top: string; left: string; rotate: number }) {
  return (
    <motion.svg
      viewBox="0 0 100 100"
      width="140"
      height="140"
      aria-hidden
      initial={{ rotate: 0, opacity: 0 }}
      animate={{ rotate, opacity: 0.35 }}
      transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
      style={{ position: "absolute", top, left, translate: "-50% -50%" }}
    >
      {circle ? (
        <g fill="none" stroke="#fff" strokeWidth="0.6">
          <circle cx="50" cy="50" r="44" />
          <ellipse cx="50" cy="50" rx="44" ry="18" />
          <ellipse cx="50" cy="50" rx="18" ry="44" />
        </g>
      ) : (
        <motion.path
          d={d}
          fill="none"
          stroke="#fff"
          strokeWidth="0.6"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.6, ease: "easeInOut" }}
        />
      )}
    </motion.svg>
  );
}
