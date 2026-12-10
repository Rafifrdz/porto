import React, { useState, useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, Box, Film, Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase, Project } from "@/lib/supabase";

function ParallaxCard({ project }: { project: Project }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 15 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 15 });

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;

    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const imageX = useTransform(mouseXSpring, [-0.5, 0.5], ["-3%", "3%"]);
  const imageY = useTransform(mouseYSpring, [-0.5, 0.5], ["-3%", "3%"]);

  return (
    <Link
      to={`/project/${project.slug}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group block relative aspect-video overflow-hidden rounded-2xl bg-muted/20 border border-muted/30"
    >
      <motion.img
        style={{ x: imageX, y: imageY, scale: 1.05 }}
        whileHover={{ scale: 1.1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        src={project.image}
        alt={project.title}
        className="absolute inset-0 w-full h-full object-cover group-hover:brightness-[0.7] transition-[filter] duration-1000"
      />

      {/* Extra hover overlay for darkening */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-500" />

      {/* 3D / Motion Capability Badge */}
      {(project.model_url || project.video_url || project.breakdown_image) && (
        <div className="absolute top-5 left-5 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-white/90">
          {project.model_url ? (
            <>
              <Box className="w-3 h-3" />
              <span className="text-[9px] font-mono uppercase tracking-widest">3D Interactive</span>
            </>
          ) : project.video_url ? (
            <>
              <Film className="w-3 h-3" />
              <span className="text-[9px] font-mono uppercase tracking-widest">Turntable</span>
            </>
          ) : (
            <>
              <Layers className="w-3 h-3" />
              <span className="text-[9px] font-mono uppercase tracking-widest">Breakdown</span>
            </>
          )}
        </div>
      )}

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
  );
}

export default function ProjectGrid() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [driveLink, setDriveLink] = useState("https://drive.google.com/drive/folders/1Y84o2W8rmm8GGCSC88ownGcKSk9f94mC?usp=sharing");

  useEffect(() => {
    async function fetchProjects() {
      try {
        const { data, error } = await supabase
          .from("projects")
          .select("*")
          .order("sort_order", { ascending: true });

        if (error) throw error;
        setProjects(data || []);
      } catch (error) {
        console.error("Falling back to created_at sort:", error);
        const { data } = await supabase
          .from("projects")
          .select("*")
          .order("created_at", { ascending: false });
        setProjects(data || []);
      } finally {
        setLoading(false);
      }
    }

    async function fetchDriveLink() {
      const { data } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "drive_link")
        .single();
      
      const link = data?.value;
      if (link && link !== "#" && link.trim() !== "") {
        if (!link.startsWith("http")) {
          setDriveLink("https://" + link);
        } else {
          setDriveLink(link);
        }
      }
    }

    fetchProjects();
    fetchDriveLink();
  }, []);

  if (loading) {
    return (
      <section id="work" className="px-6 md:px-12 py-24">
        <div className="mb-12">
          <span className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground block mb-4">Selected Works</span>
          <h2 className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tighter">My Projects</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-video rounded-2xl bg-muted/20 border border-muted/30 animate-pulse relative overflow-hidden">
              <div className="absolute inset-0 bg-muted/10" />
              <div className="absolute bottom-8 left-8 space-y-3 w-full">
                <div className="w-16 h-3 bg-muted/40 rounded-full" />
                <div className="w-48 h-6 bg-muted/40 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </section>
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
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -100px 0px" }}
            transition={{ duration: 0.5, ease: "easeOut", delay: (index % 2) * 0.15 }}
          >
            <ParallaxCard project={project} />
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
            href={driveLink}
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
