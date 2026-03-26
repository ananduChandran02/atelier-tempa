import { motion } from "framer-motion";
import { useSiteAssets } from "@/hooks/useSiteAssets";
import detailImageFallback from "@/assets/wedding-detail.jpg";

const stats = [
  { value: "500+", label: "Weddings Documented" },
  { value: "10+", label: "Years of Artistry" },
  { value: "100%", label: "Bespoke Experience" },
];

const Philosophy = () => {
  const { data: assets } = useSiteAssets();
  const philosophyAsset = assets?.find(a => a.key === "philosophy_image");

  return (
    <section className="py-24 md:py-32 bg-background">
      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <img
              src={philosophyAsset?.url || detailImageFallback}
              alt="Wedding photography detail"
              className="w-full aspect-[3/4] object-cover"
            />
            <div className="absolute -bottom-4 -right-4 w-full h-full border border-primary/20 -z-10" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-4">Our Philosophy</p>
            <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-6">
              We Don't Take Photos.
              <br />
              <span className="italic">We Preserve Moments.</span>
            </h2>
            <div className="gold-divider !mx-0 mb-6" />
            <p className="font-body text-sm text-muted-foreground leading-relaxed mb-10">
              At Atelier Kalyanam, we believe every wedding is a living story — layered with emotion,
              tradition, and singular beauty. Our lens doesn't just capture what happened. It captures
              how it felt.
            </p>

            <div className="grid grid-cols-3 gap-6">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center lg:text-left">
                  <p className="font-heading text-2xl md:text-3xl text-primary font-bold">{stat.value}</p>
                  <p className="font-body text-[10px] tracking-[0.2em] uppercase text-muted-foreground mt-1">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Philosophy;
