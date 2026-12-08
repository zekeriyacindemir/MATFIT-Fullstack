const tl = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 0,
});

export const money = (n: number | undefined | null) => tl.format(n ?? 0);

export const date = (d: string | Date) =>
  new Date(d).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

export const dateTime = (d: string | Date) =>
  new Date(d).toLocaleString("tr-TR", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });

export const daysLeft = (end: string | Date) =>
  Math.max(0, Math.ceil((new Date(end).getTime() - Date.now()) / 86400000));

/** Profil resmi yolunu tarayıcı önbelleğini aşacak şekilde döndür */
export const avatarSrc = (p?: string, v?: number) =>
  p ? `${p}${p.includes("?") ? "&" : "?"}v=${v ?? ""}` : undefined;

/** Paket süresini okunur hale getir */
export const durationLabel = (days: number) => {
  if (days >= 360) return `${Math.round(days / 365)} yıl`;
  if (days >= 28 && days % 30 === 0) return `${days / 30} ay`;
  return `${days} gün`;
};

export const trUpper = (s: string) => s.toLocaleUpperCase("tr-TR");
