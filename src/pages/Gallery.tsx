import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PlayCircle, Image, X, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useGallery } from "@/hooks/useGallery";

type GalleryTab = "reels" | "photos";

const reelFilters = ["All", "Wedding Film", "Highlight Reel", "Pre-Wedding", "Reception"];
const photoFilters = ["All", "Wedding Ceremony", "Reception", "Pre-Wedding", "Candid", "Family Portraits"];

const Gallery = () => {
  const [activeTab, setActiveTab] = useState<GalleryTab>("reels");
  const [activeFilter, setActiveFilter] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const { data: allItems } = useGallery();

  const filters = activeTab === "reels" ? reelFilters : photoFilters;

  const filteredItems = (allItems || []).filter(item => {
    if (activeTab === "reels" && item.type !== "video") return false;
    if (activeTab === "photos" && item.type !== "photo") return false;
    if (activeFilter !== "All" && item.category !== activeFilter) return false;
    return true;
  });

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="pt-20 bg-secondary" style={{ minHeight: "55vh" }}>
        <div className="container mx-auto px-6 flex flex-col items-center justify-center" style={{ minHeight: "calc(55vh - 80px)" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-4">Our Portfolio</p>
            <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold text-secondary-foreground mb-4 leading-tight">
              Moments That
              <br />
              <span className="italic">Last Forever</span>
            </h1>
            <p className="font-body text-sm text-secondary-foreground/50">Photography. Film. Memory.</p>
          </motion.div>
        </div>
        <div className="h-px bg-primary/30" />
      </section>

      {/* Tabs */}
      <section className="bg-secondary">
        <div className="container mx-auto px-6 py-8">
          <div className="flex justify-center gap-8 mb-8">
            <button
              onClick={() => { setActiveTab("reels"); setActiveFilter("All"); }}
              className={`flex items-center gap-2 font-body text-sm tracking-[0.2em] uppercase pb-2 border-b-2 transition-all ${
                activeTab === "reels" ? "border-primary text-primary" : "border-transparent text-secondary-foreground/50 hover:text-secondary-foreground"
              }`}
            >
              <PlayCircle size={18} /> Films & Reels
            </button>
            <button
              onClick={() => { setActiveTab("photos"); setActiveFilter("All"); }}
              className={`flex items-center gap-2 font-body text-sm tracking-[0.2em] uppercase pb-2 border-b-2 transition-all ${
                activeTab === "photos" ? "border-primary text-primary" : "border-transparent text-secondary-foreground/50 hover:text-secondary-foreground"
              }`}
            >
              <Image size={18} /> Photography
            </button>
          </div>

          {/* Section header */}
          <div className="text-center mb-8">
            <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-2">
              {activeTab === "reels" ? "Cinematic Films" : "Photography"}
            </p>
            <h2 className="font-heading text-3xl font-bold text-secondary-foreground mb-2">
              {activeTab === "reels" ? "Stories in Motion" : "Captured in Light"}
            </h2>
            <p className="font-body text-xs text-secondary-foreground/50 max-w-md mx-auto">
              {activeTab === "reels"
                ? "From full wedding films to 24-hour highlight reels — each frame composed with intention."
                : "Every photograph is a distillation of the emotion, colour, and magic of your day."}
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`font-body text-[10px] tracking-[0.2em] uppercase px-4 py-2 rounded-full border transition-all duration-300 ${
                  activeFilter === f
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-secondary-foreground/20 text-secondary-foreground/50 hover:border-primary/50"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Grid */}
          {activeTab === "reels" ? (
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-1 md:gap-2 max-w-5xl mx-auto">
              {filteredItems.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => setLightboxIndex(i)}
                  onContextMenu={(e) => e.preventDefault()}
                  className="aspect-[9/16] bg-charcoal-light relative group cursor-pointer overflow-hidden"
                >
                  <video src={item.url} onContextMenu={(e) => e.preventDefault()} className="w-full h-full object-cover pointer-events-none" />
                  <div className="absolute inset-0 bg-gradient-to-t from-secondary/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <PlayCircle size={40} className="text-primary opacity-30 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1 md:gap-2 max-w-4xl mx-auto">
              {filteredItems.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => setLightboxIndex(i)}
                  onContextMenu={(e) => e.preventDefault()}
                  className="aspect-[3/4] bg-muted relative group cursor-pointer overflow-hidden"
                >
                  <img src={item.url} alt={item.title || "Gallery photo"} draggable={false} onContextMenu={(e) => e.preventDefault()} className="w-full h-full object-cover select-none pointer-events-none" />
                  <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/15 transition-colors duration-300" />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Band */}
      <section className="py-16 bg-primary">
        <div className="container mx-auto px-6 text-center">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Ready to Write Your Chapter?
          </h2>
          <p className="font-body text-sm text-primary-foreground/70 mb-8">
            Let's talk about your wedding vision.
          </p>
          <Link
            to="/contact"
            className="inline-block font-body text-xs tracking-[0.3em] uppercase px-10 py-4 bg-secondary text-secondary-foreground hover:bg-secondary/90 transition-all duration-300"
          >
            Get in Touch
          </Link>
        </div>
      </section>

      <Footer />

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && filteredItems[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-secondary/95 flex items-center justify-center"
            onClick={() => setLightboxIndex(null)}
          >
            <button
              className="absolute top-6 right-6 text-secondary-foreground/70 hover:text-secondary-foreground"
              onClick={() => setLightboxIndex(null)}
            >
              <X size={28} />
            </button>
            <button
              className="absolute left-6 top-1/2 -translate-y-1/2 text-secondary-foreground/70 hover:text-secondary-foreground"
              onClick={(e) => { e.stopPropagation(); setLightboxIndex(Math.max(0, lightboxIndex - 1)); }}
            >
              <ChevronLeft size={32} />
            </button>
            <div className="w-full max-w-xl max-h-[85vh] aspect-[3/4] bg-charcoal-light flex items-center justify-center overflow-hidden mx-16" onClick={(e) => e.stopPropagation()} onContextMenu={(e) => e.preventDefault()}>
              {filteredItems[lightboxIndex].type === "video" ? (
                <video src={filteredItems[lightboxIndex].url} autoPlay controls controlsList="nodownload" onContextMenu={(e) => e.preventDefault()} playsInline className="w-full h-full object-contain" />
              ) : (
                <img src={filteredItems[lightboxIndex].url} alt="" draggable={false} onContextMenu={(e) => e.preventDefault()} className="w-full h-full object-contain select-none" />
              )}
            </div>
            <button
              className="absolute right-6 top-1/2 -translate-y-1/2 text-secondary-foreground/70 hover:text-secondary-foreground"
              onClick={(e) => { e.stopPropagation(); setLightboxIndex(Math.min(filteredItems.length - 1, lightboxIndex + 1)); }}
            >
              <ChevronRight size={32} />
            </button>
            <p className="absolute bottom-6 text-center text-secondary-foreground/50 font-body text-xs">
              {lightboxIndex + 1} / {filteredItems.length}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Gallery;
