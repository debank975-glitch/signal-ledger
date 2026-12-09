export type SourceTier = 1 | 2 | 3 | 4;
export type FeedStatus =
  | "verified-pending-terms"
  | "ready"
  | "not-verified"
  | "not-applicable";

export type SourceConfig = {
  slug: string;
  name: string;
  tier: SourceTier;
  badge: "Approved outlet" | "Coverage context" | "Primary source";
  feedUrl: string | null;
  articleHosts?: string[];
  feedStatus: FeedStatus;
  ingestionEnabled: boolean;
};

const approvedSources: SourceConfig[] = [
  {
    slug: "bbc-technology",
    name: "BBC News (Technology)",
    tier: 1,
    badge: "Approved outlet",
    feedUrl: "https://feeds.bbci.co.uk/news/technology/rss.xml",
    articleHosts: ["bbc.co.uk", "www.bbc.co.uk"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  { slug: "cnn-tech", name: "CNN (Tech)", tier: 1, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "reuters", name: "Reuters", tier: 1, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "associated-press", name: "Associated Press", tier: 1, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  {
    slug: "guardian-technology",
    name: "The Guardian (Technology)",
    tier: 1,
    badge: "Approved outlet",
    feedUrl: "https://www.theguardian.com/uk/technology/rss",
    articleHosts: ["www.theguardian.com"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  { slug: "financial-times", name: "Financial Times", tier: 1, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "bloomberg", name: "Bloomberg", tier: 1, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  {
    slug: "new-york-times-technology",
    name: "The New York Times (Technology)",
    tier: 1,
    badge: "Approved outlet",
    feedUrl: "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml",
    articleHosts: ["www.nytimes.com"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  { slug: "washington-post-tech", name: "The Washington Post (Tech)", tier: 1, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "al-jazeera-tech", name: "Al Jazeera (Science and Tech)", tier: 1, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  {
    slug: "npr",
    name: "NPR (Technology)",
    tier: 1,
    badge: "Approved outlet",
    feedUrl: "https://feeds.npr.org/1019/rss.xml",
    articleHosts: ["www.npr.org"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  {
    slug: "the-verge",
    name: "The Verge",
    tier: 2,
    badge: "Approved outlet",
    feedUrl: "https://www.theverge.com/rss/index.xml",
    articleHosts: ["www.theverge.com"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  {
    slug: "wired",
    name: "WIRED",
    tier: 2,
    badge: "Approved outlet",
    feedUrl: "https://www.wired.com/feed/rss",
    articleHosts: ["www.wired.com"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  {
    slug: "techcrunch",
    name: "TechCrunch",
    tier: 2,
    badge: "Approved outlet",
    feedUrl: "https://techcrunch.com/feed/",
    articleHosts: ["techcrunch.com", "www.techcrunch.com"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  {
    slug: "ars-technica",
    name: "Ars Technica",
    tier: 2,
    badge: "Approved outlet",
    feedUrl: "https://feeds.arstechnica.com/arstechnica/index",
    articleHosts: ["arstechnica.com", "www.arstechnica.com"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  {
    slug: "mit-technology-review",
    name: "MIT Technology Review",
    tier: 2,
    badge: "Approved outlet",
    feedUrl: "https://www.technologyreview.com/feed/",
    articleHosts: ["www.technologyreview.com"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  { slug: "venturebeat", name: "VentureBeat", tier: 2, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "zdnet", name: "ZDNet", tier: 2, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  {
    slug: "cnet",
    name: "CNET",
    tier: 2,
    badge: "Approved outlet",
    feedUrl: "https://www.cnet.com/rss/news/",
    articleHosts: ["www.cnet.com"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  {
    slug: "engadget",
    name: "Engadget",
    tier: 2,
    badge: "Approved outlet",
    feedUrl: "https://www.engadget.com/feed/",
    articleHosts: ["www.engadget.com"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  { slug: "the-register", name: "The Register", tier: 2, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "ieee-spectrum", name: "IEEE Spectrum", tier: 2, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "toms-hardware", name: "Tom's Hardware", tier: 2, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  {
    slug: "rest-of-world",
    name: "Rest of World",
    tier: 2,
    badge: "Approved outlet",
    feedUrl: "https://restofworld.org/feed/latest/",
    articleHosts: ["restofworld.org", "www.restofworld.org"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  { slug: "the-information", name: "The Information", tier: 2, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "axios-tech-ai", name: "Axios (Tech/AI)", tier: 2, badge: "Approved outlet", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "ground-news", name: "Ground News (coverage context)", tier: 3, badge: "Coverage context", feedUrl: null, feedStatus: "not-applicable", ingestionEnabled: false },
  {
    slug: "openai-news",
    name: "OpenAI News",
    tier: 4,
    badge: "Primary source",
    feedUrl: "https://openai.com/news/rss.xml",
    articleHosts: ["openai.com", "www.openai.com"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  { slug: "google-deepmind", name: "Google / DeepMind", tier: 4, badge: "Primary source", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "microsoft", name: "Microsoft", tier: 4, badge: "Primary source", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "meta", name: "Meta", tier: 4, badge: "Primary source", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "anthropic", name: "Anthropic", tier: 4, badge: "Primary source", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "apple", name: "Apple", tier: 4, badge: "Primary source", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "nvidia", name: "NVIDIA", tier: 4, badge: "Primary source", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "amazon", name: "Amazon", tier: 4, badge: "Primary source", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  {
    slug: "mistral",
    name: "Mistral News",
    tier: 4,
    badge: "Primary source",
    feedUrl: "https://mistral.ai/news/rss",
    articleHosts: ["mistral.ai", "www.mistral.ai"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  {
    slug: "arxiv-cs-ai",
    name: "arXiv (cs.AI)",
    tier: 4,
    badge: "Primary source",
    feedUrl: "https://rss.arxiv.org/rss/cs.AI",
    articleHosts: ["arxiv.org", "www.arxiv.org"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  { slug: "peer-reviewed-journals", name: "Peer-reviewed journals (per-publication review)", tier: 4, badge: "Primary source", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  {
    slug: "eu-regulators",
    name: "European Commission · Shaping Europe’s Digital Future",
    tier: 4,
    badge: "Primary source",
    feedUrl: "https://digital-strategy.ec.europa.eu/en/rss.xml",
    articleHosts: ["digital-strategy.ec.europa.eu"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  { slug: "us-regulators", name: "US government and regulators", tier: 4, badge: "Primary source", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  {
    slug: "uk-regulators",
    name: "UK Department for Science, Innovation and Technology",
    tier: 4,
    badge: "Primary source",
    feedUrl: "https://www.gov.uk/government/organisations/department-for-science-innovation-and-technology.atom",
    articleHosts: ["www.gov.uk"],
    feedStatus: "verified-pending-terms",
    ingestionEnabled: false,
  },
  { slug: "ghana-regulators", name: "Ghanaian regulators", tier: 4, badge: "Primary source", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
  { slug: "african-regulators", name: "African regulators", tier: 4, badge: "Primary source", feedUrl: null, feedStatus: "not-verified", ingestionEnabled: false },
];

export { approvedSources };

export const sourceTiers = [
  { id: 1, title: "Tier 1 · General and global news" },
  { id: 2, title: "Tier 2 · Dedicated technology outlets" },
  { id: 3, title: "Tier 3 · Coverage context" },
  { id: 4, title: "Tier 4 · Primary sources" },
] as const;

export const enabledFeeds = approvedSources.filter(
  (source) =>
    source.feedUrl !== null &&
    source.feedStatus === "ready" &&
    source.ingestionEnabled,
);
