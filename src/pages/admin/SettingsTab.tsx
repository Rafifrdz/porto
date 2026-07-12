import { useState, useEffect } from "react";
import { Save, RefreshCw, Check } from "lucide-react";
import { supabase } from "@/lib/supabase";

type SettingKey =
  | "hero_name"
  | "hero_tagline"
  | "hero_bio"
  | "email"
  | "drive_link"
  | "instagram_url"
  | "tiktok_url"
  | "linkedin_url"
  | "whatsapp_url";

const SETTING_LABELS: Record<SettingKey, { label: string; placeholder: string; group: string; multiline?: boolean }> = {
  hero_name: { label: "Nama (Hero)", placeholder: "RAFI FIRDAUS", group: "Hero Section" },
  hero_tagline: { label: "Tagline (di bawah nama)", placeholder: "Marketing & Multimedia Creative", group: "Hero Section" },
  hero_bio: {
    label: "Bio Paragraph",
    placeholder: "Crafting strategic visual content...",
    group: "Hero Section",
    multiline: true,
  },
  email: { label: "Email", placeholder: "mrafifirdaus1106@gmail.com", group: "Contact" },
  drive_link: {
    label: "Google Drive Portfolio Link",
    placeholder: "https://drive.google.com/drive/folders/...",
    group: "Contact",
  },
  instagram_url: { label: "Instagram URL", placeholder: "https://www.instagram.com/rafifr_/", group: "Social Media" },
  tiktok_url: { label: "TikTok URL", placeholder: "https://www.tiktok.com/@rfiiif", group: "Social Media" },
  linkedin_url: { label: "LinkedIn URL", placeholder: "https://www.linkedin.com/in/...", group: "Social Media" },
  whatsapp_url: { label: "WhatsApp URL", placeholder: "https://wa.me/6282140857907", group: "Social Media" },
};

const ALL_KEYS = Object.keys(SETTING_LABELS) as SettingKey[];

export default function SettingsTab() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    setLoading(true);
    const { data } = await supabase.from("site_settings").select("*");
    const map: Record<string, string> = {};
    (data || []).forEach((row: { key: string; value: string }) => {
      map[row.key] = row.value;
    });
    setSettings(map);
    setLoading(false);
  }

  async function handleSaveAll() {
    setSaving(true);
    const upserts = ALL_KEYS.map((key) => ({
      key,
      value: settings[key] || "",
      updated_at: new Date().toISOString(),
    }));
    await supabase.from("site_settings").upsert(upserts, { onConflict: "key" });
    setSaving(false);
    // Show "saved" feedback
    const allKeys = new Set(ALL_KEYS);
    setSavedKeys(allKeys);
    setTimeout(() => setSavedKeys(new Set()), 2500);
  }

  async function handleSaveKey(key: SettingKey) {
    await supabase
      .from("site_settings")
      .upsert({ key, value: settings[key] || "", updated_at: new Date().toISOString() }, { onConflict: "key" });
    setSavedKeys((prev) => new Set([...prev, key]));
    setTimeout(() => setSavedKeys((prev) => { const n = new Set(prev); n.delete(key); return n; }), 2000);
  }

  function updateSetting(key: SettingKey, value: string) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  // Group settings
  const groups = [...new Set(Object.values(SETTING_LABELS).map((v) => v.group))];

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-display font-bold uppercase tracking-tight">Site Settings</h2>
          <p className="text-xs text-muted-foreground mt-1">Kelola konten hero, kontak, dan social media</p>
        </div>
        <button
          onClick={handleSaveAll}
          disabled={saving}
          className="flex items-center gap-2 bg-foreground text-background px-5 py-2.5 rounded-full font-bold uppercase text-xs tracking-widest hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {saving ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : savedKeys.size === ALL_KEYS.length ? (
            <Check className="w-4 h-4" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? "Saving..." : savedKeys.size === ALL_KEYS.length ? "Saved!" : "Save All"}
        </button>
      </div>

      <div className="space-y-10">
        {groups.map((group) => {
          const groupKeys = ALL_KEYS.filter((k) => SETTING_LABELS[k].group === group);
          return (
            <div key={group}>
              <div className="flex items-center gap-4 mb-5">
                <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold whitespace-nowrap">{group}</span>
                <div className="h-[1px] flex-1 bg-muted/30" />
              </div>
              <div className="space-y-4">
                {groupKeys.map((key) => {
                  const meta = SETTING_LABELS[key];
                  const isSaved = savedKeys.has(key);
                  return (
                    <div key={key} className="flex gap-3">
                      <div className="flex-1 space-y-1.5">
                        <label className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{meta.label}</label>
                        {meta.multiline ? (
                          <textarea
                            rows={3}
                            value={settings[key] || ""}
                            onChange={(e) => updateSetting(key, e.target.value)}
                            placeholder={meta.placeholder}
                            className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none font-light"
                          />
                        ) : (
                          <input
                            type="text"
                            value={settings[key] || ""}
                            onChange={(e) => updateSetting(key, e.target.value)}
                            placeholder={meta.placeholder}
                            className="w-full bg-muted/50 border border-muted/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                          />
                        )}
                      </div>
                      <button
                        onClick={() => handleSaveKey(key)}
                        className={`self-end mb-0 flex-shrink-0 w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-300 ${
                          isSaved
                            ? "bg-green-500/20 border-green-500/30 text-green-400"
                            : "bg-muted/50 border-muted/30 hover:bg-muted text-muted-foreground"
                        }`}
                        title={`Save ${meta.label}`}
                      >
                        {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Info box */}
      <div className="mt-10 p-5 rounded-2xl bg-muted/20 border border-muted/30">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <strong className="text-foreground">Catatan:</strong> Perubahan akan langsung terlihat di website setelah halaman di-refresh. Data tersimpan di tabel{" "}
          <code className="text-foreground/80 bg-muted px-1.5 py-0.5 rounded text-[11px]">site_settings</code> di Supabase.
        </p>
      </div>
    </div>
  );
}
