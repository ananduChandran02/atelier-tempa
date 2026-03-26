import { useState } from "react";
import { motion } from "framer-motion";
import { Send, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useToast } from "@/components/ui/use-toast";
import { Link } from "react-router-dom";

const SubmitTestimonial = () => {
  const [formData, setFormData] = useState({ couple: "", location: "", quote: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Re-routing to enquiries table as a secure workaround
      const { error } = await supabase.from("enquiries").insert([
        { 
          name: formData.couple, 
          partner_name: "N/A (Testimonial)", 
          email: "testimonial@atelierkalyanam.com",
          phone: "0000000000",
          wedding_date: new Date().toISOString().split('T')[0],
          venue: formData.location, 
          package_interest: "TESTIMONIAL",
          message: `NEW TESTIMONIAL SUBMISSION:\n\n"${formData.quote}"`
        }
      ]);

      if (error) throw error;
      
      setIsSuccess(true);
      toast({ title: "Thank You!", description: "Your testimonial has been submitted successfully." });
    } catch (err: any) {
      toast({ title: "Submission Failed", description: err.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = "w-full font-body text-sm bg-charcoal-light border border-charcoal-light px-4 py-3 text-secondary-foreground placeholder:text-secondary-foreground/30 focus:outline-none focus:border-primary transition-colors";
  const labelClass = "font-body text-[10px] tracking-wider uppercase text-secondary-foreground/40 mb-2 block";

  return (
    <div className="min-h-screen bg-secondary flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-6 py-32 flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-xl bg-background p-8 md:p-12 border border-primary/10 shadow-lg"
        >
          <div className="text-center mb-10">
            <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-2">Share Your Story</p>
            <h1 className="font-heading text-3xl font-bold text-foreground">Client Testimonial</h1>
          </div>

          {isSuccess ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="text-primary w-8 h-8" />
              </div>
              <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Thank You!</h2>
              <p className="font-body text-sm text-muted-foreground mb-8">
                Your words mean the world to us and will be cherished on our home page.
              </p>
              <Link to="/" className="inline-block font-body text-xs tracking-[0.2em] uppercase px-8 py-3 border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300">
                Return to Home
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className={labelClass}>Couple Names</label>
                <input 
                  type="text" 
                  value={formData.couple} 
                  onChange={(e) => setFormData({ ...formData, couple: e.target.value })} 
                  className={inputClass} 
                  placeholder="e.g. Priya & Arjun" 
                  required 
                />
              </div>

              <div>
                <label className={labelClass}>Location or Venue</label>
                <input 
                  type="text" 
                  value={formData.location} 
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })} 
                  className={inputClass} 
                  placeholder="e.g. Udaipur Palace" 
                  required 
                />
              </div>

              <div>
                <label className={labelClass}>Your Experience</label>
                <textarea 
                  value={formData.quote} 
                  onChange={(e) => setFormData({ ...formData, quote: e.target.value })} 
                  className={inputClass} 
                  rows={5} 
                  placeholder="Tell us about your experience..." 
                  required 
                />
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-primary text-primary-foreground font-body text-xs tracking-[0.2em] uppercase py-4 flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? "Submitting..." : <><Send size={16} /> Submit Testimonial</>}
              </button>
            </form>
          )}
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default SubmitTestimonial;
