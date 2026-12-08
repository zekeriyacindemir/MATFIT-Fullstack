/** Sonsuz kayan kelime şeridi (içerik iki kez yazılır, yarısı kadar kayar) */
export default function Marquee({ items }: { items: string[] }) {
  const list = [...items, ...items];
  return (
    <div className="marquee" aria-label={items.join(", ")}>
      <div className="marquee__track" aria-hidden>
        {list.map((t, i) => (
          <span key={i}>#{t}</span>
        ))}
      </div>
    </div>
  );
}
