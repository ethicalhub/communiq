export const siteConfig = {
  name: "Communiq",
  tagline: "Where events become lasting communities",
  description:
    "Communiq is an AI-powered post-event relationship and knowledge platform. Discover people, preserve knowledge, and stay connected long after the event ends.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ogImage: "/og.png",
  links: {
    twitter: "https://twitter.com/communiq",
    github: "https://github.com/communiq",
  },
} as const;

export type SiteConfig = typeof siteConfig;
