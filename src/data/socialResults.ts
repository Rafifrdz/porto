export type SocialMetric = "views" | "reach" | "likes" | "comments" | "shares" | "saves";
export type AccountMetric = "followers" | "reach" | "profileVisits";
export type CampaignMetric = "reach" | "ticketsSold";

export type SocialTimelinePoint = {
  /** Day or week label shown on the chart's horizontal axis. */
  label: string;
  /** Views recorded at this point in the timeline. */
  views?: number | null;
  /** Reach recorded at this point in the timeline. */
  reach?: number | null;
  /** Likes recorded at this point in the timeline. */
  likes?: number | null;
  /** Comments recorded at this point in the timeline. */
  comments?: number | null;
  /** Shares recorded at this point in the timeline. */
  shares?: number | null;
  /** Saves recorded at this point in the timeline. */
  saves?: number | null;
  /** Account followers at this point in the timeline. */
  followers?: number | null;
  /** Account profile visits at this point in the timeline. */
  profileVisits?: number | null;
  /** Optional exact date for campaign reach data. */
  date?: string | null;
};

export type AccountTimelinePoint = {
  /** Week or month label shown on the account chart. */
  label: string;
  /** Followers at this point in the reporting period. */
  followers?: number | null;
  /** Account reach at this point in the reporting period. */
  reach?: number | null;
  /** Profile visits at this point in the reporting period. */
  profileVisits?: number | null;
};

export type CampaignTimelinePoint = {
  /** Day label shown on the campaign chart. */
  label: string;
  /** Reach recorded on this day of the campaign. */
  reach?: number | null;
  /** Estimated tickets sold by this day of the campaign. */
  ticketsSold?: number | null;
  /** Optional date associated with this day, in YYYY-MM-DD format. */
  date?: string | null;
};

export type SocialContentBase = {
  /** Unique identifier used to select this result. */
  id: string;
  /** Content format used to select the correct visual and analytics. */
  type: "reels" | "feed";
  /** Content title; null hides the title in the card overlay. */
  title: string | null;
  /** Brand or client name, if applicable. */
  client?: string | null;
  /** Social platform where the content was published. */
  platform: string;
  /** Publication date in YYYY-MM-DD format; null when unknown. */
  date: string | null;
  /** Local or remote thumbnail URL supplied by the portfolio owner. */
  thumbnail: string;
  /** Card thumbnail shape with a fixed aspect ratio. */
  aspect: "landscape" | "feed" | "reels";
  /** Original social post URL opened by the Instagram link. */
  instagramUrl: string;
  /** Short summary; null hides the description in the card overlay. */
  description: string | null;
  /** Summary metrics for the published content; unavailable values are null. */
  metrics: {
    /** Total video views. */
    views: number | null;
    /** Unique accounts reached. */
    reach: number | null;
    /** Likes received. */
    likes: number | null;
    /** Comments received. */
    comments: number | null;
    /** Shares received. */
    shares: number | null;
    /** Saves received. */
    saves: number | null;
  };
  /** Engagement percentage; when omitted, it is calculated using views. */
  engagementRate?: number | null;
  /** Per-day or per-week values used by the content chart. */
  timeline: SocialTimelinePoint[];
};

export type AccountInsight = {
  /** Unique identifier used to select the account overview. */
  id: string;
  /** Insight category; determines the account metric panel. */
  type: "insight";
  /** Account analytics insight discriminator. */
  kind: "account";
  /** Card shape; account insights are landscape. */
  aspect: "landscape";
  /** Optional local image path shown as the account screenshot; empty uses a neutral placeholder. */
  image?: string;
  /** Optional social post URL; the insight card has no Instagram link when omitted. */
  instagramUrl?: string;
  /** Heading shown on the insight card and analytics panel. */
  title: string;
  /** Account handle, when available. */
  handle?: string | null;
  /** Account or company display name, when available. */
  accountName?: string | null;
  /** Reporting period shown on the account card and panel. */
  period: string;
  /** Short explanation of the account reporting period. */
  summary: string;
  /** Approximate follower count at the start of the reporting period. */
  followersStart?: number | null;
  /** Current follower count; displayed as total followers. */
  followersNow?: number | null;
  /** Account summary metrics; unavailable values are null. */
  metrics: {
    /** Net follower growth; calculated from followersNow and followersStart when null. */
    netGrowth?: number | null;
    /** Follower growth percentage; calculated when null. */
    growthPct?: number | null;
    /** Profile visits during the reporting period. */
    profileVisits?: number | null;
    /** Unique accounts reached during the reporting period. */
    reach?: number | null;
  };
  /** Weekly or monthly account metrics used by the chart and sparkline. */
  timeline: AccountTimelinePoint[];
};

export type CampaignInsight = {
  /** Unique identifier used to select the campaign insight. */
  id: string;
  /** Insight category; determines the campaign metric panel. */
  type: "insight";
  /** Campaign analytics insight discriminator. */
  kind: "campaign";
  /** Card shape; campaign insights are landscape. */
  aspect: "landscape";
  /** Optional local image path shown as the campaign design; empty uses a neutral placeholder. */
  image?: string;
  /** Optional social post URL; the insight card has no Instagram link when omitted. */
  instagramUrl?: string;
  /** Heading shown on the insight card and analytics panel. */
  title: string;
  /** Campaign name, if different from its title. */
  campaignName?: string | null;
  /** Campaign launch date in YYYY-MM-DD format. */
  startDate?: string | null;
  /** Campaign end date in YYYY-MM-DD format. */
  endDate?: string | null;
  /** Short explanation shown on the card and analytics panel. */
  summary: string;
  /** Number of tickets attributed to this campaign. */
  ticketsSold?: number | null;
  /** Campaign summary metrics; omitted values are hidden from the panel. */
  metrics: {
    /** Unique accounts reached by the campaign. */
    reach: number | null;
    /** Total campaign impressions. */
    impressions: number | null;
    /** Average impressions per reached account. */
    frequency: number | null;
    /** Clicks on the campaign link. */
    linkClicks: number | null;
    /** Cost for each reached account, when available. */
    costPerReach: number | null;
  };
  /** Organic and paid reach values; the chart is hidden when omitted. */
  reachSplit?: {
    /** Accounts reached organically. */
    organic?: number | null;
    /** Accounts reached through paid promotion. */
    paid?: number | null;
  } | null;
  /** Daily campaign reach used by the chart and sparkline. */
  timeline: CampaignTimelinePoint[];
};

export type SocialResult = SocialContentBase | AccountInsight | CampaignInsight;

export const socialResults: SocialResult[] = [
  {
    id: "account-overview",
    type: "insight",
    kind: "account",
    aspect: "landscape",
    image: "/images/social/account-followers.png",
    title: "Account Overview",
    handle: "@juragan99trans",
    accountName: "P.O. Juragan 99 Trans",
    period: "Juni 2026 - sekarang",
    summary: "Pertumbuhan followers selama periode kerja.",
    followersStart: 310000,
    followersNow: 342000,
    metrics: {
      netGrowth: null,
      growthPct: null,
      profileVisits: null,
      reach: null,
    },
    timeline: [
      { label: "1 Jun", followers: 310000 },
      { label: "15 Jun", followers: 311900 },
      { label: "1 Jul", followers: 314600 },
      { label: "15 Jul", followers: 317800 },
      { label: "1 Agu", followers: 321100 },
      { label: "15 Agu", followers: 325000 },
      { label: "1 Sep", followers: 329200 },
      { label: "15 Sep", followers: 334000 },
      { label: "1 Okt", followers: 339100 },
      { label: "Sekarang", followers: 342000 },
    ],
  },
  {
    id: "campaign-promo",
    type: "insight",
    kind: "campaign",
    aspect: "landscape",
    image: "/images/social/campaign-design.png",
    title: "Campaign Promo",
    campaignName: "Promo Tiket",
    startDate: null,
    endDate: null,
    summary: "Hasil reach campaign promo.",
    ticketsSold: 458,
    metrics: {
      reach: null,
      impressions: null,
      frequency: null,
      linkClicks: null,
      costPerReach: null,
    },
    reachSplit: null,
    timeline: [
      { label: "Hari 1", ticketsSold: 38 },
      { label: "Hari 2", ticketsSold: 91 },
      { label: "Hari 3", ticketsSold: 157 },
      { label: "Hari 4", ticketsSold: 226 },
      { label: "Hari 5", ticketsSold: 308 },
      { label: "Hari 6", ticketsSold: 389 },
      { label: "Hari 7", ticketsSold: 458 },
    ],
  },
  {
    id: "reel-1",
    type: "reels",
    aspect: "reels",
    title: null,
    client: null,
    platform: "Instagram",
    date: null,
    thumbnail: "/images/social/reel-1.jpg",
    instagramUrl: "https://www.instagram.com/reel/DdquitQpXNe/",
    description: null,
    metrics: {
      views: 1900000,
      reach: null,
      likes: 41200,
      comments: 825,
      shares: 7487,
      saves: 18600,
    },
    timeline: [
      { label: "Hari 1", views: 180000, likes: 4200, comments: 80, shares: 700, saves: 1500 },
      { label: "Hari 2", views: 570000, likes: 12500, comments: 230, shares: 2100, saves: 5400 },
      { label: "Hari 3", views: 1120000, likes: 24500, comments: 480, shares: 4300, saves: 10800 },
      { label: "Hari 7", views: 1900000, likes: 41200, comments: 825, shares: 7487, saves: 18600 },
    ],
  },
  {
    id: "feed-1",
    type: "feed",
    aspect: "feed",
    title: null,
    client: null,
    platform: "Instagram",
    date: null,
    thumbnail: "/images/social/feed-1.jpg",
    instagramUrl: "https://www.instagram.com/reel/DdskMbSpxfd/",
    description: null,
    metrics: {
      views: 275000,
      reach: null,
      likes: 6454,
      comments: 127,
      shares: 698,
      saves: 400,
    },
    timeline: [
      { label: "Hari 1", views: 40000, likes: 900, comments: 20, shares: 80, saves: 70 },
      { label: "Hari 2", views: 105000, likes: 2480, comments: 49, shares: 240, saves: 155 },
      { label: "Hari 3", views: 185000, likes: 4380, comments: 86, shares: 470, saves: 280 },
      { label: "Hari 7", views: 275000, likes: 6454, comments: 127, shares: 698, saves: 400 },
    ],
  },
];
