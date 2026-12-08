import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Avatar, Badge, IconButton, Tooltip } from "@mui/material";
import ShoppingBagOutlined from "@mui/icons-material/ShoppingBagOutlined";
import Logo from "./Logo";
import Magnetic from "./Magnetic";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { avatarSrc } from "../lib/format";

const PUBLIC_LINKS = [
  { to: "/", label: "Anasayfa" },
  { to: "/trainers", label: "Antrenörler" },
  { to: "/membership", label: "Üyelik" },
  { to: "/products", label: "Mağaza" },
  { to: "/about", label: "Hakkında" },
];

export default function Navbar() {
  const { user, logout, avatarVersion } = useAuth();
  const cart = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();

  // Aşağı kaydırınca gizle, yukarı kaydırınca göster
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 160 && !menuOpen);
  });

  useEffect(() => setMenuOpen(false), [location.pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const links = user
    ? [
        ...PUBLIC_LINKS.slice(1),
        { to: "/dashboard", label: "Panel" },
        ...(user.role === "admin" ? [{ to: "/admin", label: "Yönetim" }] : []),
      ]
    : PUBLIC_LINKS;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      <motion.header
        animate={{ y: hidden ? -120 : 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: "fixed", top: 20, left: 0, right: 0, zIndex: 1200, pointerEvents: "none" }}
      >
        <nav
          aria-label="Ana menü"
          className="container"
          style={{
            pointerEvents: "auto",
            height: 64,
            background: "rgba(255,255,255,0.94)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)",
            color: "#000",
            borderRadius: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 10px 0 18px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.35)",
          }}
        >
          <Link to="/" aria-label="MatFit anasayfa" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <Logo size={32} />
            <span style={{ fontWeight: 700, fontSize: 22, letterSpacing: "-0.02em" }}>MatFit</span>
          </Link>

          <div className="nav-desktop" style={{ alignItems: "center", gap: 4 }}>
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === "/"} className="nav-link">
                {l.label}
              </NavLink>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Tooltip title="Sepet">
              <IconButton aria-label={`Sepet, ${cart.count} ürün`} onClick={() => cart.setOpen(true)} sx={{ color: "#000" }}>
                <Badge badgeContent={cart.count} sx={{ "& .MuiBadge-badge": { bgcolor: "#000", color: "#fff" } }}>
                  <ShoppingBagOutlined />
                </Badge>
              </IconButton>
            </Tooltip>

            {user ? (
              <div className="nav-desktop" style={{ alignItems: "center", gap: 6 }}>
                <Tooltip title="Profilim">
                  <IconButton component={Link} to="/profile" aria-label="Profilim" sx={{ p: 0.5 }}>
                    <Avatar src={avatarSrc(user.profilePic, avatarVersion)} sx={{ width: 36, height: 36, bgcolor: "#000", color: "#fff", fontSize: 16 }}>
                      {user.username?.[0]?.toLocaleUpperCase("tr-TR")}
                    </Avatar>
                  </IconButton>
                </Tooltip>
                <button className="btn btn--dark btn--sm" onClick={handleLogout}>
                  Çıkış yap
                </button>
              </div>
            ) : (
              <div className="nav-desktop" style={{ alignItems: "center", gap: 6 }}>
                <Link to="/login" className="nav-link">
                  Giriş yap
                </Link>
                <Magnetic>
                  <Link to="/register" className="btn btn--dark btn--sm">
                    Üye ol
                  </Link>
                </Magnetic>
              </div>
            )}

            <button
              className="nav-burger"
              aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span style={{ transform: menuOpen ? "translateY(4px) rotate(45deg)" : "none" }} />
              <span style={{ transform: menuOpen ? "translateY(-4px) rotate(-45deg)" : "none" }} />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menü"
            initial={{ clipPath: "circle(0% at 100% 0%)" }}
            animate={{ clipPath: "circle(150% at 100% 0%)" }}
            exit={{ clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            style={{ position: "fixed", inset: 0, zIndex: 1150, background: "#000", padding: "120px 28px 40px", display: "flex", flexDirection: "column" }}
          >
            <nav aria-label="Mobil menü" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {[...links, ...(user ? [{ to: "/profile", label: "Profilim" }] : [{ to: "/login", label: "Giriş yap" }, { to: "/register", label: "Üye ol" }])].map((l, i) => (
                <motion.div
                  key={l.to}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <NavLink to={l.to} end={l.to === "/"} className="mobile-link">
                    {l.label}
                  </NavLink>
                </motion.div>
              ))}
            </nav>
            {user && (
              <button className="btn btn--ghost" style={{ marginTop: "auto" }} onClick={handleLogout}>
                Çıkış yap
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
