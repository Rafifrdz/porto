import { motion } from "motion/react";

export default function Marquee() {
  const text = "PHOTOGRAPHY ✦ VIDEOGRAPHY ✦ CREATIVE DIRECTION ✦ BRAND IDENTITY ✦ ";
  
  return (
    <div className="w-full overflow-hidden bg-foreground text-background py-3 md:py-5 border-y border-foreground/20 flex whitespace-nowrap z-10 relative">
      <motion.div
        className="flex whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          duration: 20,
          ease: "linear",
          repeat: Infinity,
        }}
      >
        <h3 className="text-xl md:text-3xl font-display font-bold uppercase tracking-[0.2em] px-4">
          {text} {text} {text} {text}
        </h3>
      </motion.div>
    </div>
  );
}
