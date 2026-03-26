import { Link } from "react-router-dom";
import { Mail, Phone, Instagram } from "lucide-react";

const Footer = () => {
  return (
    <footer className="py-16 md:py-20 bg-secondary border-t border-primary/10">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <p className="font-body text-xs tracking-[0.5em] uppercase text-primary mb-6">
            Artistry. Emotion. Legacy.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-12 max-w-5xl mx-auto mb-16">
          <div>
            <h3 className="font-heading text-lg text-primary tracking-wider mb-4">Atelier Kalyanam</h3>
            <p className="font-body text-xs text-secondary-foreground/50 leading-relaxed">
              Luxury wedding photography & cinematography, crafted for those who believe love deserves
              to be remembered beautifully.
            </p>
          </div>

          <div>
            <h4 className="font-body text-xs tracking-[0.3em] uppercase text-secondary-foreground/70 mb-4">
              Navigate
            </h4>
            <nav className="flex flex-col gap-2">
              {[
                { label: "Home", to: "/" },
                { label: "Gallery", to: "/gallery" },
                { label: "Packages", to: "/#packages" },
                { label: "Contact", to: "/contact" },
                { label: "Client Portal", to: "/client" },
                { label: "Testimonials", to: "/submit-testimonial" },
              ].map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className="font-body text-xs text-secondary-foreground/40 hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <h4 className="font-body text-xs tracking-[0.3em] uppercase text-secondary-foreground/70 mb-4">
              Contact
            </h4>
            <div className="flex flex-col gap-2">
              <a href="mailto:atelierkalyanam@gmail.com" className="font-body text-xs text-secondary-foreground/40 hover:text-primary transition-colors flex items-center gap-2">
                <Mail size={12} /> atelierkalyanam@gmail.com
              </a>
              <a href="tel:+919249922450" className="font-body text-xs text-secondary-foreground/40 hover:text-primary transition-colors flex items-center gap-2">
                <Phone size={12} /> 9249 922450
              </a>
              <a href="tel:+919497574610" className="font-body text-xs text-secondary-foreground/40 hover:text-primary transition-colors flex items-center gap-2">
                <Phone size={12} /> 9497 574610
              </a>
              <a href="https://instagram.com/atelierkalyanam" target="_blank" rel="noopener noreferrer" className="font-body text-xs text-secondary-foreground/40 hover:text-primary transition-colors flex items-center gap-2">
                <Instagram size={12} /> @atelierkalyanam
              </a>
              <a href="https://instagram.com/atelieradsventure" target="_blank" rel="noopener noreferrer" className="font-body text-xs text-secondary-foreground/40 hover:text-primary transition-colors flex items-center gap-2">
                <Instagram size={12} /> @atelieradsventure
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-primary/10 pt-8 text-center">
          <p className="font-body text-[10px] tracking-wider text-secondary-foreground/30 mb-2">
            25% advance · 60–70% post-event · Balance on delivery
          </p>
          <div className="flex items-center justify-center gap-4">
            <p className="font-body text-[10px] text-secondary-foreground/20">
              © {new Date().getFullYear()} Atelier Kalyanam. All rights reserved.
            </p>
            <Link to="/admin" className="font-body text-[10px] text-secondary-foreground/10 hover:text-secondary-foreground/30 transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
