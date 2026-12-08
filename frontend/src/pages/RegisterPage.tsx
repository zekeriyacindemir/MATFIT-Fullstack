import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Alert, TextField } from "@mui/material";
import AuthShell from "../components/AuthShell";
import PasswordField from "../components/PasswordField";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api, errorMessage } from "../lib/api";

type Form = { username: string; email: string; phone: string; password: string; password2: string };

export default function RegisterPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ mode: "onTouched" });

  const onSubmit = async (d: Form) => {
    setError(null);
    try {
      await api.post("/auth/register", {
        username: d.username.trim(),
        email: d.email.trim(),
        phone: d.phone.replace(/\D/g, ""),
        password: d.password,
      });
      // Kayıttan sonra tekrar giriş yaptırmadan oturumu aç
      await login(d.email.trim(), d.password);
      toast("Hesabın oluşturuldu. Hoş geldin!");
      navigate("/dashboard", { replace: true });
    } catch (e) {
      setError(errorMessage(e, "Kayıt tamamlanamadı."));
    }
  };

  return (
    <AuthShell
      title="Üye ol"
      text="Bir dakikada hesabını oluştur, paketini seç ve antrenmana başla."
      art="dumbbell"
      footer={
        <>
          Zaten üye misin? <Link to="/login" className="footer-link" style={{ color: "#fff" }}>Giriş yap</Link>
        </>
      }
    >
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="stack" style={{ gap: 16 }}>
        <TextField
          label="Kullanıcı adı"
          autoComplete="username"
          fullWidth
          {...register("username", {
            required: "Bir kullanıcı adı seç.",
            minLength: { value: 3, message: "En az 3 karakter olmalı." },
            maxLength: { value: 30, message: "En fazla 30 karakter olabilir." },
          })}
          error={!!errors.username}
          helperText={errors.username?.message}
        />
        <TextField
          label="E-posta"
          type="email"
          autoComplete="email"
          fullWidth
          {...register("email", {
            required: "E-posta adresini yaz.",
            pattern: { value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, message: "Geçerli bir e-posta adresi yaz." },
          })}
          error={!!errors.email}
          helperText={errors.email?.message}
        />
        <TextField
          label="Telefon"
          type="tel"
          autoComplete="tel"
          placeholder="5XX XXX XX XX"
          fullWidth
          {...register("phone", {
            required: "Telefon numaranı yaz.",
            validate: (v) => /^\d{10,15}$/.test(v.replace(/\D/g, "")) || "10-15 haneli bir numara yaz.",
          })}
          error={!!errors.phone}
          helperText={errors.phone?.message ?? "Sadece rakamlar kaydedilir."}
        />
        <PasswordField
          label="Şifre"
          autoComplete="new-password"
          fullWidth
          {...register("password", {
            required: "Bir şifre belirle.",
            minLength: { value: 6, message: "Şifre en az 6 karakter olmalı." },
          })}
          error={!!errors.password}
          helperText={errors.password?.message}
        />
        <PasswordField
          label="Şifre (tekrar)"
          autoComplete="new-password"
          fullWidth
          {...register("password2", {
            required: "Şifreni tekrar yaz.",
            validate: (v) => v === watch("password") || "Şifreler eşleşmiyor.",
          })}
          error={!!errors.password2}
          helperText={errors.password2?.message}
        />
        <button type="submit" className="btn btn--block" disabled={isSubmitting} style={{ marginTop: 8 }}>
          {isSubmitting ? "Hesap oluşturuluyor…" : "Hesabımı oluştur"}
        </button>
      </form>
    </AuthShell>
  );
}
