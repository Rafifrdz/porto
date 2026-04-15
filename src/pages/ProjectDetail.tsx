import { useParams, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // This is where the user will fill their project data later
  const projectData = {
    title: "Project Title",
    category: "Marketing & Multimedia",
    year: "2024",
    client: "Client Name",
    role: "Lead Creative",
    description: "This is a placeholder for your project description. Here you can explain the core ideas, your strategy, and the impactful results you achieved for the brand identity and marketing goals.",
    link: "https://your-live-project.com"
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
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
            className="text-[12vw] font-display font-bold uppercase leading-[0.8] tracking-tighter mb-12"
          >
            {projectData.title}
          </motion.h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pt-12 border-t border-muted">
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Category</span>
              <p className="text-sm font-medium">{projectData.category}</p>
            </div>
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Client</span>
              <p className="text-sm font-medium">{projectData.client}</p>
            </div>
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Year</span>
              <p className="text-sm font-medium">{projectData.year}</p>
            </div>
            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Role</span>
              <p className="text-sm font-medium">{projectData.role}</p>
            </div>
          </div>
        </header>

        {/* Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-24 items-start mb-32">
          <div className="sticky top-32 space-y-8">
            <p className="text-lg text-muted-foreground leading-relaxed font-light">
              {projectData.description}
            </p>
            {projectData.link && (
              <a 
                href={projectData.link} 
                target="_blank" 
                className="inline-flex items-center gap-2 text-sm uppercase tracking-widest font-bold border-b border-muted-foreground pb-1 hover:text-muted-foreground transition-colors"
              >
                Visit Site <ArrowUpRight className="w-4 h-4" />
              </a>
            )}
          </div>

          <div className="space-y-12">
            {/* Design Results - Placeholders for user to fill */}
            <div className="aspect-[16/9] w-full bg-muted/20 rounded-3xl border border-muted/30 flex items-center justify-center text-muted-foreground/20 italic">
              Major Design Asset / Hero Image
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="aspect-square bg-muted/20 rounded-3xl border border-muted/30 flex items-center justify-center text-muted-foreground/20 italic text-center p-8">
                Visual Identity Detail
              </div>
              <div className="aspect-square bg-muted/20 rounded-3xl border border-muted/30 flex items-center justify-center text-muted-foreground/20 italic text-center p-8">
                Marketing Collateral
              </div>
            </div>

            <div className="aspect-[4/5] w-full bg-muted/20 rounded-3xl border border-muted/30 flex items-center justify-center text-muted-foreground/20 italic">
              Photography / Videography Showcase
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
