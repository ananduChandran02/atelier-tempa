import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, Film, Download, Play, Heart, Share2, X, ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";

type PortalTab = "album" | "videos";
type AlbumSection = "wedding" | "reception" | "other";

const ClientPortal = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const [activeTab, setActiveTab] = useState<PortalTab>("album");
  const [albumSection, setAlbumSection] = useState<AlbumSection>("wedding");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  
  const [portalData, setPortalData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPortal = async () => {
      if (!clientId) {
        setLoading(false);
        return;
      }
      
      const { data, error } = await supabase
        .from('client_portals')
        .select('*')
        .eq('unique_id', clientId)
        .single();
        
      if (data && !error) {
        setPortalData(data);
      }
      setLoading(false);
    };

    fetchPortal();
  }, [clientId]);

  const albumSections = [
    { id: "wedding" as const, label: "All Photos", count: portalData?.album_photos?.length || 0 }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary">
        <p className="font-body tracking-wider text-primary">Loading...</p>
      </div>
    );
  }

  if (!portalData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-secondary">
        <h1 className="font-heading text-4xl mb-4">Portal Not Found</h1>
        <p className="font-body mb-8 text-secondary-foreground/60">This gallery may have expired or the link is incorrect.</p>
        <Link to="/" className="text-primary hover:underline">Return Home</Link>
      </div>
    );
  }

  const photos = portalData.album_photos || [];
  const videos = portalData.video_links || [];

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="pt-20 bg-secondary" style={{ minHeight: "50vh" }}>
        <div className="container mx-auto px-6 flex flex-col items-center justify-center" style={{ minHeight: "calc(50vh - 80px)" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-4">Welcome Back</p>
            <h1 className="font-heading text-5xl md:text-6xl font-bold text-secondary-foreground mb-4 leading-tight">
              {portalData.client_name ? `${portalData.client_name}'s Private` : "Your Private"}
              <br />
              <span className="italic text-gradient-gold">Atelier</span>
            </h1>
            <p className="font-body text-sm text-secondary-foreground/50 mb-6">
              A beautifully curated space for your memories — yours forever.
            </p>
            <div className="flex flex-wrap justify-center gap-6 text-secondary-foreground/30">
              <span className="font-body text-xs tracking-wider">Event Date: <span className="text-primary">{portalData.event_date || "—"}</span></span>
              <span className="font-body text-xs tracking-wider">Package: <span className="text-primary">{portalData.package_tier || "—"}</span></span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Resolution Ratio Banner */}
      <div className="bg-secondary pb-16 pt-8">
        <div className="container mx-auto px-6 flex flex-col items-center justify-center text-center">
          {portalData.event_date && (
            <div className="border rounded-xl border-primary/40 px-10 py-3 mb-8">
              <p className="font-heading text-lg md:text-xl tracking-[0.2em] text-primary uppercase">
                {portalData.event_date}
              </p>
            </div>
          )}
          
          <p className="font-heading text-sm md:text-base tracking-[0.3em] font-semibold uppercase text-secondary-foreground mb-3">
            RESOLUTION RATIO : 16:9
          </p>
          
          <p className="font-heading text-xs md:text-sm tracking-[0.2em] uppercase text-secondary-foreground/80 mb-6 max-w-md mx-auto leading-relaxed">
            "TWO HEARTS, ONE PROMISE, FOREVER TOGETHER."
          </p>
          
          <p className="font-heading text-lg md:text-xl tracking-[0.3em] uppercase text-primary">
            {portalData.client_name}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-secondary border-t border-primary/10">
        <div className="container mx-auto px-6 py-4 flex justify-center gap-8">
          <button
            onClick={() => setActiveTab("album")}
            className={`flex items-center gap-2 font-body text-sm tracking-[0.2em] uppercase pb-2 border-b-2 transition-all ${
              activeTab === "album" ? "border-primary text-primary" : "border-transparent text-secondary-foreground/50"
            }`}
          >
            <BookOpen size={18} /> Album
          </button>
          <button
            onClick={() => setActiveTab("videos")}
            className={`flex items-center gap-2 font-body text-sm tracking-[0.2em] uppercase pb-2 border-b-2 transition-all ${
              activeTab === "videos" ? "border-primary text-primary" : "border-transparent text-secondary-foreground/50"
            }`}
          >
            <Film size={18} /> Videos
          </button>
        </div>
      </div>

      {/* Album Tab */}
      {activeTab === "album" && (
        <section className="bg-background py-12">
          <div className="container mx-auto px-6">
            <div className="text-center mb-8">
              <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-2">Your Gallery</p>
              <h2 className="font-heading text-3xl font-bold text-foreground">Every Frame, Forever</h2>
            </div>

            {photos.length === 0 ? (
               <div className="text-center py-20 text-muted-foreground font-body">No photos uploaded yet.</div>
            ) : (
              <div className="columns-1 md:columns-2 lg:columns-3 gap-2">
                {photos.map((url: string, i: number) => {
                  const heights = ["aspect-square", "aspect-[3/4]", "aspect-[4/3]"];
                  return (
                    <div
                      key={i}
                      onClick={() => setLightboxIndex(i)}
                      className={`${heights[i % 3]} bg-muted relative group cursor-pointer overflow-hidden mb-2 break-inside-avoid`}
                    >
                      <img src={url} alt={`Photo ${i+1}`} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/20 transition-colors duration-300" />
                      <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <a href={url} download target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="w-8 h-8 bg-secondary/80 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"><Download size={14} /></a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Videos Tab */}
      {activeTab === "videos" && (
        <section className="bg-secondary py-12">
          <div className="container mx-auto px-6">
            <div className="text-center mb-8">
              <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-2">Your Films</p>
              <h2 className="font-heading text-3xl font-bold text-secondary-foreground">Relive Every Moment</h2>
            </div>

            {videos.length === 0 ? (
               <div className="text-center py-20 text-secondary-foreground/50 font-body">No videos uploaded yet.</div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4 max-w-4xl mx-auto">
                {videos.map((v: any, i: number) => {
                  // Some links might be direct MP4, some might be YouTube/Vimeo
                  const isMp4 = v.url.includes(".mp4") || v.url.includes(".mov");
                  
                  return (
                    <div key={i} className="aspect-video bg-charcoal-light relative group cursor-pointer overflow-hidden border border-charcoal-light">
                      {isMp4 ? (
                        <video src={v.url} controls className="w-full h-full object-cover" />
                      ) : (
                        <iframe src={v.url} className="w-full h-full" allowFullScreen></iframe>
                      )}
                      
                      {isMp4 && (
                        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="font-body text-xs text-white drop-shadow-md">{v.title || `Video ${i+1}`}</p>
                          <a href={v.url} download target="_blank" rel="noreferrer" className="w-8 h-8 bg-black/50 flex items-center justify-center pointer-events-auto hover:bg-primary hover:text-black">
                            <Download size={14} className="text-white" />
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Footer note */}
      <section className="py-10 bg-background">
        <div className="container mx-auto px-6 text-center">
          <p className="font-body text-sm text-muted-foreground">
            Questions about your gallery or delivery? Reach us at{" "}
            <a href="mailto:atelierkalyanam@gmail.com" className="text-primary hover:underline">
              atelierkalyanam@gmail.com
            </a>{" "}
            or call{" "}
            <a href="tel:+919249922450" className="text-primary hover:underline">9249 922450</a>.
          </p>
          <Link
            to="/contact"
            className="inline-block mt-4 font-body text-xs tracking-[0.2em] uppercase px-6 py-2 border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300"
          >
            Contact Us
          </Link>
        </div>
      </section>

      <Footer />

      {/* Lightbox */}
      {lightboxIndex !== null && photos.length > 0 && (
        <div className="fixed inset-0 z-[100] bg-secondary/95 flex items-center justify-center" onClick={() => setLightboxIndex(null)}>
          <button className="absolute top-6 right-6 text-secondary-foreground/70 hover:text-primary transition-colors z-50" onClick={() => setLightboxIndex(null)}>
            <X size={28} />
          </button>
          
          <button className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 text-secondary-foreground/70 hover:text-primary transition-colors z-50 p-2" onClick={(e) => { e.stopPropagation(); setLightboxIndex(lightboxIndex > 0 ? lightboxIndex - 1 : photos.length - 1); }}>
            <ChevronLeft size={36} />
          </button>

          <div className="w-full max-w-5xl max-h-[90vh] flex items-center justify-center p-4 relative" onClick={(e) => e.stopPropagation()}>
             <img src={photos[lightboxIndex]} className="max-w-full max-h-full object-contain" alt="Lightbox" />
             <a href={photos[lightboxIndex]} download target="_blank" rel="noreferrer" className="absolute top-4 right-4 bg-black/50 text-white p-3 hover:bg-primary transition-colors">
               <Download size={20} />
             </a>
          </div>

          <button className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 text-secondary-foreground/70 hover:text-primary transition-colors z-50 p-2" onClick={(e) => { e.stopPropagation(); setLightboxIndex(lightboxIndex < photos.length - 1 ? lightboxIndex + 1 : 0); }}>
            <ChevronRight size={36} />
          </button>
        </div>
      )}
    </div>
  );
};

export default ClientPortal;
