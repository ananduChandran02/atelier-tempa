import { motion } from "framer-motion";
import { BookOpen, Play, Download } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  { icon: BookOpen, label: "Interactive Wedding Album" },
  { icon: Play, label: "FHD Video Stream" },
  { icon: Download, label: "Downloadable Softcopies" },
];

const ClientPortalTeaser = () => {
  return (
    <section className="py-24 md:py-32 bg-background">
      <div className="container mx-auto px-6 text-center max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-4">Exclusively Yours</p>
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight">
            Your Private
            <br />
            <span className="italic">Digital Atelier</span>
          </h2>
          <div className="gold-divider mb-8" />
          <p className="font-body text-sm text-muted-foreground leading-relaxed mb-12 max-w-xl mx-auto">
            Every client receives a personalised portal — a private, beautifully curated space where
            your memories live. Browse your interactive album, stream your cinematic film in Full HD,
            and download every edited softcopy.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-3 gap-6 mb-12">
          {features.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-6 border border-border hover:border-primary/40 transition-all duration-500"
            >
              <f.icon size={28} className="text-primary mx-auto mb-3" />
              <p className="font-body text-xs tracking-wider uppercase text-foreground">{f.label}</p>
            </motion.div>
          ))}
        </div>

        <p className="font-body text-xs text-muted-foreground mb-8">
          <span className="text-primary">www.atelier.com/</span>AK2024_yourname
        </p>

        <Link
          to="/client"
          className="inline-block font-body text-xs tracking-[0.3em] uppercase px-10 py-4 border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-500"
        >
          Access Your Portal
        </Link>
      </div>
    </section>
  );
};

export default ClientPortalTeaser;
