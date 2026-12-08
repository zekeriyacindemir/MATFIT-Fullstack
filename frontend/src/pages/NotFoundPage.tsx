import { Link } from "react-router-dom";
import WireArt from "../components/WireArt";

export default function NotFoundPage() {
  return (
    <div className="page container" style={{ display: "grid", placeItems: "center", textAlign: "center" }}>
      <div>
        <WireArt name="stopwatch" size={180} />
        <h1 className="display" style={{ fontSize: "clamp(5rem, 18vw, 12rem)" }}>404</h1>
        <p className="lead" style={{ margin: "16px auto 32px" }}>Aradığın sayfa yok ya da taşınmış.</p>
        <Link to="/" className="btn">Anasayfaya dön</Link>
      </div>
    </div>
  );
}
