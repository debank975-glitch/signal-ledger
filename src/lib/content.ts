export const categories = [
  { slug: "ai", name: "AI & Machine Learning" },
  { slug: "generative-ai", name: "Generative AI" },
  { slug: "big-tech", name: "Big Tech" },
  { slug: "startups", name: "Startups & Funding" },
  { slug: "cybersecurity", name: "Cybersecurity" },
  { slug: "robotics", name: "Robotics & Hardware" },
  { slug: "gadgets", name: "Gadgets & Reviews" },
  { slug: "space", name: "Space & Science" },
  { slug: "policy", name: "Policy & Regulation" },
  { slug: "africa-tech", name: "Africa Tech" },
] as const;

export type StoryLabel =
  | "BREAKING"
  | "ANALYSIS"
  | "OPINION"
  | "RESEARCH"
  | "PRESS RELEASE"
  | "EXPLAINER"
  | "DEMO";

export type Story = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  label: StoryLabel;
  sourceName: string | null;
  sourceUrl: string | null;
  author: string | null;
  publishedAt: string | null;
  updatedAt: string | null;
  imageUrl: string | null;
  imageCredit: string | null;
  demo: boolean;
};

export const demoStories: Story[] = [
  {
    id: "demo-01",
    slug: "demo-ai-research",
    title: "DEMO: What researchers measure when evaluating an AI model",
    summary:
      "A sample explainer layout showing how a complex research topic could be presented. This is placeholder copy, not a report about real research.",
    category: "AI & Machine Learning",
    label: "DEMO",
    sourceName: null,
    sourceUrl: null,
    author: null,
    publishedAt: null,
    updatedAt: null,
    imageUrl: null,
    imageCredit: null,
    demo: true,
  },
  {
    id: "demo-02",
    slug: "demo-data-centres",
    title: "DEMO: The questions communities ask about new data centres",
    summary:
      "A sample story card for coverage of infrastructure, energy use, and local planning. No real project or community is described.",
    category: "Big Tech",
    label: "DEMO",
    sourceName: null,
    sourceUrl: null,
    author: null,
    publishedAt: null,
    updatedAt: null,
    imageUrl: null,
    imageCredit: null,
    demo: true,
  },
  {
    id: "demo-03",
    slug: "demo-cybersecurity",
    title: "DEMO: A practical guide to reading a software security notice",
    summary:
      "A placeholder explainer illustrating how security coverage may define technical terms and link readers to primary advisories.",
    category: "Cybersecurity",
    label: "DEMO",
    sourceName: null,
    sourceUrl: null,
    author: null,
    publishedAt: null,
    updatedAt: null,
    imageUrl: null,
    imageCredit: null,
    demo: true,
  },
  {
    id: "demo-04",
    slug: "demo-africa-tech",
    title: "DEMO: Building a clearer picture of Africa's technology ecosystem",
    summary:
      "A sample layout for regional technology reporting. It does not describe a real company, launch, or investment.",
    category: "Africa Tech",
    label: "DEMO",
    sourceName: null,
    sourceUrl: null,
    author: null,
    publishedAt: null,
    updatedAt: null,
    imageUrl: null,
    imageCredit: null,
    demo: true,
  },
  {
    id: "demo-05",
    slug: "demo-robotics",
    title: "DEMO: How to compare claims about a new robot",
    summary:
      "A placeholder for an evidence-focused product story, with space for independent testing and a link to the original announcement.",
    category: "Robotics & Hardware",
    label: "DEMO",
    sourceName: null,
    sourceUrl: null,
    author: null,
    publishedAt: null,
    updatedAt: null,
    imageUrl: null,
    imageCredit: null,
    demo: true,
  },
  {
    id: "demo-06",
    slug: "demo-policy",
    title: "DEMO: What a technology regulation proposal would need to explain",
    summary:
      "A sample policy explainer card. No real law, regulator, or proposal is being reported here.",
    category: "Policy & Regulation",
    label: "DEMO",
    sourceName: null,
    sourceUrl: null,
    author: null,
    publishedAt: null,
    updatedAt: null,
    imageUrl: null,
    imageCredit: null,
    demo: true,
  },
];

export function getStory(slug: string): Story | undefined {
  return demoStories.find((story) => story.slug === slug);
}

export function getCategory(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function formatLocalTime(value: string | null): string {
  if (!value) return "Demo timestamp";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Time unavailable";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
