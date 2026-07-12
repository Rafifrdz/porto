import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Edit2, Trash2, X, Save, GripVertical } from "lucide-react";
import { supabase, Service } from "@/lib/supabase";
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

function SortableServiceRow({
  service,
  onEdit,
  onDelete,
}: {
  key?: React.Key;
  service: Service;
  onEdit: (s: Service) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: service.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <div ref={setNodeRef} style={style}
      className="group p-5 rounded-2xl bg-muted/20 border border-muted/30 flex items-center gap-4 hover:bg-muted/30 transition-colors">
      <button {...attributes} {...listeners}
        className="cursor-grab active:cursor-grabbing text-muted-foreground/30 hover:text-muted-foreground transition-colors flex-shrink-0">
        <GripVertical className="w-5 h-5" />
      </button>
      <span className="text-xs font-mono text-muted-foreground/50 bg-muted/50 px-2 py-1 rounded-full border border-muted/20 flex-shrink-0">
        {service.number}
      </span>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-display font-bold uppercase truncate">{service.title}</h3>
        <p className="text-xs text-muted-foreground truncate">{service.description}</p>
      </div>
      <div className="flex gap-2 flex-shrink-0">
        <button onClick={() => onEdit(service)}
          className="p-2 rounded-full bg-background border border-muted/30 hover:bg-muted transition-colors">
          <Edit2 className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onDelete(service.id)}
          className="p-2 rounded-full bg-background border border-muted/30 hover:text-red-400 hover:border-red-400/30 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function ServicesTab() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState<Partial<Service>>({ number: "", title: "", description: "" });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => { fetchServices(); }, []);

  async function fetchServices() {
    setLoading(true);
    const { data } = await supabase.from("services").select("*").order("sort_order", { ascending: true });
    setServices(data || []);
    setLoading(false);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = services.findIndex((s) => s.id === active.id);
    const newIndex = services.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(services, oldIndex, newIndex);
    setServices(reordered);
    await Promise.all(reordered.map((s: any, idx) => supabase.from("services").update({ sort_order: idx }).eq("id", s.id)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (editingService) {
        const { error } = await supabase.from("services").update(formData).eq("id", editingService.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("services").insert([{ ...formData, sort_order: services.length }]);
        if (error) throw error;
      }
      setIsFormOpen(false);
      setEditingService(null);
      setFormData({ number: "", title: "", description: "" });
      fetchServices();
    } catch (err: any) {
      console.error("Error saving service:", err);
      alert(`Gagal menyimpan: ${err.message || "Pastikan tabel services ada dan kolom sort_order sudah dibuat."}`);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus service ini?")) return;
    await supabase.from("services").delete().eq("id", id);
    fetchServices();
  }

  function handleEdit(service: Service) {
    setEditingService(service);
    setFormData(service);
    setIsFormOpen(true);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold uppercase tracking-tight">Services</h2>
          <p className="text-xs text-muted-foreground mt-1">{services.length} layanan • Drag untuk ubah urutan</p>
        </div>
        <button onClick={() => { setEditingService(null); setFormData({ number: "", title: "", description: "" }); setIsFormOpen(true); }}
          className="flex items-center gap-2 bg-foreground text-background px-5 py-2.5 rounded-full font-bold uppercase text-xs tracking-widest hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Add Service
        </button>
      </div>

      {loading ? (
        <div className="h-48 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={services.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {services.map((service) => (
                <SortableServiceRow key={service.id} service={service} onEdit={handleEdit} onDelete={handleDelete} />
              ))}
              {services.length === 0 && (
                <div className="text-center py-20 border-2 border-dashed border-muted rounded-3xl text-muted-foreground text-sm">
                  Belum ada service. Tambahkan layanan pertama!
                </div>
              )}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)} className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-background border border-muted/50 rounded-[2rem] p-8 shadow-2xl">
              <button onClick={() => setIsFormOpen(false)} className="absolute top-6 right-6 p-2 rounded-full hover:bg-muted transition-colors">
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-2xl font-display font-bold uppercase tracking-tight mb-8">
                {editingService ? "Edit Service" : "New Service"}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Nomor (misal: 01)</label>
                  <input required type="text" value={formData.number}
                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                    className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    placeholder="01" maxLength={3} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Title</label>
                  <input required type="text" value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    placeholder="Content Production" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Description</label>
                  <textarea required rows={3} value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none"
                    placeholder="Deskripsi layanan..." />
                </div>
                <button type="submit"
                  className="w-full bg-foreground text-background py-3.5 rounded-xl font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:opacity-90 transition-opacity text-sm">
                  <Save className="w-4 h-4" /> {editingService ? "Update Service" : "Create Service"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
