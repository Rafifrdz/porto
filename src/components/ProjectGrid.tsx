import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

const PROJECTS = [
  {
    title: "Visual Identity",
    category: "Branding",
    image: "https://picsum.photos/800/1000?random=1",
    link: "/project/visual-identity",
  },
  {
    title: "Minimalist Web",
    category: "Web Design",
    image: "https://picsum.photos/800/1000?random=2",
    link: "/project/minimalist-web",
  },
  {
    title: "Editorial Design",
    category: "Print",
    image: "https://picsum.photos/800/1000?random=3",
    link: "/project/editorial-design",
  },
  {
    title: "Spatial Branding",
    category: "Exhibition",
    image: "https://picsum.photos/800/1000?random=4",
    link: "/project/spatial-branding",
  },
];

export default function ProjectGrid() {
  return (
    <section id="work" className="px-6 md:px-12 py-24">
      <div className="mb-12">
        <span className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground block mb-4">Selected Works</span>
        <h2 className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tighter">Photography & Visual Identity</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {PROJECTS.map((project, index) => (
          <motion.div
            key={project.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: index * 0.1 }}
          >
            <Link
              to={project.link}
              className="group block relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted/20 border border-muted/30"
            >
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-8">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-widest text-white/60">{project.category}</p>
                    <h3 className="text-2xl font-display font-bold text-white uppercase tracking-tight">{project.title}</h3>
                  </div>
                  <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center text-white backdrop-blur-sm transform translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                    <ArrowUpRight className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
