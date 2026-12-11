import Footer from "../components/Footer/Footer";
import CTA from "../components/Home/CTA/CTA";
import HomeAbout from "../components/Home/HomeAbout/HomeAbout";
import HomeHero from "../components/Home/HomeHero/HomeHero";
import HomePartners from "../components/Home/HomePartners/HomePartners";
import HomeServices from "../components/Home/HomeServices/HomeServices";
import Navbar from "../components/Navbar/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <HomeHero />
      <HomeServices />
      <HomeAbout />
      <HomePartners />
      <CTA />
      <Footer />
    </>
  );
}
