import { Link } from "react-router-dom";
import Magnetic from "./Magnetic";
import { useAuth } from "../context/AuthContext";

export default function Footer() {
  const { user } = useAuth();
  return (
    <footer style={{ borderTop: "1px solid var(--line)", paddingTop: 72, paddingBottom: 32, overflow: "hidden" }}>
      <div className="container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 32, flexWrap: "wrap" }}>
          <div>
            <p className="h2" style={{ maxWidth: "14ch" }}>
              {user ? "Bugünkü antrenmanın seni bekliyor." : "İlk antrenmanın bir tık uzakta."}
            </p>
          </div>
          <Magnetic>
            <Link to={user ? "/dashboard" : "/register"} className="btn">
              {user ? "Panelime git" : "Hemen üye ol"}
            </Link>
          </Magnetic>
        </div>

        <div className="footer-grid">
          <nav aria-label="Alt menü" className="stack" style={{ gap: 8 }}>
            <span className="muted small">Keşfet</span>
            <Link to="/trainers" className="footer-link">Antrenörler</Link>
            <Link to="/membership" className="footer-link">Üyelik paketleri</Link>
            <Link to="/products" className="footer-link">Mağaza</Link>
            <Link to="/about" className="footer-link">Hakkında</Link>
          </nav>
          <nav aria-label="Hesap" className="stack" style={{ gap: 8 }}>
            <span className="muted small">Hesap</span>
            {user ? (
              <>
                <Link to="/dashboard" className="footer-link">Panel</Link>
                <Link to="/profile" className="footer-link">Profilim</Link>
              </>
            ) : (
              <>
                <Link to="/login" className="footer-link">Giriş yap</Link>
                <Link to="/register" className="footer-link">Üye ol</Link>
              </>
            )}
          </nav>
        </div>

        <div aria-hidden className="footer-word">MATFIT</div>
        <div className="row muted small" style={{ justifyContent: "space-between" }}>
          <span>© {new Date().getFullYear()} MatFit</span>
          <span>Güç, kondisyon ve sağlıklı yaşam</span>
        </div>
      </div>
    </footer>
  );
}
