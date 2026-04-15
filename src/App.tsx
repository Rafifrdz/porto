/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ProjectGrid from "@/components/ProjectGrid";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import ProjectDetail from "@/pages/ProjectDetail";
import { Routes, Route, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";

function Home() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Navbar />
      <main>
        <Hero />
        
        {/* About Section - Brief */}
        <section id="about" className="px-6 md:px-12 py-24 bg-muted/30">
          <div className="max-w-4xl">
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-3xl md:text-5xl font-display font-medium leading-tight tracking-tight"
            >
              We believe that <span className="text-muted-foreground italic">great design</span> is not just about aesthetics, but about creating <span className="underline decoration-muted-foreground/30 underline-offset-8">meaningful connections</span> between brands and people.
            </motion.p>
          </div>
        </section>

        <ProjectGrid />

        {/* Services Section */}
        <section id="services" className="px-6 md:px-12 py-24 border-t border-muted">
          <div className="mb-12">
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground block mb-4">What we do</span>
            <h2 className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tighter">Services</h2>
          </div>
          
          <div className="flex overflow-x-auto pb-8 gap-6 scrollbar-hide -mx-6 px-6 md:mx-0 md:px-0 scroll-smooth">
            {/* 01 */}
            <div className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 hover:bg-muted/30 transition-colors duration-500">
              <span className="text-xs font-mono text-muted-foreground/50 bg-background/50 px-3 py-1 rounded-full border border-muted/20">01/</span>
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-bold uppercase tracking-tight">Visual & Creative</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
                  Logo Design, Visual Identity Systems, Brand Strategy, Guidelines.
                </p>
              </div>
            </div>

            {/* 02 */}
            <div className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 hover:bg-muted/30 transition-colors duration-500">
              <span className="text-xs font-mono text-muted-foreground/50 bg-background/50 px-3 py-1 rounded-full border border-muted/20">02/</span>
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-bold uppercase tracking-tight">Marketing & Branding</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
                  Web Design, UI/UX, Interactive Experiences, Social Media.
                </p>
              </div>
            </div>

            {/* 03 */}
            <div className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 hover:bg-muted/30 transition-colors duration-500">
              <span className="text-xs font-mono text-muted-foreground/50 bg-background/50 px-3 py-1 rounded-full border border-muted/20">03/</span>
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-bold uppercase tracking-tight">Production & Technical</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
                  Editorial Design, Packaging, Signage, Exhibition Graphics.
                </p>
              </div>
            </div>

            {/* 04 */}
            <div className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 hover:bg-muted/30 transition-colors duration-500">
              <span className="text-xs font-mono text-muted-foreground/50 bg-background/50 px-3 py-1 rounded-full border border-muted/20">04/</span>
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-bold uppercase tracking-tight">Service name</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
                  Add your service description here.
                </p>
              </div>
            </div>

            {/* 05 */}
            <div className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 hover:bg-muted/30 transition-colors duration-500">
              <span className="text-xs font-mono text-muted-foreground/50 bg-background/50 px-3 py-1 rounded-full border border-muted/20">05/</span>
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-bold uppercase tracking-tight">Service name</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
                  Add your service description here.
                </p>
              </div>
            </div>

            {/* 06 */}
            <div className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 hover:bg-muted/30 transition-colors duration-500">
              <span className="text-xs font-mono text-muted-foreground/50 bg-background/50 px-3 py-1 rounded-full border border-muted/20">06/</span>
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-bold uppercase tracking-tight">Service name</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
                  Add your service description here.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </motion.div>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <CustomCursor />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/project/:id" element={<ProjectDetail />} />
        </Routes>
      </AnimatePresence>
    </div>
  );
}
