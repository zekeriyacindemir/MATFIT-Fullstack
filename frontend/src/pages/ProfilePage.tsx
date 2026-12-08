import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Avatar, Dialog, TextField } from "@mui/material";
import PageHeader from "../components/PageHeader";
import PasswordField from "../components/PasswordField";
import { api, errorMessage } from "../lib/api";
import { avatarSrc, date } from "../lib/format";
import type { Membership } from "../lib/types";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

type InfoForm = { username: string; email: string; phone: string; hedef: string; tercihler: string };
type PassForm = { oldPassword: string; newPassword: string; newPassword2: string };

export default function ProfilePage() {
  const { user, setUser, refresh, avatarVersion, bumpAvatar } = useAuth();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [membership, setMembership] = useState<{ active: Membership | null; daysLeft: number } | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const info = useForm<InfoForm>({
    values: {
      username: user?.username ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      hedef: user?.hedef ?? "",
      tercihler: user?.tercihler ?? "",
    },
  });
  const pass = useForm<PassForm>();

  useEffect(() => {
    api.get("/membership/my").then((r) => setMembership(r.data)).catch(() => setMembership({ active: null, daysLeft: 0 }));
  }, []);

  const saveInfo = async (d: InfoForm) => {
    try {
      const r = await api.put("/profile/me", { ...d, phone: d.phone.replace(/\D/g, "") });
      setUser(r.data.user);
      toast("Bilgilerin kaydedildi.");
    } catch (e) {
      toast(errorMessage(e, "Bilgiler kaydedilemedi."), "error");
    }
  };

  const savePass = async (d: PassForm) => {
    try {
      await api.put("/profile/me/password", { oldPassword: d.oldPassword, newPassword: d.newPassword });
      pass.reset();
      toast("Şifren değiştirildi.");
    } catch (e) {
      toast(errorMessage(e, "Şifre değiştirilemedi."), "error");
    }
  };

  const upload = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      toast("Fotoğraf en fazla 2 MB olabilir.", "error");
      return;
    }
    const fd = new FormData();
    fd.append("profilePic", file);
    setUploading(true);
    try {
      await api.post("/profile/me/picture", fd);
      await refresh();
      bumpAvatar();
      toast("Profil fotoğrafın güncellendi.");
    } catch (e) {
      toast(errorMessage(e, "Fotoğraf yüklenemedi."), "error");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removePic = async () => {
    try {
      await api.delete("/profile/me/picture");
      await refresh();
      bumpAvatar();
      toast("Profil fotoğrafın kaldırıldı.");
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  };

  const cancelMembership = async () => {
    setCancelling(true);
    try {
      const r = await api.delete("/membership/cancel/my");
      setMembership({ active: null, daysLeft: 0 });
      setConfirmCancel(false);
      toast(r.data?.message || "Üyeliğin iptal edildi.");
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setCancelling(false);
    }
  };

  const ie = info.formState.errors;
  const pe = pass.formState.errors;

  return (
    <div className="page container">
      <PageHeader title="Profilim" text="Bilgilerini, şifreni ve üyeliğini buradan yönet." />

      <div className="profile">
        <aside className="stack" style={{ gap: 20 }}>
          <section className="card" style={{ textAlign: "center" }} aria-labelledby="pic-title">
            <h2 id="pic-title" className="visually-hidden">Profil fotoğrafı</h2>
            <Avatar
              src={avatarSrc(user?.profilePic, avatarVersion)}
              alt={user?.username}
              sx={{ width: 132, height: 132, mx: "auto", bgcolor: "#fff", color: "#000", fontSize: 48, filter: "grayscale(1)" }}
            >
              {user?.username?.[0]?.toLocaleUpperCase("tr-TR")}
            </Avatar>
            <div className="h3" style={{ marginTop: 16 }}>{user?.username}</div>
            <div className="muted small">{user?.createdAt ? `${date(user.createdAt)} tarihinden beri üye` : user?.email}</div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            <div className="stack" style={{ gap: 10, marginTop: 20 }}>
              <button className="btn btn--sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                {uploading ? "Yükleniyor…" : user?.profilePic ? "Fotoğrafı değiştir" : "Fotoğraf yükle"}
              </button>
              {user?.profilePic && (
                <button className="btn btn--ghost btn--sm" onClick={removePic}>Fotoğrafı kaldır</button>
              )}
            </div>
          </section>

          <section className="card" aria-labelledby="mem-title">
            <h2 id="mem-title" className="h3">Üyelik</h2>
            {membership === null ? (
              <div className="skeleton" style={{ height: 80, marginTop: 12 }} />
            ) : membership.active ? (
              <>
                <p style={{ margin: "10px 0 4px" }}>{membership.active.packageId?.name ?? "Aktif üyelik"}</p>
                <p className="muted small" style={{ margin: 0 }}>{membership.daysLeft} gün kaldı · Bitiş: {date(membership.active.endDate)}</p>
                <button className="btn btn--ghost btn--sm btn--block" style={{ marginTop: 16 }} onClick={() => setConfirmCancel(true)}>Üyeliği iptal et</button>
              </>
            ) : (
              <p className="muted" style={{ margin: "10px 0 0" }}>Aktif üyeliğin yok.</p>
            )}
          </section>
        </aside>

        <div className="stack" style={{ gap: 20 }}>
          <section className="card" aria-labelledby="info-title">
            <h2 id="info-title" className="h3" style={{ marginBottom: 20 }}>Kişisel bilgiler</h2>
            <form onSubmit={info.handleSubmit(saveInfo)} noValidate className="form-grid">
              <TextField label="Kullanıcı adı" {...info.register("username", { required: "Kullanıcı adı boş olamaz.", minLength: { value: 3, message: "En az 3 karakter." } })} error={!!ie.username} helperText={ie.username?.message} />
              <TextField label="E-posta" type="email" {...info.register("email", { required: "E-posta boş olamaz.", pattern: { value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, message: "Geçerli bir e-posta yaz." } })} error={!!ie.email} helperText={ie.email?.message} />
              <TextField label="Telefon" type="tel" {...info.register("phone", { validate: (v) => /^\d{10,15}$/.test(v.replace(/\D/g, "")) || "10-15 haneli bir numara yaz." })} error={!!ie.phone} helperText={ie.phone?.message} />
              <TextField label="Hedefin" placeholder="Örn. 5 kilo vermek" {...info.register("hedef")} />
              <TextField label="Antrenman tercihlerin" placeholder="Örn. sabah saatleri, kardiyo ağırlıklı" multiline minRows={2} {...info.register("tercihler")} sx={{ gridColumn: "1 / -1" }} />
              <div style={{ gridColumn: "1 / -1" }}>
                <button type="submit" className="btn" disabled={info.formState.isSubmitting || !info.formState.isDirty}>
                  {info.formState.isSubmitting ? "Kaydediliyor…" : "Değişiklikleri kaydet"}
                </button>
              </div>
            </form>
          </section>

          <section className="card" aria-labelledby="pass-title">
            <h2 id="pass-title" className="h3" style={{ marginBottom: 20 }}>Şifre değiştir</h2>
            <form onSubmit={pass.handleSubmit(savePass)} noValidate className="form-grid">
              <PasswordField label="Mevcut şifre" autoComplete="current-password" {...pass.register("oldPassword", { required: "Mevcut şifreni yaz." })} error={!!pe.oldPassword} helperText={pe.oldPassword?.message} sx={{ gridColumn: "1 / -1" }} />
              <PasswordField label="Yeni şifre" autoComplete="new-password" {...pass.register("newPassword", { required: "Yeni şifreni yaz.", minLength: { value: 6, message: "En az 6 karakter olmalı." } })} error={!!pe.newPassword} helperText={pe.newPassword?.message} />
              <PasswordField label="Yeni şifre (tekrar)" autoComplete="new-password" {...pass.register("newPassword2", { validate: (v) => v === pass.watch("newPassword") || "Şifreler eşleşmiyor." })} error={!!pe.newPassword2} helperText={pe.newPassword2?.message} />
              <div style={{ gridColumn: "1 / -1" }}>
                <button type="submit" className="btn btn--ghost" disabled={pass.formState.isSubmitting}>
                  {pass.formState.isSubmitting ? "Değiştiriliyor…" : "Şifreyi değiştir"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>

      <Dialog open={confirmCancel} onClose={() => !cancelling && setConfirmCancel(false)} maxWidth="xs" fullWidth aria-labelledby="cancel-title">
        <div style={{ padding: 28 }}>
          <h2 id="cancel-title" className="h3">Üyeliğin iptal edilsin mi?</h2>
          <p className="muted">İptal ettiğinde üyeliğin hemen sona erer ve ücret iade edilmez. Bu işlem geri alınamaz.</p>
          <div className="row" style={{ marginTop: 24, justifyContent: "flex-end" }}>
            <button className="btn btn--ghost btn--sm" onClick={() => setConfirmCancel(false)} disabled={cancelling}>Vazgeç</button>
            <button className="btn btn--sm" onClick={cancelMembership} disabled={cancelling}>{cancelling ? "İptal ediliyor…" : "Üyeliği iptal et"}</button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
