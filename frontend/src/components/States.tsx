import type { ReactNode } from "react";

export function PageLoader() {
  return (
    <div className="page container" role="status" aria-label="Yükleniyor">
      <div className="skeleton" style={{ height: 80, width: "60%", marginBottom: 24 }} />
      <div className="grid-auto">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton" style={{ height: 260 }} />
        ))}
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6, height = 320 }: { count?: number; height?: number }) {
  return (
    <div className="grid-auto" role="status" aria-label="Yükleniyor">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height }} />
      ))}
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="card" style={{ textAlign: "center", padding: "56px 24px" }}>
      <p className="h3">{title}</p>
      {text && <p className="muted" style={{ margin: "10px auto 0", maxWidth: "46ch" }}>{text}</p>}
      {action && <div style={{ marginTop: 24 }}>{action}</div>}
    </div>
  );
}

export function ErrorState({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <div className="card" role="alert" style={{ textAlign: "center", padding: "48px 24px", borderColor: "rgba(255,69,58,.4)" }}>
      <p className="h3">Veriler yüklenemedi</p>
      <p className="muted" style={{ margin: "10px auto 0", maxWidth: "46ch" }}>{text}</p>
      {onRetry && (
        <button className="btn btn--ghost btn--sm" style={{ marginTop: 20 }} onClick={onRetry}>
          Tekrar dene
        </button>
      )}
    </div>
  );
}
