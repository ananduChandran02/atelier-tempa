import { motion } from "framer-motion";
import { Instagram } from "lucide-react";
import { useSiteAssets } from "@/hooks/useSiteAssets";

const InstagramStrip = () => {
  const { data: assets } = useSiteAssets();

  return (
    <section className="py-24 md:py-32 bg-background">
      <div className="container mx-auto px-6 text-center mb-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-4">Follow Along</p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-2">
            @atelierkalyanam
          </h2>
          <p className="font-body text-xs text-muted-foreground mb-8">@atelieradsventure</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-6 gap-1">
        {Array.from({ length: 6 }).map((_, i) => {
          const asset = (assets || []).find((a) => a.key === `instagram_strip_${i}`);
          return (
            <motion.a
              key={i}
              href="https://www.instagram.com/atelierkalyanam"
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="block aspect-square bg-muted relative group overflow-hidden cursor-pointer flex items-center justify-center"
            >
              {asset && <img src={asset.url} alt="" className="w-full h-full object-cover absolute inset-0" />}
              <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/40 transition-colors duration-300 flex items-center justify-center">
                <Instagram
                  size={24}
                  className="text-primary-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-300 relative z-10"
                />
              </div>
            </motion.a>
          );
        })}
      </div>

      <div className="text-center mt-10">
        <a
          href="https://instagram.com/atelierkalyanam"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block font-body text-xs tracking-[0.3em] uppercase px-8 py-3 border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-500"
        >
          Follow on Instagram
        </a>
      </div>
    </section>
  );
};

export default InstagramStrip;
