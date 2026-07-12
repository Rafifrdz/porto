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
import Admin from "@/pages/Admin";
import NoiseOverlay from "@/components/NoiseOverlay";
import { Routes, Route, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useSpring } from "motion/react";

function Home() {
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
              We believe that <span className="text-muted-foreground italic">great design</span> is not just about aesthetics, but about creating <span className="underline decoration-muted-foreground/30 underline-offset-8">meaningful connections</span> between brands and people.
            </motion.p>
          </div>

          {/* Background Decorative Element */}
          <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        </section>

        <ProjectGrid />

        {/* Services Section */}
        <section id="services" className="px-6 md:px-12 py-24 border-t border-muted">
          <div className="mb-12">
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground block mb-4">What we do</span>
            <h2 className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tighter">Services</h2>
          </div>

          <div className="flex overflow-x-auto pb-8 gap-6 scrollbar-hide -mx-6 px-6 md:mx-0 md:px-0 scroll-smooth snap-x snap-mandatory">
            {/* 01 */}
            <div className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 hover:bg-muted/30 transition-colors duration-500 snap-center">
              <span className="text-xs font-mono text-muted-foreground/50 bg-background/50 px-3 py-1 rounded-full border border-muted/20">01/</span>
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-bold uppercase tracking-tight">Content Production</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
                  Creating high-quality photo and video content with a focus on storytelling, visual consistency, and brand alignment.
                </p>
              </div>
            </div>

            {/* 02 */}
            <div className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 hover:bg-muted/30 transition-colors duration-500 snap-center">
              <span className="text-xs font-mono text-muted-foreground/50 bg-background/50 px-3 py-1 rounded-full border border-muted/20">02/</span>
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-bold uppercase tracking-tight">Video Editing</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
                  Producing engaging and polished video content optimized for digital platforms, including ads and social media.
                </p>
              </div>
            </div>

            {/* 03 */}
            <div className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 hover:bg-muted/30 transition-colors duration-500 snap-center">
              <span className="text-xs font-mono text-muted-foreground/50 bg-background/50 px-3 py-1 rounded-full border border-muted/20">03/</span>
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-bold uppercase tracking-tight">Social Media Content</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
                  Developing platform-driven content to increase engagement, reach, and brand visibility.
                </p>
              </div>
            </div>

            {/* 04 */}
            <div className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 hover:bg-muted/30 transition-colors duration-500 snap-center">
              <span className="text-xs font-mono text-muted-foreground/50 bg-background/50 px-3 py-1 rounded-full border border-muted/20">04/</span>
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-bold uppercase tracking-tight">Marketing Strategy</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
                  Developing data-driven marketing plans to achieve business goals and maximize ROI.
                </p>
              </div>
            </div>

            {/* 05 */}
            <div className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 hover:bg-muted/30 transition-colors duration-500 snap-center">
              <span className="text-xs font-mono text-muted-foreground/50 bg-background/50 px-3 py-1 rounded-full border border-muted/20">05/</span>
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-bold uppercase tracking-tight">Marketing Analytics</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
                  Analyzing campaign performance and providing actionable insights to optimize results.
                </p>
              </div>
            </div>

            {/* 06 */}
            <div className="min-w-[320px] md:min-w-[400px] flex-shrink-0 p-10 bg-muted/20 rounded-3xl border border-muted/30 space-y-6 hover:bg-muted/30 transition-colors duration-500 snap-center">
              <span className="text-xs font-mono text-muted-foreground/50 bg-background/50 px-3 py-1 rounded-full border border-muted/20">06/</span>
              <div className="space-y-4">
                <h3 className="text-2xl font-display font-bold uppercase tracking-tight">Branding, Visual Identity & Lighting</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px]">
                  Crafting strong brand identities and visual systems, enhanced with professional lighting design for maximum impact.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Experience Section */}
        <section id="experience" className="px-6 md:px-12 py-24 border-t border-muted bg-gradient-to-b from-muted/10 to-transparent relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] rounded-full border border-foreground/5" />
          </div>

          <div className="max-w-7xl mx-auto">
            <div className="mb-20">
              <span className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground block mb-4">Professional Path</span>
              <h2 className="text-5xl md:text-8xl font-display font-bold uppercase tracking-tighter">Experience</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  period: "2026 — PRESENT",
                  role: "Digital Marketing",
                  company: "NK GROUP",
                  desc: "Spearheading digital marketing initiatives and content strategy for organizational growth and student engagement."
                },
                {
                  period: "2025 — 2026",
                  role: "Social Media Specialist",
                  company: "NAKOA CAFE",
                  desc: "Creating compelling visual stories for fnb, commercial, and editorial photography projects."
                },
                {
                  period: "2023 — 2024",
                  role: "Freelance Photographer",
                  company: "FREELANCE",
                  desc: "Produced high-impact video content and motion graphics for various brand campaigns."
                }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                  className="group relative p-8 rounded-3xl bg-muted/100 border border-muted/30 hover:border-foreground/20 transition-all duration-500"
                >
                  {/* Inner Border Look */}
                  <div className="absolute inset-2 border border-muted/10 rounded-[1.4rem] pointer-events-none group-hover:border-muted/30 transition-colors duration-500" />

                  <span className="text-[10px] font-mono tracking-widest text-muted-foreground mb-6 block">{item.period}</span>
                  <div className="space-y-4">
                    <h3 className="text-2xl font-display font-bold uppercase tracking-tight group-hover:text-primary transition-colors">{item.role}</h3>
                    <p className="text-sm font-medium text-muted-foreground/80">{item.company}</p>
                    <div className="h-[1px] w-12 bg-muted/50 group-hover:w-full transition-all duration-700" />
                    <p className="text-muted-foreground/60 text-sm leading-relaxed font-light">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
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
              {[
                {
                  period: "2025 - Present",
                  degree: "Information Technology",
                  school: "Universitas Brawijaya",
                  desc: "focused on building technology solutions that drive business growth, efficiency, and innovation."
                },
                {
                  period: "2022 — 2025",
                  degree: "Socioeconomics & Information Technology",
                  school: "SMAN 9 MALANG",
                  desc: "Foundation in social behavior and initial exploration into multimedia and photography."
                }
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative flex flex-col md:flex-row md:items-center justify-between p-10 rounded-[2rem] border border-muted/30 bg-muted/10 hover:bg-muted/20 transition-all duration-700 gap-8"
                >
                  {/* Inner Border Look */}
                  <div className="absolute inset-2 border border-muted/100 rounded-[1.6rem] pointer-events-none group-hover:border-muted/100 transition-colors duration-500" />

                  <div className="space-y-2">
                    <span className="text-xs font-mono text-muted-foreground/50">{item.period}</span>
                    <h3 className="text-3xl md:text-4xl font-display font-bold uppercase tracking-tighter">{item.degree}</h3>
                  </div>
                  <div className="md:text-right max-w-md">
                    <p className="text-lg font-medium mb-2">{item.school}</p>
                    <p className="text-muted-foreground/60 text-sm leading-relaxed font-light">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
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

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground relative">
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-white origin-left z-[99999]"
        style={{ scaleX }}
      />
      <NoiseOverlay />
      <CustomCursor />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/project/:id" element={<ProjectDetail />} />
          <Route path="/wongnjero" element={<Admin />} />
        </Routes>
      </AnimatePresence>
    </div>
  );
}
