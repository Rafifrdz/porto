import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BarChart2,
  FolderKanban,
  Zap,
  Briefcase,
  GraduationCap,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import AnalyticsTab from "@/pages/admin/AnalyticsTab";
import ProjectsTab from "@/pages/admin/ProjectsTab";
import ServicesTab from "@/pages/admin/ServicesTab";
import ExperienceTab from "@/pages/admin/ExperienceTab";
import EducationTab from "@/pages/admin/EducationTab";
import SettingsTab from "@/pages/admin/SettingsTab";

// ─── Auth ──────────────────────────────────────────────────────────────────────
type Tab = "analytics" | "projects" | "services" | "experience" | "education" | "settings";

const NAV_ITEMS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "analytics", label: "Analytics", icon: BarChart2 },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "services", label: "Services", icon: Zap },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "settings", label: "Site Settings", icon: Settings },
];

// ─── Login Page ────────────────────────────────────────────────────────────────
function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [form, setForm] = useState({ user: "", pass: "" });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const correctUser = import.meta.env.VITE_ADMIN_USER;
    const correctPass = import.meta.env.VITE_ADMIN_PASS;
    if (form.user === correctUser && form.pass === correctPass) {
      sessionStorage.setItem("admin_auth", "true");
      onLogin();
    } else {
      alert("Username atau Password salah Jero!");
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[40vw] h-[40vw] bg-primary/3 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[30vw] h-[30vw] bg-primary/5 rounded-full blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md"
      >
        {/* Card */}
        <div className="p-10 rounded-[2.5rem] border border-muted/30 bg-muted/10 backdrop-blur-md shadow-2xl">
          {/* Inner border decoration */}
          <div className="absolute inset-3 border border-muted/10 rounded-[2.1rem] pointer-events-none" />

          <div className="text-center mb-10 relative">
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground/70 block mb-3"
            >
              Restricted Access
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-5xl font-display font-bold uppercase tracking-tighter"
            >
              Wong Njero
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-xs text-muted-foreground/50 mt-2"
            >
              Admin & Analytics Dashboard
            </motion.p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Username</label>
              <input
                required
                type="text"
                value={form.user}
                onChange={(e) => setForm({ ...form, user: e.target.value })}
                className="w-full bg-muted/50 border border-muted/30 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                placeholder="Enter username"
                autoComplete="username"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Password</label>
              <input
                required
                type="password"
                value={form.pass}
                onChange={(e) => setForm({ ...form, pass: e.target.value })}
                className="w-full bg-muted/50 border border-muted/30 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-foreground text-background py-5 rounded-2xl font-bold uppercase tracking-widest hover:opacity-90 transition-all active:scale-[0.98] mt-2"
            >
              Enter Dashboard
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Sidebar Nav Item ──────────────────────────────────────────────────────────
function NavItem({
  item,
  isActive,
  onClick,
  collapsed,
}: {
  key?: React.Key;
  item: { id: Tab; label: string; icon: React.ElementType };
  isActive: boolean;
  onClick: () => void;
  collapsed: boolean;
}) {
  const Icon = item.icon;
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.97 }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition-all duration-200 ${
        isActive
          ? "bg-foreground text-background"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
      }`}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      {!collapsed && (
        <span className="text-xs font-bold uppercase tracking-widest truncate">{item.label}</span>
      )}
    </motion.button>
  );
}

// ─── Main Dashboard ────────────────────────────────────────────────────────────
function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<Tab>("analytics");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function renderTab() {
    switch (activeTab) {
      case "analytics": return <AnalyticsTab />;
      case "projects": return <ProjectsTab />;
      case "services": return <ServicesTab />;
      case "experience": return <ExperienceTab />;
      case "education": return <EducationTab />;
      case "settings": return <SettingsTab />;
    }
  }

  const activeItem = NAV_ITEMS.find((n) => n.id === activeTab)!;

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Mobile Sidebar Overlay & Nav */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
            />
            
            {/* Mobile Sidebar */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="fixed top-0 left-0 h-full w-64 border-r border-muted/30 bg-background z-50 flex flex-col p-6 gap-2 lg:hidden"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-display font-bold uppercase tracking-tighter">Wong Njero</h2>
                <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-full hover:bg-muted">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1">
                {NAV_ITEMS.map((item) => (
                  <NavItem
                    key={item.id}
                    item={item}
                    isActive={activeTab === item.id}
                    onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                    collapsed={false}
                  />
                ))}
              </nav>
              <button onClick={onLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-all duration-200 w-full">
                <LogOut className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">Logout</span>
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar — Always Visible on lg screens */}
      <aside className="hidden lg:flex flex-col h-screen sticky top-0 w-64 border-r border-muted/30 bg-background p-6 gap-2 flex-shrink-0">
        {/* Brand */}
        <div className="mb-8">
          <span className="text-[9px] uppercase tracking-[0.4em] text-muted-foreground/50 block mb-1">
            Internal Portal
          </span>
          <h2 className="text-xl font-display font-bold uppercase tracking-tighter">Wong Njero</h2>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavItem
              key={item.id}
              item={item}
              isActive={activeTab === item.id}
              onClick={() => setActiveTab(item.id)}
              collapsed={false}
            />
          ))}
        </nav>

        {/* Logout */}
        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-2xl text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-all duration-200 w-full"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Logout</span>
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 py-5 border-b border-muted/30 sticky top-0 bg-background/80 backdrop-blur-md z-30">
          <div className="flex items-center gap-4">
            {/* Mobile menu button */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-full hover:bg-muted transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <activeItem.icon className="w-4 h-4 text-muted-foreground" />
              <h1 className="text-sm font-bold uppercase tracking-widest">{activeItem.label}</h1>
            </div>
          </div>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 border border-muted/30 px-3 py-1.5 rounded-full hover:bg-muted/30"
          >
            <span>rafifr.site</span>
            <span className="text-muted-foreground/50">↗</span>
          </a>
        </header>

        {/* Tab Content */}
        <main className="flex-1 p-6 lg:p-10 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              {renderTab()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

// ─── Export ────────────────────────────────────────────────────────────────────
export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem("admin_auth") === "true";
  });

  function handleLogout() {
    sessionStorage.removeItem("admin_auth");
    setIsAuthenticated(false);
  }

  if (!isAuthenticated) {
    return <LoginPage onLogin={() => setIsAuthenticated(true)} />;
  }

  return <Dashboard onLogout={handleLogout} />;
}
