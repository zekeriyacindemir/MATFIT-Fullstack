import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Avatar,
  CircularProgress,
  Snackbar,
  Alert as MuiAlert,
  Stack,
  IconButton,
  InputAdornment,
  AppBar,
  Toolbar,
  Chip,
} from "@mui/material";
import PhotoCamera from "@mui/icons-material/PhotoCamera";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import FlagIcon from "@mui/icons-material/Flag";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import { useNavigate } from "react-router-dom";
import Collapse from "@mui/material/Collapse";
import Grow from "@mui/material/Grow";
import Dialog from "@mui/material/Dialog";

interface User {
  username: string;
  email: string;
  phone?: string;
  hedef?: string;
  tercihler?: string;
  profilePic?: string;
  membershipStatus?: string;
}

const ProfilePage: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);
  const [profilePicPreview, setProfilePicPreview] = useState<string | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    phone: "",
    hedef: "",
    tercihler: "",
    oldPassword: "",
    password: "",
  });
  const [editOpen, setEditOpen] = useState(false);
  const [membership, setMembership] = useState<any>(null);
  const [membershipLoading, setMembershipLoading] = useState(true);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });
  const [openPicModal, setOpenPicModal] = useState(false);

  // useEffect ile sadece profil bilgisini çek
  useEffect(() => {
    const token = localStorage.getItem("token");
    axios
      .get("/api/profile/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setUser(res.data);
        setForm({
          username: res.data.username || "",
          email: res.data.email || "",
          phone: res.data.phone || "",
          hedef: res.data.hedef || "",
          tercihler: res.data.tercihler || "",
          oldPassword: "",
          password: "",
        });
        setMembershipLoading(false);
        // Üyelik bilgisini burada çek
        axios
          .get(`/api/membership/user/${res.data._id}`, {
            headers: { Authorization: `Bearer ${token}` },
          })
          .then((mres) => {
            const active = (mres.data || []).find(
              (m: any) => m.status === "active"
            );
            setMembership(active || null);
            setMembershipLoading(false);
          })
          .catch(() => {
            setMembership(null);
            setMembershipLoading(false);
          });
      })
      .catch(() => {
        setMembership(null);
        setMembershipLoading(false);
      });
  }, []);

  const handleEdit = () => {
    setEditMode(true);
    setEditOpen(true);
  };
  const handleCancel = () => {
    setEditMode(false);
    setEditOpen(false);
    if (user) {
      setForm({
        username: user.username || "",
        email: user.email || "",
        phone: user.phone || "",
        hedef: user.hedef || "",
        tercihler: user.tercihler || "",
        oldPassword: "",
        password: "",
      });
      setProfilePicFile(null);
      setProfilePicPreview(null);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setSaving(true);
    const token = localStorage.getItem("token");
    try {
      // Profil güncelle
      await axios.put(
        "/api/profile/me",
        {
          username: form.username,
          email: form.email,
          phone: form.phone,
          hedef: form.hedef,
          tercihler: form.tercihler,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Şifre değişikliği
      if (form.password || form.oldPassword) {
        if (!form.password || !form.oldPassword) {
          setSnackbar({
            open: true,
            message:
              "Şifre değiştirmek için hem eski hem yeni şifreyi doldurmalısınız.",
            severity: "error",
          });
          setSaving(false);
          return;
        }
        await axios.put(
          "/api/profile/me/password",
          { oldPassword: form.oldPassword, newPassword: form.password },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      // Profil fotoğrafı yükleme
      if (profilePicFile) {
        const data = new FormData();
        data.append("profilePic", profilePicFile);
        await axios.post("/api/profile/me/picture", data, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
      }
      setSuccess("Profil başarıyla güncellendi.");
      setEditMode(false);
      // Bilgileri tekrar çek
      const res = await axios.get("/api/profile/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
      setForm({
        username: res.data.username || "",
        email: res.data.email || "",
        phone: res.data.phone || "",
        hedef: res.data.hedef || "",
        tercihler: res.data.tercihler || "",
        oldPassword: "",
        password: "",
      });
      setProfilePicFile(null);
      setProfilePicPreview(null);
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || "Profil güncellenemedi.",
        severity: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleProfilePicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProfilePicFile(e.target.files[0]);
      setProfilePicPreview(URL.createObjectURL(e.target.files[0]));
    }
  };

  // Üyelik iptal fonksiyonu
  const handleCancelMembership = async () => {
    setCancelLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.delete("/api/membership/cancel/my", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMembership(null);
      // Backend'den dönen mesajı tam olarak göster
      setSnackbar({
        open: true,
        message: res.data?.message || "Üyelik başarıyla iptal edildi!",
        severity: "success",
      });
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.error || "İptal başarısız.",
        severity: "error",
      });
    } finally {
      setCancelLoading(false);
    }
  };

  // Profil fotoğrafı silme fonksiyonu
  const handleDeleteProfilePic = async () => {
    const token = localStorage.getItem("token");
    try {
      await axios.delete("/api/profile/me/picture", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfilePicFile(null);
      setProfilePicPreview(null);
      setUser((prev) => (prev ? { ...prev, profilePic: "" } : prev));
      setSnackbar({
        open: true,
        message: "Profil fotoğrafı silindi.",
        severity: "success",
      });
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || "Profil fotoğrafı silinemedi.",
        severity: "error",
      });
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100vw",
        backgroundImage:
          'url("https://i.pinimg.com/1200x/d6/5c/11/d65c11b8b010fd30b16ed911d2a5eaa5.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <AppBar position="static" sx={{ bgcolor: "#111" }} elevation={2}>
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <FitnessCenterIcon fontSize="large" />
            <Typography variant="h6" fontWeight={700} color="inherit">
              MatFit
            </Typography>
          </Box>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() =>
              navigate(localStorage.getItem("token") ? "/dashboard" : "/")
            }
            color="inherit"
            sx={{ fontWeight: 600 }}
          >
            Ana Menüye Dön
          </Button>
        </Toolbar>
      </AppBar>
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Grow in timeout={800}>
          <Card
            sx={{
              maxWidth: 420,
              width: "100%",
              borderRadius: 4,
              boxShadow: 8,
              position: "relative",
              overflow: "visible",
            }}
          >
            <Box
              sx={{
                position: "relative",
                display: "flex",
                justifyContent: "center",
                mt: -8,
              }}
            >
              <Avatar
                src={
                  profilePicPreview ||
                  (user?.profilePic
                    ? user.profilePic + "?t=" + new Date().getTime()
                    : undefined)
                }
                sx={{
                  width: 120,
                  height: 120,
                  border: "4px solid white",
                  boxShadow: 3,
                  transition: "0.3s",
                  "&:hover": { transform: "scale(1.05)" },
                  cursor:
                    profilePicPreview || user?.profilePic
                      ? "pointer"
                      : "default",
                }}
                onClick={() =>
                  (profilePicPreview || user?.profilePic) &&
                  setOpenPicModal(true)
                }
              >
                <PersonIcon sx={{ fontSize: 60 }} />
              </Avatar>
              {editMode && (
                <IconButton
                  sx={{
                    position: "absolute",
                    bottom: 8,
                    right: "calc(50% - 60px)",
                    bgcolor: "white",
                    boxShadow: 2,
                    transition: "0.2s",
                    "&:hover": { bgcolor: "#fbc02d", transform: "scale(1.2)" },
                  }}
                  component="label"
                >
                  <PhotoCamera />
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleProfilePicChange}
                    ref={fileInputRef}
                  />
                </IconButton>
              )}
            </Box>
            {/* Profil fotoğrafı sil butonu avatarın hemen altında, ortalanmış ve küçük */}
            {editMode && (profilePicPreview || user?.profilePic) && (
              <Box
                sx={{ display: "flex", justifyContent: "center", mt: 1, mb: 1 }}
              >
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  sx={{
                    fontWeight: 600,
                    borderRadius: 2,
                    px: 2,
                    minWidth: 0,
                    fontSize: 13,
                  }}
                  onClick={handleDeleteProfilePic}
                >
                  Profil Resmini Sil
                </Button>
              </Box>
            )}
            <CardContent>
              <Stack spacing={2}>
                <Typography variant="h5" align="center" fontWeight={700}>
                  {user?.username}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <EmailIcon color="action" />
                  <Typography>{user?.email}</Typography>
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center">
                  <PhoneIcon color="action" />
                  <Typography>{user?.phone || "-"}</Typography>
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center">
                  <FlagIcon color="action" />
                  <Typography>{user?.hedef || "-"}</Typography>
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center">
                  <FitnessCenterIcon color="action" />
                  <Typography>{user?.tercihler || "-"}</Typography>
                </Stack>
                <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                  {!editMode ? (
                    <Button
                      variant="contained"
                      color="inherit"
                      startIcon={<EditIcon />}
                      onClick={handleEdit}
                      sx={{
                        px: 4,
                        py: 1.5,
                        fontWeight: 600,
                        fontSize: 18,
                        borderRadius: 3,
                        boxShadow: 3,
                        transition: "0.2s",
                        bgcolor: "#111",
                        color: "#fff",
                        "&:hover": {
                          bgcolor: "#222",
                          color: "#fff",
                          transform: "scale(1.07)",
                        },
                      }}
                    >
                      Düzenle
                    </Button>
                  ) : null}
                </Box>
                <Collapse in={editOpen}>
                  {editMode && (
                    <Stack spacing={2} mt={2}>
                      <TextField
                        label="Kullanıcı Adı"
                        name="username"
                        value={form.username}
                        onChange={handleChange}
                        fullWidth
                      />
                      <TextField
                        label="E-posta"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        fullWidth
                      />
                      <TextField
                        label="Telefon"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        fullWidth
                      />
                      <TextField
                        label="Hedef"
                        name="hedef"
                        value={form.hedef}
                        onChange={handleChange}
                        fullWidth
                      />
                      <TextField
                        label="Tercihler"
                        name="tercihler"
                        value={form.tercihler}
                        onChange={handleChange}
                        fullWidth
                      />
                      <TextField
                        label="Eski Şifre"
                        name="oldPassword"
                        value={form.oldPassword}
                        onChange={handleChange}
                        type={showPassword ? "text" : "password"}
                        fullWidth
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => setShowPassword(!showPassword)}
                              >
                                {showPassword ? (
                                  <VisibilityOff />
                                ) : (
                                  <Visibility />
                                )}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                      <TextField
                        label="Yeni Şifre"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        type={showPassword ? "text" : "password"}
                        fullWidth
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => setShowPassword(!showPassword)}
                              >
                                {showPassword ? (
                                  <VisibilityOff />
                                ) : (
                                  <Visibility />
                                )}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                      <Box
                        sx={{
                          display: "flex",
                          gap: 2,
                          justifyContent: "center",
                        }}
                      >
                        <Button
                          variant="contained"
                          color="inherit"
                          startIcon={<SaveIcon />}
                          onClick={handleSave}
                          disabled={saving}
                          sx={{
                            px: 4,
                            py: 1.5,
                            fontWeight: 600,
                            fontSize: 18,
                            borderRadius: 3,
                            boxShadow: 3,
                            transition: "0.2s",
                            bgcolor: "#111",
                            color: "#fff",
                            "&:hover": {
                              bgcolor: "#222",
                              color: "#fff",
                              transform: "scale(1.07)",
                            },
                          }}
                        >
                          Kaydet
                        </Button>
                        <Button
                          variant="outlined"
                          color="error"
                          startIcon={<CancelIcon />}
                          onClick={handleCancel}
                          disabled={saving}
                          sx={{
                            px: 4,
                            py: 1.5,
                            fontWeight: 600,
                            fontSize: 18,
                            borderRadius: 3,
                            boxShadow: 3,
                            transition: "0.2s",
                            "&:hover": {
                              bgcolor: "#d32f2f",
                              color: "white",
                              transform: "scale(1.07)",
                            },
                          }}
                        >
                          İptal
                        </Button>
                      </Box>
                    </Stack>
                  )}
                </Collapse>
              </Stack>
            </CardContent>
          </Card>
        </Grow>
      </Box>
      {membershipLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", my: 2 }}>
          <CircularProgress size={28} />
        </Box>
      ) : membership ? (
        <Box
          sx={{
            mt: 2,
            mb: 2,
            p: 2,
            bgcolor: "#fbc02d22",
            borderRadius: 3,
            boxShadow: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Typography
            variant="subtitle1"
            fontWeight={700}
            color="#d32f2f"
            mb={1}
          >
            Aktif Üyelik Bilgisi
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center" mb={1}>
            <EmojiEventsIcon color="primary" />
            <Typography fontWeight={600}>
              {membership.startDate
                ? `Başlangıç: ${new Date(
                    membership.startDate
                  ).toLocaleDateString()}`
                : ""}
            </Typography>
            <Typography fontWeight={600}>
              {membership.endDate
                ? `Bitiş: ${new Date(membership.endDate).toLocaleDateString()}`
                : ""}
            </Typography>
          </Stack>
          <Chip
            label={`Kalan gün: ${Math.max(
              0,
              Math.ceil(
                (new Date(membership.endDate).getTime() - Date.now()) /
                  (1000 * 60 * 60 * 24)
              )
            )}`}
            color="info"
            sx={{ fontWeight: 700, mb: 1 }}
          />
          <Button
            variant="outlined"
            color="error"
            startIcon={<CancelIcon />}
            onClick={handleCancelMembership}
            disabled={cancelLoading}
            sx={{ mt: 1, fontWeight: 700 }}
          >
            {cancelLoading ? "İptal Ediliyor..." : "Üyelik İptal Et"}
          </Button>
        </Box>
      ) : (
        <Typography
          variant="body2"
          color="text.secondary"
          align="center"
          sx={{ mt: 2 }}
        >
          Aktif üyeliğiniz bulunmamaktadır.
        </Typography>
      )}
      <Snackbar
        open={!!success}
        autoHideDuration={2000}
        onClose={() => setSuccess(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <MuiAlert severity="success" sx={{ width: "100%" }}>
          {success}
        </MuiAlert>
      </Snackbar>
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
      {/* Profil fotoğrafı büyük gösterim modalı */}
      <Dialog
        open={openPicModal}
        onClose={() => setOpenPicModal(false)}
        maxWidth="xs"
      >
        <Box
          sx={{
            p: 3,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            bgcolor: "#fff",
          }}
        >
          <Avatar
            src={
              profilePicPreview ||
              (user?.profilePic
                ? user.profilePic + "?t=" + new Date().getTime()
                : undefined)
            }
            sx={{
              width: 260,
              height: 260,
              border: "6px solid #d32f2f",
              boxShadow: 8,
              mb: 2,
            }}
          >
            <PersonIcon sx={{ fontSize: 120 }} />
          </Avatar>
          <Button
            variant="contained"
            color="error"
            onClick={() => setOpenPicModal(false)}
          >
            Kapat
          </Button>
        </Box>
      </Dialog>
    </Box>
  );
};

export default ProfilePage;
