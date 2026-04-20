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

                  <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center text-white backdrop-blur-md transform translate-y-20 group-hover:translate-y-0 transition-all duration-700">
                    <ArrowUpRight className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* QR Code Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mt-32 flex flex-col items-center justify-center w-full"
      >
        <div className="flex flex-col items-center group">
          {/* Larger QR Container with Border and Link */}
          <a 
            href="https://drive.google.com/drive/folders/1Y84o2W8rmm8GGCSC88ownGcKSk9f94mC?usp=sharing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-64 h-64 md:w-80 md:h-80 bg-white p-6 md:p-8 border-2 border-muted/50 rounded-[2.5rem] shadow-lg hover:shadow-2xl hover:border-muted-foreground/30 transition-all duration-700 flex flex-col justify-center items-center relative overflow-hidden"
          >
            <div className="w-full h-full relative border border-transparent">
              {/* Corner framing elements for a 'Scan' aesthetic */}
              <div className="absolute top-0 left-0 w-6 h-6 border-t-[3px] border-l-[3px] border-black rounded-tl-xl -translate-x-3 -translate-y-3 z-10 transition-transform duration-500 group-hover:-translate-x-4 group-hover:-translate-y-4" />
              <div className="absolute top-0 right-0 w-6 h-6 border-t-[3px] border-r-[3px] border-black rounded-tr-xl translate-x-3 -translate-y-3 z-10 transition-transform duration-500 group-hover:translate-x-4 group-hover:-translate-y-4" />
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-[3px] border-l-[3px] border-black rounded-bl-xl -translate-x-3 translate-y-3 z-10 transition-transform duration-500 group-hover:-translate-x-4 group-hover:translate-y-4" />
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-[3px] border-r-[3px] border-black rounded-br-xl translate-x-3 translate-y-3 z-10 transition-transform duration-500 group-hover:translate-x-4 group-hover:translate-y-4" />

              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=600x600&color=000000&data=${encodeURIComponent('https://drive.google.com/drive/folders/1Y84o2W8rmm8GGCSC88ownGcKSk9f94mC?usp=sharing')}`} 
                alt="Scan for full portfolio" 
                className="w-full h-full object-contain mix-blend-multiply group-hover:scale-[1.03] transition-transform duration-700"
              />
            </div>
          </a>
          
          {/* Minimalist Typography Block */}
          <div className="mt-6 flex flex-col items-center text-center">
             <span className="text-xs md:text-sm font-mono font-medium uppercase tracking-[0.3em] text-muted-foreground group-hover:text-foreground transition-colors duration-500">
               Scan for discover more
             </span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
