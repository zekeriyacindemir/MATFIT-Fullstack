import { lazy, Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import Layout from "./components/Layout";
import PageTransition from "./components/PageTransition";
import ProtectedRoute, { AdminRoute, GuestRoute } from "./components/ProtectedRoute";
import { PageLoader } from "./components/States";

// Her sayfa ayrı parça olarak, ihtiyaç olduğunda yüklenir
const LandingPage = lazy(() => import("./pages/LandingPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const TrainersPage = lazy(() => import("./pages/TrainersPage"));
const MembershipPage = lazy(() => import("./pages/MembershipPage"));
const ProductsPage = lazy(() => import("./pages/ProductsPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

const T = ({ children }: { children: React.ReactNode }) => (
  <PageTransition>
    <Suspense fallback={<PageLoader />}>{children}</Suspense>
  </PageTransition>
);

export default function App() {
  const location = useLocation();
  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<T><LandingPage /></T>} />
          <Route path="/login" element={<T><GuestRoute><LoginPage /></GuestRoute></T>} />
          <Route path="/register" element={<T><GuestRoute><RegisterPage /></GuestRoute></T>} />
          <Route path="/trainers" element={<T><TrainersPage /></T>} />
          <Route path="/membership" element={<T><MembershipPage /></T>} />
          <Route path="/products" element={<T><ProductsPage /></T>} />
          <Route path="/dashboard" element={<T><ProtectedRoute><DashboardPage /></ProtectedRoute></T>} />
          <Route path="/profile" element={<T><ProtectedRoute><ProfilePage /></ProtectedRoute></T>} />
          <Route path="/about" element={<T><AboutPage /></T>} />
          <Route path="/admin" element={<T><AdminRoute><AdminPage /></AdminRoute></T>} />
          <Route path="*" element={<T><NotFoundPage /></T>} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}
