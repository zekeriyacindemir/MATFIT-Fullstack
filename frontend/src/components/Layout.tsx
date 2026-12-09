import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { ReactLenis, useLenis } from "lenis/react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Cursor from "./Cursor";
import Preloader from "./Preloader";
import CartDrawer from "./CartDrawer";
import DemoBadge from "./DemoBadge";

function ScrollReset() {
  const { pathname } = useLocation();
  const lenis = useLenis();
  useEffect(() => {
    // Perde kapandıktan sonra sayfanın başına dön
    const t = setTimeout(() => {
      lenis ? lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0);
    }, 450);
    return () => clearTimeout(t);
  }, [pathname, lenis]);
  return null;
}

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const bare = pathname === "/login" || pathname === "/register";
  return (
    <>
      <ReactLenis
        root
        options={{
          lerp: 0.1,
          // Diyalog, çekmece ve menülerin içinde kaydırma o öğeye ait kalsın
          prevent: (node: HTMLElement) =>
            !!node.closest?.(".MuiDialog-root, .MuiDrawer-root, .MuiPopover-root, .MuiMenu-root, [data-lenis-prevent]"),
        }}
      />
      <ScrollReset />
      <a href="#main" className="skip-link">İçeriğe geç</a>
      <Preloader />
      <Cursor />
      <div className="grain" aria-hidden />
      <Navbar />
      <main id="main">{children}</main>
      {!bare && <Footer />}
      <CartDrawer />
      <DemoBadge />
    </>
  );
}
