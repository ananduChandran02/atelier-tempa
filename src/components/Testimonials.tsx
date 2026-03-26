import { motion } from "framer-motion";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { useTestimonials } from "@/hooks/useTestimonials";

const Testimonials = () => {
  const [current, setCurrent] = useState(0);
  const { data: testimonialsData } = useTestimonials();
  const testimonials = testimonialsData || [];

  const prev = () => setCurrent((c) => (c === 0 ? Math.max(0, testimonials.length - 1) : c - 1));
  const next = () => setCurrent((c) => (c === testimonials.length - 1 ? 0 : c + 1));

  if (!testimonials.length) return null;

  return (
    <section className="py-24 md:py-32 bg-secondary">
      <div className="container mx-auto px-6 text-center max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-4">Kind Words</p>
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-secondary-foreground mb-12">
            What Our Couples Say
          </h2>
        </motion.div>

        <div className="relative">
          <Quote size={40} className="text-primary/20 mx-auto mb-6" />
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="font-heading text-xl md:text-2xl italic text-secondary-foreground/90 leading-relaxed mb-8">
              "{testimonials[current].quote}"
            </p>
            <p className="font-body text-sm tracking-[0.2em] uppercase text-primary">
              {testimonials[current].couple}
            </p>
            <p className="font-body text-xs text-secondary-foreground/50 mt-1">
              {testimonials[current].location}
            </p>
          </motion.div>

          <div className="flex items-center justify-center gap-6 mt-10">
            <button
              onClick={prev}
              className="w-10 h-10 border border-primary/30 flex items-center justify-center hover:bg-primary/10 transition-colors"
            >
              <ChevronLeft size={18} className="text-primary" />
            </button>
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`w-2 h-2 transition-all duration-300 ${
                    i === current ? "bg-primary w-6" : "bg-secondary-foreground/20"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={next}
              className="w-10 h-10 border border-primary/30 flex items-center justify-center hover:bg-primary/10 transition-colors"
            >
              <ChevronRight size={18} className="text-primary" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
