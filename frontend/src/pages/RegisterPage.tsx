import React, { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  Alert,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Link as MuiLink,
} from "@mui/material";

const theme = createTheme({
  palette: {
    primary: {
      main: "#D32F2F",
    },
  },
});

type RegisterFormInputs = {
  username: string;
  email: string;
  password: string;
  phone: string;
};

const RegisterPage: React.FC = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInputs>();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const navigate = useNavigate();

  const onSubmit = async (data: RegisterFormInputs) => {
    setError(null);
    setSuccess(null);
    try {
      await axios.post("/api/auth/register", data);
      setSuccess("Kayıt başarılı! Giriş ekranına yönlendiriliyorsunuz...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err: any) {
      setError(
        err.response?.data?.message + " - " + (err.response?.data?.error || "")
      );
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {/* Ana Menüye Dön Butonu - resmin içinde sağ üstte */}
      <Box
        sx={{
          position: "absolute",
          top: 24,
          right: 32,
          zIndex: 2,
          bgcolor: "rgba(255,255,255,0.85)",
          borderRadius: 3,
          boxShadow: 3,
          px: 2.5,
          py: 1,
        }}
      >
        <Button
          variant="text"
          color="error"
          sx={{ fontWeight: 700, borderRadius: 2, fontSize: 16 }}
          onClick={() =>
            navigate(localStorage.getItem("token") ? "/dashboard" : "/")
          }
        >
          Ana Menüye Dön
        </Button>
      </Box>
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          backgroundImage:
            'url("https://i.pinimg.com/1200x/4f/ac/47/4fac47aab141cf9e807d0a107b7bedfd.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <Card sx={{ width: 350, p: 2, boxShadow: 3 }}>
          <CardContent>
            <Typography
              variant="h5"
              color="primary"
              align="center"
              gutterBottom
            >
              Kayıt Ol
            </Typography>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            {success && (
              <Alert severity="success" sx={{ mb: 2 }}>
                {success}
              </Alert>
            )}
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <TextField
                label="Kullanıcı Adı"
                fullWidth
                margin="normal"
                {...register("username", {
                  required: "Kullanıcı adı zorunlu",
                  minLength: {
                    value: 3,
                    message: "En az 3 karakter olmalı",
                  },
                })}
                error={!!errors.username}
                helperText={errors.username?.message}
                autoComplete="username"
              />
              <TextField
                label="Email"
                type="email"
                fullWidth
                margin="normal"
                {...register("email", {
                  required: "Email zorunlu",
                  pattern: {
                    value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
                    message: "Geçerli bir email girin",
                  },
                })}
                error={!!errors.email}
                helperText={errors.email?.message}
                autoComplete="email"
              />
              <TextField
                label="Şifre"
                type="password"
                fullWidth
                margin="normal"
                {...register("password", {
                  required: "Şifre zorunlu",
                  minLength: {
                    value: 6,
                    message: "Şifre en az 6 karakter olmalı",
                  },
                })}
                error={!!errors.password}
                helperText={errors.password?.message}
                autoComplete="new-password"
              />
              <TextField
                label="Telefon Numarası"
                type="tel"
                fullWidth
                margin="normal"
                {...register("phone", {
                  required: "Telefon numarası zorunlu",
                  pattern: {
                    value: /^[0-9]{10,15}$/,
                    message: "Geçerli bir telefon numarası girin",
                  },
                })}
                error={!!errors.phone}
                helperText={errors.phone?.message}
                autoComplete="tel"
              />
              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                sx={{ mt: 2, mb: 1 }}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Kayıt Yapılıyor..." : "Kayıt Ol"}
              </Button>
            </form>
            <Typography variant="body2" align="center" sx={{ mt: 2 }}>
              Zaten hesabın var mı?{" "}
              <MuiLink component={Link} to="/login" color="primary">
                Giriş Yap
              </MuiLink>
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </ThemeProvider>
  );
};

export default RegisterPage;
