import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useSiteAssets } from "@/hooks/useSiteAssets";
import heroImageFallback from "@/assets/hero-wedding.jpg";

const Hero = () => {
  const { data: assets } = useSiteAssets();
  
  const heroVideo = assets?.find(a => a.key === "hero_video");
  const heroFallback = assets?.find(a => a.key === "hero_fallback");

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        {heroVideo && heroVideo.type === "video" ? (
          <video 
            src={heroVideo.url} 
            autoPlay 
            muted 
            loop 
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <img 
            src={heroFallback?.url || heroImageFallback} 
            alt="Luxury wedding photography" 
            className="w-full h-full object-cover" 
          />
        )}
        <div className="absolute inset-0 bg-secondary/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/20 to-transparent" />
      </div>

      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-6">Est. in Love</p>
          <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl font-bold text-secondary-foreground leading-[1.1] mb-6">
            Your Story,
            <br />
            <span className="text-gradient-gold italic">Forever</span> Told.
          </h1>
          <div className="gold-divider mb-8" />
          <p className="font-body text-sm md:text-base text-secondary-foreground/70 max-w-lg mx-auto mb-10 leading-relaxed">
            Luxury wedding photography & cinematic films across Kerala and beyond.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/gallery"
              className="inline-block font-body text-xs tracking-[0.3em] uppercase px-10 py-4 bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-500"
            >
              View Our Work
            </Link>
            <Link
              to="/contact"
              className="inline-block font-body text-xs tracking-[0.3em] uppercase px-10 py-4 border border-secondary-foreground/50 text-secondary-foreground hover:border-primary hover:text-primary transition-all duration-500"
            >
              Book a Consultation
            </Link>
          </div>
        </motion.div>
      </div>

      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className="w-px h-12 bg-gradient-to-b from-primary/0 via-primary to-primary/0" />
      </motion.div>
    </section>
  );
};

export default Hero;
