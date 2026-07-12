import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Edit2, Trash2, X, Save, GripVertical } from "lucide-react";
import { supabase, Experience } from "@/lib/supabase";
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

function SortableRow({
  item,
  onEdit,
  onDelete,
}: {
  key?: React.Key;
  item: Experience;
  onEdit: (x: Experience) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <div ref={setNodeRef} style={style}
      className="group p-5 rounded-2xl bg-muted/20 border border-muted/30 flex items-center gap-4 hover:bg-muted/30 transition-colors">
      <button {...attributes} {...listeners}
        className="cursor-grab active:cursor-grabbing text-muted-foreground/30 hover:text-muted-foreground transition-colors flex-shrink-0">
        <GripVertical className="w-5 h-5" />
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <h3 className="text-sm font-display font-bold uppercase truncate">{item.role}</h3>
          <span className="text-xs text-muted-foreground">@ {item.company}</span>
        </div>
        <p className="text-xs font-mono text-muted-foreground/50">{item.period}</p>
      </div>
      <div className="flex gap-2 flex-shrink-0">
        <button onClick={() => onEdit(item)}
          className="p-2 rounded-full bg-background border border-muted/30 hover:bg-muted transition-colors">
          <Edit2 className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onDelete(item.id)}
          className="p-2 rounded-full bg-background border border-muted/30 hover:text-red-400 hover:border-red-400/30 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

const emptyForm: Partial<Experience> = { period: "", role: "", company: "", description: "" };

export default function ExperienceTab() {
  const [items, setItems] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Experience | null>(null);
  const [formData, setFormData] = useState<Partial<Experience>>(emptyForm);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => { fetchItems(); }, []);

  async function fetchItems() {
    setLoading(true);
    const { data } = await supabase.from("experiences").select("*").order("sort_order", { ascending: true });
    setItems(data || []);
    setLoading(false);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered);
    await Promise.all(reordered.map((s: any, idx) => supabase.from("experiences").update({ sort_order: idx }).eq("id", s.id)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (editingItem) {
        const { error } = await supabase.from("experiences").update(formData).eq("id", editingItem.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("experiences").insert([{ ...formData, sort_order: items.length }]);
        if (error) throw error;
      }
      setIsFormOpen(false);
      setEditingItem(null);
      setFormData(emptyForm);
      fetchItems();
    } catch (err: any) {
      console.error("Error saving experience:", err);
      alert(`Gagal menyimpan: ${err.message || "Pastikan tabel experiences ada dan kolom sort_order sudah dibuat."}`);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus experience ini?")) return;
    await supabase.from("experiences").delete().eq("id", id);
    fetchItems();
  }

  function handleEdit(item: Experience) {
    setEditingItem(item);
    setFormData(item);
    setIsFormOpen(true);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold uppercase tracking-tight">Experience</h2>
          <p className="text-xs text-muted-foreground mt-1">{items.length} entri • Drag untuk ubah urutan</p>
        </div>
        <button onClick={() => { setEditingItem(null); setFormData(emptyForm); setIsFormOpen(true); }}
          className="flex items-center gap-2 bg-foreground text-background px-5 py-2.5 rounded-full font-bold uppercase text-xs tracking-widest hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Add Experience
        </button>
      </div>

      {loading ? (
        <div className="h-48 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {items.map((item) => (
                <SortableRow key={item.id} item={item} onEdit={handleEdit} onDelete={handleDelete} />
              ))}
              {items.length === 0 && (
                <div className="text-center py-20 border-2 border-dashed border-muted rounded-3xl text-muted-foreground text-sm">
                  Belum ada experience. Tambahkan pengalaman kerjamu!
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
                {editingItem ? "Edit Experience" : "New Experience"}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Period</label>
                  <input required type="text" value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                    className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    placeholder="2026 — PRESENT" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Role / Position</label>
                    <input required type="text" value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                      placeholder="Digital Marketing" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Company</label>
                    <input required type="text" value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                      placeholder="NK GROUP" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Description</label>
                  <textarea required rows={3} value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none"
                    placeholder="Deskripsi pekerjaan..." />
                </div>
                <button type="submit"
                  className="w-full bg-foreground text-background py-3.5 rounded-xl font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:opacity-90 transition-opacity text-sm">
                  <Save className="w-4 h-4" /> {editingItem ? "Update" : "Create"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
