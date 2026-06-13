import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const db = new PrismaClient({ adapter });

const interests = [
  // AI & Machine Learning
  { name: "Artificial Intelligence", slug: "ai", category: "AI & Machine Learning" },
  { name: "Machine Learning", slug: "machine-learning", category: "AI & Machine Learning" },
  { name: "Large Language Models", slug: "llms", category: "AI & Machine Learning" },
  { name: "Generative AI", slug: "generative-ai", category: "AI & Machine Learning" },
  { name: "AI Product Strategy", slug: "ai-product-strategy", category: "AI & Machine Learning" },
  { name: "MLOps", slug: "mlops", category: "AI & Machine Learning" },
  { name: "Computer Vision", slug: "computer-vision", category: "AI & Machine Learning" },
  { name: "NLP", slug: "nlp", category: "AI & Machine Learning" },

  // Product
  { name: "Product Management", slug: "product-management", category: "Product" },
  { name: "Product-led Growth", slug: "product-led-growth", category: "Product" },
  { name: "Product Strategy", slug: "product-strategy", category: "Product" },
  { name: "User Research", slug: "user-research", category: "Product" },
  { name: "Product Analytics", slug: "product-analytics", category: "Product" },
  { name: "Go-to-Market", slug: "go-to-market", category: "Product" },

  // Engineering
  { name: "Full-stack Development", slug: "fullstack", category: "Engineering" },
  { name: "Backend Engineering", slug: "backend", category: "Engineering" },
  { name: "Frontend Engineering", slug: "frontend", category: "Engineering" },
  { name: "Systems Design", slug: "systems-design", category: "Engineering" },
  { name: "DevOps & Platform", slug: "devops", category: "Engineering" },
  { name: "Open Source", slug: "open-source", category: "Engineering" },
  { name: "API Design", slug: "api-design", category: "Engineering" },
  { name: "TypeScript", slug: "typescript", category: "Engineering" },

  // Design
  { name: "UX Design", slug: "ux-design", category: "Design" },
  { name: "Product Design", slug: "product-design", category: "Design" },
  { name: "Design Systems", slug: "design-systems", category: "Design" },
  { name: "Motion Design", slug: "motion-design", category: "Design" },
  { name: "Accessibility", slug: "accessibility", category: "Design" },

  // Business
  { name: "Startups", slug: "startups", category: "Business" },
  { name: "Venture Capital", slug: "venture-capital", category: "Business" },
  { name: "B2B SaaS", slug: "b2b-saas", category: "Business" },
  { name: "Growth", slug: "growth", category: "Business" },
  { name: "Sales", slug: "sales", category: "Business" },
  { name: "Marketing", slug: "marketing", category: "Business" },
  { name: "Leadership", slug: "leadership", category: "Business" },
  { name: "Operations", slug: "operations", category: "Business" },

  // Data
  { name: "Data Engineering", slug: "data-engineering", category: "Data" },
  { name: "Data Science", slug: "data-science", category: "Data" },
  { name: "Analytics", slug: "analytics", category: "Data" },
  { name: "Data Visualization", slug: "data-viz", category: "Data" },

  // Community & People
  { name: "Community Building", slug: "community-building", category: "Community & People" },
  { name: "Developer Relations", slug: "devrel", category: "Community & People" },
  { name: "Content Creation", slug: "content-creation", category: "Community & People" },
  { name: "Public Speaking", slug: "public-speaking", category: "Community & People" },

  // Security
  { name: "Cybersecurity", slug: "cybersecurity", category: "Security" },
  { name: "Privacy & Compliance", slug: "privacy", category: "Security" },

  // Web3 / Emerging
  { name: "Web3", slug: "web3", category: "Emerging Tech" },
  { name: "Blockchain", slug: "blockchain", category: "Emerging Tech" },
  { name: "AR / VR", slug: "ar-vr", category: "Emerging Tech" },
];

async function main() {
  console.log(`Seeding ${interests.length} interests...`);

  await db.interest.createMany({
    data: interests,
    skipDuplicates: true,
  });

  const count = await db.interest.count();
  console.log(`✓ ${count} interests in database`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
