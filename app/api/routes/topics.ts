import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { topics, appSettings } from "@db/schema";
import { eq, desc } from "drizzle-orm";
import { generateWithGemini } from "../lib/gemini";

const FALLBACK_TOPICS = [
  {
    title: "Supreme Court Orders ₹50 Lakh Compensation for 12-Year Delay in Flat Delivery",
    category: "Supreme Court",
    brief: "In a landmark ruling, the Supreme Court upheld compensation for homebuyers who waited over a decade for possession. The court emphasized that RERA's provisions must be strictly enforced to protect buyer interests.",
    sources: ["LiveLaw", "Bar & Bench"],
    isHot: true,
    isNew: true,
  },
  {
    title: "HYDRA's New Land Survey: What It Means for Property Owners in Hyderabad",
    category: "HYDRA",
    brief: "The Hyderabad Disaster Response and Asset Protection Agency has launched a comprehensive land survey affecting thousands of properties. Property owners need to verify their documents immediately.",
    sources: ["Times of India"],
    isHot: true,
    isNew: true,
  },
  {
    title: "RERA Telangana's New Amendment: Builders Must Now Share Project Updates Weekly",
    category: "RERA",
    brief: "The Telangana RERA Authority has introduced a new amendment requiring builders to provide weekly project updates instead of quarterly ones, significantly increasing transparency for homebuyers.",
    sources: ["RERA Telangana"],
    isHot: true,
    isNew: true,
  },
  {
    title: "Waqf Board Land Disputes: High Court Clarifies Rights of Property Owners",
    category: "Waqf",
    brief: "The Telangana High Court has issued important clarifications on Waqf Board land disputes, protecting the rights of legitimate property owners while ensuring proper documentation.",
    sources: ["LiveLaw"],
    isHot: false,
    isNew: true,
  },
  {
    title: "7 Rights Every Homebuyer Must Know Under RERA Section 11-18",
    category: "RERA",
    brief: "Sections 11-18 of the RERA Act outline crucial rights for homebuyers including timely possession, quality construction, and compensation for delays. Understanding these rights can save lakhs.",
    sources: ["Indian Kanoon"],
    isHot: false,
    isNew: true,
  },
  {
    title: "Builder Fails to Deliver Project: RERA Orders Full Refund Plus 10% Interest",
    category: "RERA",
    brief: "In a significant order, the Telangana RERA Authority directed a prominent builder to refund the entire amount collected from homebuyers along with 10% interest for failure to deliver the project.",
    sources: ["RERA Telangana", "LiveLaw"],
    isHot: true,
    isNew: true,
  },
  {
    title: "New Registration Rules: What Changed in Telangana RERA After March 2025 Amendment",
    category: "Amendments",
    brief: "The Government of Telangana amended Rule 23 of the Telangana Real Estate Rules through G.O.Ms.No.60 dated March 4, 2025. Here's everything builders and buyers need to know about the changes.",
    sources: ["RERA Telangana"],
    isHot: false,
    isNew: true,
  },
  {
    title: "Homebuyers Win Major Victory: Court Says Registration Under RERA is Mandatory for All Ongoing Projects",
    category: "Land Disputes",
    brief: "A recent High Court judgment clarified that all ongoing real estate projects must be registered under RERA, regardless of when they were launched. This affects hundreds of projects across Telangana.",
    sources: ["Bar & Bench"],
    isHot: true,
    isNew: true,
  },
];

export const topicsRouter = createRouter({
  discover: publicQuery
    .input(
      z
        .object({
          query: z.string().optional(),
          category: z.string().optional(),
        })
        .optional()
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const settings = await db.select().from(appSettings).limit(1);
      const apiKey = settings[0]?.geminiApiKey;

      let discoveredTopics: Array<{
        title: string;
        category: string;
        brief: string;
        sources: string[];
        isHot: boolean;
        isNew: boolean;
      }> = [];

      if (apiKey) {
        try {
          const prompt = `You are a legal news analyst specializing in Indian real estate law.

Identify the 8 most trending/hottest legal topics from the past 7 days that would make compelling article subjects. Focus on:
- Latest RERA judgments from Telangana or Supreme Court
- HYDRA (Hyderabad Disaster Response and Asset Protection Agency) actions
- Waqf Board land disputes
- Homebuyer compensation cases
- New amendments or circulars
- Landmark judgments affecting real estate
${input?.query ? `\nUser is specifically interested in: ${input.query}` : ""}

For each topic, provide:
1. title: A HOOK-STYLE headline (attention-grabbing, curiosity-inducing)
2. category: One of [RERA, HYDRA, Waqf, Land Disputes, Supreme Court, Amendments]
3. brief: 2-3 sentences explaining why it's trending
4. sources: Array of likely source names (LiveLaw, Bar & Bench, Times of India, etc.)
5. isHot: true if highly trending

Return ONLY a JSON array. No markdown, no explanation.`;

          const response = await generateWithGemini(
            apiKey,
            settings[0]?.selectedModel || "gemini-2.5-flash",
            prompt
          );

          if (response) {
            const cleaned = response
              .replace(/```json/gi, "")
              .replace(/```/g, "")
              .trim();
            const parsed = JSON.parse(cleaned);
            if (Array.isArray(parsed) && parsed.length > 0) {
              discoveredTopics = parsed.map((t: Record<string, unknown>) => ({
                title: String(t.title || ""),
                category: String(t.category || "Other"),
                brief: String(t.brief || ""),
                sources: Array.isArray(t.sources)
                  ? t.sources.map(String)
                  : [],
                isHot: Boolean(t.isHot ?? false),
                isNew: true,
              }));
            }
          }
        } catch {
          // Fall back to pre-built topics
          discoveredTopics = FALLBACK_TOPICS;
        }
      } else {
        // No API key, use fallback topics
        discoveredTopics = FALLBACK_TOPICS;
      }

      // Filter by category if specified
      if (input?.category && input.category !== "All") {
        discoveredTopics = discoveredTopics.filter(
          (t) => t.category === input.category
        );
      }

      // If user provided a query, filter by relevance
      if (input?.query) {
        const q = input.query.toLowerCase();
        discoveredTopics = discoveredTopics.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.brief.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q)
        );
      }

      // Store topics in DB
      if (discoveredTopics.length > 0) {
        await db.delete(topics);
        await db.insert(topics).values(discoveredTopics);
      }

      return discoveredTopics;
    }),

  list: publicQuery
    .input(
      z
        .object({
          category: z.string().optional(),
          limit: z.number().default(20),
        })
        .optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      let query = db
        .select()
        .from(topics)
        .orderBy(desc(topics.createdAt))
        .limit(input?.limit ?? 20);

      if (input?.category && input.category !== "All") {
        query = query.where(eq(topics.category, input.category)) as typeof query;
      }

      return await query;
    }),

  trending: publicQuery.query(async () => {
    const db = getDb();
    return await db
      .select()
      .from(topics)
      .where(eq(topics.isHot, true))
      .orderBy(desc(topics.createdAt))
      .limit(5);
  }),
});
