import { motion } from "framer-motion";
import { useState } from "react";
import { Check, Star, Gift } from "lucide-react";
import { usePackages } from "@/hooks/usePackages";

type PackageType = "single" | "double";

const PackageCard = ({ pkg, index }: { pkg: any; index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6, delay: index * 0.15 }}
    className={`relative flex flex-col p-8 md:p-10 border transition-all duration-500 ${
      pkg.highlight
        ? "border-primary bg-charcoal-light shadow-gold"
        : "border-charcoal-light bg-charcoal hover:border-primary/40"
    }`}
  >
    {pkg.badge && (
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-gold px-4 py-1 flex items-center gap-1">
        <Star size={12} className="text-primary-foreground" />
        <span className="font-body text-[10px] tracking-[0.3em] uppercase text-primary-foreground font-semibold">
          {pkg.badge}
        </span>
      </div>
    )}

    <h3 className="font-heading text-2xl text-secondary-foreground mb-2">{pkg.tier}</h3>
    <p className="font-heading text-4xl font-bold text-primary mb-8">{pkg.price}</p>

    <div className="flex-1 space-y-6 mb-8">
      <div>
        <p className="font-body text-[10px] tracking-[0.3em] uppercase text-secondary-foreground/40 mb-3">Events</p>
        <ul className="space-y-2">
          {(pkg.events || []).map((e: string) => (
            <li key={e} className="flex items-start gap-2">
              <Check size={14} className="mt-0.5 flex-shrink-0 text-primary" />
              <span className="font-body text-sm text-secondary-foreground/70">{e}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="font-body text-[10px] tracking-[0.3em] uppercase text-secondary-foreground/40 mb-3">Takeaways</p>
        <ul className="space-y-2">
          {(pkg.takeaways || []).map((t: string) => (
            <li key={t} className="flex items-start gap-2">
              <Check size={14} className="mt-0.5 flex-shrink-0 text-primary" />
              <span className="font-body text-sm text-secondary-foreground/70">{t}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="font-body text-[10px] tracking-[0.3em] uppercase text-secondary-foreground/40 mb-3">
          <Gift size={12} className="inline mr-1" />Gifts
        </p>
        <ul className="space-y-2">
          {(pkg.gifts || []).map((g: string) => (
            <li key={g} className="flex items-start gap-2">
              <Check size={14} className="mt-0.5 flex-shrink-0 text-primary/60" />
              <span className="font-body text-sm text-secondary-foreground/50">{g}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>

    <a
      href="/contact"
      className={`block text-center font-body text-xs tracking-[0.2em] uppercase py-3 px-6 border transition-all duration-500 ${
        pkg.highlight
          ? "border-primary bg-primary text-primary-foreground hover:bg-transparent hover:text-primary"
          : "border-primary/50 text-primary hover:bg-primary hover:text-primary-foreground"
      }`}
    >
      Book Now
    </a>
  </motion.div>
);

const Packages = () => {
  const [activeType, setActiveType] = useState<PackageType>("single");
  const { data: allPackages, isLoading } = usePackages();

  const packages = allPackages?.filter(p => p.type === activeType) || [];

  return (
    <section id="packages" className="py-24 md:py-32 bg-secondary">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-4">Our Offerings</p>
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-secondary-foreground mb-4">
            Crafted for Every Celebration
          </h2>
          <div className="gold-divider mb-8" />
          <p className="font-body text-sm text-secondary-foreground/60 max-w-md mx-auto">
            All packages are fully customisable. A 25% advance confirms your booking.
          </p>
        </motion.div>

        <div className="flex justify-center mb-12">
          <div className="inline-flex border border-charcoal-light">
            {(["single", "double"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setActiveType(type)}
                className={`font-body text-xs tracking-[0.2em] uppercase px-6 md:px-10 py-3 transition-all duration-300 ${
                  activeType === type
                    ? "bg-primary text-primary-foreground"
                    : "bg-transparent text-secondary-foreground/50 hover:text-secondary-foreground"
                }`}
              >
                {type === "single" ? "Single Side" : "Double Side"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {packages.map((pkg, i) => (
            <PackageCard key={`${activeType}-${pkg.tier}`} pkg={pkg} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Packages;
