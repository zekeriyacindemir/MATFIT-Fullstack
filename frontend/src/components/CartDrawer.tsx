import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Drawer, IconButton } from "@mui/material";
import Close from "@mui/icons-material/Close";
import Add from "@mui/icons-material/Add";
import Remove from "@mui/icons-material/Remove";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api, errorMessage } from "../lib/api";
import { money } from "../lib/format";
import WireArt, { artForProduct } from "./WireArt";

export default function CartDrawer() {
  const cart = useCart();
  const { user, refresh } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const balance = user?.balance ?? 0;
  const short = user ? cart.total - balance : 0;

  const checkout = async () => {
    if (!user) {
      cart.setOpen(false);
      navigate("/login", { state: { from: "/products" } });
      return;
    }
    setBusy(true);
    try {
      await api.post("/purchases", {
        items: cart.lines.map((l) => ({ product: l.product._id, quantity: l.quantity })),
      });
      cart.clear();
      cart.setOpen(false);
      await refresh();
      toast("Siparişin alındı. Geçmiş siparişlerini panelinde görebilirsin.");
    } catch (e) {
      toast(errorMessage(e, "Satın alma tamamlanamadı."), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Drawer anchor="right" open={cart.open} onClose={() => cart.setOpen(false)} PaperProps={{ sx: { width: { xs: "100%", sm: 440 } } }}>
      <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: 28 }} data-lenis-prevent>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2 className="h3">Sepetin</h2>
          <IconButton aria-label="Sepeti kapat" onClick={() => cart.setOpen(false)}>
            <Close />
          </IconButton>
        </div>

        {cart.lines.length === 0 ? (
          <div style={{ margin: "auto", textAlign: "center" }}>
            <WireArt name="shaker" size={120} />
            <p className="h3" style={{ marginTop: 16 }}>Sepetin boş</p>
            <p className="muted">Mağazadaki ürünlere göz at.</p>
            <button
              className="btn btn--sm"
              style={{ marginTop: 16 }}
              onClick={() => {
                cart.setOpen(false);
                navigate("/products");
              }}
            >
              Mağazaya git
            </button>
          </div>
        ) : (
          <>
            <ul style={{ listStyle: "none", padding: 0, margin: "24px 0", display: "grid", gap: 12, overflowY: "auto" }}>
              {cart.lines.map((l) => (
                <li key={l.product._id} className="card" style={{ padding: 16, display: "flex", gap: 14, alignItems: "center" }}>
                  <div style={{ width: 56, height: 56, borderRadius: 12, background: "#000", display: "grid", placeItems: "center", flexShrink: 0 }}>
                    <WireArt name={artForProduct(l.product.name)} size={44} strokeWidth={1.6} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 500 }}>{l.product.name}</div>
                    <div className="muted small">{money(l.product.price)}</div>
                  </div>
                  <div className="row" style={{ gap: 4 }}>
                    <IconButton size="small" aria-label={`${l.product.name} adedini azalt`} onClick={() => cart.setQty(l.product._id, l.quantity - 1)}>
                      <Remove fontSize="small" />
                    </IconButton>
                    <span style={{ minWidth: 20, textAlign: "center" }} aria-live="polite">{l.quantity}</span>
                    <IconButton size="small" aria-label={`${l.product.name} adedini artır`} onClick={() => cart.setQty(l.product._id, l.quantity + 1)}>
                      <Add fontSize="small" />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>

            <div style={{ marginTop: "auto", display: "grid", gap: 10 }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="muted">Toplam</span>
                <span className="h3">{money(cart.total)}</span>
              </div>
              {user && (
                <div className="row small" style={{ justifyContent: "space-between" }}>
                  <span className="muted">Bakiyen</span>
                  <span>{money(balance)}</span>
                </div>
              )}
              {short > 0 && (
                <p className="small" style={{ color: "var(--signal)", margin: 0 }}>
                  Bakiyen {money(short)} yetersiz. Bakiye yüklemesi salon yönetimi tarafından yapılır.
                </p>
              )}
              <button className="btn btn--block" onClick={checkout} disabled={busy || short > 0}>
                {busy ? "Satın alınıyor…" : user ? "Satın al" : "Satın almak için giriş yap"}
              </button>
              <button className="btn btn--ghost btn--block btn--sm" onClick={cart.clear}>
                Sepeti boşalt
              </button>
            </div>
          </>
        )}
      </div>
    </Drawer>
  );
}
