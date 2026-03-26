import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Gallery", href: "/gallery" },
  { label: "Packages", href: "/#packages" },
  { label: "Contact", href: "/contact" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isHome = location.pathname === "/";

  const handleNavClick = (href: string) => {
    setIsOpen(false);
    if (href.startsWith("/#")) {
      const id = href.slice(2);
      if (isHome) {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }
    } else if (href === "/" && isHome) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const renderLink = (link: { label: string; href: string }) => {
    const className =
      "font-body text-sm tracking-[0.2em] uppercase text-secondary-foreground/80 hover:text-primary transition-colors duration-300";

    if ((link.href.startsWith("/#") || link.href === "/") && isHome) {
      return (
        <button key={link.label} onClick={() => handleNavClick(link.href)} className={className}>
          {link.label}
        </button>
      );
    }

    return (
      <Link key={link.label} to={link.href} className={className}>
        {link.label}
      </Link>
    );
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled || !isHome
          ? "bg-secondary/95 backdrop-blur-md border-b border-primary/20"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <button className="md:hidden text-secondary-foreground" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <div className="hidden md:flex items-center gap-8 flex-1 justify-end">
          {navLinks.slice(0, 2).map(renderLink)}
        </div>

        <div className="mx-8 md:mx-16 text-center flex-shrink-0">
          <Link to="/" onClick={(e) => { if (isHome) { e.preventDefault(); handleNavClick("/"); } }} className="block">
            <h1 className="font-heading text-xl md:text-2xl font-semibold text-primary tracking-wider">
              Atelier Kalyanam
            </h1>
            <p className="font-body text-[10px] tracking-[0.4em] uppercase text-secondary-foreground/50 mt-0.5">
              Wedding Photography
            </p>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-8 flex-1">
          {navLinks.slice(2).map(renderLink)}
          <Link
            to="/client"
            className="ml-auto font-body text-xs tracking-[0.2em] uppercase px-5 py-2 border border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300"
          >
            Client Portal
          </Link>
        </div>

        <div className="md:hidden w-6" />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-secondary border-t border-primary/10"
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={(e) => {
                    if (isHome && (link.href.startsWith("/#") || link.href === "/")) {
                      e.preventDefault();
                    }
                    handleNavClick(link.href);
                  }}
                  className="font-body text-sm tracking-[0.2em] uppercase text-secondary-foreground/80 hover:text-primary transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/client"
                onClick={() => setIsOpen(false)}
                className="font-body text-sm tracking-[0.2em] uppercase text-primary hover:text-primary/80 transition-colors"
              >
                Client Portal
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
