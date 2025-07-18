import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Stack, Button, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";

const backgroundImage =
  "https://www.sincansporsalonu.com/wp-content/uploads/2021/09/sincan-spor-salonu.png";

const navItems = [
  { label: "Anasayfa", path: "/" },
  { label: "Ürünler", path: "/products" },
  { label: "Antrenörler", path: "/trainers" },
  { label: "Üyelik Paketleri", path: "/membership" },
];

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        background: `url(${backgroundImage}) center center / cover no-repeat fixed`,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Navbar */}
      <Box
        component="nav"
        sx={{
          width: "100%",
          background: "#D32F2F",
          color: "#fff",
          borderBottom: "1px solid #222",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 10,
          minHeight: 72,
          px: isMobile ? 1 : 4,
          fontFamily: "Roboto, Helvetica, Arial, sans-serif",
        }}
      >
        {/* Sol: Logo ve MatFit */}
        <Stack direction="row" alignItems="center" spacing={1}>
          <svg
            width={isMobile ? 28 : 36}
            height={isMobile ? 28 : 36}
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
          <Typography
            sx={{
              fontWeight: 900,
              fontSize: isMobile ? 22 : 32,
              color: "#fff",
              userSelect: "none",
              display: "inline-block",
              flexShrink: 0,
              lineHeight: 1.5,
              letterSpacing: "0.00938em",
            }}
          >
            MatFit
          </Typography>
        </Stack>
        {/* Menü */}
        <Stack
          direction={isMobile ? "column" : "row"}
          spacing={isMobile ? 0.5 : 2}
          alignItems="center"
          sx={{ gap: isMobile ? 0.5 : 2 }}
        >
          {navItems.map((item) => (
            <Button
              key={item.label}
              variant="text"
              sx={{
                color: "#fff",
                fontWeight: 600,
                fontSize: isMobile ? 14 : 16,
                px: isMobile ? 1 : 2,
                minWidth: 0,
              }}
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </Button>
          ))}
        </Stack>
        {/* Sağ taraf */}
        <Stack direction="row" alignItems="center" spacing={1}>
          <Button
            variant="contained"
            color="inherit"
            sx={{
              bgcolor: "#222",
              color: "#fff",
              fontWeight: 700,
              fontSize: isMobile ? 13 : 17,
              borderRadius: 2,
              px: isMobile ? 1.5 : 3,
              py: isMobile ? 0.5 : 1,
            }}
            onClick={() => navigate("/login")}
          >
            Üye Girişi
          </Button>
          <Button
            variant="contained"
            color="error"
            sx={{
              fontWeight: 700,
              fontSize: isMobile ? 13 : 17,
              borderRadius: 3,
              px: isMobile ? 2 : 4,
              py: isMobile ? 0.7 : 1.2,
              ml: 0.5,
              boxShadow: 2,
              transition: "background 0.2s",
            }}
            onClick={() => navigate("/register")}
          >
            BİZE KATIL
          </Button>
        </Stack>
      </Box>
      {/* Hero Section */}
      <Box
        sx={{
          position: "relative",
          textAlign: "center",
          py: isMobile ? 4 : 8,
          px: isMobile ? 1 : 2,
        }}
      >
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background: "rgba(255,255,255,0.7)",
          }}
        ></Box>
        <Box
          sx={{ position: "relative", zIndex: 1, maxWidth: 700, mx: "auto" }}
        >
          <Typography
            variant="h1"
            sx={{
              fontSize: isMobile ? 24 : 36,
              fontWeight: 800,
              color: "#d32f2f",
              mb: 3,
              lineHeight: 1.2,
            }}
          >
            Hayalindeki vücuda <span style={{ color: "#fbc02d" }}>MatFit</span>{" "}
            ile ulaş!
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontSize: isMobile ? 15 : 20,
              color: "#444",
              fontWeight: 500,
              mb: 4,
            }}
          >
            Modern spor salonu deneyimi, profesyonel antrenörler ve esnek üyelik
            paketleriyle MatFit her zaman yanında!
          </Typography>
          <Stack
            direction="column"
            gap={2}
            alignItems="center"
            justifyContent="center"
          >
            <Button
              variant="contained"
              color="error"
              sx={{
                fontWeight: "bold",
                px: isMobile ? 4 : 8,
                py: isMobile ? 1.5 : 2,
                borderRadius: 8,
                fontSize: isMobile ? 15 : 18,
                mb: 1,
              }}
              onClick={() => navigate("/register")}
            >
              Hemen Üye Ol
            </Button>
          </Stack>
        </Box>
      </Box>
      {/* Hakkımızda Bölümü */}
      <Box
        component="section"
        sx={{
          width: "100%",
          display: "flex",
          justifyContent: "center",
          mt: isMobile ? 3 : 5,
          mb: isMobile ? 3 : 5,
        }}
      >
        <Box
          sx={{
            background: "#fff",
            borderRadius: 4,
            boxShadow: 4,
            maxWidth: 700,
            width: "95%",
            p: isMobile ? 2 : 4,
            textAlign: "left",
            position: "relative",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1} mb={2}>
            <span style={{ fontSize: isMobile ? 22 : 32 }}>🏋️‍♂️</span>
            <Typography
              variant="h2"
              sx={{
                fontSize: isMobile ? 20 : 28,
                fontWeight: 800,
                color: "#d32f2f",
                m: 0,
              }}
            >
              Hakkımızda
            </Typography>
          </Stack>
          <Typography sx={{ fontSize: isMobile ? 14 : 18 }}>
            MatFit, sağlıklı yaşamı herkes için ulaşılabilir kılmak amacıyla
            kurulmuş yenilikçi bir fitness platformudur. Amacımız, sporun sadece
            fiziksel değil aynı zamanda zihinsel sağlığa da katkı sağlayan bir
            yaşam biçimi olduğunu herkese göstermek.
          </Typography>
          <Typography sx={{ fontSize: isMobile ? 14 : 18 }}>
            Profesyonel antrenörlerimiz, bilimsel temellere dayanan antrenman
            programlarımız ve kişiye özel beslenme planlarımız ile
            kullanıcılarımıza en iyi hizmeti sunmayı hedefliyoruz. İster evde
            ister spor salonunda olun, ihtiyaçlarınıza uygun çözümlerle
            yanınızdayız.
          </Typography>
          <Typography sx={{ fontSize: isMobile ? 14 : 18 }}>
            Güçlü teknolojik altyapımız sayesinde, üyelerimiz antrenmanlarını ve
            ilerlemelerini kolayca takip edebilir, online rezervasyon yapabilir,
            profil verilerini yönetebilir ve uzman desteğine hızlıca ulaşabilir.
          </Typography>
          <div style={{ margin: "24px 0 18px 0" }}>
            <span style={{ fontSize: 22, fontWeight: 700, color: "#fbc02d" }}>
              💡 Neden MatFit?
            </span>
            <ul
              style={{
                fontSize: 16,
                color: "#333",
                marginTop: 10,
                marginBottom: 0,
                paddingLeft: 24,
                lineHeight: 1.7,
              }}
            >
              <li>Uzman antrenörler</li>
              <li>Kişiselleştirilmiş antrenman ve beslenme planları</li>
              <li>Kullanıcı dostu ve güvenli dijital platform</li>
              <li>Esnek üyelik seçenekleri ve kampanyalar</li>
              <li>Topluluk desteği ve motivasyon kaynakları</li>
            </ul>
          </div>
          <Typography sx={{ fontSize: isMobile ? 14 : 18 }}>
            Sporu bir yaşam biçimi haline getirmek isteyen herkesi MatFit
            ailesine katılmaya davet ediyoruz.
            <br />
            <span style={{ color: "#d32f2f", fontWeight: 800 }}>
              Haydi, şimdi harekete geç!
            </span>
          </Typography>
        </Box>
      </Box>
      {/* Sonraki adımda: Kart grid ve alt slogan */}
    </Box>
  );
};

export default LandingPage;
