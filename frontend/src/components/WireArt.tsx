import { motion } from "motion/react";

/** Tel kafes tarzı spor çizimleri. Görünür olunca çizgiler çizilerek belirir. */
export type ArtName = "dumbbell" | "kettlebell" | "stopwatch" | "trophy" | "shaker" | "bar" | "plate" | "pulse";

const ART: Record<ArtName, string[]> = {
  dumbbell: [
    "M20 80 h16 v40 h-16 z", "M36 70 h18 v60 h-18 z", "M54 62 h14 v76 h-14 z",
    "M68 96 h64 v8 h-64 z",
    "M132 62 h14 v76 h-14 z", "M146 70 h18 v60 h-18 z", "M164 80 h16 v40 h-16 z",
    "M54 62 L68 96 M54 138 L68 104 M146 62 L132 96 M146 138 L132 104",
    "M36 70 L54 62 M36 130 L54 138 M164 70 L146 62 M164 130 L146 138",
  ],
  kettlebell: [
    "M70 78 C62 40 138 40 130 78",
    "M82 78 C78 56 122 56 118 78",
    "M60 120 C60 88 140 88 140 120 C140 160 116 174 100 174 C84 174 60 160 60 120 Z",
    "M60 120 L100 100 L140 120 M100 100 L100 174 M72 152 L100 132 L128 152",
    "M66 98 L100 100 L134 98",
  ],
  stopwatch: [
    "M100 182 A72 72 0 1 1 100.1 182 Z",
    "M100 160 A50 50 0 1 1 100.1 160",
    "M88 22 h24 M100 22 v16 M150 52 l12 -12 M144 46 l16 16",
    "M100 110 L100 70 M100 110 L128 124",
    "M100 38 L100 48 M172 110 L162 110 M100 182 L100 172 M28 110 L38 110",
    "M100 38 L172 110 L100 182 L28 110 Z",
  ],
  trophy: [
    "M62 30 h76 v40 C138 104 120 120 100 120 C80 120 62 104 62 70 Z",
    "M62 44 C34 44 34 86 70 92 M138 44 C166 44 166 86 130 92",
    "M92 120 v26 h16 v-26",
    "M70 146 h60 v14 h-60 z M60 160 h80 v14 h-80 z",
    "M62 30 L100 120 L138 30 M80 30 L100 76 L120 30",
  ],
  shaker: [
    "M66 56 h68 l-8 120 h-52 z",
    "M70 36 h60 v20 h-60 z",
    "M88 20 h24 v16 h-24 z",
    "M70 92 h60 M72 120 h56 M74 148 h52",
    "M66 56 L100 92 L134 56 M70 92 L100 120 L130 92 M72 120 L100 148 L128 120",
  ],
  bar: [
    "M30 82 h140 l10 18 l-10 18 h-140 l-10 -18 z",
    "M30 82 L50 118 M60 82 L80 118 M90 82 L110 118 M120 82 L140 118 M150 82 L170 118",
    "M20 100 h160",
  ],
  plate: [
    "M100 180 A80 80 0 1 1 100.1 180 Z",
    "M100 150 A50 50 0 1 1 100.1 150 Z",
    "M100 116 A16 16 0 1 1 100.1 116 Z",
    "M100 20 L100 84 M100 116 L100 180 M20 100 L84 100 M116 100 L180 100",
    "M43 43 L89 89 M111 111 L157 157 M157 43 L111 89 M89 111 L43 157",
  ],
  pulse: [
    "M100 172 C40 130 18 96 30 66 C42 36 82 34 100 62 C118 34 158 36 170 66 C182 96 160 130 100 172 Z",
    "M24 104 h44 l12 -26 l18 52 l16 -40 l10 14 h52",
  ],
};

export default function WireArt({
  name,
  size = 200,
  delay = 0,
  className,
  strokeWidth = 1.2,
}: {
  name: ArtName;
  size?: number | string;
  delay?: number;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={`wire ${className ?? ""}`} aria-hidden fill="none">
      {ART[name].map((d, i) => (
        <motion.path
          key={i}
          d={d}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 1.4, delay: delay + i * 0.12, ease: [0.65, 0, 0.35, 1] }}
        />
      ))}
    </svg>
  );
}

/** Ürün adına göre uygun çizimi seç */
export function artForProduct(name: string): ArtName {
  const n = name.toLocaleLowerCase("tr-TR");
  if (n.includes("toz") || n.includes("shaker") || n.includes("içecek")) return "shaker";
  if (n.includes("bar")) return "bar";
  if (n.includes("dambıl") || n.includes("dumbbell")) return "dumbbell";
  if (n.includes("kettlebell")) return "kettlebell";
  if (n.includes("plaka") || n.includes("disk")) return "plate";
  if (n.includes("ip") || n.includes("bant")) return "pulse";
  if (n.includes("eldiven")) return "dumbbell";
  return "pulse";
}
