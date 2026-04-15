import { motion } from "motion/react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between transition-all duration-500 px-6 md:px-12 ${scrolled
          ? "py-4 bg-background/80 backdrop-blur-xl border-b border-muted/10"
          : "py-6 bg-transparent"
        }`}
    >
      <Link to="/" className="flex items-center gap-2 group">
        <span className="text-xl font-display font-bold tracking-tighter uppercase group-hover:text-muted-foreground transition-colors">@rafifr_</span>
      </Link>

      <div className="hidden md:flex items-center gap-8 text-sm font-medium uppercase tracking-widest text-muted-foreground">
        <a href="#about" className="hover:text-foreground transition-colors">About</a>
        <a href="#work" className="hover:text-foreground transition-colors">Projects</a>
        <a href="#services" className="hover:text-foreground transition-colors">Services</a>
        <a href="#experience" className="hover:text-foreground transition-colors">Experience</a>
        <a href="#education" className="hover:text-foreground transition-colors">Education</a>
        <a href="#footer" className="hover:text-foreground transition-colors">Contact</a>
      </div>

      <div className="flex items-center gap-4">
        <a href="mailto:mrafifirdaus1106@gmail.com">
          <Button variant="outline" className="rounded-full px-6 border-muted-foreground/20 hover:bg-foreground hover:text-background transition-all duration-500">
            Let's Talk
          </Button>
        </a>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="w-6 h-6" />
        </Button>
      </div>
    </motion.nav>
  );
}
