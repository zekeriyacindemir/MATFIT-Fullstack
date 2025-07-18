import React from "react";
import { useNavigate } from "react-router-dom";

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
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        background: `url(${backgroundImage}) center center / cover no-repeat fixed`,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Navbar */}
      <nav
        style={{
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
          padding: "0 32px",
          fontFamily: "Roboto, Helvetica, Arial, sans-serif",
        }}
      >
        {/* Sol: Logo ve MatFit */}
        <div style={{ display: "flex", alignItems: "center" }}>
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
        </div>
        {/* Menü */}
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          {navItems.map((item) => (
            <button
              key={item.label}
              style={navBtnBoxStyle}
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </button>
          ))}
        </div>
        {/* Sağ taraf */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            style={{
              ...navBtnBoxStyle,
              background: "#222",
              color: "#fff",
              fontWeight: 700,
            }}
            onClick={() => navigate("/login")}
          >
            Üye Girişi
          </button>
          <button
            style={{
              background: "#e53935",
              color: "#fff",
              fontWeight: 700,
              fontSize: 17,
              border: "none",
              borderRadius: 12,
              padding: "10px 24px",
              cursor: "pointer",
              marginLeft: 4,
              boxShadow: "0 2px 8px 0 rgba(229,57,53,0.08)",
              transition: "background 0.2s",
              outline: "none",
            }}
            onClick={() => navigate("/register")}
            onMouseOver={(e) => (e.currentTarget.style.background = "#b71c1c")}
            onMouseOut={(e) => (e.currentTarget.style.background = "#e53935")}
          >
            BİZE KATIL
          </button>
        </div>
      </nav>
      {/* Hero Section */}
      <div
        style={{
          position: "relative",
          textAlign: "center",
          padding: "60px 10px",
        }}
      >
        {/* Hero arka plan görseli kaldırıldı, sadece overlay ve içerik kaldı */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(255,255,255,0.7)",
          }}
        ></div>
        <div
          style={{
            position: "relative",
            zIndex: 1,
            maxWidth: 700,
            margin: "0 auto",
          }}
        >
          <h1
            style={{
              fontSize: 36,
              fontWeight: 800,
              color: "#d32f2f",
              marginBottom: 24,
              lineHeight: 1.2,
            }}
          >
            Hayalindeki vücuda <span style={{ color: "#fbc02d" }}>MatFit</span>{" "}
            ile ulaş!
          </h1>
          <p
            style={{
              fontSize: 20,
              color: "#444",
              fontWeight: 500,
              marginBottom: 32,
            }}
          >
            Modern spor salonu deneyimi, profesyonel antrenörler ve esnek üyelik
            paketleriyle MatFit her zaman yanında!
          </p>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <button
              style={{
                background: "#d32f2f",
                color: "white",
                fontWeight: "bold",
                padding: "16px 40px",
                borderRadius: 32,
                fontSize: 18,
                border: "none",
                marginBottom: 8,
                cursor: "pointer",
              }}
              onClick={() => navigate("/register")}
            >
              Hemen Üye Ol
            </button>
          </div>
        </div>
      </div>
      {/* Hakkımızda Bölümü */}
      <section
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "center",
          marginTop: 40,
          marginBottom: 40,
        }}
      >
        <div
          style={{
            background: "#fff",
            borderRadius: 24,
            boxShadow: "0 4px 24px 0 rgba(0,0,0,0.07)",
            maxWidth: 700,
            width: "95%",
            padding: "36px 28px 32px 28px",
            textAlign: "left",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 12,
            }}
          >
            <span style={{ fontSize: 32 }}>🏋️‍♂️</span>
            <h2
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: "#d32f2f",
                margin: 0,
              }}
            >
              Hakkımızda
            </h2>
          </div>
          <p
            style={{
              fontSize: 18,
              color: "#333",
              marginBottom: 18,
              fontWeight: 500,
            }}
          >
            MatFit, sağlıklı yaşamı herkes için ulaşılabilir kılmak amacıyla
            kurulmuş yenilikçi bir fitness platformudur. Amacımız, sporun sadece
            fiziksel değil aynı zamanda zihinsel sağlığa da katkı sağlayan bir
            yaşam biçimi olduğunu herkese göstermek.
          </p>
          <p style={{ fontSize: 17, color: "#444", marginBottom: 18 }}>
            Profesyonel antrenörlerimiz, bilimsel temellere dayanan antrenman
            programlarımız ve kişiye özel beslenme planlarımız ile
            kullanıcılarımıza en iyi hizmeti sunmayı hedefliyoruz. İster evde
            ister spor salonunda olun, ihtiyaçlarınıza uygun çözümlerle
            yanınızdayız.
          </p>
          <p style={{ fontSize: 17, color: "#444", marginBottom: 18 }}>
            Güçlü teknolojik altyapımız sayesinde, üyelerimiz antrenmanlarını ve
            ilerlemelerini kolayca takip edebilir, online rezervasyon yapabilir,
            profil verilerini yönetebilir ve uzman desteğine hızlıca ulaşabilir.
          </p>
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
          <p
            style={{
              fontSize: 17,
              color: "#222",
              fontWeight: 600,
              marginTop: 18,
            }}
          >
            Sporu bir yaşam biçimi haline getirmek isteyen herkesi MatFit
            ailesine katılmaya davet ediyoruz.
            <br />
            <span style={{ color: "#d32f2f", fontWeight: 800 }}>
              Haydi, şimdi harekete geç!
            </span>
          </p>
        </div>
      </section>
      {/* Sonraki adımda: Kart grid ve alt slogan */}
    </div>
  );
};

// Navbar buton kutu stili
const navBtnBoxStyle: React.CSSProperties = {
  background: "#222",
  color: "#fff",
  fontWeight: 700,
  fontSize: 16,
  border: "none",
  borderRadius: 10,
  padding: "10px 18px",
  cursor: "pointer",
  transition: "background 0.2s, color 0.2s",
  outline: "none",
  boxShadow: "0 1px 4px 0 rgba(0,0,0,0.08)",
  margin: 0,
  letterSpacing: 1,
};

export default LandingPage;
