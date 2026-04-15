import { motion } from "motion/react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-6 md:px-12"
    >
      <div className="flex items-center gap-2">
        <span className="text-xl font-display font-bold tracking-tighter uppercase">@rafifr_</span>
      </div>

      <div className="hidden md:flex items-center gap-8 text-sm font-medium uppercase tracking-widest text-muted-foreground">
        <a href="#" className="hover:text-foreground transition-colors">Projects</a>
        <a href="#" className="hover:text-foreground transition-colors">About</a>
        <a href="#" className="hover:text-foreground transition-colors">Contact</a>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="outline" className="rounded-full px-6 border-muted-foreground/20 hover:bg-foreground hover:text-background transition-all duration-500">
          Let's Talk
        </Button>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="w-6 h-6" />
        </Button>
      </div>
    </motion.nav>
  );
}
