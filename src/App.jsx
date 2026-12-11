import { Routes, Route } from "react-router-dom";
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

function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <>
      <Splash onFinish={() => setShowSplash(false)} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/services" element={<Services />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/partners" element={<Partners />} />
      </Routes>
      {!showSplash && <WhatsAppButton />}
    </>
  );
}

export default App;
