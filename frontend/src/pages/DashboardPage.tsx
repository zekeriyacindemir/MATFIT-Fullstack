import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import PageHeader from "../components/PageHeader";
import WireArt from "../components/WireArt";
import { api, errorMessage } from "../lib/api";
import { date, dateTime, money } from "../lib/format";
import type { Membership, Purchase, Reservation } from "../lib/types";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const STATUS: Record<Reservation["status"], string> = { pending: "Onay bekliyor", confirmed: "Onaylandı", cancelled: "İptal edildi" };

export default function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [motivation, setMotivation] = useState("");
  const [membership, setMembership] = useState<{ active: Membership | null; daysLeft: number } | null>(null);
  const [reservations, setReservations] = useState<Reservation[] | null>(null);
  const [purchases, setPurchases] = useState<Purchase[] | null>(null);

  const load = useCallback(() => {
    api.get("/motivation/today").then((r) => setMotivation(r.data?.message || "")).catch(() => {});
    api.get("/membership/my").then((r) => setMembership(r.data)).catch(() => setMembership({ active: null, daysLeft: 0 }));
    api.get("/reservations/my").then((r) => setReservations(r.data)).catch(() => setReservations([]));
    api.get("/purchases/my").then((r) => setPurchases(r.data)).catch(() => setPurchases([]));
  }, []);

  useEffect(load, [load]);

  const cancelReservation = async (id: string) => {
    try {
      await api.put(`/reservations/${id}`, { status: "cancelled" });
      setReservations((list) => list?.map((r) => (r._id === id ? { ...r, status: "cancelled" } : r)) ?? null);
      toast("Randevun iptal edildi.");
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  };

  const upcoming = (reservations ?? []).filter((r) => r.status !== "cancelled" && new Date(r.date) > new Date());
  const active = membership?.active;
  const total = active ? Math.max(1, Math.round((new Date(active.endDate).getTime() - new Date(active.startDate).getTime()) / 86400000)) : 1;
  const pct = active ? Math.min(1, (membership?.daysLeft ?? 0) / total) : 0;

  return (
    <div className="page container">
      <PageHeader title={`Merhaba, ${user?.username}`} text={motivation || "Bugün de harika bir antrenman seni bekliyor."} />

      <div className="bento">
        <Tile className="bento__member" delay={0}>
          <span className="muted small">Üyelik</span>
          {membership === null ? (
            <div className="skeleton" style={{ height: 120, marginTop: 12 }} />
          ) : active ? (
            <div className="row" style={{ gap: 24, marginTop: 12, flexWrap: "nowrap" }}>
              <Ring pct={pct} label={`${membership.daysLeft}`} />
              <div>
                <div className="h3">{active.packageId?.name ?? "Aktif üyelik"}</div>
                <p className="muted" style={{ margin: "6px 0 0" }}>{membership.daysLeft} gün kaldı · {date(active.endDate)} tarihinde bitiyor</p>
              </div>
            </div>
          ) : (
            <div style={{ marginTop: 12 }}>
              <div className="h3">Aktif üyeliğin yok</div>
              <p className="muted" style={{ margin: "6px 0 16px" }}>Bir paket seçerek salonu kullanmaya başla.</p>
              <Link to="/membership" className="btn btn--sm">Paketleri gör</Link>
            </div>
          )}
        </Tile>

        <Tile className="bento__balance" delay={0.08}>
          <span className="muted small">Bakiye</span>
          <div className="price" style={{ marginTop: 10 }}>{money(user?.balance)}</div>
          <p className="muted small" style={{ margin: 0 }}>Bakiye yüklemesi salon yönetimi tarafından yapılır.</p>
        </Tile>

        <Tile className="bento__links" delay={0.16}>
          <span className="muted small">Kısayollar</span>
          <nav className="stack" style={{ marginTop: 8 }} aria-label="Kısayollar">
            {[
              { to: "/trainers", label: "Randevu al" },
              { to: "/products", label: "Mağaza" },
              { to: "/profile", label: "Profilimi düzenle" },
            ].map((l) => (
              <Link key={l.to} to={l.to} className="quick-link">
                {l.label}
                <span aria-hidden>↗</span>
              </Link>
            ))}
          </nav>
        </Tile>

        <Tile className="bento__res" delay={0.24}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h2 className="h3">Randevularım</h2>
            <Link to="/trainers" className="btn btn--ghost btn--sm">Yeni randevu</Link>
          </div>
          {reservations === null ? (
            <div className="skeleton" style={{ height: 120, marginTop: 16 }} />
          ) : reservations.length === 0 ? (
            <div className="row" style={{ marginTop: 16, gap: 16 }}>
              <WireArt name="kettlebell" size={72} />
              <p className="muted" style={{ margin: 0 }}>Henüz randevun yok. Bir antrenör seç ve ilk randevunu al.</p>
            </div>
          ) : (
            <ul className="list">
              {reservations.slice(0, 6).map((r) => {
                const future = new Date(r.date) > new Date();
                return (
                  <li key={r._id}>
                    <div>
                      <div>{r.trainerId?.name ?? "Antrenör"}</div>
                      <div className="muted small">{dateTime(r.date)} · {STATUS[r.status]}</div>
                    </div>
                    {future && r.status !== "cancelled" && (
                      <button className="btn btn--ghost btn--sm" onClick={() => cancelReservation(r._id)}>İptal et</button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {upcoming.length > 0 && <p className="muted small" style={{ margin: "12px 0 0" }}>{upcoming.length} yaklaşan randevun var.</p>}
        </Tile>

        <Tile className="bento__orders" delay={0.32}>
          <h2 className="h3">Siparişlerim</h2>
          {purchases === null ? (
            <div className="skeleton" style={{ height: 120, marginTop: 16 }} />
          ) : purchases.length === 0 ? (
            <p className="muted" style={{ marginTop: 16 }}>Henüz sipariş vermedin.</p>
          ) : (
            <ul className="list">
              {purchases.slice(0, 6).map((p) => (
                <li key={p._id}>
                  <div>
                    <div>{p.product?.name ?? "Silinmiş ürün"} × {p.quantity}</div>
                    <div className="muted small">{date(p.purchasedAt)}</div>
                  </div>
                  <span>{money(p.totalPrice)}</span>
                </li>
              ))}
            </ul>
          )}
        </Tile>
      </div>
    </div>
  );
}

function Tile({ children, className, delay }: { children: React.ReactNode; className: string; delay: number }) {
  return (
    <motion.section
      className={`card ${className}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.5 + delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.section>
  );
}

function Ring({ pct, label }: { pct: number; label: string }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: 112, height: 112, flexShrink: 0 }} aria-hidden>
      <svg viewBox="0 0 112 112" width="112" height="112" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="56" cy="56" r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="6" />
        <motion.circle
          cx="56" cy="56" r={r} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: 1.4, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center", lineHeight: 1 }}>
        <div>
          <div style={{ fontSize: 30, fontWeight: 600 }}>{label}</div>
          <div className="muted small">gün</div>
        </div>
      </div>
    </div>
  );
}
