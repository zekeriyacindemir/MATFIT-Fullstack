import axios, { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import { demoPackages, demoProducts, demoTrainers } from "./demo";

export const TOKEN_KEY = "token";

export const api = axios.create({ baseURL: "/api" });

// ---- Tanıtım modu ----
// Backend'e ulaşılamazsa (canlı sitede şimdilik sadece ön yüz var) herkese açık listeler
// örnek verilerle dolar, işlem gerektiren istekler ise açıklayıcı bir mesajla reddedilir.

export const DEMO_EVENT = "matfit:demo";
export const DEMO_MESSAGE = "Bu bir tanıtım sürümüdür. Üyelik, giriş ve satın alma yakında açılacak.";

let demoMode = false;
export const isDemoMode = () => demoMode;

function enterDemoMode() {
  if (demoMode) return;
  demoMode = true;
  window.dispatchEvent(new Event(DEMO_EVENT));
}

const demoData: Record<string, unknown> = {
  "/trainers": { trainers: demoTrainers, total: demoTrainers.length },
  "/products": { products: demoProducts, total: demoProducts.length },
  "/membership-packages": { packages: demoPackages, total: demoPackages.length },
};

/** Gelen cevap gerçek API cevabı değil mi? (ağ hatası, proxy hatası ya da API yerine dönen HTML sayfası) */
function backendMissing(res?: AxiosResponse): boolean {
  if (!res) return true;
  if (res.status >= 502 && res.status <= 504) return true;
  if (res.status === 500 && !res.data) return true;
  const type = String(res.headers?.["content-type"] ?? "");
  return type.includes("text/html");
}

function demoResponse(config: InternalAxiosRequestConfig): AxiosResponse | null {
  const method = (config.method ?? "get").toLowerCase();
  const path = (config.url ?? "").split("?")[0];
  if (method !== "get" || !(path in demoData)) return null;
  return { data: demoData[path], status: 200, statusText: "OK", headers: {}, config };
}

class DemoError extends Error {
  isDemo = true;
  constructor() {
    super(DEMO_MESSAGE);
  }
}

function handleMissingBackend(config: InternalAxiosRequestConfig) {
  enterDemoMode();
  // Kalmış eski bir oturum anahtarı varsa temizle
  if (localStorage.getItem(TOKEN_KEY)) {
    localStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new Event("matfit:logout"));
  }
  const fake = demoResponse(config);
  return fake ? Promise.resolve(fake) : Promise.reject(new DemoError());
}

// Her isteğe oturum anahtarını ekle
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => (backendMissing(res) ? handleMissingBackend(res.config) : res),
  (err: AxiosError) => {
    if (err.config && backendMissing(err.response)) return handleMissingBackend(err.config);
    // Oturum süresi dolduysa uygulamaya haber ver
    if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event("matfit:logout"));
    }
    return Promise.reject(err);
  }
);

// Sunucudan gelen hata mesajını kullanıcıya gösterilecek metne çevir
export function errorMessage(err: unknown, fallback = "Bir şeyler ters gitti. Lütfen tekrar deneyin."): string {
  if (err instanceof DemoError) return DEMO_MESSAGE;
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
