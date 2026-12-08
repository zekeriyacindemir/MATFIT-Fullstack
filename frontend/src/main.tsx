import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { MotionConfig } from "motion/react";
import "@fontsource-variable/jost";
import "lenis/dist/lenis.css";
import "./styles/global.css";
import { theme } from "./theme";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { ToastProvider } from "./context/ToastContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* Windows'ta animasyonlar kapalı olsa bile geçişler çalışsın; aksi halde
        perde ve açılış ekranı yerinde takılı kalıyor */}
    <MotionConfig reducedMotion="never">
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
    </MotionConfig>
  </StrictMode>
);
