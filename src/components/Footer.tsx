import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { supabase } from "@/lib/supabase";

const INSTAGRAM_SVG = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-5 h-5"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
);
const TIKTOK_SVG = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-5 h-5"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"></path></svg>
);
const LINKEDIN_SVG = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-5 h-5"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
);
const WHATSAPP_SVG = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-5 h-5"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"></path></svg>
);

const SOCIAL_META = [
  { key: "instagram_url", name: "Instagram", icon: INSTAGRAM_SVG, fallback: "https://www.instagram.com/rafifr_/" },
  { key: "tiktok_url", name: "Tiktok", icon: TIKTOK_SVG, fallback: "https://www.tiktok.com/@rfiiif" },
  { key: "linkedin_url", name: "LinkedIn", icon: LINKEDIN_SVG, fallback: "https://www.linkedin.com/in/rafi-firdaus-787402357/" },
  { key: "whatsapp_url", name: "Whatsapp", icon: WHATSAPP_SVG, fallback: "https://wa.me/6282140857907" },
];

export default function Footer() {
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("key, value")
      .in("key", ["email", "instagram_url", "tiktok_url", "linkedin_url", "whatsapp_url"])
      .then(({ data }) => {
        if (!data) return;
        const map: Record<string, string> = {};
        data.forEach((row: { key: string; value: string }) => { map[row.key] = row.value; });
        setSettings(map);
      });
  }, []);

  const email = settings["email"] || "mrafifirdaus1106@gmail.com";

  const socials = SOCIAL_META.map((s) => ({
    name: s.name,
    href: settings[s.key] || s.fallback,
    icon: s.icon,
  }));

  return (
    <footer id="footer" className="px-6 md:px-12 py-24 border-t border-muted">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 mb-24">
        <div>
          <h2 className="text-5xl md:text-8xl font-display font-bold uppercase tracking-tighter mb-8">
            Let's <br /> <span className="text-muted-foreground/30">Connect</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-sm mb-8">
            Available for freelance projects and creative collaborations.
          </p>
          <a
            href={`mailto:${email}`}
            className="text-2xl md:text-4xl font-display font-bold underline underline-offset-8 hover:text-muted-foreground transition-colors break-all"
          >
            {email}
          </a>
        </div>

        <div className="flex flex-col justify-end md:items-end gap-12">
          <div className="flex flex-wrap gap-4 md:justify-end">
            {socials.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 px-5 py-4 border border-muted/50 rounded-2xl hover:bg-foreground hover:text-background transition-all duration-500 min-w-[140px]"
              >
                <div className="opacity-60 group-hover:opacity-100 transition-opacity uppercase font-mono">
                  {social.icon}
                </div>
                <span className="text-[10px] uppercase tracking-[0.2em] font-medium">{social.name}</span>
              </a>
            ))}
          </div>

          <div className="text-xs text-muted-foreground uppercase tracking-widest">
            © rafi Visual Identity Studio. All Rights Reserved.
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden h-24 md:h-48 flex items-center">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="flex whitespace-nowrap gap-12 text-[10vw] font-display font-bold uppercase tracking-tighter text-muted/80"
        >
          <span>Rafi Creative Portofolio</span>
          <span>Rafi Creative Portofolio</span>
        </motion.div>
      </div>
    </footer>
  );
}
