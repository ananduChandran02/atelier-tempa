import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, Instagram, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import { supabase } from "@/integrations/supabase/client";

const packageOptions = [
  "Single Side — Budget (₹50K)",
  "Single Side — Standard (₹75K)",
  "Single Side — Premium (₹1.10L)",
  "Double Side — Budget (₹90K)",
  "Double Side — Standard (₹1.30L)",
  "Double Side — Premium (₹1.85L)",
  "Not sure yet — let's discuss",
];

const Contact = () => {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "", partnerName: "", email: "", phone: "",
    weddingDate: "", venue: "", packageInterest: "", message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from("enquiries").insert([{
        name: form.name,
        partner_name: form.partnerName,
        email: form.email,
        phone: form.phone,
        wedding_date: form.weddingDate,
        venue: form.venue,
        package_interest: form.packageInterest,
        message: form.message,
      }]);
      if (error) throw error;
      setSubmitted(true);
    } catch (error) {
      console.error(error);
      alert("Failed to send enquiry. Please try again.");
    }
  };

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const inputClass =
    "w-full font-body text-sm bg-card border border-border px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors";

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="pt-20 bg-secondary" style={{ minHeight: "50vh" }}>
        <div className="container mx-auto px-6 flex flex-col items-center justify-center" style={{ minHeight: "calc(50vh - 80px)" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-4">Let's Begin</p>
            <h1 className="font-heading text-5xl md:text-6xl font-bold text-secondary-foreground mb-4 leading-tight">
              Tell Us About
              <br />
              <span className="italic">Your Day</span>
            </h1>
            <p className="font-body text-sm text-secondary-foreground/50">
              We'd love to be part of your story. Reach out and let's talk.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Body */}
      <section className="bg-background">
        <div className="grid lg:grid-cols-5">
          {/* Form */}
          <div className="lg:col-span-3 p-8 md:p-16">
            {submitted ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
                <CheckCircle size={48} className="text-primary mx-auto mb-4" />
                <h3 className="font-heading text-2xl text-foreground mb-2">Thank you!</h3>
                <p className="font-body text-sm text-muted-foreground">We'll be in touch within 24 hours.</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 max-w-xl">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="font-body text-xs tracking-wider uppercase text-foreground mb-2 block">Full Name *</label>
                    <input type="text" required placeholder="Your name" value={form.name} onChange={(e) => update("name", e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="font-body text-xs tracking-wider uppercase text-foreground mb-2 block">Partner's Name *</label>
                    <input type="text" required placeholder="Partner's name" value={form.partnerName} onChange={(e) => update("partnerName", e.target.value)} className={inputClass} />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="font-body text-xs tracking-wider uppercase text-foreground mb-2 block">Email *</label>
                    <input type="email" required placeholder="your@email.com" value={form.email} onChange={(e) => update("email", e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="font-body text-xs tracking-wider uppercase text-foreground mb-2 block">Phone *</label>
                    <input type="tel" required placeholder="+91 00000 00000" value={form.phone} onChange={(e) => update("phone", e.target.value)} className={inputClass} />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="font-body text-xs tracking-wider uppercase text-foreground mb-2 block">Wedding Date *</label>
                    <input type="date" required value={form.weddingDate} onChange={(e) => update("weddingDate", e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="font-body text-xs tracking-wider uppercase text-foreground mb-2 block">Venue / Location</label>
                    <input type="text" placeholder="City or venue name" value={form.venue} onChange={(e) => update("venue", e.target.value)} className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className="font-body text-xs tracking-wider uppercase text-foreground mb-2 block">Package of Interest</label>
                  <select value={form.packageInterest} onChange={(e) => update("packageInterest", e.target.value)} className={inputClass}>
                    <option value="">Select a package</option>
                    {packageOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-body text-xs tracking-wider uppercase text-foreground mb-2 block">Anything else?</label>
                  <textarea rows={4} placeholder="Tell us about your vision, special requirements, or any questions..." value={form.message} onChange={(e) => update("message", e.target.value)} className={inputClass} />
                </div>
                <button
                  type="submit"
                  className="w-full font-body text-xs tracking-[0.3em] uppercase py-4 bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-300"
                >
                  Send Enquiry
                </button>
              </form>
            )}
          </div>

          {/* Info Panel */}
          <div className="lg:col-span-2 bg-secondary p-8 md:p-16">
            <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-4">Get in Touch</p>
            <h2 className="font-heading text-3xl font-bold text-secondary-foreground mb-8 leading-tight">
              We'd Love to
              <br />
              <span className="italic">Hear From You</span>
            </h2>

            <div className="space-y-5 mb-10">
              <a href="mailto:atelierkalyanam@gmail.com" className="flex items-center gap-3 group">
                <div className="w-10 h-10 border border-primary/30 flex items-center justify-center">
                  <Mail size={16} className="text-primary" />
                </div>
                <div>
                  <p className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40">Email Us</p>
                  <p className="font-body text-sm text-secondary-foreground/70 group-hover:text-primary transition-colors">atelierkalyanam@gmail.com</p>
                </div>
              </a>
              <a href="tel:+919249922450" className="flex items-center gap-3 group">
                <div className="w-10 h-10 border border-primary/30 flex items-center justify-center">
                  <Phone size={16} className="text-primary" />
                </div>
                <div>
                  <p className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40">Call or WhatsApp</p>
                  <p className="font-body text-sm text-secondary-foreground/70 group-hover:text-primary transition-colors">9249 922450</p>
                </div>
              </a>
              <a href="tel:+919497574610" className="flex items-center gap-3 group">
                <div className="w-10 h-10 border border-primary/30 flex items-center justify-center">
                  <Phone size={16} className="text-primary" />
                </div>
                <div>
                  <p className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40">Alternate Number</p>
                  <p className="font-body text-sm text-secondary-foreground/70 group-hover:text-primary transition-colors">9497 574610</p>
                </div>
              </a>
              <a href="https://instagram.com/atelierkalyanam" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 group">
                <div className="w-10 h-10 border border-primary/30 flex items-center justify-center">
                  <Instagram size={16} className="text-primary" />
                </div>
                <div>
                  <p className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40">Instagram</p>
                  <p className="font-body text-sm text-secondary-foreground/70 group-hover:text-primary transition-colors">@atelierkalyanam</p>
                </div>
              </a>
              <a href="https://instagram.com/atelieradsventure" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 group">
                <div className="w-10 h-10 border border-primary/30 flex items-center justify-center">
                  <Instagram size={16} className="text-primary" />
                </div>
                <div>
                  <p className="font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40">Instagram</p>
                  <p className="font-body text-sm text-secondary-foreground/70 group-hover:text-primary transition-colors">@atelieradsventure</p>
                </div>
              </a>
            </div>

            <div className="border-t border-primary/10 pt-8">
              <h3 className="font-heading text-lg text-secondary-foreground mb-4">Booking Terms</h3>
              <ul className="space-y-2">
                {[
                  "25% advance to confirm your date",
                  "60–70% payment at event conclusion",
                  "5–15% balance on final delivery",
                  "All packages fully customisable",
                ].map((item) => (
                  <li key={item} className="font-body text-xs text-secondary-foreground/50 flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span> {item}
                  </li>
                ))}
              </ul>
              <p className="font-body text-[10px] text-secondary-foreground/30 mt-6 italic">
                We typically respond within 24 hours.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Band */}
      <section className="py-16 bg-primary">
        <div className="container mx-auto px-6 text-center">
          <p className="font-body text-xs tracking-[0.5em] uppercase text-primary-foreground/70 mb-2">Not Sure Which Package?</p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Explore Our Offerings
          </h2>
          <p className="font-body text-sm text-primary-foreground/70 mb-8">
            Every package can be tailored to your exact vision and budget.
          </p>
          <Link
            to="/#packages"
            className="inline-block font-body text-xs tracking-[0.3em] uppercase px-10 py-4 bg-secondary text-secondary-foreground hover:bg-secondary/90 transition-all duration-300"
          >
            View Packages
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;
