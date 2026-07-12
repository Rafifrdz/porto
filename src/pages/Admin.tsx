import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Edit2, Trash2, X, Save, ArrowLeft, ExternalLink, Upload } from "lucide-react";
import { supabase, Project } from "@/lib/supabase";
import { useImageUpload } from "@/lib/useImageUpload";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Admin() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const { uploadImage, uploadStatus, uploadStatusText } = useImageUpload();
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginForm, setLoginForm] = useState({ user: "", pass: "" });

  // Form State
  const [formData, setFormData] = useState<Partial<Project>>({
    title: "",
    slug: "",
    category: "",
    image: "",
    year: new Date().getFullYear().toString(),
    client: "",
    role: "",
    description: "",
    link: "",
    gallery: [],
  });

  useEffect(() => {
    // Check if already logged in this session
    const loggedIn = sessionStorage.getItem("admin_auth");
    if (loggedIn === "true") setIsAuthenticated(true);
    
    fetchProjects();
  }, []);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const correctUser = import.meta.env.VITE_ADMIN_USER;
    const correctPass = import.meta.env.VITE_ADMIN_PASS;

    if (loginForm.user === correctUser && loginForm.pass === correctPass) {
      setIsAuthenticated(true);
      sessionStorage.setItem("admin_auth", "true");
    } else {
      alert("Username atau Password salah Jero!");
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>, field: 'image' | 'gallery') {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      // uploadImage handles: validate → compress → convert WebP → upload → return URL
      const publicUrl = await uploadImage(file);
      if (publicUrl) {
        newUrls.push(publicUrl);
      }
    }

    if (newUrls.length === 0) return;

    if (field === 'image') {
      setFormData(prev => ({ ...prev, image: newUrls[0] }));
    } else {
      setFormData(prev => ({ ...prev, gallery: [...(prev.gallery || []), ...newUrls] }));
    }

    // Reset input agar file yang sama bisa diupload ulang jika perlu
    e.target.value = '';
  }

  async function fetchProjects() {
    try {
      setLoading(true);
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (editingProject) {
        const { error } = await supabase
          .from("projects")
          .update(formData)
          .eq("id", editingProject.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("projects")
          .insert([formData]);
        if (error) throw error;
      }
      
      setIsFormOpen(false);
      setEditingProject(null);
      resetForm();
      fetchProjects();
    } catch (error) {
      console.error("Error saving project:", error);
      alert("Error saving project. Check console.");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this project?")) return;
    try {
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) throw error;
      fetchProjects();
    } catch (error) {
      console.error("Error deleting project:", error);
    }
  }

  function resetForm() {
    setFormData({
      title: "",
      slug: "",
      category: "",
      image: "",
      year: new Date().getFullYear().toString(),
      client: "",
      role: "",
      description: "",
      link: "",
    });
  }

  function handleEdit(project: Project) {
    setEditingProject(project);
    setFormData(project);
    setIsFormOpen(true);
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md p-10 rounded-[2.5rem] border border-muted/30 bg-muted/10 backdrop-blur-md"
        >
          <div className="text-center mb-10">
            <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground block mb-4">Restricted Access</span>
            <h1 className="text-4xl font-display font-bold uppercase tracking-tighter">Wong Njero</h1>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Username</label>
              <input
                required
                type="text"
                value={loginForm.user}
                onChange={(e) => setLoginForm({ ...loginForm, user: e.target.value })}
                className="w-full bg-muted/50 border border-muted/30 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                placeholder="Enter username"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Password</label>
              <input
                required
                type="password"
                value={loginForm.pass}
                onChange={(e) => setLoginForm({ ...loginForm, pass: e.target.value })}
                className="w-full bg-muted/50 border border-muted/30 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-foreground text-background py-5 rounded-2xl font-bold uppercase tracking-widest hover:opacity-90 transition-all active:scale-[0.98]"
            >
              Enter Dashboard
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      
      <main className="pt-32 px-6 md:px-12 pb-24 max-w-7xl mx-auto">
        <header className="flex justify-between items-end mb-12">
          <div>
            <span className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground block mb-2">Internal Portal</span>
            <h1 className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tighter">Wong Njero</h1>
          </div>
          <button
            onClick={() => {
              resetForm();
              setEditingProject(null);
              setIsFormOpen(true);
            }}
            className="flex items-center gap-2 bg-foreground text-background px-6 py-3 rounded-full font-bold uppercase text-xs tracking-widest hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" /> Add Project
          </button>
        </header>

        {loading ? (
          <div className="h-64 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {projects.map((project) => (
              <motion.div
                key={project.id}
                layout
                className="group p-6 rounded-3xl bg-muted/20 border border-muted/30 flex flex-col md:flex-row items-center gap-6 hover:bg-muted/30 transition-colors"
              >
                <div className="w-full md:w-32 aspect-square rounded-xl overflow-hidden bg-muted">
                  <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-display font-bold uppercase">{project.title}</h3>
                  <p className="text-sm text-muted-foreground">{project.category} • {project.year}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(project)}
                    className="p-3 rounded-full bg-background border border-muted/30 hover:bg-muted transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(project.id)}
                    className="p-3 rounded-full bg-background border border-muted/30 hover:text-destructive hover:border-destructive/30 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}

            {projects.length === 0 && (
              <div className="text-center py-24 border-2 border-dashed border-muted rounded-3xl text-muted-foreground">
                No projects found. Create your first masterpiece.
              </div>
            )}
          </div>
        )}
      </main>

      {/* Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-background border border-muted/50 rounded-[2.5rem] p-8 md:p-12 shadow-2xl"
            >
              <button
                onClick={() => setIsFormOpen(false)}
                className="absolute top-8 right-8 p-2 rounded-full hover:bg-muted transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <h2 className="text-3xl font-display font-bold uppercase tracking-tight mb-8">
                {editingProject ? "Edit Project" : "New Project"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Title</label>
                    <input
                      required
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      placeholder="My Awesome Project"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Slug (URL Name)</label>
                    <input
                      required
                      type="text"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      placeholder="my-awesome-project"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Category</label>
                    <input
                      required
                      type="text"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      placeholder="Photography"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Year</label>
                    <input
                      required
                      type="text"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Main Image (Thumbnail)</label>
                    <div className="relative group">
                      <div className="aspect-video rounded-xl bg-muted/50 border border-muted/30 overflow-hidden flex items-center justify-center relative">
                        {formData.image ? (
                          <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <Upload className="w-6 h-6" />
                            <span className="text-[10px] uppercase tracking-widest font-bold text-center">Click to upload<br/>or drag file</span>
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/jpeg, image/png, image/webp"
                          onChange={(e) => handleFileUpload(e, 'image')}
                          disabled={uploadStatus !== 'idle'}
                          className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                        />
                      </div>
                      {uploadStatus !== 'idle' && uploadStatus !== 'error' && (
                        <div className="absolute inset-0 bg-background/70 backdrop-blur-sm flex flex-col items-center justify-center gap-2 rounded-xl">
                          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                          <span className="text-[10px] uppercase tracking-widest font-bold text-foreground">
                            {uploadStatusText}
                          </span>
                        </div>
                      )}
                      {uploadStatus === 'done' && (
                        <div className="absolute inset-0 bg-background/70 backdrop-blur-sm flex flex-col items-center justify-center gap-2 rounded-xl">
                          <span className="text-lg">✅</span>
                          <span className="text-[10px] uppercase tracking-widest font-bold text-foreground">
                            {uploadStatusText}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Gallery Images</label>
                    <div className="grid grid-cols-3 gap-3 max-h-[140px] overflow-y-auto pr-2 custom-scrollbar">
                      {formData.gallery?.map((url, idx) => (
                        <div key={idx} className="relative aspect-square rounded-lg overflow-hidden group border border-muted/20">
                          <img src={url} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, gallery: formData.gallery?.filter((_, i) => i !== idx) })}
                            className="absolute inset-0 bg-destructive/60 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <div className="aspect-square rounded-lg border-2 border-dashed border-muted flex items-center justify-center relative hover:bg-muted/30 transition-colors">
                        {uploadStatus !== 'idle' && uploadStatus !== 'error' ? (
                          <div className="flex flex-col items-center gap-1">
                            <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                            <span className="text-[8px] uppercase tracking-widest text-muted-foreground font-bold text-center leading-tight">
                              {uploadStatusText}
                            </span>
                          </div>
                        ) : (
                          <Plus className="w-4 h-4 text-muted-foreground" />
                        )}
                        <input
                          type="file"
                          multiple
                          accept="image/jpeg, image/png, image/webp"
                          onChange={(e) => handleFileUpload(e, 'gallery')}
                          disabled={uploadStatus !== 'idle'}
                          className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Client</label>
                    <input
                      type="text"
                      value={formData.client}
                      onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Role</label>
                    <input
                      type="text"
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Description</label>
                  <textarea
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium resize-none"
                    placeholder="Describe the project..."
                  />
                </div>


                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Live Link (Optional)</label>
                  <input
                    type="text"
                    value={formData.link}
                    onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                    className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                    placeholder="https://..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-foreground text-background py-4 rounded-xl font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <Save className="w-5 h-5" /> {editingProject ? "Update Project" : "Create Project"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
