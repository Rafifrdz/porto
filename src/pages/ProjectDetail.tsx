import { useState, useEffect, useMemo, lazy, Suspense, type ReactNode } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight, Box, Film, Image as ImageIcon, Layers } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";
import { supabase, Project } from "@/lib/supabase";

const ModelViewer3D = lazy(() => import("@/components/ModelViewer3D"));

type MediaMode = "3d" | "breakdown" | "video" | "image";

const isVideoUrl = (url: string) => /\.(mp4|webm|mov)(\?.*)?$/i.test(url);

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [mediaMode, setMediaMode] = useState<MediaMode>("image");

  useEffect(() => {
    async function fetchProject() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("projects")
          .select("*")
          .eq("slug", id)
          .single();

        if (error) throw error;
        setProject(data);
        if (data?.model_url) {
          setMediaMode("3d");
        } else if (data?.breakdown_image) {
          setMediaMode("breakdown");
        } else if (data?.video_url) {
          setMediaMode("video");
        } else {
          setMediaMode("image");
        }
        
        // Dynamically update document title for SEO
        if (data && data.title) {
          document.title = `${data.title} — Rafi Firdaus`;
        }

        // Track project view
        if (data) {
          supabase.from("project_views").insert({
            project_id: data.id,
            project_slug: data.slug,
          }).then(() => {/* fire & forget */});
        }
      } catch (error) {
        console.error("Error fetching project:", error);
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchProject();

    // Clean up to restore original title when component unmounts
    return () => {
      document.title = "Rafi Firdaus | Portfolio Fotografer Malang";
    };
  }, [id]);

  const availableModes = useMemo(() => {
    if (!project) return [];
    const modes: { id: MediaMode; label: string; icon: ReactNode }[] = [];
    if (project.model_url) {
      modes.push({ id: "3d", label: "3D Interactive", icon: <Box className="w-3.5 h-3.5" /> });
    }
    if (project.breakdown_image) {
      modes.push({ id: "breakdown", label: "Clay / Final", icon: <Layers className="w-3.5 h-3.5" /> });
    }
    if (project.video_url) {
      modes.push({ id: "video", label: "Turntable", icon: <Film className="w-3.5 h-3.5" /> });
    }
    modes.push({ id: "image", label: "Final Render", icon: <ImageIcon className="w-3.5 h-3.5" /> });
    return modes;
  }, [project]);

  const toolTags = useMemo(() => {
    if (!project?.tools) return [];
    return project.tools
      .split(/[•,|/]+/)
      .map((t) => t.trim())
      .filter(Boolean);
  }, [project?.tools]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-4xl font-display font-bold uppercase mb-4">Project Not Found</h1>
        <button onClick={() => navigate("/")} className="text-sm uppercase tracking-widest border-b border-foreground pb-1">
          Back to Work
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen bg-background text-foreground"
    >
      <CustomCursor />
      <Navbar />
      
      <main className="pt-32 px-6 md:px-12 pb-24">
        {/* Back Button */}
        <button 
          onClick={() => navigate("/")}
          className="group flex items-center gap-2 text-sm uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors mb-12"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          Back to Work
        </button>

        {/* Hero Section */}
        <header className="mb-24">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl lg:text-8xl font-display font-bold uppercase leading-[0.9] tracking-tighter mb-12 max-w-7xl"
          >
            {project.title}
          </motion.h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pt-12 border-t border-muted">
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Category</span>
              <p className="text-sm font-medium">{project.category}</p>
            </div>
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Client</span>
              <p className="text-sm font-medium">{project.client || "Self-Initiated"}</p>
            </div>
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Year</span>
              <p className="text-sm font-medium">{project.year}</p>
            </div>
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Role</span>
              <p className="text-sm font-medium">{project.role || "Creative Direction"}</p>
            </div>
          </div>
        </header>

        {/* Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-12 lg:gap-24 items-start mb-32">
          <div className="lg:sticky lg:top-32 space-y-8">
            <p className="text-lg text-muted-foreground leading-relaxed font-light whitespace-pre-wrap">
              {project.description}
            </p>
            {toolTags.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground block">
                  Tools &amp; Pipeline
                </span>
                <div className="flex flex-wrap gap-2">
                  {toolTags.map((tool) => (
                    <span
                      key={tool}
                      className="px-3 py-1 rounded-full bg-muted/30 border border-muted/40 text-[11px] font-mono text-foreground/85"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {project.link && (
              <a 
                href={project.link} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm uppercase tracking-widest font-bold border-b border-muted-foreground pb-1 hover:text-muted-foreground transition-colors"
              >
                Visit Site <ArrowUpRight className="w-4 h-4" />
              </a>
            )}
          </div>

          <div className="space-y-8">
            {/* Media Mode Switcher (shown when project has 3D / Breakdown / Video) */}
            {availableModes.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                {availableModes.map((mode) => {
                  const active = mediaMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setMediaMode(mode.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider border transition-all duration-300 ${
                        active
                          ? "bg-foreground text-background border-foreground font-bold"
                          : "bg-muted/20 text-muted-foreground border-muted/30 hover:text-foreground hover:border-muted-foreground/40"
                      }`}
                    >
                      {mode.icon}
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Main Project Stage */}
            <div className="aspect-[16/9] w-full bg-muted/20 rounded-3xl border border-muted/30 overflow-hidden">
              {mediaMode === "3d" && project.model_url ? (
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center bg-black/80 text-xs font-mono uppercase tracking-widest text-white/60">
                      Loading 3D Viewer...
                    </div>
                  }
                >
                  <ModelViewer3D
                    src={project.model_url}
                    poster={project.image}
                    alt={project.title}
                  />
                </Suspense>
              ) : mediaMode === "breakdown" && project.breakdown_image ? (
                <BeforeAfterSlider
                  beforeImage={project.breakdown_image}
                  afterImage={project.image}
                  alt={project.title}
                />
              ) : mediaMode === "video" && project.video_url ? (
                <video
                  src={project.video_url}
                  poster={project.image}
                  controls
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover bg-black"
                />
              ) : (
                <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
              )}
            </div>
            
            {/* Gallery Images & Videos */}
            {project.gallery && project.gallery.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {project.gallery.map((media, idx) => (
                  <div key={idx} className="aspect-square bg-muted/20 rounded-3xl border border-muted/30 overflow-hidden">
                    {isVideoUrl(media) ? (
                      <video
                        src={media}
                        controls
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover bg-black"
                      />
                    ) : (
                      <img src={media} alt={`${project.title} detail ${idx + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Fallback if no gallery */}
            {(!project.gallery || project.gallery.length === 0) && (
              <div className="aspect-[4/5] w-full bg-muted/20 rounded-3xl border border-muted/30 flex items-center justify-center text-muted-foreground/20 italic">
                No additional media available
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </motion.div>
  );
}
