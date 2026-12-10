/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import ProjectGrid from "@/components/ProjectGrid";
import SocialResults from "@/components/SocialResults";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import ProjectDetail from "@/pages/ProjectDetail";
import Admin from "@/pages/Admin";
import NoiseOverlay from "@/components/NoiseOverlay";
import { Routes, Route, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useSpring } from "motion/react";
import { supabase, Service, Experience, Education } from "@/lib/supabase";

function Home() {
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<Service[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);

  useEffect(() => {
    async function fetchContent() {
      try {
        const [svcRes, expRes, eduRes] = await Promise.all([
          supabase.from("services").select("*").order("sort_order", { ascending: true }),
          supabase.from("experiences").select("*").order("sort_order", { ascending: true }),
          supabase.from("educations").select("*").order("sort_order", { ascending: true }),
        ]);

        if (svcRes.error || expRes.error || eduRes.error) throw new Error("sort_order not found");

        if (svcRes.data) setServices(svcRes.data);
        if (expRes.data) setExperiences(expRes.data);
        if (eduRes.data) setEducations(eduRes.data);
      } catch (e) {
        console.error("Falling back to created_at sort", e);
        const [svcRes, expRes, eduRes] = await Promise.all([
          supabase.from("services").select("*").order("created_at", { ascending: false }),
          supabase.from("experiences").select("*").order("created_at", { ascending: false }),
          supabase.from("educations").select("*").order("created_at", { ascending: false }),
        ]);
        if (svcRes.data) setServices(svcRes.data);
        if (expRes.data) setExperiences(expRes.data);
        if (eduRes.data) setEducations(eduRes.data);
      } finally {
        setLoading(false);
      }
    }
    fetchContent();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <Navbar />
      <main>
        <Hero />

        {/* About Section - Brief */}
        <section id="about" className="px-6 md:px-12 py-32 bg-muted/30 relative overflow-hidden">
          <div className="max-w-4xl relative z-10">
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-3xl md:text-5xl font-display font-medium leading-tight tracking-tight"
            >
              I believe that <span className="text-muted-foreground italic">great visual craft</span>—from photography to 3D worlds—is not just about aesthetics, but about creating <span className="underline decoration-muted-foreground/30 underline-offset-8">meaningful connections</span> between brands and people.
            </motion.p>
          </div>

          {/* Background Decorative Element */}
          <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        </section>

        <ProjectGrid />
        <SocialResults />

        {/* Services Section */}
        <section id="services" className="px-6 md:px-12 py-24 border-t border-muted">
          <div className="mb-12">
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground block mb-4">What we do</span>
            <h2 className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tighter">Services</h2>
          </div>

          <div className="flex overflow-x-auto pb-8 gap-6 scrollbar-hide -mx-6 px-6 md:mx-0 md:px-0 scroll-smooth snap-x snap-mandatory">
            {services.length > 0 ? services.map((svc) => (
              <div
                key={svc.id}
                className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 hover:bg-muted/30 transition-colors duration-500 snap-center"
              >
                <span className="text-xs font-mono text-muted-foreground/50 bg-background/50 px-3 py-1 rounded-full border border-muted/20">{svc.number}/</span>
                <div className="space-y-4">
                  <h3 className="text-2xl font-display font-bold uppercase tracking-tight">{svc.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">{svc.description}</p>
                </div>
              </div>
            )) : loading ? (
              // Fallback skeleton while loading
              [1, 2, 3].map((i) => (
                <div key={i} className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 animate-pulse snap-center">
                  <div className="w-10 h-5 bg-muted/40 rounded-full" />
                  <div className="space-y-3">
                    <div className="w-32 h-6 bg-muted/40 rounded-lg" />
                    <div className="w-48 h-4 bg-muted/30 rounded-lg" />
                    <div className="w-40 h-4 bg-muted/30 rounded-lg" />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-sm text-muted-foreground italic px-6">Layanan belum ditambahkan.</div>
            )}
          </div>
        </section>

        {/* Experience Section */}
        <section id="experience" className="px-6 md:px-12 py-32 border-t border-muted bg-background relative overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-1/4 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />

          <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-20 relative z-10">
            {/* Left Column: Sticky Header */}
            <div className="lg:w-1/3">
              <div className="sticky top-32">
                <span className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground block mb-6">
                  Professional Path
                </span>
                <h2 className="text-5xl md:text-7xl font-display font-bold uppercase tracking-tighter mb-6">
                  Experience
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  A timeline of my professional journey, highlighting the roles and companies where I've grown and delivered impact.
                </p>
              </div>
            </div>

            {/* Right Column: Premium Interactive List */}
            <div className="lg:w-2/3 relative">
              <div className="flex flex-col max-h-[550px] overflow-y-auto pr-4 md:pr-8 scrollbar-hide pb-32">
                {experiences.length > 0 ? experiences.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.7, delay: index * 0.1 }}
                      className="group relative border-b border-muted/30 py-10 first:pt-0 last:border-0"
                    >
                      <div className="flex flex-col md:flex-row gap-4 md:gap-12 items-start">
                        <div className="md:w-1/3 flex-shrink-0 pt-2">
                          <span className="text-[11px] font-mono tracking-widest text-muted-foreground group-hover:text-primary transition-colors duration-500">
                            {item.period}
                          </span>
                        </div>
                        <div className="md:w-2/3">
                          <h3 className="text-3xl md:text-4xl font-display font-bold uppercase tracking-tight mb-2 group-hover:translate-x-3 transition-transform duration-500 ease-out">
                            {item.role}
                          </h3>
                          <p className="text-lg font-medium text-foreground/70 mb-6 group-hover:text-foreground transition-colors duration-500">
                            {item.company}
                          </p>
                          <p className="text-muted-foreground/70 leading-relaxed font-light">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      {/* Hover reveal accent line */}
                      <div className="absolute left-0 bottom-[-1px] h-[1px] w-0 bg-primary group-hover:w-full transition-all duration-1000 ease-in-out" />
                    </motion.div>
                  )) : loading ? (
                    [1, 2, 3].map((i) => (
                      <div key={i} className="border-b border-muted/30 py-10 first:pt-0 animate-pulse">
                        <div className="flex flex-col md:flex-row gap-4 md:gap-12 items-start">
                          <div className="md:w-1/3 pt-2">
                            <div className="w-24 h-4 bg-muted/40 rounded" />
                          </div>
                          <div className="md:w-2/3 space-y-4">
                            <div className="w-3/4 h-8 bg-muted/40 rounded" />
                            <div className="w-1/2 h-5 bg-muted/30 rounded" />
                            <div className="space-y-2 pt-4">
                              <div className="w-full h-4 bg-muted/20 rounded" />
                              <div className="w-5/6 h-4 bg-muted/20 rounded" />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-muted-foreground italic py-12">Pengalaman belum ditambahkan.</div>
                  )}
              </div>

              {/* Bottom fade indicator for scrolling */}
              <div className="absolute bottom-[-1px] left-0 right-0 h-32 bg-gradient-to-t from-background via-background/90 to-transparent z-10 pointer-events-none flex items-end justify-center pb-6">
                <span className="text-[10px] bg-background/80 px-4 py-2 rounded-full backdrop-blur-sm border border-muted/30 uppercase tracking-[0.3em] text-muted-foreground font-bold shadow-xl">
                  Scroll for more ↓
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Education Section */}
        <section id="education" className="px-6 md:px-12 py-24 border-t border-muted bg-background relative overflow-hidden">
          <div className="absolute bottom-0 right-0 w-[40vw] h-[40vw] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

          <div className="max-w-7xl mx-auto">
            <div className="mb-20 text-right">
              <span className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground block mb-4">Academic Background</span>
              <h2 className="text-5xl md:text-8xl font-display font-bold uppercase tracking-tighter">Education</h2>
            </div>

            <div className="space-y-6">
              {educations.length > 0 ? educations.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative flex flex-col md:flex-row md:items-center justify-between p-10 rounded-[2rem] border border-muted/30 bg-muted/10 hover:bg-muted/20 transition-all duration-700 gap-8"
                >
                  <div className="absolute inset-2 border border-muted/100 rounded-[1.6rem] pointer-events-none group-hover:border-muted/100 transition-colors duration-500" />
                  <div className="space-y-2">
                    <span className="text-xs font-mono text-muted-foreground/50">{item.period}</span>
                    <h3 className="text-3xl md:text-4xl font-display font-bold uppercase tracking-tighter">{item.degree}</h3>
                  </div>
                  <div className="md:text-right max-w-md">
                    <p className="text-lg font-medium mb-2">{item.school}</p>
                    <p className="text-muted-foreground/60 text-sm leading-relaxed font-light">{item.description}</p>
                  </div>
                </motion.div>
              )) : loading ? (
                [1, 2].map((i) => (
                  <div key={i} className="p-10 rounded-[2rem] border border-muted/30 bg-muted/10 animate-pulse flex gap-8">
                    <div className="flex-1 space-y-3">
                      <div className="w-24 h-3 bg-muted/40 rounded" />
                      <div className="w-48 h-8 bg-muted/40 rounded" />
                    </div>
                    <div className="flex-1 space-y-3 text-right">
                      <div className="w-32 h-5 bg-muted/40 rounded ml-auto" />
                      <div className="w-full h-3 bg-muted/30 rounded" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-muted-foreground italic text-center">Pendidikan belum ditambahkan.</div>
              )}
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
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Tracking page view to Supabase (Custom Analytics)
  useEffect(() => {
    // Avoid tracking admin page
    if (location.pathname.startsWith("/wongnjero")) return;

    const trackVisit = async () => {
      // Basic browser detection
      const ua = navigator.userAgent;
      let browser = "Unknown";
      if (ua.includes("Chrome") && !ua.includes("Edg")) browser = "Chrome";
      else if (ua.includes("Safari") && !ua.includes("Chrome")) browser = "Safari";
      else if (ua.includes("Firefox")) browser = "Firefox";
      else if (ua.includes("Edg")) browser = "Edge";

      let os = "Unknown";
      if (ua.includes("Win")) os = "Windows";
      else if (ua.includes("Mac")) os = "MacOS";
      else if (ua.includes("Android")) os = "Android";
      else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";
      else if (ua.includes("Linux")) os = "Linux";

      supabase.from("website_visits").insert({
        path: location.pathname,
        referrer: document.referrer || "Direct",
        browser,
        os
      }).then(() => {/* fire and forget */});
    };

    trackVisit();
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground relative">
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-white origin-left z-[99999]"
        style={{ scaleX }}
      />
      <NoiseOverlay />
      <CustomCursor />
      <AnimatePresence mode="wait">
        {/* @ts-expect-error React Router Routes component does not explicitly accept key in its type definition but it is required by AnimatePresence */}
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/project/:id" element={<ProjectDetail />} />
          <Route path="/wongnjero" element={<Admin />} />
        </Routes>
      </AnimatePresence>
    </div>
  );
}
