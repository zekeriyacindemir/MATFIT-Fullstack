import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Stack,
  Button,
  Fade,
  Skeleton,
  Snackbar,
  Alert as MuiAlert,
} from "@mui/material";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import { useNavigate } from "react-router-dom";

interface MembershipPackage {
  _id: string;
  name: string;
  description?: string;
  packageType: "monthly" | "quarterly" | "yearly";
  price: number;
  durationDays: number;
  isActive: boolean;
}

const MembershipPage: React.FC = () => {
  const [packages, setPackages] = useState<MembershipPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });
  const [balance, setBalance] = useState<number>(0);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("/api/membership-packages")
      .then((res) => setPackages(res.data.packages || res.data))
      .catch(() => setPackages([]))
      .finally(() => setLoading(false));
    // Kullanıcı bakiyesini çek
    const token = localStorage.getItem("token");
    if (token) {
      axios
        .get("/api/profile/me", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setBalance(res.data.balance ?? 0))
        .catch(() => setBalance(0));
    }
  }, []);

  const handleBuy = async (packageId: string, price: number) => {
    if (balance < price) {
      setSnackbar({
        open: true,
        message: "Yetersiz bakiye!",
        severity: "error",
      });
      return;
    }
    setBuyingId(packageId);
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "/api/membership",
        { packageId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSnackbar({
        open: true,
        message: "Satın alma başarılı!",
        severity: "success",
      });
      setTimeout(() => {
        navigate("/dashboard");
      }, 1200);
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.error || "Satın alma başarısız.",
        severity: "error",
      });
    } finally {
      setBuyingId(null);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundImage:
          'url("https://i.pinimg.com/1200x/1d/88/12/1d88123cf0c501ff3128e3bb105683b1.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        p: { xs: 2, md: 6 },
      }}
    >
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Box
          sx={{
            bgcolor: "rgba(255,255,255,0.85)",
            border: "2px solid #d32f2f",
            borderRadius: 3,
            boxShadow: 4,
            px: 3,
            py: 1.5,
            display: "inline-block",
          }}
        >
          <Typography
            variant="h4"
            fontWeight={700}
            align="center"
            color="#D32F2F"
            sx={{ letterSpacing: 1 }}
          >
            Üyelik Paketleri
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="error"
          sx={{ fontWeight: 600, borderRadius: 3, boxShadow: 2 }}
          onClick={() =>
            navigate(localStorage.getItem("token") ? "/dashboard" : "/")
          }
        >
          Ana Menüye Dön
        </Button>
      </Stack>
      {/* Kullanıcı bakiyesi gösterimi */}
      {localStorage.getItem("token") && (
        <Typography
          variant="subtitle1"
          sx={{
            bgcolor: "#fbc02d",
            color: "#d32f2f",
            px: 2,
            py: 0.5,
            borderRadius: 2,
            fontWeight: 700,
            mb: 3,
            fontSize: 18,
            boxShadow: 1,
            textAlign: "center",
            maxWidth: 300,
            mx: "auto",
          }}
        >
          Bakiye: ₺{balance}
        </Typography>
      )}
      {loading ? (
        <Stack
          direction="row"
          flexWrap="wrap"
          gap={4}
          justifyContent="center"
          mt={4}
        >
          {[...Array(3)].map((_, i) => (
            <Skeleton
              key={i}
              variant="rectangular"
              width={320}
              height={180}
              sx={{ borderRadius: 4 }}
            />
          ))}
        </Stack>
      ) : packages.length === 0 ? (
        <Box sx={{ textAlign: "center", mt: 8 }}>
          <Typography variant="h6" color="text.secondary">
            Henüz üyelik paketi eklenmemiş.
          </Typography>
        </Box>
      ) : (
        <Stack direction="row" flexWrap="wrap" gap={4} justifyContent="center">
          {packages.map((pkg) => (
            <Fade in timeout={800} key={pkg._id}>
              <Card
                sx={{
                  borderRadius: 4,
                  boxShadow: 6,
                  p: 2,
                  width: { xs: "100%", sm: 320, md: 300 },
                  maxWidth: 340,
                  bgcolor: pkg.isActive ? "rgba(255,255,255,0.97)" : "#eee",
                  opacity: pkg.isActive ? 1 : 0.6,
                  position: "relative",
                  transition: "0.2s",
                  "&:hover": {
                    boxShadow: 12,
                    transform: "scale(1.03)",
                  },
                }}
              >
                <CardContent>
                  <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                    <CreditCardIcon color="primary" />
                    <Typography variant="h6" fontWeight={700} color="#D32F2F">
                      {pkg.name}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" mb={1}>
                    {pkg.description || "Açıklama yok."}
                  </Typography>
                  <Chip
                    icon={<EmojiEventsIcon />}
                    label={`${pkg.durationDays} gün`}
                    color="info"
                    size="small"
                    sx={{ fontWeight: 600, mb: 1 }}
                  />
                  <Typography variant="h5" fontWeight={700} color="#111" mb={1}>
                    ₺{pkg.price}
                  </Typography>
                  {!pkg.isActive && (
                    <Chip
                      label="Pasif"
                      color="default"
                      size="small"
                      sx={{ position: "absolute", top: 12, right: 12 }}
                    />
                  )}
                  {pkg.isActive &&
                    (localStorage.getItem("token") ? (
                      <Button
                        variant="contained"
                        color="inherit"
                        fullWidth
                        sx={{
                          mt: 2,
                          fontWeight: 700,
                          borderRadius: 2,
                          bgcolor: "#111",
                          color: "#fff",
                          "&:hover": { bgcolor: "#222" },
                        }}
                        onClick={() => handleBuy(pkg._id, pkg.price)}
                        disabled={buyingId === pkg._id || balance < pkg.price}
                      >
                        {buyingId === pkg._id
                          ? "Satın Alınıyor..."
                          : balance < pkg.price
                          ? "Yetersiz Bakiye"
                          : "Satın Al"}
                      </Button>
                    ) : (
                      <Button
                        variant="contained"
                        color="inherit"
                        fullWidth
                        sx={{
                          mt: 2,
                          fontWeight: 700,
                          borderRadius: 2,
                          bgcolor: "#111",
                          color: "#fff",
                          "&:hover": { bgcolor: "#222" },
                        }}
                        onClick={() =>
                          setSnackbar({
                            open: true,
                            message: "Giriş yapmalısınız",
                            severity: "error",
                          })
                        }
                      >
                        Satın Al
                      </Button>
                    ))}
                </CardContent>
              </Card>
            </Fade>
          ))}
        </Stack>
      )}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={2500}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <MuiAlert severity={snackbar.severity} sx={{ width: "100%" }}>
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
};

export default MembershipPage;
