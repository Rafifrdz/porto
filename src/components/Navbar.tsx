import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import Magnetic from "./Magnetic";



export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMenuOpen]);

  const navLinks = [
    { name: "About", href: "#about" },
    { name: "Projects", href: "#work" },
    { name: "Result", href: "#social-results" },
    { name: "Services", href: "#services" },
    { name: "Experience", href: "#experience" },
    { name: "Education", href: "#education" },
    { name: "Contact", href: "#footer" },
  ];

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between transition-all duration-500 px-6 md:px-12 ${scrolled
          ? "py-4 bg-background/80 backdrop-blur-xl border-b border-muted/10"
          : "py-6 bg-transparent"
          }`}
      >
        <Magnetic>
          <Link to="/" className="flex items-center gap-2 group z-[60]">
            <span className="text-xl font-display font-bold tracking-tighter uppercase group-hover:text-muted-foreground transition-colors">@rafifr_</span>
          </Link>
        </Magnetic>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium uppercase tracking-widest text-muted-foreground">
          {navLinks.map((link) => (
            <Magnetic key={link.name}>
              <a href={link.href} className="hover:text-foreground transition-colors block">
                {link.name}
              </a>
            </Magnetic>
          ))}
        </div>

        <div className="flex items-center gap-4 z-[60]">
          <Magnetic>
            <a href="mailto:mrafifirdaus1106@gmail.com" className="hidden sm:inline-block">
              <Button variant="outline" className="rounded-full px-6 border-muted-foreground/20 hover:bg-foreground hover:text-background transition-all duration-500 block">
                Let's Talk
              </Button>
            </a>
          </Magnetic>
          
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden text-foreground hover:bg-transparent"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>
      </motion.nav>

      {/* Mobile Menu Drawer Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-background/95 backdrop-blur-xl z-40 flex flex-col justify-center px-8 md:hidden"
          >
            <div className="flex flex-col gap-8 text-3xl font-display font-bold uppercase tracking-tight">
              {navLinks.map((link, idx) => (
                <motion.a
                  key={link.name}
                  href={link.href}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ delay: idx * 0.05, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setIsMenuOpen(false)}
                  className="hover:text-muted-foreground transition-colors"
                >
                  {link.name}
                </motion.a>
              ))}
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ delay: navLinks.length * 0.05, duration: 0.35 }}
                className="mt-8 pt-8 border-t border-muted/30"
              >
                <a href="mailto:mrafifirdaus1106@gmail.com">
                  <Button className="w-full py-6 rounded-full font-bold uppercase tracking-widest text-sm">
                    Let's Talk
                  </Button>
                </a>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
