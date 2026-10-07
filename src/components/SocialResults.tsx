import { useState } from "react";
import { ArrowUpRight, Eye, Heart, Play, TrendingUp } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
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
  type CampaignMetric,
  type CampaignInsight,
  type SocialContentBase,
  type SocialMetric,
  type SocialResult,
  type SocialTimelinePoint,
} from "@/data/socialResults";
import "./SocialResults.css";

type ChartMetric = SocialMetric | AccountMetric | CampaignMetric;
type MetricOption = { key: ChartMetric; label: string };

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

function isInsight(result: SocialResult): result is AccountInsight | CampaignInsight {
  return result.type === "insight";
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

function getTimelineValue(result: SocialResult, point: SocialTimelinePoint | AccountInsight["timeline"][number] | CampaignInsight["timeline"][number], metric: ChartMetric) {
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
    case "views": return "views" in point ? point.views ?? null : null;
    case "reach": return "reach" in point ? point.reach ?? null : null;
    case "likes": return "likes" in point ? point.likes ?? null : null;
    case "comments": return "comments" in point ? point.comments ?? null : null;
    case "shares": return "shares" in point ? point.shares ?? null : null;
    case "saves": return "saves" in point ? point.saves ?? null : null;
    default: return null;
  }
}

function getChartData(result: SocialResult, metric: ChartMetric) {
  return result.timeline.flatMap((point, index) => {
    const value = getTimelineValue(result, point, metric);
    if (value == null || !Number.isFinite(value)) return [];
    const pointDate = "date" in point ? point.date : null;
    return [{
      ...point,
      value,
      chartX: isCampaignInsight(result) ? pointDate ?? point.label : point.label,
      chartLabel: point.label,
      isCampaignStart:
        isCampaignInsight(result) &&
        Boolean(result.startDate) &&
        (pointDate === result.startDate || (!pointDate && index === 0)),
    }];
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

function InsightCard({ result }: { result: AccountInsight | CampaignInsight }) {
  const isAccount = result.kind === "account";
  const change = isAccount ? getAccountGrowthPct(result) : result.ticketsSold;

  return (
    <>
      {result.image ? (
        <img
          src={result.image}
          alt={result.title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-muted/30 bg-[radial-gradient(ellipse_at_top_right,var(--color-muted-foreground)/12%,transparent_65%)]"
        />
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/70 via-black/35 to-transparent"
      />
      <span className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 sm:p-5">
        <span className="social-results-insight-title rounded-md bg-black/45 px-2 py-1 font-display text-xs font-bold uppercase tracking-tight text-white shadow-sm backdrop-blur-sm sm:text-sm">
          {result.title}
        </span>
        {change != null && Number.isFinite(change) && (
          <span className="social-results-insight-badge inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/30 bg-black/55 px-2.5 py-1.5 text-[9px] font-bold text-white shadow-sm backdrop-blur-sm sm:text-[10px]">
            <TrendingUp aria-hidden="true" className="h-3 w-3" />
            {isAccount
              ? `${change > 0 ? "+" : ""}${change.toFixed(1)}%`
              : `${formatNumber(change)} tiket terjual`}
          </span>
        )}
      </span>
    </>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="social-results-metric-card min-w-0 rounded-2xl border border-muted/30 bg-background/40 p-4">
      <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <p className="mt-2 break-words font-display text-lg font-bold tracking-tight sm:text-xl">{value}</p>
    </div>
  );
}

export default function SocialResults() {
  const shouldReduceMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState(socialResults[0]?.id ?? "");
  const [selectedMetric, setSelectedMetric] = useState<ChartMetric>("views");
  const selectedResult = socialResults.find((result) => result.id === selectedId) ?? socialResults[0];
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
  const chartData = selectedResult && activeMetricOptions.length > 0
    ? getChartData(selectedResult, chartMetric)
    : [];
  const reveal = shouldReduceMotion ? false : { opacity: 0, y: 24 };
  const revealIn = shouldReduceMotion ? {} : { opacity: 1, y: 0 };

  return (
    <section id="social-results" className="social-results-section px-6 md:px-12 py-24 border-t border-muted">
      <div className="social-results-heading mb-12">
        <span className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground block mb-4">
          Content Performance
        </span>
        <h2 className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tighter">Result</h2>
      </div>

      {selectedResult ? (
        <div className="social-results-layout grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <motion.div
            initial={reveal}
            whileInView={revealIn}
            viewport={{ once: true, margin: "0px 0px -80px 0px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="social-results-grid grid grid-cols-1 gap-4 p-1 sm:grid-cols-2"
            aria-label="Social media content"
          >
            {socialResults.map((result) => {
              const isSelected = result.id === selectedResult.id;
              const aspectClass = {
                landscape: "aspect-video",
                feed: "aspect-[4/5]",
                reels: "aspect-[9/16]",
              }[result.aspect];

              return (
                <article
                  key={result.id}
                  data-layout={
                    isAccountInsight(result)
                      ? "account"
                      : isCampaignInsight(result)
                        ? "campaign"
                        : result.type
                  }
                  className={`group relative isolate w-full overflow-hidden rounded-2xl border bg-muted/20 shadow-xl transition-[border-color,box-shadow] duration-300 ${
                    isSelected
                      ? "border-primary/70 shadow-[inset_0_0_0_2px_var(--color-primary)]"
                      : "border-muted/30"
                  } motion-reduce:transition-none`}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`Select ${result.title ?? (isContent(result) ? `Instagram ${result.type}` : result.id)} to view its analytics`}
                    onClick={() => setSelectedId(result.id)}
                    onMouseEnter={() => setSelectedId(result.id)}
                    onFocus={() => setSelectedId(result.id)}
                    className={`social-results-card-button relative block w-full overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${aspectClass}`}
                  >
                    {isContent(result) ? (
                      <>
                        <img
                          src={result.thumbnail}
                          alt={
                            result.title ??
                            (result.type === "reels" ? "Instagram Reels video thumbnail" : "Instagram feed design preview")
                          }
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                        />
                        {result.type === "reels" && (
                          <span
                            aria-hidden="true"
                            className="social-results-play absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/50 bg-black/50 text-white shadow-lg backdrop-blur-sm"
                          >
                            <Play className="ml-0.5 h-3 w-3 fill-current" />
                          </span>
                        )}
                        <span
                          aria-hidden="true"
                          className={`social-results-overlay pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black via-black/80 to-transparent p-4 pb-12 text-left text-white transition-[opacity,transform] duration-300 ease-out ${
                            isSelected
                              ? "translate-y-0 opacity-100"
                              : "translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100"
                          } motion-reduce:transform-none motion-reduce:transition-none`}
                        >
                          {result.title && (
                            <span className="mb-1 line-clamp-1 font-display text-[clamp(0.65rem,1.2cqi,0.875rem)] font-bold uppercase tracking-tight">
                              {result.title}
                            </span>
                          )}
                          {result.description && (
                            <span className="line-clamp-2 text-[clamp(0.6rem,1cqi,0.75rem)] leading-relaxed text-white/90">
                              {result.description}
                            </span>
                          )}
                          {(isAvailableMetric(result.metrics.likes) || isAvailableMetric(result.metrics.views)) && (
                            <span className="mt-2 flex items-center gap-3 text-[clamp(0.6rem,1cqi,0.75rem)] font-medium text-white/95">
                              {isAvailableMetric(result.metrics.likes) && (
                                <span className="inline-flex items-center gap-1.5">
                                  <Heart aria-hidden="true" className="h-[clamp(0.65rem,1cqi,0.875rem)] w-[clamp(0.65rem,1cqi,0.875rem)]" />
                                  {formatNumber(result.metrics.likes)}
                                </span>
                              )}
                              {isAvailableMetric(result.metrics.views) && (
                                <span className="inline-flex items-center gap-1.5">
                                  <Eye aria-hidden="true" className="h-[clamp(0.65rem,1cqi,0.875rem)] w-[clamp(0.65rem,1cqi,0.875rem)]" />
                                  {formatNumber(result.metrics.views)}
                                </span>
                              )}
                            </span>
                          )}
                        </span>
                      </>
                    ) : (
                      <InsightCard result={result} />
                    )}
                  </button>

                  {isContent(result) && result.instagramUrl && (
                    <a
                      href={result.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Lihat ${result.title ?? (result.type === "reels" ? "Instagram Reel" : "Instagram Feed")} di Instagram (opens in a new tab)`}
                      onClick={(event) => event.stopPropagation()}
                      className={`social-results-instagram absolute bottom-3 right-3 inline-flex translate-y-2 items-center gap-1 rounded-full border border-white/30 bg-black/80 px-2.5 py-1.5 text-[clamp(0.5rem,0.85cqi,0.625rem)] font-bold uppercase tracking-[0.1em] text-white opacity-0 shadow-lg backdrop-blur-sm transition-[opacity,transform,background-color] duration-300 hover:bg-black focus-visible:translate-y-0 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 ${
                        isSelected ? "translate-y-0 opacity-100" : ""
                      } motion-reduce:transform-none motion-reduce:transition-none`}
                    >
                      Lihat di Instagram
                      <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                    </a>
                  )}

                  {isInsight(result) && result.instagramUrl && (
                    <a
                      href={result.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Lihat ${result.title} di Instagram (opens in a new tab)`}
                      onClick={(event) => event.stopPropagation()}
                      className="absolute bottom-3 right-3 inline-flex translate-y-2 items-center gap-1.5 rounded-full border border-white/30 bg-black/70 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.1em] text-white opacity-0 shadow-lg transition-[opacity,transform] duration-300 hover:bg-black focus-visible:translate-y-0 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:transform-none motion-reduce:transition-none"
                    >
                      Lihat di Instagram
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </a>
                  )}
                </article>
              );
            })}
          </motion.div>

          <motion.div
            key={selectedResult.id}
            initial={reveal}
            whileInView={revealIn}
            viewport={{ once: true, margin: "0px 0px -80px 0px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="social-results-analytics min-w-0 rounded-3xl border border-muted/30 bg-muted/10 p-5 sm:p-7"
            aria-live="polite"
          >
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-muted-foreground">
                  Performance overview
                </span>
                <h3 className="mt-2 font-display text-xl font-bold uppercase tracking-tight">
                  {selectedResult.title ?? (selectedResult.type === "reels" ? "Instagram Reel" : "Instagram Feed")}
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

            <div className="social-results-metrics mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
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

            <div className="social-results-chart h-[280px] w-full" aria-label={`${chartMetric} over time`}>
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
