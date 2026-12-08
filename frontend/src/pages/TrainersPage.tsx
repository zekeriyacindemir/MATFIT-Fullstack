import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Dialog, IconButton, InputAdornment, MenuItem, Rating, TextField } from "@mui/material";
import Search from "@mui/icons-material/Search";
import Close from "@mui/icons-material/Close";
import PageHeader from "../components/PageHeader";
import WireArt from "../components/WireArt";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/States";
import { api, errorMessage, pickList } from "../lib/api";
import type { Trainer } from "../lib/types";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function TrainersPage() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [selected, setSelected] = useState<Trainer | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .get("/trainers")
      .then((r) => setTrainers(pickList<Trainer>(r.data, "trainers")))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const tags = useMemo(() => Array.from(new Set(trainers.flatMap((t) => t.specialties ?? []))).sort((a, b) => a.localeCompare(b, "tr")), [trainers]);

  const filtered = useMemo(() => {
    const s = q.trim().toLocaleLowerCase("tr-TR");
    return trainers.filter((t) => {
      const hay = [t.name, ...(t.specialties ?? [])].join(" ").toLocaleLowerCase("tr-TR");
      return (!s || hay.includes(s)) && (!tag || t.specialties?.includes(tag));
    });
  }, [trainers, q, tag]);

  return (
    <div className="page container">
      <PageHeader
        title="Antrenörler"
        text="Branşına göre filtrele, profili incele ve uygun saate randevu al."
        aside={
          <div className="trainer-filters">
            <TextField
              placeholder="İsim ara"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              sx={{ flex: "1 1 220px" }}
              slotProps={{
                htmlInput: { "aria-label": "Antrenör ara" },
                input: { startAdornment: <InputAdornment position="start"><Search sx={{ color: "rgba(255,255,255,.6)" }} /></InputAdornment> },
              }}
            />
            {tags.length > 0 && (
              <TextField
                select
                label="Branş"
                value={tag ?? ""}
                onChange={(e) => setTag(e.target.value || null)}
                sx={{ flex: "1 1 170px" }}
                slotProps={{ select: { displayEmpty: true, MenuProps: { slotProps: { paper: { sx: { maxHeight: 360 } } } } }, inputLabel: { shrink: true } }}
              >
                <MenuItem value="">Tüm branşlar</MenuItem>
                {tags.map((t) => (
                  <MenuItem key={t} value={t}>{t}</MenuItem>
                ))}
              </TextField>
            )}
          </div>
        }
      />

      {loading ? (
        <SkeletonGrid count={8} height={380} />
      ) : error ? (
        <ErrorState text={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Bu aramaya uyan antrenör yok"
          text="Farklı bir isim ya da branş dene."
          action={<button className="btn btn--ghost btn--sm" onClick={() => { setQ(""); setTag(null); }}>Filtreleri temizle</button>}
        />
      ) : (
        <motion.div layout className="trainer-grid">
          <AnimatePresence mode="popLayout">
            {filtered.map((t) => (
              <motion.button
                layout
                key={t._id}
                className="trainer-card gray-hover"
                onClick={() => setSelected(t)}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                aria-label={`${t.name} profilini aç`}
              >
                <div className="trainer-tile__img">
                  {t.imageUrl ? <img src={t.imageUrl} alt="" className="gray-img" loading="lazy" /> : <div style={{ display: "grid", placeItems: "center", height: "100%" }}><WireArt name="dumbbell" size={120} /></div>}
                </div>
                <div style={{ padding: "16px 4px 4px", textAlign: "left" }}>
                  <div className="h3">{t.name}</div>
                  <div className="muted small">
                    {(t.specialties ?? []).join(", ") || "Genel antrenman"}
                    {t.experience ? ` · ${t.experience} yıl deneyim` : ""}
                  </div>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <TrainerDialog trainer={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function TrainerDialog({ trainer, onClose }: { trainer: Trainer | null; onClose: () => void }) {
  const { user } = useAuth();
  const toast = useToast();
  const [avg, setAvg] = useState<{ average: number; count: number } | null>(null);
  const [mine, setMine] = useState<number | null>(null);
  const [when, setWhen] = useState("");
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    if (!trainer) return;
    setAvg(null);
    setMine(null);
    setWhen("");
    api.get(`/ratings/average/trainer/${trainer._id}`).then((r) => setAvg(r.data)).catch(() => {});
    if (user) api.get(`/ratings/my/trainer/${trainer._id}`).then((r) => setMine(r.data?.rating ?? null)).catch(() => {});
  }, [trainer, user]);

  const rate = async (value: number | null) => {
    if (!trainer || !value) return;
    try {
      await api.post("/ratings", { targetId: trainer._id, targetType: "trainer", rating: value });
      setMine(value);
      const r = await api.get(`/ratings/average/trainer/${trainer._id}`);
      setAvg(r.data);
      toast("Puanın kaydedildi.");
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  };

  const book = async () => {
    if (!trainer || !when) return;
    setBooking(true);
    try {
      await api.post("/reservations", { trainerId: trainer._id, date: new Date(when).toISOString() });
      toast(`${trainer.name} ile randevun oluşturuldu.`);
      onClose();
    } catch (e) {
      toast(errorMessage(e, "Randevu oluşturulamadı."), "error");
    } finally {
      setBooking(false);
    }
  };

  // En erken bir saat sonrası seçilebilsin
  const minDate = new Date(Date.now() + 60 * 60 * 1000);
  minDate.setMinutes(0, 0, 0);
  const min = new Date(minDate.getTime() - minDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  return (
    <Dialog open={!!trainer} onClose={onClose} maxWidth="md" fullWidth aria-labelledby="trainer-title" scroll="body">
      {trainer && (
        <div className="trainer-dialog">
          <div className="trainer-dialog__img">
            {trainer.imageUrl ? <img src={trainer.imageUrl} alt={trainer.name} /> : <WireArt name="dumbbell" size="70%" />}
          </div>
          <div style={{ padding: "clamp(20px, 4vw, 36px)", position: "relative" }}>
            <IconButton aria-label="Kapat" onClick={onClose} sx={{ position: "absolute", top: 12, right: 12 }}>
              <Close />
            </IconButton>
            <h2 id="trainer-title" className="h2" style={{ paddingRight: 40 }}>{trainer.name}</h2>
            <div className="row" style={{ marginTop: 12, gap: 8 }}>
              {(trainer.specialties ?? []).map((s) => <span key={s} className="chip" style={{ cursor: "default" }}>{s}</span>)}
            </div>
            <div className="row small" style={{ marginTop: 16 }}>
              <Rating value={avg?.average ?? 0} precision={0.5} readOnly size="small" sx={{ color: "#fff" }} />
              <span className="muted">{avg ? (avg.count ? `${avg.average.toFixed(1)} · ${avg.count} değerlendirme` : "Henüz değerlendirme yok") : "…"}</span>
            </div>
            {trainer.bio && <p style={{ marginTop: 18, color: "rgba(255,255,255,.8)" }}>{trainer.bio}</p>}
            <dl className="facts">
              {trainer.experience ? (<><dt>Deneyim</dt><dd>{trainer.experience} yıl</dd></>) : null}
              {trainer.certificates?.length ? (<><dt>Sertifikalar</dt><dd>{trainer.certificates.join(", ")}</dd></>) : null}
            </dl>

            <hr className="divider" style={{ margin: "24px 0" }} />

            {user ? (
              <div className="stack" style={{ gap: 14 }}>
                <label htmlFor="res-date" className="h3" style={{ fontSize: "1.2rem" }}>Randevu al</label>
                <TextField id="res-date" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} slotProps={{ htmlInput: { min, step: 1800 } }} />
                <button className="btn" onClick={book} disabled={!when || booking}>{booking ? "Oluşturuluyor…" : "Randevuyu oluştur"}</button>
                <div className="row small" style={{ marginTop: 8 }}>
                  <span className="muted">Senin puanın:</span>
                  <Rating value={mine} onChange={(_, v) => rate(v)} sx={{ color: "#fff", "& .MuiRating-iconEmpty": { color: "rgba(255,255,255,.3)" } }} />
                </div>
              </div>
            ) : (
              <div className="stack" style={{ gap: 12 }}>
                <p className="muted" style={{ margin: 0 }}>Randevu almak ve puan vermek için giriş yapman gerekiyor.</p>
                <Link to="/login" state={{ from: "/trainers" }} className="btn" onClick={onClose}>Giriş yap</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}
