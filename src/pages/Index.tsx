import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Philosophy from "@/components/Philosophy";
import ShowcaseReel from "@/components/ShowcaseReel";
import Packages from "@/components/Packages";
import ClientPortalTeaser from "@/components/ClientPortalTeaser";
import Testimonials from "@/components/Testimonials";
import InstagramStrip from "@/components/InstagramStrip";
import Footer from "@/components/Footer";

const Index = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    }
  }, [location]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <Philosophy />
      <ShowcaseReel />
      <Packages />
      <ClientPortalTeaser />
      <Testimonials />
      <InstagramStrip />
      <Footer />
    </div>
  );
};

export default Index;
