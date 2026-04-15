import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

const PROJECTS = [
  {
    id: 1,
    title: "Lumina Brand",
    category: "Visual Identity",
    year: "",
    image: "https://picsum.photos/seed/lumina/1200/1600",
    size: "large",
    link: "https://picsum.photos/seed/lumina/1200/1600"
  },
  {
    id: 2,
    title: "Ethereal Type",
    category: "Typography",
    year: "2023",
    image: "https://picsum.photos/seed/type/1200/800",
    size: "small",
    link: "https://picsum.photos/seed/type/1200/800"
  },
  {
    id: 3,
    title: "Nexus Digital",
    category: "Web Design",
    year: "",
    image: "https://picsum.photos/seed/nexus/1200/1200",
    size: "small",
    link: "https://picsum.photos/seed/nexus/1200/1200"
  },
  {
    id: 4,
    title: "Vantage Mag",
    category: "Editorial",
    year: "2023",
    image: "https://picsum.photos/seed/vantage/1200/1600",
    size: "large",
    link: "https://picsum.photos/seed/vantage/1200/1600"
  }
];

export default function ProjectGrid() {
  return (
    <section className="px-6 md:px-12 py-24">
      <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
        <h2 className="text-5xl md:text-7xl font-display font-bold uppercase tracking-tighter">
          Selected <br /> <span className="text-muted-foreground/40">Works</span>
        </h2>
        <div className="text-sm uppercase tracking-widest text-muted-foreground text-right">
          (04) Projects
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-24">
        {PROJECTS.map((project, index) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: index * 0.1 }}
            className={`group ${project.size === 'large' ? 'md:row-span-2' : ''}`}
          >
            <a href={project.link} target="_blank" rel="noopener noreferrer" className="block h-full">
              <div className="relative overflow-hidden aspect-[3/4] md:aspect-auto md:h-full cursor-pointer">
                <motion.img
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-background/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-foreground text-background flex items-center justify-center scale-0 group-hover:scale-100 transition-transform duration-500 delay-100">
                    <ArrowUpRight className="w-6 h-6" />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-display font-bold uppercase tracking-tight mb-1">
                    {project.title}
                  </h3>
                  <p className="text-sm text-muted-foreground uppercase tracking-widest">
                    {project.category}
                  </p>
                </div>
                <span className="text-xs font-mono text-muted-foreground/50">
                  {project.year}
                </span>
              </div>
            </a>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
