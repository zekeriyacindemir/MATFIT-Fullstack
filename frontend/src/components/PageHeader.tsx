import type { ReactNode } from "react";
import { motion } from "motion/react";

/** İç sayfaların ortak başlığı: büyük başlık + açıklama + sağda isteğe bağlı aksiyon */
export default function PageHeader({ title, text, aside }: { title: string; text?: string; aside?: ReactNode }) {
  return (
    <header style={{ marginBottom: "clamp(36px, 6vw, 64px)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap" }}>
        <div>
          <h1 className="h1" style={{ overflow: "hidden", paddingBottom: 6 }}>
            <motion.span
              style={{ display: "inline-block" }}
              initial={{ y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {title}
            </motion.span>
          </h1>
          {text && <p className="lead" style={{ marginTop: 16 }}>{text}</p>}
        </div>
        {aside}
      </div>
      <motion.hr
        className="divider"
        style={{ marginTop: 32, transformOrigin: "left" }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      />
    </header>
  );
}
