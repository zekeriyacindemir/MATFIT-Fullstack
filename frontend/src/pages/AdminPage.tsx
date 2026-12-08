import { useCallback, useEffect, useMemo, useState } from "react";
import { InputAdornment, TextField } from "@mui/material";
import Search from "@mui/icons-material/Search";
import PageHeader from "../components/PageHeader";
import { ErrorState, SkeletonGrid } from "../components/States";
import { api, errorMessage, pickList } from "../lib/api";
import { money } from "../lib/format";
import type { User } from "../lib/types";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const QUICK = [100, 500, 1000];

export default function AdminPage() {
  return (
    <div className="page container">
      <PageHeader title="Yönetim" text="Üyelerin bakiyesini yükle ve mağazaya yeni ürün ekle." />
      <div className="admin-grid">
        <BalancePanel />
        <ProductPanel />
      </div>
    </div>
  );
}

/* ---------------- Bakiye yükleme ---------------- */
function BalancePanel() {
  const { user: me, refresh } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .get("/admin/users")
      .then((r) => setUsers(pickList<User>(r.data, "users")))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const filtered = useMemo(() => {
    const s = q.trim().toLocaleLowerCase("tr-TR");
    return users.filter((u) => !s || `${u.username} ${u.email}`.toLocaleLowerCase("tr-TR").includes(s));
  }, [users, q]);

  const add = async (u: User, value: number) => {
    if (!Number.isFinite(value) || value <= 0) {
      toast("Geçerli bir miktar gir.", "error");
      return;
    }
    setBusy(u._id);
    try {
      const r = await api.put(`/admin/users/${u._id}/balance`, { amount: value });
      setUsers((list) => list.map((x) => (x._id === u._id ? { ...x, balance: r.data.balance } : x)));
      setAmounts((a) => ({ ...a, [u._id]: "" }));
      toast(`${u.username} hesabına ${money(value)} yüklendi.`);
      if (u._id === me?._id) refresh();
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="card admin-panel" aria-labelledby="balance-title">
      <div className="admin-panel__head">
        <h2 id="balance-title" className="h3">Bakiye yükle</h2>
        <TextField
          size="small"
          placeholder="Üye ara"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          sx={{ width: { xs: "100%", sm: 240 } }}
          slotProps={{
            htmlInput: { "aria-label": "Üye ara" },
            input: { startAdornment: <InputAdornment position="start"><Search fontSize="small" sx={{ color: "rgba(255,255,255,.6)" }} /></InputAdornment> },
          }}
        />
      </div>

      {loading ? (
        <SkeletonGrid count={3} height={72} />
      ) : error ? (
        <ErrorState text={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <p className="muted">Bu aramaya uyan üye yok.</p>
      ) : (
        <ul className="admin-users" data-lenis-prevent>
          {filtered.map((u) => (
            <li key={u._id} className="admin-user">
              <div className="admin-user__info">
                <div style={{ fontWeight: 600 }}>
                  {u.username}
                  {u.role === "admin" && <span className="admin-tag">Yönetici</span>}
                </div>
                <div className="muted small">{u.email}</div>
              </div>
              <div className="admin-user__balance">{money(u.balance ?? 0)}</div>
              <form
                className="admin-user__form"
                onSubmit={(e) => {
                  e.preventDefault();
                  add(u, Number(amounts[u._id]));
                }}
              >
                {QUICK.map((v) => (
                  <button key={v} type="button" className="chip" disabled={busy === u._id} onClick={() => add(u, v)}>
                    +{v}
                  </button>
                ))}
                <TextField
                  size="small"
                  type="number"
                  placeholder="Tutar"
                  value={amounts[u._id] ?? ""}
                  onChange={(e) => setAmounts((a) => ({ ...a, [u._id]: e.target.value }))}
                  sx={{ width: 110 }}
                  slotProps={{ htmlInput: { min: 1, max: 1000000, "aria-label": `${u.username} için tutar` } }}
                />
                <button className="btn btn--sm" type="submit" disabled={busy === u._id || !amounts[u._id]}>
                  Yükle
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ---------------- Ürün ekleme ---------------- */
const EMPTY = { name: "", price: "", stock: "", description: "" };

function ProductPanel() {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const price = Number(form.price);
  const stock = Number(form.stock);
  const valid = form.name.trim().length >= 2 && price > 0 && Number.isInteger(stock) && stock >= 0 && form.stock !== "";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setSaving(true);
    try {
      await api.post("/products", { name: form.name.trim(), description: form.description.trim(), price, stock });
      toast(`${form.name.trim()} mağazaya eklendi.`);
      setForm(EMPTY);
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card admin-panel" aria-labelledby="product-title">
      <h2 id="product-title" className="h3" style={{ marginBottom: 20 }}>Ürün ekle</h2>
      <form onSubmit={submit} className="stack" style={{ gap: 14 }}>
        <TextField label="Ürün adı" value={form.name} onChange={set("name")} required />
        <div style={{ display: "flex", gap: 12 }}>
          <TextField label="Fiyat (₺)" type="number" value={form.price} onChange={set("price")} required slotProps={{ htmlInput: { min: 1 } }} sx={{ flex: 1 }} />
          <TextField label="Stok" type="number" value={form.stock} onChange={set("stock")} required slotProps={{ htmlInput: { min: 0, step: 1 } }} sx={{ flex: 1 }} />
        </div>
        <TextField label="Açıklama" value={form.description} onChange={set("description")} multiline minRows={3} />
        <button className="btn" type="submit" disabled={!valid || saving}>
          {saving ? "Ekleniyor…" : "Ürünü ekle"}
        </button>
      </form>
    </section>
  );
}
