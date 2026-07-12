import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase, Project } from "@/lib/supabase";

export default function ProjectGrid() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const { data, error } = await supabase
          .from("projects")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;
        setProjects(data || []);
      } catch (error) {
        console.error("Error fetching projects:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  if (loading) {
    return (
      <div className="px-6 md:px-12 py-24 flex justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <section id="work" className="px-6 md:px-12 py-24">
      <div className="mb-12">
        <span className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground block mb-4">Selected Works</span>
        <h2 className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tighter">My Projects</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {projects.map((project, index) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: index * 0.1 }}
          >
            <Link
              to={`/project/${project.slug}`}
              className="group block relative aspect-video overflow-hidden rounded-2xl bg-muted/20 border border-muted/30"
            >
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-105 group-hover:brightness-[0.7]"
              />

              {/* Extra hover overlay for darkening */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-500" />

              {/* Permanent Gradient Overlay for readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-8">
                <div className="flex justify-between items-end overflow-hidden">
                  <motion.div
                    className="space-y-1 transition-transform duration-700 ease-out group-hover:scale-110 origin-left"
                  >
                    <p className="text-[10px] uppercase tracking-widest text-white/70">{project.category}</p>
                    <h3 className="text-lg md:text-2xl font-display font-bold text-white uppercase tracking-tight leading-tight max-w-[80%]">
                      {project.title}
                    </h3>
                  </motion.div>

                  {/* Action Button: slide up on hover for desktop, always visible on mobile */}
                  <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center text-white backdrop-blur-md transform md:translate-y-20 translate-y-0 group-hover:translate-y-0 transition-all duration-700">
                    <ArrowUpRight className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Google Drive Link Section — Minimalist style */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mt-24 flex flex-col items-center justify-center w-full"
      >
        <div className="w-full max-w-md px-6">
          <a
            href="https://drive.google.com/drive/folders/1Y84o2W8rmm8GGCSC88ownGcKSk9f94mC?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between py-4 px-6 rounded-full border border-muted-foreground/20 bg-muted/10 backdrop-blur-md hover:bg-muted/20 hover:border-primary/50 transition-all duration-500"
          >
            <div className="flex items-center gap-4">
              <span className="text-[9px] font-mono font-bold uppercase tracking-[0.2em] text-foreground/80 bg-background/60 px-3 py-1 rounded-full border border-muted/30">
                Drive
              </span>
              <span className="text-xs font-display font-bold uppercase tracking-wider text-foreground">
                Explore Full Portfolio
              </span>
            </div>

            <ArrowUpRight className="w-4 h-4 text-foreground/80 group-hover:text-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
          </a>
        </div>
      </motion.div>
    </section>
  );
}
