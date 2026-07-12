import React, { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { Users, Eye, TrendingUp, Clock, Globe, Monitor, Smartphone, Chrome, RefreshCw, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

// ─── Types ─────────────────────────────────────────────────────────────────────
type Filter = "1" | "7" | "30" | "all";

interface WebsiteVisit {
  id: string;
  path: string;
  referrer: string;
  browser: string;
  os: string;
  created_at: string;
}

interface StatItem {
  x: string;
  y: number;
}

interface ProjectViewCount {
  project_slug: string;
  count: number;
  title?: string;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────
function formatNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toString();
}

const FILTER_LABELS: Record<Filter, string> = {
  "1": "Today",
  "7": "Last 7 Days",
  "30": "Last 30 Days",
  "all": "All Time",
};

const PIE_COLORS = ["#f8f8f8", "#a0a0a0", "#606060", "#303030", "#181818"];

// ─── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  loading,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  loading: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-2xl bg-muted/20 border border-muted/30 space-y-3"
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-bold">{label}</span>
        <div className="w-8 h-8 rounded-xl bg-muted/50 flex items-center justify-center">
          <Icon className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>
      {loading ? (
        <div className="h-8 w-24 bg-muted/40 rounded-lg animate-pulse" />
      ) : (
        <p className="text-3xl font-display font-bold tracking-tight">{value}</p>
      )}
      {sub && !loading && (
        <p className="text-xs text-muted-foreground">{sub}</p>
      )}
    </motion.div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function AnalyticsTab() {
  const [filter, setFilter] = useState<Filter>("7");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Supabase Custom Analytics Data
  const [pageViews, setPageViews] = useState(0);
  const [uniqueVisitors, setUniqueVisitors] = useState(0);
  
  const [chartData, setChartData] = useState<StatItem[]>([]);
  const [topPages, setTopPages] = useState<StatItem[]>([]);
  const [referrers, setReferrers] = useState<StatItem[]>([]);
  const [browsers, setBrowsers] = useState<StatItem[]>([]);
  const [osData, setOsData] = useState<StatItem[]>([]);

  // Supabase Project Views
  const [topProjects, setTopProjects] = useState<ProjectViewCount[]>([]);

  // Calculate date range
  function getDateRange(f: Filter): { startDate: string } {
    const now = Date.now();
    const DAY = 86400000;
    let startAt = new Date("2024-01-01").getTime();
    if (f === "1") startAt = now - DAY;
    if (f === "7") startAt = now - 7 * DAY;
    if (f === "30") startAt = now - 30 * DAY;
    return { startDate: new Date(startAt).toISOString() };
  }

  const fetchAnalytics = useCallback(async (f: Filter) => {
    const { startDate } = getDateRange(f);

    let query = supabase.from("website_visits").select("*");
    if (f !== "all") {
      query = query.gte("created_at", startDate);
    }

    const { data, error: qErr } = await query;
    if (qErr) throw qErr;

    const visits = data as WebsiteVisit[];
    setPageViews(visits.length);

    // Rough estimation of unique visits based on Browser + OS combinations (privacy friendly)
    // A more accurate method would require setting a cookie or fingerprinting, which we avoid.
    const uniqueSet = new Set(visits.map(v => `${v.os}-${v.browser}`));
    setUniqueVisitors(uniqueSet.size);

    // Aggregate Chart Data (Daily)
    const daily: Record<string, number> = {};
    visits.forEach((v) => {
      const date = new Date(v.created_at).toLocaleDateString("id-ID", { month: "short", day: "numeric" });
      daily[date] = (daily[date] || 0) + 1;
    });
    setChartData(Object.entries(daily).map(([x, y]) => ({ x, y })));

    // Aggregate Top Pages
    const pages: Record<string, number> = {};
    visits.forEach(v => pages[v.path] = (pages[v.path] || 0) + 1);
    setTopPages(Object.entries(pages).sort((a,b) => b[1] - a[1]).map(([x,y]) => ({ x, y })));

    // Aggregate Referrers
    const refs: Record<string, number> = {};
    visits.forEach(v => refs[v.referrer || "Direct"] = (refs[v.referrer || "Direct"] || 0) + 1);
    setReferrers(Object.entries(refs).sort((a,b) => b[1] - a[1]).map(([x,y]) => ({ x, y })));

    // Aggregate Browsers
    const brws: Record<string, number> = {};
    visits.forEach(v => brws[v.browser || "Unknown"] = (brws[v.browser || "Unknown"] || 0) + 1);
    setBrowsers(Object.entries(brws).sort((a,b) => b[1] - a[1]).map(([x,y]) => ({ x, y })));

    // Aggregate OS
    const oses: Record<string, number> = {};
    visits.forEach(v => oses[v.os || "Unknown"] = (oses[v.os || "Unknown"] || 0) + 1);
    setOsData(Object.entries(oses).sort((a,b) => b[1] - a[1]).map(([x,y]) => ({ x, y })));

  }, []);

  const fetchProjectViews = useCallback(async (f: Filter) => {
    const { startDate } = getDateRange(f);

    let query = supabase.from("project_views").select("project_slug, projects(title)");
    if (f !== "all") {
      query = query.gte("viewed_at", startDate);
    }

    const { data, error: qErr } = await query;
    if (qErr || !data) return;

    // Count per slug
    const countMap: Record<string, { count: number; title: string }> = {};
    (data as Array<{ project_slug: string; projects?: { title?: string } | null }>).forEach((row) => {
      const slug = row.project_slug;
      if (!countMap[slug]) countMap[slug] = { count: 0, title: row.projects?.title || slug };
      countMap[slug].count++;
    });

    const sorted = Object.entries(countMap)
      .map(([slug, { count, title }]) => ({ project_slug: slug, count, title }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    setTopProjects(sorted);
  }, []);

  const fetchAll = useCallback(async (f: Filter) => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([fetchAnalytics(f), fetchProjectViews(f)]);
    } catch (err) {
      console.error(err);
      setError("Gagal memuat data analytics atau tabel website_visits belum dibuat.");
    } finally {
      setLoading(false);
    }
  }, [fetchAnalytics, fetchProjectViews]);

  useEffect(() => {
    fetchAll(filter);
  }, [filter, fetchAll]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold uppercase tracking-tight">Analytics</h2>
          <p className="text-xs text-muted-foreground mt-1">Statistik pengunjung (Custom Supabase Analytics)</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Filter Pills */}
          <div className="flex gap-1 p-1 bg-muted/20 rounded-full border border-muted/30">
            {(Object.keys(FILTER_LABELS) as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                  filter === f
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {f === "1" ? "Today" : f === "7" ? "7D" : f === "30" ? "30D" : "All"}
              </button>
            ))}
          </div>
          <button
            onClick={() => fetchAll(filter)}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-muted/30 hover:bg-muted transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-sm text-red-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard
          icon={Eye}
          label="Total Page Views"
          value={formatNumber(pageViews)}
          loading={loading}
        />
        <StatCard
          icon={Users}
          label="Est. Unique Visitors"
          value={formatNumber(uniqueVisitors)}
          sub="Based on OS+Browser"
          loading={loading}
        />
      </div>

      {/* Pageview Chart */}
      {chartData.length > 0 && (
        <div className="p-6 rounded-2xl bg-muted/20 border border-muted/30">
          <h3 className="text-xs uppercase tracking-[0.25em] text-muted-foreground font-bold mb-6">
            Grafik Kunjungan Harian — {FILTER_LABELS[filter]}
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <XAxis
                dataKey="x"
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                axisLine={false}
                tickLine={false}
                width={30}
              />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--background))",
                  border: "1px solid hsl(var(--muted))",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
                labelStyle={{ color: "hsl(var(--foreground))", fontWeight: "bold" }}
              />
              <Line
                type="monotone"
                dataKey="y"
                name="Page Views"
                stroke="hsl(var(--foreground))"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: "hsl(var(--foreground))" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Two column section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most Viewed Projects (Supabase) */}
        <div className="p-6 rounded-2xl bg-muted/20 border border-muted/30">
          <h3 className="text-xs uppercase tracking-[0.25em] text-muted-foreground font-bold mb-5 flex items-center gap-2">
            <TrendingUp className="w-3.5 h-3.5" /> Most Viewed Projects
          </h3>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-8 bg-muted/30 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : topProjects.length === 0 ? (
            <p className="text-xs text-muted-foreground/60 text-center py-8">
              Belum ada data view. Data akan muncul saat pengunjung membuka halaman project.
            </p>
          ) : (
            <div className="space-y-2">
              {topProjects.map((p, i) => (
                <div key={p.project_slug} className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-muted-foreground/40 w-4 text-right">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-medium truncate">{p.title || p.project_slug}</span>
                      <span className="text-xs font-bold text-muted-foreground flex-shrink-0">{p.count}</span>
                    </div>
                    <div className="h-1 bg-muted/30 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-foreground/60 rounded-full"
                        style={{ width: `${(p.count / (topProjects[0]?.count || 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Pages */}
        <div className="p-6 rounded-2xl bg-muted/20 border border-muted/30">
          <h3 className="text-xs uppercase tracking-[0.25em] text-muted-foreground font-bold mb-5 flex items-center gap-2">
            <Globe className="w-3.5 h-3.5" /> Top Pages
          </h3>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-8 bg-muted/30 rounded-lg animate-pulse" />)}
            </div>
          ) : topPages.length === 0 ? (
            <p className="text-xs text-muted-foreground/60 text-center py-8">Belum ada data</p>
          ) : (
            <div className="space-y-2">
              {topPages.slice(0, 8).map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-muted-foreground/40 w-4 text-right">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-mono truncate text-muted-foreground">{p.x || "/"}</span>
                      <span className="text-xs font-bold text-muted-foreground flex-shrink-0">{p.y}</span>
                    </div>
                    <div className="h-1 bg-muted/30 rounded-full overflow-hidden">
                      <div className="h-full bg-foreground/40 rounded-full"
                        style={{ width: `${(p.y / (topPages[0]?.y || 1)) * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Referrers + Device/Browser */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Referrers */}
        <div className="p-6 rounded-2xl bg-muted/20 border border-muted/30 lg:col-span-1">
          <h3 className="text-xs uppercase tracking-[0.25em] text-muted-foreground font-bold mb-5">
            Referrers
          </h3>
          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-6 bg-muted/30 rounded animate-pulse" />)}</div>
          ) : referrers.length === 0 ? (
            <p className="text-xs text-muted-foreground/60 text-center py-8">Belum ada data</p>
          ) : (
            <div className="space-y-2">
              {referrers.slice(0, 8).map((r, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground truncate max-w-[70%]">{r.x || "Direct"}</span>
                  <span className="font-bold">{r.y}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Device Breakdown (OS) */}
        <div className="p-6 rounded-2xl bg-muted/20 border border-muted/30">
          <h3 className="text-xs uppercase tracking-[0.25em] text-muted-foreground font-bold mb-5 flex items-center gap-2">
            <Monitor className="w-3.5 h-3.5" /> OS
          </h3>
          {loading ? (
            <div className="h-32 bg-muted/30 rounded-xl animate-pulse" />
          ) : osData.length === 0 ? (
            <p className="text-xs text-muted-foreground/60 text-center py-8">Belum ada data</p>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={osData} dataKey="y" nameKey="x" cx="50%" cy="50%" outerRadius={60} paddingAngle={3}>
                  {osData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Legend
                  formatter={(value) => <span style={{ fontSize: 10, color: "hsl(var(--muted-foreground))" }}>{value}</span>}
                />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--background))", border: "1px solid hsl(var(--muted))", borderRadius: "12px", fontSize: "12px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Browser Breakdown */}
        <div className="p-6 rounded-2xl bg-muted/20 border border-muted/30">
          <h3 className="text-xs uppercase tracking-[0.25em] text-muted-foreground font-bold mb-5 flex items-center gap-2">
            <Chrome className="w-3.5 h-3.5" /> Browsers
          </h3>
          {loading ? (
            <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-6 bg-muted/30 rounded animate-pulse" />)}</div>
          ) : browsers.length === 0 ? (
            <p className="text-xs text-muted-foreground/60 text-center py-8">Belum ada data</p>
          ) : (
            <div className="space-y-2.5">
              {browsers.slice(0, 6).map((b, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Smartphone className="w-3.5 h-3.5 text-muted-foreground/50 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="text-xs truncate">{b.x || "Unknown"}</span>
                      <span className="text-xs font-bold text-muted-foreground">{b.y}</span>
                    </div>
                    <div className="h-1 bg-muted/30 rounded-full overflow-hidden">
                      <div className="h-full bg-foreground/50 rounded-full"
                        style={{ width: `${(b.y / (browsers[0]?.y || 1)) * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
