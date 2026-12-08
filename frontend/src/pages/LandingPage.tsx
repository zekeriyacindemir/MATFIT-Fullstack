import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import Add from "@mui/icons-material/Add";
import NetworkCanvas from "../components/NetworkCanvas";
import HeroVideo from "../components/HeroVideo";
import RotatingWord from "../components/RotatingWord";
import Magnetic from "../components/Magnetic";
import Marquee from "../components/Marquee";
import WireArt, { type ArtName } from "../components/WireArt";
import { api, pickList } from "../lib/api";
import { durationLabel, money } from "../lib/format";
import type { MembershipPackage, Trainer } from "../lib/types";
import { useAuth } from "../context/AuthContext";

const FALLBACK_TAGS = ["Fonksiyonel", "Kardiyo", "Pilates", "Crossfit", "Yoga", "Güç", "Kondisyon", "Yüzme"];

const STEPS: { title: string; text: string; art: ArtName }[] = [
  { title: "Hesabını oluştur", text: "Kullanıcı adın, e-postan ve telefonunla bir dakikada üye ol. Panelin hemen hazır olur.", art: "pulse" },
  { title: "Paketini seç", text: "45 günden bir yıla kadar süren paketlerden sana uyanı seç; ücreti bakiyenden düşülür.", art: "stopwatch" },
  { title: "Antrenörünle tanış", text: "Branşına göre antrenörleri filtrele, profilini incele ve uygun saate randevu al.", art: "kettlebell" },
  { title: "İlerlemeni takip et", text: "Kalan üyelik süreni, randevularını ve siparişlerini tek panelden izle.", art: "trophy" },
];

const FAQ = [
  { q: "Üyelik paketini nasıl satın alırım?", a: "Giriş yaptıktan sonra Üyelik sayfasından bir paket seç. Paket ücreti hesabındaki bakiyeden düşülür ve üyeliğin hemen başlar." },
  { q: "Bakiyemi nasıl yüklerim?", a: "Bakiye yüklemesi salon yönetimi tarafından yapılır. Güncel bakiyeni her zaman panelinde ve sepette görebilirsin." },
  { q: "Antrenörden nasıl randevu alırım?", a: "Antrenörler sayfasında bir antrenöre tıkla, tarih ve saat seç. Aynı saat başka bir üyeye ayrıldıysa sana farklı bir saat seçmen söylenir." },
  { q: "Üyeliğimi iptal edebilir miyim?", a: "Evet. Profil sayfanda aktif üyeliğini iptal edebilirsin; kalan gün sayın ve bitiş tarihin sana gösterilir." },
  { q: "Aynı anda iki paket alabilir miyim?", a: "Hayır. Aktif üyeliğin bitmeden yeni paket alınamaz; böylece yanlışlıkla iki kez ödeme yapılmaz." },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [packages, setPackages] = useState<MembershipPackage[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);

  useEffect(() => {
    api.get("/membership-packages").then((r) => setPackages(pickList<MembershipPackage>(r.data, "packages").filter((p) => p.isActive))).catch(() => {});
    api.get("/trainers").then((r) => setTrainers(pickList<Trainer>(r.data, "trainers"))).catch(() => {});
  }, []);

  const tags = Array.from(new Set(trainers.flatMap((t) => t.specialties ?? [])));

  return (
    <>
      <Hero />
      <Statement />
      <Marquee items={tags.length >= 4 ? tags : FALLBACK_TAGS} />
      <Process />
      {packages.length > 0 && <Packages packages={packages} authed={!!user} />}
      {trainers.length > 0 && <TrainersStrip trainers={trainers.slice(0, 4)} />}
      <Faq />
    </>
  );
}

/* ---------------- Hero ---------------- */
function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const intro = { duration: 1.1, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <section ref={ref} className="hero">
      <motion.div className="hero__bg" style={{ y }}>
        <HeroVideo />
      </motion.div>
      <NetworkCanvas density={0.6} className="hero__net" />

      <motion.div className="container hero__inner" style={{ opacity: fade }}>
        <div className="hero__word">
          <h1 className="display" aria-label="MatFit">
            {["MAT", "FIT"].map((line, i) => (
              <span key={line} style={{ display: "block", overflow: "hidden" }}>
                <motion.span style={{ display: "block" }} initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ ...intro, delay: 0.5 + i * 0.12 }}>
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="hero__type" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
            <RotatingWord words={["Güç antrenmanı", "Kardiyo", "Pilates", "Crossfit", "Kişisel antrenörlük"]} />
          </motion.p>
        </div>

        <motion.div className="hero__copy" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ ...intro, delay: 0.9 }}>
          <p className="lead">Uzman antrenörler, esnek üyelik paketleri ve takip edebileceğin bir antrenman düzeni. Hepsi tek salonda.</p>
          <div className="row" style={{ marginTop: 28, gap: 14 }}>
            <Magnetic>
              <Link to="/register" className="btn">Hemen üye ol</Link>
            </Magnetic>
            <Magnetic>
              <Link to="/membership" className="btn btn--ghost">Paketleri incele</Link>
            </Magnetic>
          </div>
        </motion.div>
      </motion.div>

      <nav className="hero__tabs" aria-label="Hızlı erişim">
        {[
          { to: "/trainers", label: "Antrenörler" },
          { to: "/membership", label: "Üyelik paketleri" },
          { to: "/products", label: "Mağaza" },
        ].map((t, i) => (
          <motion.div key={t.to} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ ...intro, delay: 1.1 + i * 0.1 }}>
            <Link to={t.to} className="hero__tab">{t.label}</Link>
          </motion.div>
        ))}
      </nav>
    </section>
  );
}

/* ---------------- Kaydırdıkça yanan metin ---------------- */
const STATEMENT =
  "MatFit; güç, kondisyon ve esneklik çalışmalarını tek salonda toplar. Antrenörünü seç, paketini al, ilerlemeni panelinden takip et.";

function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = STATEMENT.split(" ");
  return (
    <section className="section container">
      <p ref={ref} className="statement">
        {words.map((w, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
            {w}
          </Word>
        ))}
      </p>
    </section>
  );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span style={{ opacity }}>{children} </motion.span>
  );
}

/* ---------------- Süreç ---------------- */
function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.6"] });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="section" aria-labelledby="process-title">
      <div className="container" style={{ textAlign: "center", marginBottom: "clamp(48px, 8vw, 96px)" }}>
        <h2 id="process-title" className="h1">Nasıl başlarsın?</h2>
        <p className="lead" style={{ margin: "18px auto 0" }}>Kayıttan ilk antrenmana dört adım.</p>
      </div>

      <div ref={ref} className="container timeline">
        <div className="timeline__rail" aria-hidden>
          <motion.div className="timeline__fill" style={{ scaleY: fill }} />
        </div>
        <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {STEPS.map((s, i) => (
            <li key={s.title} className={`step ${i % 2 ? "step--rev" : ""}`}>
              <div className="step__art">
                <WireArt name={s.art} size="min(100%, 260px)" />
              </div>
              <div className="step__num" aria-hidden>{i + 1}</div>
              <motion.div
                className="step__text"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-15% 0px" }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                <h3 className="h2"><span className="visually-hidden">Adım {i + 1}: </span>{s.title}</h3>
                <p className="lead" style={{ marginTop: 14 }}>{s.text}</p>
              </motion.div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- Paketler ---------------- */
function Packages({ packages, authed }: { packages: MembershipPackage[]; authed: boolean }) {
  const best = packages.reduce((a, b) => (b.price / b.durationDays < a.price / a.durationDays ? b : a));
  return (
    <section className="section container" aria-labelledby="pkg-title">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-end", marginBottom: 40 }}>
        <h2 id="pkg-title" className="h1">Üyelik paketleri</h2>
        <p className="muted" style={{ margin: 0, maxWidth: "36ch" }}>Tüm paketlerde salonun tamamı ve antrenör randevuları dahil.</p>
      </div>
      <div className="grid-fit">
        {packages.map((p) => (
          <article key={p._id} className="card card--paper price-card">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <h3 className="h3">{p.name}</h3>
              {p._id === best._id && <span className="badge-dark">Günlük en uygun</span>}
            </div>
            {p.description && <p style={{ margin: "10px 0 0", color: "#444" }}>{p.description}</p>}
            <p className="small" style={{ margin: "28px 0 0", color: "#555" }}>{durationLabel(p.durationDays)} boyunca</p>
            <p className="price">{money(p.price)}</p>
            <p className="small" style={{ margin: "0 0 24px", color: "#555" }}>Günlük {money(p.price / p.durationDays)}</p>
            <Link to={authed ? "/membership" : "/register"} className="btn btn--dark btn--block">
              {authed ? "Bu paketi seç" : "Üye ol ve seç"}
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Antrenörler ---------------- */
function TrainersStrip({ trainers }: { trainers: Trainer[] }) {
  return (
    <section className="section container" aria-labelledby="tr-title">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-end", marginBottom: 40 }}>
        <h2 id="tr-title" className="h1">Antrenörlerimiz</h2>
        <Link to="/trainers" className="btn btn--ghost btn--sm">Tümünü gör</Link>
      </div>
      <div className="trainer-strip">
        {trainers.map((t, i) => (
          <motion.div
            key={t._id}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link to="/trainers" className="gray-hover trainer-tile">
              <div className="trainer-tile__img">
                {t.imageUrl ? <img src={t.imageUrl} alt="" className="gray-img" loading="lazy" /> : <WireArt name="dumbbell" />}
              </div>
              <div style={{ marginTop: 14 }}>
                <div className="h3">{t.name}</div>
                <div className="muted small">{(t.specialties ?? []).join(", ")}</div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- SSS ---------------- */
function Faq() {
  const [open, setOpen] = useState<number | false>(0);
  return (
    <section className="section container faq" aria-labelledby="faq-title">
      <h2 id="faq-title" className="display" style={{ fontSize: "clamp(3rem, 8vw, 6rem)" }}>SSS</h2>
      <div>
        {FAQ.map((f, i) => (
          <Accordion key={f.q} expanded={open === i} onChange={(_, v) => setOpen(v ? i : false)} disableGutters>
            <AccordionSummary
              expandIcon={<Add sx={{ color: "#fff", fontSize: 30 }} />}
              sx={{ px: 0, py: 1.5, "& .MuiAccordionSummary-expandIconWrapper.Mui-expanded": { transform: "rotate(45deg)" } }}
            >
              <span className="h3">{f.q}</span>
            </AccordionSummary>
            <AccordionDetails sx={{ px: 0, pt: 0, pb: 3 }}>
              <p className="lead">{f.a}</p>
            </AccordionDetails>
          </Accordion>
        ))}
      </div>
    </section>
  );
}
