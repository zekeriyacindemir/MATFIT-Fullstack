import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import PageHeader from "../components/PageHeader";
import WireArt, { artForProduct } from "../components/WireArt";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/States";
import { api, errorMessage, pickList } from "../lib/api";
import { money } from "../lib/format";
import type { Product } from "../lib/types";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

export default function ProductsPage() {
  const cart = useCart();
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .get("/products")
      .then((r) => setProducts(pickList<Product>(r.data, "products")))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const inCart = (id: string) => cart.lines.find((l) => l.product._id === id)?.quantity ?? 0;

  return (
    <div className="page container">
      <PageHeader
        title="Mağaza"
        text="Antrenman öncesi ve sonrası için takviye ve ekipmanlar. Ücret bakiyenden düşülür."
        aside={
          <button className="btn btn--ghost" onClick={() => cart.setOpen(true)}>
            Sepeti aç {cart.count > 0 && `(${cart.count})`}
          </button>
        }
      />

      {loading ? (
        <SkeletonGrid count={4} height={400} />
      ) : error ? (
        <ErrorState text={error} onRetry={load} />
      ) : products.length === 0 ? (
        <EmptyState title="Mağazada henüz ürün yok" text="Ürünler eklendiğinde burada listelenecek." />
      ) : (
        <div className="grid-auto">
          {products.map((p, i) => {
            const stock = typeof p.stock === "number" ? p.stock : undefined;
            const out = stock !== undefined && stock <= inCart(p._id);
            return (
              <motion.article
                key={p._id}
                className="card product-card"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.5 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="product-card__media">
                  {p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="gray-img" /> : <WireArt name={artForProduct(p.name)} size="62%" />}
                </div>
                <h2 className="h3" style={{ marginTop: 20 }}>{p.name}</h2>
                <p className="price" style={{ fontSize: "2rem", margin: "8px 0 0" }}>{money(p.price)}</p>
                {p.description && <p className="muted" style={{ margin: "8px 0 0" }}>{p.description}</p>}
                <p className="small" style={{ margin: "12px 0 20px", color: stock === 0 ? "var(--signal)" : "var(--smoke)" }}>
                  {stock === undefined ? "Stokta" : stock === 0 ? "Tükendi" : stock < 10 ? `Son ${stock} adet` : "Stokta"}
                </p>
                <button
                  className="btn btn--block"
                  disabled={out}
                  onClick={() => {
                    cart.add(p);
                    toast(`${p.name} sepete eklendi.`);
                  }}
                >
                  {stock === 0 ? "Tükendi" : out ? "Stoktaki tüm adetler sepette" : inCart(p._id) ? `Sepete bir tane daha ekle (${inCart(p._id)})` : "Sepete ekle"}
                </button>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
