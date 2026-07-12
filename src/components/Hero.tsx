import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Download } from "lucide-react";

export default function Hero() {
  const [isCvOpen, setIsCvOpen] = useState(false);

  return (
    <>
    <section className="relative min-h-screen flex flex-col justify-center px-6 md:px-12 pt-24 overflow-hidden">
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-12 items-center">
        <div className="flex flex-col z-20 pointer-events-none">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex items-center gap-4 mb-8"
          >
            <div className="h-[1px] w-12 bg-muted-foreground/50" />
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
              Creative Portfolio
            </span>
          </motion.div>

          <h1 className="text-[15vw] md:text-[12vw] lg:text-[10vw] font-display font-bold leading-[0.8] tracking-tighter uppercase mb-12 mix-blend-difference lg:mix-blend-normal">
            <span className="sr-only">Rafi Firdaus - Professional Photographer in Malang, Indonesia. </span>
            <motion.span
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="block"
            >
              Creative
            </motion.span>
            <motion.span
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="block text-muted-foreground/30 lg:ml-[10%]"
            >
              Porto
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="block lg:ml-[20%]"
            >
              Folio
            </motion.span>
          </h1>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 1.2 }}
            className="max-w-md pointer-events-auto"
          >
            <p className="text-lg text-muted-foreground leading-relaxed font-light border-l border-muted-foreground/20 pl-6">
              Crafting strategic visual content that helps brands stand out. As a professional photographer and creative based in Malang, I build strong identities and drive meaningful engagement through impactful storytelling.
            </p>
          </motion.div>
        </div>

        {/* Right side: Image Container - Connected with overlap */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, x: 100 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 1.5, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative lg:-ml-48 z-10 group/hero"
        >
          {/* Glow Effect Backdrop */}
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-primary/5 to-primary/10 blur-[100px] rounded-full scale-0 group-hover/hero:scale-125 opacity-0 group-hover/hero:opacity-100 transition-all duration-1000 ease-out pointer-events-none" />

          <motion.div
            whileHover={{
              borderRadius: "5rem",
              rotate: -1,
            }}
            className="relative aspect-[3/4] w-full max-w-md mx-auto lg:ml-auto lg:mr-0 overflow-hidden rounded-2xl bg-muted/20 border border-muted/30 group shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] transition-all duration-700 z-10"
          >
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-muted-foreground/10 group-hover:text-muted-foreground/20 transition-colors duration-700">
              <div className="w-12 h-12 border border-current rounded-full flex items-center justify-center">
                <span className="text-xl">+</span>
              </div>
              <span className="font-display text-[10px] uppercase tracking-widest">Add Portrait</span>
            </div>

            {/* User Image */}
            <img
              src="/profile.jpg"
              alt="Rafi Firdaus - Professional Photographer and Creative in Malang"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 z-0"
              onError={(e) => (e.currentTarget.style.display = 'none')}
            />

            {/* Bio Text Overlay */}
            <div className="absolute inset-0 p-8 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-100 z-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 1.5 }}
                className="text-white"
              >
                <p className="text-sm font-medium text-white/60 mb-1">Hello, I'm</p>
                <h4 className="text-3xl font-display font-bold uppercase tracking-tighter text-white leading-none">RAFI FIRDAUS</h4>
                <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 mt-1">Marketing & Multimedia Creative</p>

                {/* CV Editorial Link */}
                <button
                  onClick={() => setIsCvOpen(true)}
                  className="pointer-events-auto group mt-5 flex items-end justify-between w-full"
                >
                  <div className="text-left">
                    <div className="h-[1px] w-8 bg-white/30 mb-2 group-hover:w-full transition-all duration-500 ease-out" />
                    <span className="text-[9px] uppercase tracking-[0.35em] text-white/50 group-hover:text-white/80 transition-colors duration-300">
                      Curriculum Vitae
                    </span>
                  </div>
                  <span className="text-4xl font-display font-bold text-white/20 group-hover:text-white/90 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300 leading-none">
                    ↗
                  </span>
                </button>
              </motion.div>
            </div>

            {/* Overlay for depth */}
            <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent pointer-events-none" />

            {/* 
              To add your image, use:
              <img src="/path-to-image.jpg" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" /> 
            */}

            {/* Decorative frame overlay */}
            <motion.div
              whileHover={{ borderRadius: "4rem", inset: "1rem" }}
              className="absolute inset-4 border border-white/5 pointer-events-none rounded-lg transition-all duration-700"
            />
          </motion.div>

          {/* Subtle label connected to image */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
            className="absolute -bottom-6 -right-6 hidden lg:flex items-center gap-3 origin-left rotate-90"
          >
            <div className="h-[1px] w-8 bg-muted-foreground/30" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground/50 whitespace-nowrap">Featured Identity</span>
          </motion.div>
        </motion.div>
      </div>

      {/* Background Decorative Element */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.1, scale: 1 }}
        transition={{ duration: 2, ease: "easeOut" }}
        className="absolute top-1/2 right-[-10%] -translate-y-1/2 w-[60vw] h-[60vw] rounded-full border border-foreground pointer-events-none"
      />

      <motion.div
        animate={{
          y: [0, 10, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Scroll</span>
        <div className="w-[1px] h-12 bg-gradient-to-b from-muted-foreground/50 to-transparent" />
      </motion.div>
    </section>

      {/* CV Modal */}
      <AnimatePresence>
        {isCvOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8"
            onClick={() => setIsCvOpen(false)}
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-background/80 backdrop-blur-md" />

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-sm md:max-w-md flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close + Download bar — always visible */}
              <div className="flex items-center justify-between mb-3 flex-shrink-0">
                <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold">Curriculum Vitae</span>
                <div className="flex items-center gap-2">
                  <a
                    href="/CV_Rafif.pdf"
                    download
                    className="flex items-center gap-2 bg-foreground text-background text-[10px] uppercase tracking-widest font-bold px-4 py-2 rounded-full hover:opacity-80 transition-opacity"
                  >
                    <Download className="w-3 h-3" /> Download PDF
                  </a>
                  <button
                    onClick={() => setIsCvOpen(false)}
                    className="p-2 rounded-full bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* CV Preview Image — scrollable */}
              <div className="flex-1 min-h-0 rounded-2xl overflow-y-auto border border-muted/30 shadow-2xl bg-white">
                <img
                  src="/cv-preview.png"
                  alt="CV Preview"
                  className="w-full h-auto block"
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
