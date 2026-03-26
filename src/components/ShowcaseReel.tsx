import { useRef, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { Play } from "lucide-react";
import { useSiteAssets } from "@/hooks/useSiteAssets";

const ShowcaseReel = () => {
  const { data: assets } = useSiteAssets();
  const showreelVideo = assets?.find(a => a.key === "showreel_video");
  const videoRef = useRef<HTMLVideoElement>(null);
  const isInView = useInView(videoRef, { amount: 0.1 });

  useEffect(() => {
    if (videoRef.current && !isInView) {
      videoRef.current.pause();
    }
  }, [isInView]);

  return (
    <section className="py-24 md:py-32 bg-secondary">
      <div className="container mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-4">Signature Film</p>
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-secondary-foreground mb-4">
            A Glimpse Into Our World
          </h2>
          <div className="gold-divider mb-12" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative max-w-4xl mx-auto aspect-video bg-charcoal-light border border-primary/20 flex items-center justify-center group overflow-hidden"
        >
          {showreelVideo ? (
            <video 
              ref={videoRef}
              src={showreelVideo.url} 
              controls
              controlsList="nodownload"
              onContextMenu={(e) => e.preventDefault()}
              autoPlay 
              muted 
              loop 
              playsInline
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="text-center relative z-10">
              <div className="w-20 h-20 rounded-full border-2 border-primary flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/10 transition-colors duration-300">
                <Play size={32} className="text-primary ml-1" />
              </div>
              <p className="font-body text-xs tracking-[0.3em] uppercase text-secondary-foreground/50">
                Embed your hero showreel here
              </p>
              <p className="font-body text-[10px] text-secondary-foreground/30 mt-1">
                YouTube / Vimeo / MP4
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default ShowcaseReel;
