import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Chip,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Fade,
  TextField,
  InputAdornment,
  Skeleton,
} from "@mui/material";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";

interface Trainer {
  _id: string;
  name: string;
  bio?: string;
  specialties?: string[];
  experience?: number;
  certificates?: string[];
  imageUrl?: string;
}

const TrainersPage: React.FC = () => {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Trainer | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState<string | null>(null);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    axios
      .get("/api/trainers")
      .then((res) => setTrainers(res.data.trainers || res.data))
      .catch(() => setTrainers([]))
      .finally(() => setLoading(false));
  }, []);

  // Tüm branşları çıkar
  const allSpecialties = Array.from(
    new Set(trainers.flatMap((t) => t.specialties || []))
  );

  // Filtrelenmiş antrenörler
  const filtered = trainers.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      (t.specialties &&
        t.specialties.some((sp) =>
          sp.toLowerCase().includes(search.toLowerCase())
        ));
    const matchesSpecialty =
      !specialtyFilter ||
      (t.specialties && t.specialties.includes(specialtyFilter));
    return matchesSearch && matchesSpecialty;
  });

  const handleOpen = (trainer: Trainer) => {
    setSelected(trainer);
    setModalOpen(true);
  };
  const handleClose = () => {
    setModalOpen(false);
    setSelected(null);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
        backgroundImage:
          'url("https://i.pinimg.com/1200x/4f/ac/47/4fac47aab141cf9e807d0a107b7bedfd.jpg")',
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        p: { xs: 2, md: 6 },
      }}
    >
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
          onClick={() => navigate(token ? "/dashboard" : "/")}
        >
          Ana Menüye Dön
        </Button>
      </Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Box
          sx={{
            bgcolor: "rgba(255,255,255,0.92)",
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
            sx={{ letterSpacing: 1, color: "#111" }}
          >
            Antrenörlerimiz
          </Typography>
        </Box>
      </Stack>
      {/* Arama ve filtre barı */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        alignItems={{ sm: "center" }}
        justifyContent="center"
        sx={{ mb: 4 }}
      >
        <TextField
          placeholder="İsim veya branş ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={{ minWidth: 220, bgcolor: "white", borderRadius: 2 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Chip
            label="Tümü"
            onClick={() => setSpecialtyFilter(null)}
            sx={{
              fontWeight: 700,
              bgcolor: !specialtyFilter ? "#d32f2f" : "rgba(255,255,255,0.85)",
              color: !specialtyFilter ? "#fff" : "#222",
              border: !specialtyFilter ? "2px solid #d32f2f" : "2px solid #fff",
              boxShadow: 2,
              mr: 1,
              mb: 1,
              "&:hover": {
                bgcolor: !specialtyFilter ? "#b71c1c" : "rgba(255,255,255,1)",
              },
            }}
          />
          {allSpecialties.map((sp) => (
            <Chip
              key={sp}
              label={sp}
              onClick={() => setSpecialtyFilter(sp)}
              sx={{
                fontWeight: 700,
                bgcolor:
                  specialtyFilter === sp ? "#d32f2f" : "rgba(255,255,255,0.85)",
                color: specialtyFilter === sp ? "#fff" : "#222",
                border:
                  specialtyFilter === sp
                    ? "2px solid #d32f2f"
                    : "2px solid #fff",
                boxShadow: 2,
                mr: 1,
                mb: 1,
                "&:hover": {
                  bgcolor:
                    specialtyFilter === sp ? "#b71c1c" : "rgba(255,255,255,1)",
                },
              }}
            />
          ))}
        </Stack>
      </Stack>
      {/* Kartlar alanı */}
      {loading ? (
        <Stack
          direction="row"
          flexWrap="wrap"
          gap={4}
          justifyContent="center"
          mt={4}
        >
          {[...Array(4)].map((_, i) => (
            <Skeleton
              key={i}
              variant="rectangular"
              width={300}
              height={220}
              sx={{ borderRadius: 4 }}
            />
          ))}
        </Stack>
      ) : filtered.length === 0 ? (
        <Box sx={{ textAlign: "center", mt: 8 }}>
          <Typography variant="h6" color="text.secondary">
            Aradığınız kriterlere uygun antrenör bulunamadı.
          </Typography>
        </Box>
      ) : (
        <Stack direction="row" flexWrap="wrap" gap={4} justifyContent="center">
          {filtered.map((trainer) => (
            <Fade in timeout={800} key={trainer._id}>
              <Card
                sx={{
                  borderRadius: 5,
                  boxShadow: 8,
                  p: 2.5,
                  cursor: "pointer",
                  transition: "0.25s",
                  width: { xs: "100%", sm: 340, md: 320 },
                  maxWidth: 360,
                  bgcolor: "rgba(255,255,255,0.95)",
                  background:
                    "linear-gradient(135deg, #fff 60%, #fbc02d22 100%)",
                  border: "2px solid transparent",
                  "&:hover": {
                    boxShadow: 16,
                    transform: "scale(1.04)",
                    borderColor: "#d32f2f",
                  },
                }}
                onClick={() => handleOpen(trainer)}
              >
                <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                  <Avatar
                    src={trainer.imageUrl}
                    sx={{
                      width: 100,
                      height: 100,
                      boxShadow: 6,
                      border: "4px solid #d32f2f",
                      bgcolor: "#fff",
                      mb: 1,
                    }}
                  >
                    <FitnessCenterIcon
                      sx={{ fontSize: 54, color: "#d32f2f" }}
                    />
                  </Avatar>
                </Box>
                <CardContent>
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    align="center"
                    sx={{ color: "#111", mb: 1, letterSpacing: 0.5 }}
                  >
                    {trainer.name}
                  </Typography>
                  <Stack
                    direction="row"
                    spacing={1}
                    justifyContent="center"
                    mt={1}
                    flexWrap="wrap"
                  >
                    {trainer.specialties?.map((sp, i) => (
                      <Chip
                        key={i}
                        label={sp}
                        color="primary"
                        size="small"
                        icon={<FitnessCenterIcon fontSize="small" />}
                        sx={{
                          fontWeight: 600,
                          bgcolor: "#fbc02d22",
                          color: "#d32f2f",
                          border: "1px solid #d32f2f",
                          mr: 0.5,
                          mb: 0.5,
                        }}
                      />
                    ))}
                  </Stack>
                  <Stack
                    direction="row"
                    spacing={1}
                    justifyContent="center"
                    mt={1}
                  >
                    <Chip
                      icon={<EmojiEventsIcon />}
                      label={`${trainer.experience || 0} yıl deneyim`}
                      color="default"
                      size="small"
                      sx={{
                        fontWeight: 600,
                        bgcolor: "#222",
                        color: "#fff",
                        border: "1px solid #d32f2f",
                      }}
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Fade>
          ))}
        </Stack>
      )}
      {/* Detay Modalı */}
      <Dialog open={modalOpen} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle
          sx={{
            fontWeight: 700,
            color: "#d32f2f",
            bgcolor: "#fff",
            borderTopLeftRadius: 8,
            borderTopRightRadius: 8,
          }}
        >
          {selected?.name}
        </DialogTitle>
        <DialogContent
          sx={{
            bgcolor: "#fff",
            borderBottomLeftRadius: 8,
            borderBottomRightRadius: 8,
            p: 4,
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Avatar
              src={selected?.imageUrl}
              sx={{
                width: 130,
                height: 130,
                boxShadow: 8,
                border: "5px solid #d32f2f",
                bgcolor: "#fff",
                mb: 2,
              }}
            >
              <FitnessCenterIcon sx={{ fontSize: 60, color: "#d32f2f" }} />
            </Avatar>
            <Typography variant="subtitle1" align="center" sx={{ mb: 2 }}>
              {selected?.bio || "Biyografi bilgisi eklenmemiş."}
            </Typography>
            <Stack
              direction="row"
              spacing={1}
              justifyContent="center"
              flexWrap="wrap"
              mb={2}
            >
              {selected?.specialties?.map((sp, i) => (
                <Chip
                  key={i}
                  label={sp}
                  color="primary"
                  size="small"
                  icon={<FitnessCenterIcon fontSize="small" />}
                  sx={{
                    fontWeight: 600,
                    bgcolor: "#fbc02d22",
                    color: "#d32f2f",
                    border: "1px solid #d32f2f",
                    mr: 0.5,
                    mb: 0.5,
                  }}
                />
              ))}
            </Stack>
            <Stack direction="row" spacing={1} justifyContent="center" mb={2}>
              <Chip
                icon={<EmojiEventsIcon />}
                label={`${selected?.experience || 0} yıl deneyim`}
                color="default"
                size="small"
                sx={{
                  fontWeight: 600,
                  bgcolor: "#222",
                  color: "#fff",
                  border: "1px solid #d32f2f",
                }}
              />
            </Stack>
            <Stack
              direction="row"
              spacing={1}
              justifyContent="center"
              flexWrap="wrap"
            >
              {selected?.certificates?.map((cert, i) => (
                <Chip
                  key={i}
                  label={cert}
                  color="info"
                  size="small"
                  icon={<WorkspacePremiumIcon fontSize="small" />}
                  sx={{
                    fontWeight: 600,
                    bgcolor: "#e3f2fd",
                    color: "#1976d2",
                    border: "1px solid #1976d2",
                    mr: 0.5,
                    mb: 0.5,
                  }}
                />
              ))}
            </Stack>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="error" variant="contained">
            Kapat
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TrainersPage;
