import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Dialog } from "@mui/material";
import PageHeader from "../components/PageHeader";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/States";
import { api, errorMessage, pickList } from "../lib/api";
import { date, durationLabel, money } from "../lib/format";
import type { Membership, MembershipPackage } from "../lib/types";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function MembershipPage() {
  const { user, refresh } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [packages, setPackages] = useState<MembershipPackage[]>([]);
  const [active, setActive] = useState<{ m: Membership; days: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<MembershipPackage | null>(null);
  const [buying, setBuying] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await api.get("/membership-packages");
      setPackages(pickList<MembershipPackage>(r.data, "packages").filter((p) => p.isActive));
      if (user) {
        const m = await api.get("/membership/my");
        setActive(m.data.active ? { m: m.data.active, days: m.data.daysLeft } : null);
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const balance = user?.balance ?? 0;
  const best = packages.length ? packages.reduce((a, b) => (b.price / b.durationDays < a.price / a.durationDays ? b : a)) : null;

  const buy = async () => {
    if (!confirm) return;
    setBuying(true);
    try {
      await api.post("/membership", { packageId: confirm._id });
      await refresh();
      toast(`${confirm.name} aktif. İyi antrenmanlar!`);
      setConfirm(null);
      navigate("/dashboard");
    } catch (e) {
      toast(errorMessage(e, "Satın alma tamamlanamadı."), "error");
    } finally {
      setBuying(false);
    }
  };

  return (
    <div className="page container">
      <PageHeader
        title="Üyelik paketleri"
        text="Salonun tamamı ve antrenör randevuları tüm paketlere dahil. Ücret bakiyenden düşülür."
        aside={user ? <div className="card" style={{ padding: "14px 22px" }}><span className="muted small">Bakiyen</span><div className="h3">{money(balance)}</div></div> : undefined}
      />

      {active && (
        <div className="card row" style={{ justifyContent: "space-between", marginBottom: 32 }}>
          <div>
            <div className="h3">Aktif üyeliğin var</div>
            <p className="muted" style={{ margin: "6px 0 0" }}>
              {active.m.packageId?.name ? `${active.m.packageId.name}, ` : ""}{date(active.m.endDate)} tarihine kadar geçerli. {active.days} gün kaldı.
            </p>
          </div>
          <Link to="/profile" className="btn btn--ghost btn--sm">Üyeliği yönet</Link>
        </div>
      )}

      {loading ? (
        <SkeletonGrid count={3} height={420} />
      ) : error ? (
        <ErrorState text={error} onRetry={load} />
      ) : packages.length === 0 ? (
        <EmptyState title="Şu an satışta paket yok" text="Yeni paketler eklendiğinde burada görünecek." />
      ) : (
        <div className="grid-fit">
          {packages.map((p, i) => {
            const enough = balance >= p.price;
            return (
              <motion.article
                key={p._id}
                className="card card--paper price-card"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.5 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <h2 className="h3">{p.name}</h2>
                  {best && p._id === best._id && <span className="badge-dark">Günlük en uygun</span>}
                </div>
                {p.description && <p style={{ margin: "10px 0 0", color: "#444" }}>{p.description}</p>}
                <p className="small" style={{ margin: "28px 0 0", color: "#555" }}>{durationLabel(p.durationDays)} boyunca</p>
                <p className="price">{money(p.price)}</p>
                <p className="small" style={{ margin: "0 0 24px", color: "#555" }}>Günlük {money(p.price / p.durationDays)}</p>
                {!user ? (
                  <Link to="/login" state={{ from: "/membership" }} className="btn btn--dark btn--block">Satın almak için giriş yap</Link>
                ) : active ? (
                  <button className="btn btn--dark btn--block" disabled>Aktif üyeliğin bitince alabilirsin</button>
                ) : (
                  <button className="btn btn--dark btn--block" disabled={!enough} onClick={() => setConfirm(p)}>
                    {enough ? "Bu paketi satın al" : `Bakiye yetersiz (${money(p.price - balance)} eksik)`}
                  </button>
                )}
              </motion.article>
            );
          })}
        </div>
      )}

      <Dialog open={!!confirm} onClose={() => !buying && setConfirm(null)} maxWidth="xs" fullWidth aria-labelledby="confirm-title">
        {confirm && (
          <div style={{ padding: 28 }}>
            <h2 id="confirm-title" className="h3">{confirm.name} satın alınsın mı?</h2>
            <dl className="facts" style={{ marginTop: 20 }}>
              <dt>Süre</dt><dd>{durationLabel(confirm.durationDays)}</dd>
              <dt>Ücret</dt><dd>{money(confirm.price)}</dd>
              <dt>Kalan bakiye</dt><dd>{money(balance - confirm.price)}</dd>
            </dl>
            <div className="row" style={{ marginTop: 28, justifyContent: "flex-end" }}>
              <button className="btn btn--ghost btn--sm" onClick={() => setConfirm(null)} disabled={buying}>Vazgeç</button>
              <button className="btn btn--sm" onClick={buy} disabled={buying}>{buying ? "Satın alınıyor…" : "Satın al"}</button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
