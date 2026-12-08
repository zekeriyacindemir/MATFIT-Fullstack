import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import NetworkCanvas from "./NetworkCanvas";
import WireArt, { type ArtName } from "./WireArt";

/** Giriş ve kayıt sayfalarının ortak iki sütunlu düzeni */
export default function AuthShell({
  title,
  text,
  art,
  children,
  footer,
}: {
  title: string;
  text: string;
  art: ArtName;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="auth">
      <aside className="auth__visual" aria-hidden>
        <NetworkCanvas density={0.7} />
        <div className="auth__art">
          <WireArt name={art} size="100%" strokeWidth={0.9} delay={0.5} />
        </div>
        <div className="auth__word">MATFIT</div>
      </aside>
      <section className="auth__panel">
        <motion.div
          style={{ width: "100%", maxWidth: 420 }}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="h1" style={{ fontSize: "clamp(2.4rem, 5vw, 3.6rem)" }}>{title}</h1>
          <p className="muted" style={{ margin: "12px 0 32px" }}>{text}</p>
          {children}
          <p className="muted" style={{ marginTop: 28, textAlign: "center" }}>{footer}</p>
          <p style={{ textAlign: "center", marginTop: 8 }}>
            <Link to="/" className="footer-link small">Anasayfaya dön</Link>
          </p>
        </motion.div>
      </section>
    </div>
  );
}
