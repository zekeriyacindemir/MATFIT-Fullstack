import { useEffect, useState } from "react";
import { DEMO_EVENT, isDemoMode } from "../lib/api";

/** Backend'e ulaşılamadığında sayfanın köşesinde "tanıtım sürümü" etiketi gösterir */
export default function DemoBadge() {
  const [on, setOn] = useState(isDemoMode());
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const show = () => setOn(true);
    window.addEventListener(DEMO_EVENT, show);
    return () => window.removeEventListener(DEMO_EVENT, show);
  }, []);

  // Açıklama birkaç saniye görünsün, sonra etiket küçülüp içeriğin önünden çekilsin
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => setCompact(true), 6000);
    return () => clearTimeout(t);
  }, [on]);

  if (!on) return null;
  return (
    <div className={`demo-badge${compact ? " demo-badge--compact" : ""}`} role="status">
      <span className="demo-badge__dot" aria-hidden />
      <span>
        <strong>Tanıtım sürümü</strong>
        <span className="demo-badge__text"> · Veriler örnektir, üyelik yakında açılacak.</span>
      </span>
    </div>
  );
}
