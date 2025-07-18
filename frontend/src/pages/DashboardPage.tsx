import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Button,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Avatar,
  Snackbar,
  Alert as MuiAlert,
  AppBar,
  Toolbar,
  Stack,
} from "@mui/material";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import PeopleIcon from "@mui/icons-material/People";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import PersonIcon from "@mui/icons-material/Person";

const theme = createTheme({
  palette: {
    primary: {
      main: "#D32F2F",
    },
    background: {
      default: "#f5f5f5",
    },
  },
});

interface User {
  username: string;
  email: string;
  phone?: string;
  profilePic?: string;
  balance?: number; // Added balance to the User interface
}

const menuItems = [
  {
    label: "Profil",
    icon: <PersonIcon fontSize="small" />, // 👤
    path: "/profile",
    color: "#e53935",
  },
  {
    label: "Ürünler",
    icon: <ShoppingCartIcon fontSize="small" />, // 🛍️
    path: "/products",
    color: "#8e24aa",
  },
  {
    label: "Antrenörler",
    icon: <PeopleIcon fontSize="small" />, // 🧑‍🏫
    path: "/trainers",
    color: "#3949ab",
  },
  {
    label: "Üyelik Paketi",
    icon: <CreditCardIcon fontSize="small" />, // 💳
    path: "/membership",
    color: "#00897b",
  },
];

const DashboardPage: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({
    open: false,
    message: "",
  });
  const [motivation, setMotivation] = useState<string>("");
  const navigate = useNavigate();
  // const isMobile = useMediaQuery("(max-width:600px)"); // KALDIRILDI

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    axios
      .get("/api/profile/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setUser(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError("Kullanıcı bilgisi alınamadı.");
        setLoading(false);
        if (err.response && err.response.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
        }
      });
    // Motivasyon konuşması
    axios
      .get("/api/motivation/today")
      .then((res) => {
        setMotivation(res.data?.message || "Bugün de harikasın!");
      })
      .catch(() => setMotivation("Bugün de harikasın!"));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleMenuClick = (path: string) => {
    if (path === "/profile") {
      navigate("/profile");
    } else if (path === "/trainers") {
      navigate("/trainers");
    } else if (path === "/membership") {
      navigate("/membership");
    } else if (path === "/products") {
      navigate("/products");
    } else {
      setSnackbar({ open: true, message: "Sayfa hazırlanıyor" });
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar
        position="static"
        elevation={2}
        sx={{
          background: "#111",
          color: "#fff",
          boxShadow: "0 2px 8px 0 rgba(229,57,53,0.08)",
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between", minHeight: 72, px: 4 }}>
          {/* Sol: Logo ve MatFit */}
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                marginRight: 8,
                color: "#fff",
                display: "inline-block",
                verticalAlign: "middle",
              }}
            >
              <path
                d="M20.57 14.86 22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 4.14 2.71 2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57 3.43 12 7 8.43 15.57 17 12 20.57 13.43 22l1.43-1.43L16.29 22l2.14-2.14 1.43 1.43 1.43-1.43-1.43-1.43L22 16.29z"
                fill="#fff"
              />
            </svg>
            <span
              style={{
                fontFamily: "Roboto, Helvetica, Arial, sans-serif",
                fontWeight: 900,
                fontSize: 32,
                color: "#fff",
                WebkitTextSizeAdjust: "100%",
                WebkitFontSmoothing: "antialiased",
                lineHeight: 1.5,
                letterSpacing: "0.00938em",
                userSelect: "none",
                display: "inline-block",
                flexShrink: 0,
                transition: "fill 200ms cubic-bezier(0.4, 0, 0.2, 1) 0ms",
              }}
            >
              MatFit
            </span>
          </Box>
          {/* Menü */}
          <Stack direction="row" spacing={2} alignItems="center">
            {menuItems.map((item) => (
              <Button
                key={item.path}
                color="inherit"
                startIcon={item.icon}
                onClick={() => handleMenuClick(item.path)}
                sx={{
                  fontWeight: 600,
                  background: "#222",
                  color: "#fff",
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  boxShadow: "0 1px 4px 0 rgba(0,0,0,0.08)",
                  "&:hover": { background: "#444" },
                }}
              >
                {item.label}
              </Button>
            ))}
          </Stack>
          {/* Sağ: Çıkış */}
          <Button
            color="inherit"
            onClick={handleLogout}
            sx={{
              fontWeight: 600,
              background: "#e53935",
              color: "#fff",
              borderRadius: 2,
              px: 3,
              py: 1,
              ml: 2,
              boxShadow: "0 2px 8px 0 rgba(229,57,53,0.08)",
              "&:hover": { background: "#b71c1c" },
            }}
          >
            Çıkış Yap
          </Button>
        </Toolbar>
      </AppBar>
      <Box
        sx={{
          minHeight: "100vh",
          width: "100vw",
          background:
            "url('https://cdn.firsatbufirsat.com/files/images/deal/image/400x400/114/1147622_e40a.jpg?r=2') center center / cover no-repeat fixed",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Card
          sx={{
            width: { xs: "95vw", sm: 500 },
            maxWidth: 600,
            p: 3,
            boxShadow: 6,
            borderRadius: 4,
            bgcolor: "rgba(255,255,255,0.95)",
          }}
        >
          <CardContent>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                mb: 3,
              }}
            >
              <Avatar
                src={user?.profilePic}
                sx={{ width: 72, height: 72, bgcolor: "#d32f2f", mb: 1 }}
              >
                {!user?.profilePic && <FitnessCenterIcon fontSize="large" />}
              </Avatar>
              {/* Bakiye alanı */}
              <Typography
                variant="subtitle1"
                sx={{
                  bgcolor: "#fbc02d",
                  color: "#d32f2f",
                  px: 2,
                  py: 0.5,
                  borderRadius: 2,
                  fontWeight: 700,
                  mb: 1,
                  fontSize: 18,
                  boxShadow: 1,
                }}
              >
                Bakiye: ₺{user?.balance ?? 0}
              </Typography>
              <Typography
                variant="h5"
                color="primary"
                fontWeight={700}
                align="center"
              >
                Hoş geldin, {user?.username || ""}!
              </Typography>
              <Typography variant="body2" color="text.secondary" align="center">
                {user?.email}
                {user?.phone && ` • ${user.phone}`}
              </Typography>
            </Box>
            {/* Motivasyon mesajı modern kutu */}
            {motivation && (
              <Stack direction="row" justifyContent="center" sx={{ mb: 3 }}>
                <Box
                  sx={{
                    bgcolor: "#fbc02d33",
                    borderLeft: "6px solid #d32f2f",
                    borderRadius: 3,
                    px: 3,
                    py: 2,
                    boxShadow: 2,
                    maxWidth: 420,
                  }}
                >
                  <Typography
                    variant="h6"
                    align="center"
                    fontWeight={700}
                    sx={{ color: "#d32f2f", fontSize: 20 }}
                  >
                    {motivation}
                  </Typography>
                </Box>
              </Stack>
            )}
            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", my: 4 }}>
                <CircularProgress color="primary" />
              </Box>
            ) : error ? (
              <Typography color="error" align="center">
                {error}
              </Typography>
            ) : null}
          </CardContent>
        </Card>
        <Snackbar
          open={snackbar.open}
          autoHideDuration={2000}
          onClose={() => setSnackbar({ open: false, message: "" })}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <MuiAlert severity="info" sx={{ width: "100%" }}>
            {snackbar.message}
          </MuiAlert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
};

export default DashboardPage;
