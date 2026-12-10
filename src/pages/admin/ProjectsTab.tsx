import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Edit2, Trash2, X, Save, Upload, GripVertical, Box } from "lucide-react";
import { supabase, Project } from "@/lib/supabase";
import { useImageUpload } from "@/lib/useImageUpload";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// ─── Sortable Row ──────────────────────────────────────────────────────────────
function SortableProjectRow({
  project,
  onEdit,
  onDelete,
}: {
  key?: React.Key;
  project: Project;
  onEdit: (p: Project) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: project.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group p-5 rounded-2xl bg-muted/20 border border-muted/30 flex items-center gap-4 hover:bg-muted/30 transition-colors"
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-muted-foreground/30 hover:text-muted-foreground transition-colors flex-shrink-0"
      >
        <GripVertical className="w-5 h-5" />
      </button>
      <div className="w-16 aspect-square rounded-xl overflow-hidden bg-muted flex-shrink-0">
        <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-display font-bold uppercase truncate">{project.title}</h3>
        <p className="text-xs text-muted-foreground">{project.category} • {project.year}</p>
      </div>
      <div className="flex gap-2 flex-shrink-0">
        <button
          onClick={() => onEdit(project)}
          className="p-2 rounded-full bg-background border border-muted/30 hover:bg-muted transition-colors"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onDelete(project.id)}
          className="p-2 rounded-full bg-background border border-muted/30 hover:text-red-400 hover:border-red-400/30 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function ProjectsTab() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const { uploadImage, uploadStatus, uploadStatusText } = useImageUpload();
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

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
    model_url: "",
    video_url: "",
    breakdown_image: "",
    tools: "",
  });
  const [isUploadingModel, setIsUploadingModel] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    fetchProjects();
  }, []);

  async function fetchProjects() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      setProjects(data || []);
    } catch {
      const { data } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });
      setProjects(data || []);
    } finally {
      setLoading(false);
    }
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = projects.findIndex((p) => p.id === active.id);
    const newIndex = projects.findIndex((p) => p.id === over.id);
    const reordered = arrayMove(projects, oldIndex, newIndex);
    setProjects(reordered);

    // Save order to DB
    const updates = reordered.map((p, idx) =>
      supabase.from("projects").update({ sort_order: idx }).eq("id", (p as Project).id)
    );
    await Promise.all(updates);
  }

  async function handleFileUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    field: "image" | "gallery" | "breakdown_image"
  ) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const newUrls: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const url = await uploadImage(files[i]);
      if (url) newUrls.push(url);
    }
    if (newUrls.length === 0) return;
    if (field === "image") {
      setFormData((prev) => ({ ...prev, image: newUrls[0] }));
    } else if (field === "breakdown_image") {
      setFormData((prev) => ({ ...prev, breakdown_image: newUrls[0] }));
    } else {
      setFormData((prev) => ({ ...prev, gallery: [...(prev.gallery || []), ...newUrls] }));
    }
    e.target.value = "";
  }

  async function handleModelUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "glb" && ext !== "gltf") {
      alert("Format harus .glb atau .gltf");
      e.target.value = "";
      return;
    }
    try {
      setIsUploadingModel(true);
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase();
      const path = `models/${Date.now()}-${safeName}`;
      const { error } = await supabase.storage
        .from("project-images")
        .upload(path, file, { contentType: "model/gltf-binary", upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from("project-images").getPublicUrl(path);
      setFormData((prev) => ({ ...prev, model_url: data.publicUrl }));
    } catch (err) {
      console.error("Error uploading 3D model:", err);
      alert("Gagal upload file 3D. Pastikan ukuran file sesuai limit Supabase Storage.");
    } finally {
      setIsUploadingModel(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const savePayload = async (payload: Partial<Project>) => {
      if (editingProject) {
        const { error } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", editingProject.id);
        if (error) throw error;
      } else {
        const maxOrder = projects.length;
        const { error } = await supabase
          .from("projects")
          .insert([{ ...payload, sort_order: maxOrder }]);
        if (error) throw error;
      }
    };

    try {
      await savePayload(formData);
      setIsFormOpen(false);
      setEditingProject(null);
      resetForm();
      fetchProjects();
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message || "";
      if (
        msg.includes("model_url") ||
        msg.includes("video_url") ||
        msg.includes("breakdown_image") ||
        msg.includes("tools") ||
        msg.includes("column")
      ) {
        try {
          const { model_url, video_url, breakdown_image, tools, ...basePayload } = formData;
          void model_url;
          void video_url;
          void breakdown_image;
          void tools;
          await savePayload(basePayload);
          alert(
            "Project tersimpan, tapi kolom 3D belum ada di tabel Supabase 'projects'. Jalankan SQL ALTER TABLE untuk mengaktifkan field 3D."
          );
          setIsFormOpen(false);
          setEditingProject(null);
          resetForm();
          fetchProjects();
          return;
        } catch (fallbackErr) {
          console.error("Error saving fallback project:", fallbackErr);
        }
      }
      console.error("Error saving project:", err);
      alert("Error saving project. Check console.");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin mau hapus project ini?")) return;
    try {
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) throw error;
      fetchProjects();
    } catch (err) {
      console.error("Error deleting project:", err);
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
      gallery: [],
      model_url: "",
      video_url: "",
      breakdown_image: "",
      tools: "",
    });
  }

  function handleEdit(project: Project) {
    setEditingProject(project);
    setFormData(project);
    setIsFormOpen(true);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold uppercase tracking-tight">Projects</h2>
          <p className="text-xs text-muted-foreground mt-1">
            {projects.length} project • Drag untuk ubah urutan
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingProject(null);
            setIsFormOpen(true);
          }}
          className="flex items-center gap-2 bg-foreground text-background px-5 py-2.5 rounded-full font-bold uppercase text-xs tracking-widest hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>

      {loading ? (
        <div className="h-48 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={projects.map((p) => p.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {projects.map((project) => (
                <SortableProjectRow
                  key={project.id}
                  project={project}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
              {projects.length === 0 && (
                <div className="text-center py-20 border-2 border-dashed border-muted rounded-3xl text-muted-foreground text-sm">
                  Belum ada project. Buat yang pertama!
                </div>
              )}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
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
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-background border border-muted/50 rounded-[2rem] p-8 shadow-2xl"
            >
              <button
                onClick={() => setIsFormOpen(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-2xl font-display font-bold uppercase tracking-tight mb-8">
                {editingProject ? "Edit Project" : "New Project"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Title</label>
                    <input required type="text" value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                      placeholder="Project Title" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Slug</label>
                    <input required type="text" value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                      placeholder="project-slug" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Category</label>
                    <input required type="text" value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                      placeholder="Photography" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Year</label>
                    <input required type="text" value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm" />
                  </div>
                </div>

                {/* Image Upload */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Main Image</label>
                    <div className="relative">
                      <div className="aspect-video rounded-xl bg-muted/50 border border-muted/30 overflow-hidden flex items-center justify-center relative">
                        {formData.image ? (
                          <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <Upload className="w-5 h-5" />
                            <span className="text-[9px] uppercase tracking-widest text-center">Upload Image</span>
                          </div>
                        )}
                        <input type="file" accept="image/jpeg, image/png, image/webp"
                          onChange={(e) => handleFileUpload(e, "image")}
                          disabled={uploadStatus !== "idle"}
                          className="absolute inset-0 opacity-0 cursor-pointer" />
                      </div>
                      {uploadStatus !== "idle" && uploadStatus !== "error" && (
                        <div className="absolute inset-0 bg-background/70 backdrop-blur-sm flex flex-col items-center justify-center gap-2 rounded-xl">
                          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                          <span className="text-[9px] uppercase tracking-widest">{uploadStatusText}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Gallery</label>
                    <div className="grid grid-cols-3 gap-2 max-h-[130px] overflow-y-auto">
                      {formData.gallery?.map((url, idx) => (
                        <div key={idx} className="relative aspect-square rounded-lg overflow-hidden group border border-muted/20">
                          <img src={url} className="w-full h-full object-cover" />
                          <button type="button"
                            onClick={() => setFormData({ ...formData, gallery: formData.gallery?.filter((_, i) => i !== idx) })}
                            className="absolute inset-0 bg-red-500/60 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                      <div className="aspect-square rounded-lg border-2 border-dashed border-muted flex items-center justify-center relative hover:bg-muted/30 transition-colors">
                        <Plus className="w-4 h-4 text-muted-foreground" />
                        <input type="file" multiple accept="image/jpeg, image/png, image/webp"
                          onChange={(e) => handleFileUpload(e, "gallery")}
                          disabled={uploadStatus !== "idle"}
                          className="absolute inset-0 opacity-0 cursor-pointer" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Client</label>
                    <input type="text" value={formData.client}
                      onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Role</label>
                    <input type="text" value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Description</label>
                  <textarea rows={3} value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none"
                    placeholder="Describe the project..." />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Live Link (Optional)</label>
                  <input type="text" value={formData.link}
                    onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                    className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    placeholder="https://..." />
                </div>

                {/* 3D & Motion Assets */}
                <div className="pt-4 border-t border-muted/30 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-display font-bold uppercase tracking-wider text-foreground">
                    <Box className="w-4 h-4 text-muted-foreground" />
                    3D &amp; Motion Assets (Optional)
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                        Tools / Render Engine
                      </label>
                      <input
                        type="text"
                        value={formData.tools || ""}
                        onChange={(e) => setFormData({ ...formData, tools: e.target.value })}
                        className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                        placeholder="Blender • Cycles • Substance 3D"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                        Turntable Video URL (.mp4/.webm)
                      </label>
                      <input
                        type="text"
                        value={formData.video_url || ""}
                        onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                        className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                        placeholder="https://.../turntable.mp4"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                        3D Model (.glb / .gltf)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={formData.model_url || ""}
                          onChange={(e) => setFormData({ ...formData, model_url: e.target.value })}
                          className="flex-1 min-w-0 bg-muted/50 border border-muted/30 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs"
                          placeholder="https://.../model.glb"
                        />
                        <label className="relative flex items-center justify-center px-3 py-2 rounded-xl bg-muted/50 border border-muted/30 hover:bg-muted transition-colors cursor-pointer text-[10px] font-mono uppercase tracking-wider whitespace-nowrap">
                          {isUploadingModel ? "..." : "Upload"}
                          <input
                            type="file"
                            accept=".glb,.gltf"
                            onChange={handleModelUpload}
                            disabled={isUploadingModel}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">
                        Clay / Wireframe Breakdown Image
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={formData.breakdown_image || ""}
                          onChange={(e) => setFormData({ ...formData, breakdown_image: e.target.value })}
                          className="flex-1 min-w-0 bg-muted/50 border border-muted/30 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/20 text-xs"
                          placeholder="https://.../clay.webp"
                        />
                        <label className="relative flex items-center justify-center px-3 py-2 rounded-xl bg-muted/50 border border-muted/30 hover:bg-muted transition-colors cursor-pointer text-[10px] font-mono uppercase tracking-wider whitespace-nowrap">
                          Upload
                          <input
                            type="file"
                            accept="image/jpeg, image/png, image/webp"
                            onChange={(e) => handleFileUpload(e, "breakdown_image")}
                            disabled={uploadStatus !== "idle"}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <button type="submit"
                  className="w-full bg-foreground text-background py-3.5 rounded-xl font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:opacity-90 transition-opacity text-sm">
                  <Save className="w-4 h-4" /> {editingProject ? "Update Project" : "Create Project"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
