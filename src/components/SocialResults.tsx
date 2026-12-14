import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Bookmark,
  Eye,
  Film,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  Megaphone,
  MessageCircle,
  Play,
  Send,
  Ticket,
  TrendingUp,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  socialResults,
  type AccountInsight,
  type AccountMetric,
  type CampaignInsight,
  type CampaignMetric,
  type SocialContentBase,
  type SocialMetric,
  type SocialResult,
  type SocialTimelinePoint,
} from "@/data/socialResults";
import "./SocialResults.css";

type ChartMetric = SocialMetric | AccountMetric | CampaignMetric;
type MetricOption = { key: ChartMetric; label: string };
type ResultCategory = "all" | "account" | "reels" | "feed" | "campaign";

const categoryTabs: { id: ResultCategory; label: string; icon: typeof LayoutGrid }[] = [
  { id: "all", label: "All", icon: LayoutGrid },
  { id: "account", label: "Account", icon: BarChart3 },
  { id: "reels", label: "Reels", icon: Film },
  { id: "feed", label: "Feed", icon: ImageIcon },
  { id: "campaign", label: "Campaign", icon: Megaphone },
];

const contentMetricOptions: MetricOption[] = [
  { key: "views", label: "Views" },
  { key: "reach", label: "Reach" },
  { key: "likes", label: "Likes" },
  { key: "comments", label: "Comments" },
  { key: "shares", label: "Shares" },
  { key: "saves", label: "Saves" },
];

const accountMetricOptions: MetricOption[] = [
  { key: "followers", label: "Followers" },
  { key: "reach", label: "Reach" },
  { key: "profileVisits", label: "Profile Visits" },
];

function formatNumber(value: number) {
  const absoluteValue = Math.abs(value);
  if (absoluteValue >= 1_000_000_000) {
    const scaled = value / 1_000_000_000;
    return `${Number.isInteger(scaled) ? scaled : scaled.toFixed(1)}B`;
  }
  if (absoluteValue >= 1_000_000) {
    const scaled = value / 1_000_000;
    return `${Number.isInteger(scaled) ? scaled : scaled.toFixed(1)}M`;
  }
  if (absoluteValue >= 10_000) {
    const scaled = value / 1_000;
    return `${Number.isInteger(scaled) ? scaled : scaled.toFixed(1)}K`;
  }
  return new Intl.NumberFormat("en").format(value);
}

function isAvailableMetric(value: number | null | undefined): value is number {
  return value != null && Number.isFinite(value);
}

function getAccountNetGrowth(result: AccountInsight) {
  const { netGrowth } = result.metrics;
  if (isAvailableMetric(netGrowth)) return netGrowth;
  if (!isAvailableMetric(result.followersNow) || !isAvailableMetric(result.followersStart)) return null;
  return result.followersNow - result.followersStart;
}

function getAccountGrowthPct(result: AccountInsight) {
  const { growthPct } = result.metrics;
  if (isAvailableMetric(growthPct)) return growthPct;
  if (!isAvailableMetric(result.followersStart) || result.followersStart <= 0) return null;
  const netGrowth = getAccountNetGrowth(result);
  return netGrowth == null ? null : (netGrowth / result.followersStart) * 100;
}

function isAccountInsight(result: SocialResult): result is AccountInsight {
  return result.type === "insight" && result.kind === "account";
}

function isCampaignInsight(result: SocialResult): result is CampaignInsight {
  return result.type === "insight" && result.kind === "campaign";
}

function isContent(result: SocialResult): result is SocialContentBase {
  return result.type === "feed" || result.type === "reels";
}

function getResultCategory(result: SocialResult): Exclude<ResultCategory, "all"> {
  if (isAccountInsight(result)) return "account";
  if (isCampaignInsight(result)) return "campaign";
  return result.type;
}

function getResultLabel(result: SocialResult) {
  if (isAccountInsight(result)) return result.title || "Account Overview";
  if (isCampaignInsight(result)) return result.title || "Campaign Promo";
  return result.title ?? (result.type === "reels" ? "Instagram Reel" : "Instagram Feed");
}

function getTimelineValue(
  result: SocialResult,
  point: SocialTimelinePoint | AccountInsight["timeline"][number] | CampaignInsight["timeline"][number],
  metric: ChartMetric,
) {
  if (isAccountInsight(result)) {
    if (metric === "followers") return "followers" in point ? point.followers ?? null : null;
    if (metric === "reach") return "reach" in point ? point.reach ?? null : null;
    if (metric === "profileVisits") return "profileVisits" in point ? point.profileVisits ?? null : null;
    return null;
  }
  if (isCampaignInsight(result)) {
    if (metric === "reach") return "reach" in point ? point.reach ?? null : null;
    if (metric === "ticketsSold") return "ticketsSold" in point ? point.ticketsSold ?? null : null;
    return null;
  }
  switch (metric) {
    case "views":
      return "views" in point ? point.views ?? null : null;
    case "reach":
      return "reach" in point ? point.reach ?? null : null;
    case "likes":
      return "likes" in point ? point.likes ?? null : null;
    case "comments":
      return "comments" in point ? point.comments ?? null : null;
    case "shares":
      return "shares" in point ? point.shares ?? null : null;
    case "saves":
      return "saves" in point ? point.saves ?? null : null;
    default:
      return null;
  }
}

function getChartData(result: SocialResult, metric: ChartMetric) {
  return result.timeline.flatMap((point, index) => {
    const value = getTimelineValue(result, point, metric);
    if (value == null || !Number.isFinite(value)) return [];
    const pointDate = "date" in point ? point.date : null;
    return [
      {
        ...point,
        value,
        chartX: isCampaignInsight(result) ? pointDate ?? point.label : point.label,
        chartLabel: point.label,
        isCampaignStart:
          isCampaignInsight(result) &&
          Boolean(result.startDate) &&
          (pointDate === result.startDate || (!pointDate && index === 0)),
      },
    ];
  });
}

function calculateEngagementRate(result: SocialContentBase) {
  const { views, likes, comments, shares, saves } = result.metrics;
  if (!isAvailableMetric(views) || views <= 0) return null;
  if (
    !isAvailableMetric(likes) ||
    !isAvailableMetric(comments) ||
    !isAvailableMetric(shares) ||
    !isAvailableMetric(saves)
  ) {
    return null;
  }
  return ((likes + comments + shares + saves) / views) * 100;
}

function getEngagementRate(result: SocialContentBase) {
  return isAvailableMetric(result.engagementRate) ? result.engagementRate : calculateEngagementRate(result);
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="social-results-metric-card min-w-0 rounded-2xl border border-muted/30 bg-background/40 p-3 sm:p-4">
      <p className="text-[9px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.16em] text-muted-foreground">{label}</p>
      <p className="mt-1.5 sm:mt-2 break-words font-display text-base sm:text-xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

/* ─── Layered Device Mockup Showcase (All View) ─────────────────────────────── */
function AllMockupCollage({
  accountItem,
  feedItem,
  reelItem,
  campaignItem,
  selectedId,
  onSelect,
}: {
  accountItem?: AccountInsight;
  feedItem?: SocialContentBase;
  reelItem?: SocialContentBase;
  campaignItem?: CampaignInsight;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const growthPct = accountItem ? getAccountGrowthPct(accountItem) : null;
  const quickItems = [
    accountItem ? { id: accountItem.id, label: "Account" } : null,
    feedItem ? { id: feedItem.id, label: "Feed" } : null,
    reelItem ? { id: reelItem.id, label: "Reels" } : null,
    campaignItem ? { id: campaignItem.id, label: "Campaign" } : null,
  ].filter(Boolean) as { id: string; label: string }[];

  return (
    <div className="relative flex flex-col items-center justify-center py-5 px-2.5 sm:py-8 sm:px-6 sm:min-h-[480px] lg:min-h-[540px]">
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[240px] h-[240px] sm:w-[320px] sm:h-[320px] rounded-full bg-primary/10 blur-[80px] sm:blur-[90px]"
      />

      {/* Responsive Layered Phone + Floating Cards Composition */}
      <div className="relative w-full max-w-[335px] sm:max-w-[520px] mx-auto flex flex-col items-center py-4 sm:py-0">
        {/* CENTER: Realistic Smartphone Device Frame */}
        <div
          className={`social-phone-frame relative z-10 w-[178px] sm:w-[250px] md:w-[260px] rounded-[1.85rem] sm:rounded-[2.4rem] bg-zinc-950 p-1.5 sm:p-2.5 border-2 transition-all duration-300 ${
            accountItem && selectedId === accountItem.id
              ? "border-foreground/70 ring-2 ring-foreground/20"
              : "border-zinc-800"
          }`}
        >
          {/* Phone Screen */}
          <div className="relative rounded-[1.45rem] sm:rounded-[1.85rem] bg-[#0b0d10] overflow-hidden text-white">
            {/* Status Bar & Dynamic Island */}
            <div className="flex items-center justify-between px-3 sm:px-4 pt-2 sm:pt-2.5 pb-1 sm:pb-1.5">
              <span className="text-[8px] sm:text-[9px] font-mono text-white/70">9:41</span>
              <div className="w-11 sm:w-16 h-3 sm:h-4 rounded-full bg-black border border-white/10" />
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-[7px] sm:text-[8px] font-mono text-white/60">5G</span>
              </div>
            </div>

            {/* IG App Header */}
            <div className="flex items-center justify-between px-2.5 sm:px-3.5 py-1 sm:py-1.5 border-b border-white/10">
              <div className="flex items-center gap-1 text-[8px] sm:text-[10px] font-bold tracking-tight truncate">
                <span className="truncate">juragan99trans</span>
                <BadgeCheck className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0 text-sky-400 fill-sky-400/20" />
              </div>
              <span className="text-[7px] sm:text-[9px] font-mono text-white/50 shrink-0">Profile</span>
            </div>

            {/* Account Overview Uncropped Screenshot inside Phone */}
            {accountItem && (
              <button
                type="button"
                onClick={() => onSelect(accountItem.id)}
                onMouseEnter={() => onSelect(accountItem.id)}
                aria-label="Select Account Overview"
                className="block w-full text-left group/acc focus-visible:outline-none"
              >
                <div className="p-1.5 sm:p-2 bg-[#0d1015]">
                  {accountItem.image && (
                    <img
                      src={accountItem.image}
                      alt={accountItem.title}
                      className="w-full h-auto block rounded-md sm:rounded-lg"
                    />
                  )}
                </div>
                <div className="px-2 sm:px-3 pb-1.5 sm:pb-2.5 flex items-center justify-between text-[7px] sm:text-[9px] text-white/70">
                  <span className="font-mono uppercase tracking-wider truncate">Account</span>
                  {accountItem.followersNow && (
                    <span className="font-bold text-white">{formatNumber(accountItem.followersNow)}</span>
                  )}
                </div>
              </button>
            )}

            {/* Campaign Promo inside Lower Phone Screen */}
            {campaignItem && (
              <button
                type="button"
                onClick={() => onSelect(campaignItem.id)}
                onMouseEnter={() => onSelect(campaignItem.id)}
                aria-label="Select Campaign Promo"
                className={`block w-full text-left border-t border-white/10 p-1.5 sm:p-2 transition-colors ${
                  selectedId === campaignItem.id ? "bg-white/10" : "hover:bg-white/5"
                }`}
              >
                <div className="flex items-center justify-between px-0.5 sm:px-1 mb-1 sm:mb-1.5">
                  <span className="text-[7px] sm:text-[8px] font-mono uppercase tracking-wider text-white/60 truncate">
                    Campaign
                  </span>
                  {campaignItem.ticketsSold && (
                    <span className="inline-flex items-center gap-0.5 sm:gap-1 rounded-full bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 text-[7px] sm:text-[8px] font-mono font-bold shrink-0">
                      <Ticket className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
                      {formatNumber(campaignItem.ticketsSold)}
                    </span>
                  )}
                </div>
                {campaignItem.image && (
                  <img
                    src={campaignItem.image}
                    alt={campaignItem.title}
                    className="w-full h-auto block rounded-md sm:rounded-lg"
                  />
                )}
              </button>
            )}

            {/* Bottom Home Indicator */}
            <div className="flex justify-center py-1.5 sm:py-2 bg-[#0b0d10]">
              <div className="w-14 sm:w-20 h-1 rounded-full bg-white/25" />
            </div>
          </div>
        </div>

        {/* FLOATING BADGE: Top-Left Growth Pill */}
        {accountItem && growthPct != null && (
          <button
            type="button"
            onClick={() => onSelect(accountItem.id)}
            className="inline-flex items-center gap-1 sm:gap-1.5 absolute top-0 left-0 sm:top-3 sm:left-4 z-30 px-2 py-1 sm:px-3 sm:py-1.5 rounded-full bg-background/95 backdrop-blur-md border border-muted/50 shadow-lg text-[9px] sm:text-[10px] font-mono font-bold text-foreground hover:scale-105 transition-transform"
          >
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 animate-pulse" />
            <TrendingUp className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-500" />
            +{growthPct.toFixed(1)}%
          </button>
        )}

        {/* FLOATING LEFT CARD: Instagram Feed (Uncropped, Compact) */}
        {feedItem && (
          <div
            onClick={() => onSelect(feedItem.id)}
            onMouseEnter={() => onSelect(feedItem.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(feedItem.id);
              }
            }}
            aria-label="Select Instagram Feed"
            className={`social-float-card absolute left-0 bottom-3 sm:bottom-6 z-20 w-[102px] sm:w-[150px] md:w-[162px] rounded-xl sm:rounded-2xl overflow-hidden bg-background border-2 shadow-2xl cursor-pointer ${
              selectedId === feedItem.id
                ? "border-foreground ring-2 ring-foreground/20 -rotate-1 scale-[1.03] z-30"
                : "border-white/70 dark:border-zinc-700 -rotate-3 hover:rotate-0 hover:scale-[1.03]"
            }`}
          >
            <img
              src={feedItem.thumbnail}
              alt="Instagram Feed"
              className="w-full h-auto block"
            />
            <div className="px-2 py-1 sm:px-2.5 sm:py-1.5 bg-background/95 flex items-center justify-between text-[8px] sm:text-[9px] font-mono">
              <span className="font-bold uppercase tracking-wider text-foreground">Feed</span>
              {feedItem.metrics.views && (
                <span className="inline-flex items-center gap-0.5 sm:gap-1 text-muted-foreground">
                  <Eye className="w-2.5 h-2.5" />
                  {formatNumber(feedItem.metrics.views)}
                </span>
              )}
            </div>
          </div>
        )}

        {/* FLOATING RIGHT CARD: Instagram Reels (Uncropped, Compact) */}
        {reelItem && (
          <div
            onClick={() => onSelect(reelItem.id)}
            onMouseEnter={() => onSelect(reelItem.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(reelItem.id);
              }
            }}
            aria-label="Select Instagram Reel"
            className={`social-float-card absolute right-0 top-6 sm:top-10 z-20 w-[96px] sm:w-[142px] md:w-[154px] rounded-xl sm:rounded-2xl overflow-hidden bg-background border-2 shadow-2xl cursor-pointer ${
              selectedId === reelItem.id
                ? "border-foreground ring-2 ring-foreground/20 rotate-1 scale-[1.03] z-30"
                : "border-white/70 dark:border-zinc-700 rotate-3 hover:rotate-0 hover:scale-[1.03]"
            }`}
          >
            <div className="relative">
              <img
                src={reelItem.thumbnail}
                alt="Instagram Reel"
                className="w-full h-auto block"
              />
              <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-black/65 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white">
                <Play className="w-2 h-2 sm:w-2.5 sm:h-2.5 fill-current ml-0.5" />
              </span>
            </div>
            <div className="px-2 py-1 sm:px-2.5 sm:py-1.5 bg-background/95 flex items-center justify-between text-[8px] sm:text-[9px] font-mono">
              <span className="font-bold uppercase tracking-wider text-foreground">Reels</span>
              {reelItem.metrics.views && (
                <span className="inline-flex items-center gap-0.5 sm:gap-1 text-foreground font-bold">
                  <Eye className="w-2.5 h-2.5" />
                  {formatNumber(reelItem.metrics.views)}
                </span>
              )}
            </div>
          </div>
        )}

        {/* FLOATING BADGE: Bottom-Right Engagement Pill */}
        {reelItem && reelItem.metrics.likes && (
          <button
            type="button"
            onClick={() => onSelect(reelItem.id)}
            className="inline-flex items-center gap-1 sm:gap-1.5 absolute bottom-0 right-0 sm:bottom-4 sm:right-4 z-30 px-2 py-1 sm:px-3 sm:py-1.5 rounded-full bg-background/95 backdrop-blur-md border border-muted/50 shadow-lg text-[9px] sm:text-[10px] font-mono font-bold text-foreground hover:scale-105 transition-transform"
          >
            <Heart className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-rose-500 fill-rose-500" />
            {formatNumber(reelItem.metrics.likes)}
          </button>
        )}
      </div>

      {/* Mobile Quick-Select Chips for Effortless Thumb Tapping */}
      <div className="mt-4 flex sm:hidden flex-wrap items-center justify-center gap-1.5">
        {quickItems.map((item) => {
          const active = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider border transition-colors ${
                active
                  ? "bg-foreground text-background border-foreground font-bold"
                  : "bg-background/70 text-muted-foreground border-muted/40"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Subtle Interactive Helper Caption */}
      <p className="mt-3 sm:mt-6 text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.16em] sm:tracking-[0.2em] text-muted-foreground text-center">
        <span className="sm:hidden">Tap item untuk lihat detail grafik</span>
        <span className="hidden sm:inline">Hover atau klik item di mockup untuk lihat detail grafik</span>
      </p>
    </div>
  );
}

/* ─── Spotlight Category Mockups (Compact, Uncropped, Styled) ───────────────── */
function CategorySpotlight({
  result,
}: {
  result: SocialResult;
}) {
  // 1. ACCOUNT SPOTLIGHT — Browser/App Window Frame
  if (isAccountInsight(result)) {
    const growthPct = getAccountGrowthPct(result);
    return (
      <div className="relative flex flex-col items-center justify-center py-6 px-3.5 sm:py-8 sm:px-8 sm:min-h-[460px] lg:min-h-[520px]">
        <div className="relative w-full max-w-[430px] pt-2 sm:pt-0">
          {growthPct != null && (
            <div className="inline-flex items-center gap-1.5 absolute -top-3.5 right-4 z-20 px-3 py-1 rounded-full bg-foreground text-background shadow-lg text-[10px] font-mono font-bold">
              <TrendingUp className="w-3 h-3" />
              +{growthPct.toFixed(1)}% Growth
            </div>
          )}

          <div className="rounded-2xl border border-muted/50 bg-[#0d1015] shadow-2xl overflow-hidden">
            {/* Window Top Chrome */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900 border-b border-white/10">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <span className="text-[10px] font-mono text-white/60">
                instagram.com/{result.handle?.replace("@", "") || "profile"}
              </span>
              <div className="w-8" />
            </div>

            {result.image && (
              <div className="p-2.5">
                <img
                  src={result.image}
                  alt={result.title}
                  className="w-full h-auto block rounded-xl"
                />
              </div>
            )}
          </div>

          {/* Floating Bottom Summary Pill */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <p className="text-xs font-display font-bold uppercase tracking-tight">
                {result.accountName || result.title}
              </p>
              <p className="text-[11px] text-muted-foreground">{result.period}</p>
            </div>
            {result.followersNow && (
              <span className="px-3 py-1 rounded-full border border-muted/40 bg-background text-xs font-mono font-bold">
                {formatNumber(result.followersNow)} Followers
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 2. CAMPAIGN SPOTLIGHT — Floating Presentation Card
  if (isCampaignInsight(result)) {
    return (
      <div className="relative flex flex-col items-center justify-center py-6 px-3.5 sm:py-8 sm:px-8 sm:min-h-[460px] lg:min-h-[520px]">
        <div className="relative w-full max-w-[440px] pt-2 sm:pt-0">
          {result.ticketsSold && (
            <div className="inline-flex items-center gap-1.5 absolute -top-3.5 right-4 z-20 px-3 py-1 rounded-full bg-foreground text-background shadow-lg text-[10px] font-mono font-bold">
              <Ticket className="w-3 h-3" />
              {formatNumber(result.ticketsSold)} Tiket Terjual
            </div>
          )}

          <div className="rounded-2xl border border-muted/50 bg-background p-2.5 shadow-2xl">
            {result.image && (
              <img
                src={result.image}
                alt={result.title}
                className="w-full h-auto block rounded-xl"
              />
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 px-1">
            <div>
              <p className="text-xs font-display font-bold uppercase tracking-tight">
                {result.title}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {result.campaignName || result.summary}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full border border-muted/40 bg-background text-[10px] font-mono uppercase tracking-wider">
              Campaign
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 3. REELS SPOTLIGHT — Compact iPhone Frame
  if (result.type === "reels") {
    return (
      <div className="relative flex flex-col items-center justify-center py-5 px-3 sm:py-6 sm:px-4 sm:min-h-[460px] lg:min-h-[520px]">
        <div className="relative">
          {/* Floating Left Stat (sm+) */}
          {result.metrics.views && (
            <div className="hidden sm:inline-flex items-center gap-1.5 absolute top-14 -left-10 z-20 px-3 py-1.5 rounded-full bg-background/95 backdrop-blur-md border border-muted/50 shadow-xl text-[10px] font-mono font-bold">
              <Eye className="w-3 h-3" />
              {formatNumber(result.metrics.views)} Views
            </div>
          )}

          {/* Floating Right Stat (sm+) */}
          {result.metrics.likes && (
            <div className="hidden sm:inline-flex items-center gap-1.5 absolute bottom-20 -right-10 z-20 px-3 py-1.5 rounded-full bg-background/95 backdrop-blur-md border border-muted/50 shadow-xl text-[10px] font-mono font-bold">
              <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
              {formatNumber(result.metrics.likes)}
            </div>
          )}

          {/* Compact Phone Frame */}
          <div className="social-phone-frame w-[205px] sm:w-[250px] rounded-[2rem] sm:rounded-[2.3rem] bg-zinc-950 p-2 sm:p-2.5 border-2 border-zinc-800">
            <div className="rounded-[1.55rem] sm:rounded-[1.8rem] overflow-hidden bg-black">
              <div className="flex items-center justify-center py-1.5 sm:py-2 bg-black">
                <div className="w-14 sm:w-16 h-3 sm:h-3.5 rounded-full bg-zinc-900 border border-white/10" />
              </div>
              <div className="relative">
                <img
                  src={result.thumbnail}
                  alt={getResultLabel(result)}
                  className="w-full h-auto block"
                />
                <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/65 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white">
                  <Play className="w-3 h-3 fill-current ml-0.5" />
                </span>
              </div>
              <div className="flex items-center justify-between px-3 sm:px-3.5 py-2 sm:py-2.5 bg-zinc-950 text-white">
                <span className="text-[10px] font-mono text-white/75">@juragan99trans</span>
                {result.instagramUrl && (
                  <a
                    href={result.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-white hover:underline"
                  >
                    Watch <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile inline stat pills */}
        <div className="mt-3.5 flex sm:hidden items-center justify-center gap-2">
          {result.metrics.views && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-background border border-muted/50 text-[10px] font-mono font-bold">
              <Eye className="w-3 h-3" />
              {formatNumber(result.metrics.views)} Views
            </span>
          )}
          {result.metrics.likes && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-background border border-muted/50 text-[10px] font-mono font-bold">
              <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
              {formatNumber(result.metrics.likes)}
            </span>
          )}
        </div>
      </div>
    );
  }

  // 4. FEED SPOTLIGHT — Compact Instagram Post Card Mockup
  return (
    <div className="relative flex flex-col items-center justify-center py-5 px-3 sm:py-6 sm:px-4 sm:min-h-[460px] lg:min-h-[520px]">
      <div className="relative w-full max-w-[260px] sm:max-w-[285px]">
        {result.metrics.views && (
          <div className="hidden sm:inline-flex items-center gap-1.5 absolute -top-3 -right-8 z-20 px-3 py-1.5 rounded-full bg-foreground text-background shadow-xl text-[10px] font-mono font-bold">
            <Eye className="w-3 h-3" />
            {formatNumber(result.metrics.views)} Views
          </div>
        )}

        <div className="w-full rounded-2xl border border-muted/50 bg-background shadow-2xl overflow-hidden">
          {/* IG Post Header */}
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-muted/30">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[9px] font-bold">
                J99
              </div>
              <div className="flex items-center gap-1 text-[11px] font-bold">
                <span>juragan99trans</span>
                <BadgeCheck className="w-3.5 h-3.5 text-sky-500" />
              </div>
            </div>
            {result.instagramUrl && (
              <a
                href={result.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5"
              >
                IG <ArrowUpRight className="w-3 h-3" />
              </a>
            )}
          </div>

          {/* Uncropped Feed Image */}
          <img
            src={result.thumbnail}
            alt={getResultLabel(result)}
            className="w-full h-auto block"
          />

          {/* IG Action Bar */}
          <div className="flex items-center justify-between px-3.5 py-2.5 border-t border-muted/30 text-foreground/80">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-[11px] font-mono">
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                {result.metrics.likes ? formatNumber(result.metrics.likes) : ""}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono">
                <MessageCircle className="w-3.5 h-3.5" />
                {result.metrics.comments ? formatNumber(result.metrics.comments) : ""}
              </span>
              <Send className="w-3.5 h-3.5" />
            </div>
            <Bookmark className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SocialResults() {
  const shouldReduceMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<ResultCategory>("all");
  const [selectedId, setSelectedId] = useState(socialResults[0]?.id ?? "");
  const [selectedMetric, setSelectedMetric] = useState<ChartMetric>("views");

  const visibleResults = useMemo(() => {
    if (activeCategory === "all") return socialResults;
    return socialResults.filter((item) => getResultCategory(item) === activeCategory);
  }, [activeCategory]);

  const selectedResult =
    visibleResults.find((result) => result.id === selectedId) ??
    visibleResults[0] ??
    socialResults[0];

  const handleCategoryChange = (category: ResultCategory) => {
    setActiveCategory(category);
    if (category !== "all") {
      const firstMatch = socialResults.find((item) => getResultCategory(item) === category);
      if (firstMatch) setSelectedId(firstMatch.id);
    }
  };

  const activeMetricOptions = selectedResult
    ? (isAccountInsight(selectedResult)
        ? accountMetricOptions
        : isCampaignInsight(selectedResult)
          ? [
              { key: "reach" as const, label: "Reach" },
              { key: "ticketsSold" as const, label: "Tiket Terjual" },
            ]
          : contentMetricOptions
      ).filter((option) =>
        selectedResult.timeline.some((point) => isAvailableMetric(getTimelineValue(selectedResult, point, option.key))),
      )
    : [];

  const chartMetric = activeMetricOptions.some((option) => option.key === selectedMetric)
    ? selectedMetric
    : activeMetricOptions[0]?.key ?? selectedMetric;

  const chartData =
    selectedResult && activeMetricOptions.length > 0
      ? getChartData(selectedResult, chartMetric)
      : [];

  const reveal = shouldReduceMotion ? false : { opacity: 0, y: 16 };
  const revealIn = shouldReduceMotion ? {} : { opacity: 1, y: 0 };

  const accountItem = socialResults.find(isAccountInsight);
  const campaignItem = socialResults.find(isCampaignInsight);
  const feedItem = socialResults.find((item): item is SocialContentBase => item.type === "feed");
  const reelItem = socialResults.find((item): item is SocialContentBase => item.type === "reels");

  return (
    <section id="social-results" className="social-results-section px-4 sm:px-6 md:px-12 py-16 md:py-24 border-t border-muted">
      {/* Header Row with Category Selector right next to RESULT */}
      <div className="social-results-heading mb-8 sm:mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground block mb-3 sm:mb-4">
            Content Performance
          </span>
          <h2 className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tighter leading-none">
            Result
          </h2>
        </div>

        {/* Category Selector — single-row scrollable on mobile, inline pill bar on desktop */}
        <div
          role="tablist"
          aria-label="Filter result category"
          className="social-tabs-scroll flex sm:inline-flex items-center gap-1 p-1 sm:p-1.5 rounded-full border border-muted/40 bg-muted/20 overflow-x-auto max-w-full flex-nowrap self-stretch sm:self-start lg:self-end"
        >
          {categoryTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(tab.id)}
                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-[11px] font-mono uppercase tracking-wider transition-all duration-300 ${
                  isActive
                    ? "bg-foreground text-background font-bold shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-background/60"
                }`}
              >
                <Icon aria-hidden="true" className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {selectedResult ? (
        <div className="social-results-layout grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] gap-5 sm:gap-8 items-stretch">
          {/* Left Stage — Compact Layered Device Mockup Showcase */}
          <div className="social-stage-bg relative rounded-3xl border border-muted/30 overflow-hidden flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {activeCategory === "all" ? (
                <motion.div
                  key="all"
                  initial={reveal}
                  animate={revealIn}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                >
                  <AllMockupCollage
                    accountItem={accountItem}
                    feedItem={feedItem}
                    reelItem={reelItem}
                    campaignItem={campaignItem}
                    selectedId={selectedResult.id}
                    onSelect={setSelectedId}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key={activeCategory}
                  initial={reveal}
                  animate={revealIn}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                >
                  <CategorySpotlight result={selectedResult} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Panel — Performance Analytics */}
          <motion.div
            key={selectedResult.id}
            initial={reveal}
            animate={revealIn}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="social-results-analytics min-w-0 rounded-3xl border border-muted/30 bg-muted/10 p-4 sm:p-7 flex flex-col"
            aria-live="polite"
          >
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-muted-foreground">
                  Performance overview
                </span>
                <h3 className="mt-2 font-display text-xl font-bold uppercase tracking-tight">
                  {getResultLabel(selectedResult)}
                </h3>
              </div>
              <span className="text-xs text-muted-foreground">
                {isContent(selectedResult)
                  ? selectedResult.platform
                  : isAccountInsight(selectedResult)
                    ? [selectedResult.accountName, selectedResult.handle, selectedResult.period].filter(Boolean).join(" · ")
                    : selectedResult.campaignName}
              </span>
            </div>

            <div className="social-results-metrics mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {isAccountInsight(selectedResult) && isAvailableMetric(selectedResult.followersNow) && (
                <MetricCard label="Total Followers" value={formatNumber(selectedResult.followersNow)} />
              )}
              {isAccountInsight(selectedResult) && isAvailableMetric(getAccountNetGrowth(selectedResult)) && (
                <MetricCard
                  label="Net Growth"
                  value={`${getAccountNetGrowth(selectedResult)! > 0 ? "+" : ""}${formatNumber(getAccountNetGrowth(selectedResult)!)}`}
                />
              )}
              {isAccountInsight(selectedResult) && isAvailableMetric(getAccountGrowthPct(selectedResult)) && (
                <MetricCard label="Growth %" value={`${getAccountGrowthPct(selectedResult)!.toFixed(1)}%`} />
              )}
              {isAccountInsight(selectedResult) && isAvailableMetric(selectedResult.metrics.profileVisits) && (
                <MetricCard label="Profile Visits" value={formatNumber(selectedResult.metrics.profileVisits)} />
              )}
              {isAccountInsight(selectedResult) && isAvailableMetric(selectedResult.metrics.reach) && (
                <MetricCard label="Account Reach" value={formatNumber(selectedResult.metrics.reach)} />
              )}

              {isCampaignInsight(selectedResult) && isAvailableMetric(selectedResult.ticketsSold) && (
                <MetricCard label="Tiket Terjual" value={formatNumber(selectedResult.ticketsSold)} />
              )}
              {isCampaignInsight(selectedResult) && isAvailableMetric(selectedResult.metrics.reach) && (
                <MetricCard label="Reach" value={formatNumber(selectedResult.metrics.reach)} />
              )}
              {isCampaignInsight(selectedResult) && isAvailableMetric(selectedResult.metrics.impressions) && (
                <MetricCard label="Impressions" value={formatNumber(selectedResult.metrics.impressions)} />
              )}
              {isCampaignInsight(selectedResult) && isAvailableMetric(selectedResult.metrics.frequency) && (
                <MetricCard label="Frequency" value={`${selectedResult.metrics.frequency.toFixed(2)}×`} />
              )}
              {isCampaignInsight(selectedResult) && isAvailableMetric(selectedResult.metrics.linkClicks) && (
                <MetricCard label="Link Clicks" value={formatNumber(selectedResult.metrics.linkClicks)} />
              )}
              {isCampaignInsight(selectedResult) && isAvailableMetric(selectedResult.metrics.costPerReach) && (
                <MetricCard
                  label="Cost per Reach"
                  value={new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(selectedResult.metrics.costPerReach)}
                />
              )}

              {isContent(selectedResult) && (
                <>
                  {isAvailableMetric(selectedResult.metrics.views) && (
                    <MetricCard
                      label={!isAvailableMetric(selectedResult.metrics.reach) ? "Views" : "Views / Reach"}
                      value={
                        !isAvailableMetric(selectedResult.metrics.reach)
                          ? formatNumber(selectedResult.metrics.views)
                          : `${formatNumber(selectedResult.metrics.views)} / ${formatNumber(selectedResult.metrics.reach)}`
                      }
                    />
                  )}
                  {isAvailableMetric(selectedResult.metrics.reach) && !isAvailableMetric(selectedResult.metrics.views) && (
                    <MetricCard label="Reach" value={formatNumber(selectedResult.metrics.reach)} />
                  )}
                  {isAvailableMetric(selectedResult.metrics.likes) && (
                    <MetricCard label="Likes" value={formatNumber(selectedResult.metrics.likes)} />
                  )}
                  {isAvailableMetric(selectedResult.metrics.comments) && (
                    <MetricCard label="Comments" value={formatNumber(selectedResult.metrics.comments)} />
                  )}
                  {isAvailableMetric(selectedResult.metrics.shares) && (
                    <MetricCard label="Shares" value={formatNumber(selectedResult.metrics.shares)} />
                  )}
                  {isAvailableMetric(selectedResult.metrics.saves) && (
                    <MetricCard label="Saves" value={formatNumber(selectedResult.metrics.saves)} />
                  )}
                  {getEngagementRate(selectedResult) != null && (
                    <MetricCard
                      label="Engagement rate"
                      value={`${getEngagementRate(selectedResult)!.toFixed(1)}%`}
                    />
                  )}
                </>
              )}
            </div>

            {activeMetricOptions.length > 0 && (
              <div className="social-results-toggles mb-5 flex flex-wrap gap-2" aria-label="Choose chart metric">
                {activeMetricOptions.map((metric) => (
                  <button
                    key={metric.key}
                    type="button"
                    aria-pressed={chartMetric === metric.key}
                    onClick={() => setSelectedMetric(metric.key)}
                    className={`rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      chartMetric === metric.key
                        ? "border-primary/40 bg-primary text-primary-foreground"
                        : "border-muted/30 bg-background/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {metric.label}
                  </button>
                ))}
              </div>
            )}

            <div className="social-results-chart flex-1 min-h-[210px] sm:min-h-[260px] w-full" aria-label={`${chartMetric} over time`}>
              {chartData.length >= 2 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="socialResultsGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.24} />
                        <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="var(--color-muted)" strokeDasharray="3 6" vertical={false} />
                    <XAxis
                      dataKey={isCampaignInsight(selectedResult) ? "chartX" : "chartLabel"}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "var(--color-muted-foreground)", fontSize: 10 }}
                      tickMargin={12}
                      tickFormatter={
                        isCampaignInsight(selectedResult)
                          ? (value: string) => chartData.find((point) => point.chartX === value)?.chartLabel ?? value
                          : undefined
                      }
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "var(--color-muted-foreground)", fontSize: 10 }}
                      tickFormatter={(value: number) => formatNumber(value)}
                      width={54}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--color-background)",
                        border: "1px solid var(--color-muted)",
                        borderRadius: "12px",
                        color: "var(--color-foreground)",
                        fontSize: "12px",
                      }}
                      formatter={(value) => [formatNumber(Number(value ?? 0)), chartMetric]}
                      cursor={{ stroke: "var(--color-muted-foreground)", strokeDasharray: "3 3" }}
                    />
                    {isCampaignInsight(selectedResult) &&
                      selectedResult.startDate &&
                      chartData.some((point) => point.isCampaignStart) && (
                        <ReferenceLine
                          x={chartData.find((point) => point.isCampaignStart)?.chartX}
                          stroke="var(--color-primary)"
                          strokeDasharray="4 4"
                          label={{ value: "Promo start", fill: "var(--color-muted-foreground)", fontSize: 10 }}
                        />
                      )}
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="var(--color-primary)"
                      strokeWidth={2}
                      fill="url(#socialResultsGradient)"
                      dot={{ r: 3, fill: "var(--color-primary)", strokeWidth: 0 }}
                      activeDot={{ r: 5, fill: "var(--color-primary)", stroke: "var(--color-background)", strokeWidth: 2 }}
                      isAnimationActive={!shouldReduceMotion}
                      animationDuration={600}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <p className="flex h-full items-center text-xs text-muted-foreground">
                  Data grafik segera ditambahkan
                </p>
              )}
            </div>

            {isCampaignInsight(selectedResult) &&
              (selectedResult.reachSplit?.organic != null || selectedResult.reachSplit?.paid != null) && (
                <div className="social-results-split mt-6">
                  <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                    Organic vs Paid Reach
                  </p>
                  <div className="social-results-bar-chart h-28 w-full" aria-label="Organic and paid reach comparison">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[
                          {
                            name: "Reach",
                            Organic: selectedResult.reachSplit.organic ?? 0,
                            Paid: selectedResult.reachSplit.paid ?? 0,
                          },
                        ]}
                        margin={{ top: 4, right: 8, left: -16, bottom: 0 }}
                      >
                        <CartesianGrid stroke="var(--color-muted)" strokeDasharray="3 6" vertical={false} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} hide />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "var(--color-muted-foreground)", fontSize: 10 }}
                          tickFormatter={(value: number) => formatNumber(value)}
                          width={54}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "var(--color-background)",
                            border: "1px solid var(--color-muted)",
                            borderRadius: "12px",
                            color: "var(--color-foreground)",
                            fontSize: "12px",
                          }}
                          formatter={(value, name) => [formatNumber(Number(value ?? 0)), name]}
                        />
                        <Bar dataKey="Organic" fill="var(--color-muted-foreground)" radius={[5, 5, 0, 0]} />
                        <Bar dataKey="Paid" fill="var(--color-primary)" radius={[5, 5, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 flex gap-4 text-[10px] text-muted-foreground">
                    {selectedResult.reachSplit.organic != null && selectedResult.reachSplit.organic !== 0 && (
                      <span>Organic {formatNumber(selectedResult.reachSplit.organic)}</span>
                    )}
                    {selectedResult.reachSplit.paid != null && selectedResult.reachSplit.paid !== 0 && (
                      <span>Paid {formatNumber(selectedResult.reachSplit.paid)}</span>
                    )}
                  </div>
                </div>
              )}
          </motion.div>
        </div>
      ) : (
        <div className="rounded-3xl border border-muted/30 bg-muted/10 px-6 py-12 text-center text-sm text-muted-foreground">
          Social media results will appear here once content is added.
        </div>
      )}
    </section>
  );
}
