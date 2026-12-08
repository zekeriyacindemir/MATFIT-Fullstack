import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Alert, TextField } from "@mui/material";
import AuthShell from "../components/AuthShell";
import PasswordField from "../components/PasswordField";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../lib/api";

type Form = { email: string; password: string };

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/dashboard";
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>();

  const onSubmit = async (data: Form) => {
    setError(null);
    try {
      await login(data.email.trim(), data.password);
      navigate(from, { replace: true });
    } catch (e) {
      setError(errorMessage(e, "Giriş yapılamadı."));
    }
  };

  return (
    <AuthShell
      title="Tekrar hoş geldin"
      text="Panelin, randevuların ve üyeliğin seni bekliyor."
      art="kettlebell"
      footer={
        <>
          Hesabın yok mu? <Link to="/register" className="footer-link" style={{ color: "#fff" }}>Üye ol</Link>
        </>
      }
    >
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="stack" style={{ gap: 18 }}>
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
        <PasswordField
          label="Şifre"
          autoComplete="current-password"
          fullWidth
          {...register("password", { required: "Şifreni yaz." })}
          error={!!errors.password}
          helperText={errors.password?.message}
        />
        <button type="submit" className="btn btn--block" disabled={isSubmitting} style={{ marginTop: 8 }}>
          {isSubmitting ? "Giriş yapılıyor…" : "Giriş yap"}
        </button>
      </form>
    </AuthShell>
  );
}
