/** MatFit işareti: halter çizgisi + kırmızı nokta */
export default function Logo({ size = 34, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden fill="none">
      <g stroke={color} strokeWidth="4.5" strokeLinecap="round">
        <path d="M12 22v20M20 16v32M44 16v32M52 22v20M20 32h24" />
      </g>
      <circle cx="32" cy="32" r="3.5" fill="#ff3b30" />
    </svg>
  );
}
