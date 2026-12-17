import { Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import "./index.css";
import AboutUs from "./pages/AboutUs";
import Home from "./pages/Home";
import ContactUs from "./pages/ContactUs";
import Services from "./pages/Services";
import Splash from "./pages/Splash";
import Packages from "./pages/Packages";
import Partners from "./pages/Partners";
import WhatsAppButton from "./components/WhatsAppButton/WhatsAppButton";
import { useState } from "react";
import DashBoardLayout from "./components/Dashboard/DashboardLayout/DashboardLayout";
import MessageDashboard from "./pages/MessageDashboard";
import OurPartnersDashboard from "./pages/OurPartnersDashboard";
import Login from "./pages/Login";
import AdminRoute from "./components/AdminRoute/AdminRoute";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";

function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <>
      <ScrollToTop />

      <Splash onFinish={() => setShowSplash(false)} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/services" element={<Services />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/partners" element={<Partners />} />
        <Route path="/login" element={<Login />} />
        <Route element={<AdminRoute />}>
          <Route
            path="/dashboard"
            element={
              // <ProtectedRoute>
              <DashBoardLayout />
              // </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="our-partners" replace />} />

            <Route path="our-partners" element={<OurPartnersDashboard />} />
            <Route path="message" element={<MessageDashboard />} />
          </Route>
        </Route>
      </Routes>
      {!showSplash && !window.location.pathname.startsWith("/dashboard") && (
        <WhatsAppButton />
      )}
    </>
  );
}

export default App;
