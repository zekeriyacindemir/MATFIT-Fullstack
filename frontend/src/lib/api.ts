import axios, { AxiosError } from "axios";

export const TOKEN_KEY = "token";

export const api = axios.create({ baseURL: "/api" });

// Her isteğe oturum anahtarını ekle
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Oturum süresi dolduysa uygulamaya haber ver
api.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("matfit:logout"));
    }
    return Promise.reject(err);
  }
);

// Sunucudan gelen hata mesajını kullanıcıya gösterilecek metne çevir
export function errorMessage(err: unknown, fallback = "Bir şeyler ters gitti. Lütfen tekrar deneyin."): string {
  const e = err as AxiosError<{ message?: string; error?: string }>;
  if (e?.response?.data) {
    const d = e.response.data;
    if (typeof d === "string") return d || fallback;
    return d.message || d.error || fallback;
  }
  if (e?.request && !e.response) return "Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.";
  return fallback;
}

/** Liste dönen uç noktalar bazen dizi, bazen { anahtar: dizi } döndürüyor */
export function pickList<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];
  const v = (data as Record<string, unknown> | null)?.[key];
  return Array.isArray(v) ? (v as T[]) : [];
}
