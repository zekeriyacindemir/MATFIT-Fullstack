import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

const CLIPS = [
  { src: "/videos/hero1.mp4", poster: "/videos/hero1.jpg" },
  { src: "/videos/hero2.mp4", poster: "/videos/hero2.jpg" },
];

/**
 * Hero arka plan videosu: iki klip sırayla oynar, biri biterken diğerine
 * yumuşakça geçer. İmleç hareketine göre hafifçe kayar.
 */
export default function HeroVideo() {
  const refs = useRef<(HTMLVideoElement | null)[]>([]);
  const [active, setActive] = useState(0);

  // İmleçle hafif kayma
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 60, damping: 20 });
  const y = useSpring(my, { stiffness: 60, damping: 20 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * -24);
      my.set((e.clientY / window.innerHeight - 0.5) * -16);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my]);

  // Aktif klibi baştan oynat, diğerini durdur
  useEffect(() => {
    refs.current.forEach((v, i) => {
      if (!v) return;
      if (i === active) {
        v.currentTime = 0;
        v.play().catch(() => {});
      } else {
        // geçiş bitene kadar oynamaya devam etsin, sonra dursun
        window.setTimeout(() => v.pause(), 1200);
      }
    });
  }, [active]);

  // Sekme / ekran dışındayken durdur, belleği ve işlemciyi yorma
  useEffect(() => {
    const onVis = () => {
      const v = refs.current[active];
      if (!v) return;
      if (document.hidden) v.pause();
      else v.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [active]);

  const onTime = (i: number) => (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget;
    // bitişten ~0.9 sn önce diğer klibe geç
    if (i === active && v.duration && v.duration - v.currentTime < 0.9) {
      setActive((i + 1) % CLIPS.length);
    }
  };

  return (
    <div className="hero__video" aria-hidden>
      <motion.div className="hero__video-inner" style={{ x, y }}>
        {CLIPS.map((c, i) => (
          <video
            key={c.src}
            ref={(el) => {
              refs.current[i] = el;
            }}
            src={c.src}
            poster={c.poster}
            muted
            playsInline
            preload={i === 0 ? "auto" : "metadata"}
            autoPlay={i === 0}
            onTimeUpdate={onTime(i)}
            className={i === active ? "is-active" : undefined}
          />
        ))}
      </motion.div>
      <div className="hero__video-shade" />
    </div>
  );
}
