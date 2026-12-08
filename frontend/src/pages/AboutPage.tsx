import { useEffect, useState } from "react";
import { motion } from "motion/react";
import PageHeader from "../components/PageHeader";
import WireArt, { type ArtName } from "../components/WireArt";
import { api, pickList } from "../lib/api";
import type { MembershipPackage, Product, Trainer } from "../lib/types";

const VALUES: { title: string; text: string; art: ArtName }[] = [
  { title: "Uzman antrenörler", text: "Güçten pilatese, yüzmeden crossfit'e kadar farklı branşlarda deneyimli antrenörlerle çalış.", art: "kettlebell" },
  { title: "Esnek üyelik", text: "45 günlük, 3 aylık ya da yıllık paketlerden sana uyanı seç; ücret bakiyenden düşülür.", art: "stopwatch" },
  { title: "Takip edilebilir düzen", text: "Kalan üyelik günlerini, randevularını ve siparişlerini tek panelden izle.", art: "pulse" },
  { title: "Salon mağazası", text: "Takviye ve ekipmanları salondan ayrılmadan, bakiyenle satın al.", art: "shaker" },
];

const reveal = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
};

export default function AboutPage() {
  const [stats, setStats] = useState<{ label: string; value: number }[] | null>(null);

  useEffect(() => {
    Promise.all([
      api.get("/trainers").then((r) => pickList<Trainer>(r.data, "trainers")).catch(() => [] as Trainer[]),
      api.get("/membership-packages").then((r) => pickList<MembershipPackage>(r.data, "packages")).catch(() => [] as MembershipPackage[]),
      api.get("/products").then((r) => pickList<Product>(r.data, "products")).catch(() => [] as Product[]),
    ]).then(([trainers, packages, products]) => {
      const branches = new Set(trainers.flatMap((t) => t.specialties ?? [])).size;
      setStats([
        { label: "Antrenör", value: trainers.length },
        { label: "Branş", value: branches },
        { label: "Üyelik paketi", value: packages.filter((p) => p.isActive).length },
        { label: "Mağaza ürünü", value: products.length },
      ].filter((s) => s.value > 0));
    });
  }, []);

  return (
    <div className="page container">
      <PageHeader title="Hakkında" text="MatFit; antrenörü, üyeliği ve takibi tek yerde toplayan bir spor salonu." />

      <section className="about-intro">
        <motion.div className="about-intro__media" {...reveal}>
          <img src="/videos/hero2.jpg" alt="Salonda antrenman yapan bir sporcu" className="gray-img" loading="lazy" />
        </motion.div>
        <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.1 }}>
          <h2 className="h2">Antrenmanı karmaşık olmaktan çıkarıyoruz.</h2>
          <p className="lead" style={{ marginTop: 20 }}>
            Salona gelen herkesin aynı üç soruyu sorduğunu gördük: Kiminle çalışacağım, ne kadar ödeyeceğim ve ilerlediğimi nasıl
            göreceğim? MatFit bu soruların cevabını tek bir hesapta topluyor.
          </p>
          <p className="lead" style={{ marginTop: 16 }}>
            Antrenörünü branşına göre seçip randevu alıyor, paketini bakiyenle satın alıyor ve kalan günlerini panelinden takip
            ediyorsun. Gerisi sadece antrenman.
          </p>
        </motion.div>
      </section>

      {stats && stats.length > 0 && (
        <section className="about-stats" aria-label="Rakamlarla MatFit">
          {stats.map((s, i) => (
            <motion.div key={s.label} className="about-stat" {...reveal} transition={{ ...reveal.transition, delay: i * 0.08 }}>
              <div className="about-stat__value">{s.value}</div>
              <div className="muted">{s.label}</div>
            </motion.div>
          ))}
        </section>
      )}

      <section className="section" style={{ paddingInline: 0 }}>
        <h2 className="h2" style={{ marginBottom: 32 }}>Neler sunuyoruz</h2>
        <div className="grid-fit">
          {VALUES.map((v, i) => (
            <motion.article key={v.title} className="card about-value" {...reveal} transition={{ ...reveal.transition, delay: i * 0.08 }}>
              <WireArt name={v.art} size={88} />
              <h3 className="h3" style={{ marginTop: 20 }}>{v.title}</h3>
              <p className="muted" style={{ marginTop: 10 }}>{v.text}</p>
            </motion.article>
          ))}
        </div>
      </section>

    </div>
  );
}
