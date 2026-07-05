import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { appSettings } from "@db/schema";
import { generateWithGemini } from "../lib/gemini";

export const aiRouter = createRouter({
  research: publicQuery
    .input(
      z.object({
        topic: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const settings = await db.select().from(appSettings).limit(1);
      const apiKey = settings[0]?.geminiApiKey;

      if (!apiKey) {
        return {
          sources: [],
          summary: `No Gemini API key configured. Please add your API key in Settings to enable AI research.`,
        };
      }

      try {
        const researchPrompt = `You are a legal research assistant specializing in Indian real estate law, particularly RERA, HYDRA, Waqf Board, and land disputes in Telangana.

Research the following topic thoroughly:
TOPIC: ${input.topic}

Provide a comprehensive research summary covering:
1. Key facts and case details (if applicable)
2. Parties involved
3. Relevant RERA sections and legal provisions
4. Court observations or regulatory actions
5. Compensation or penalties (if any)
6. Why this matters for homebuyers and developers
7. Recent developments or trends related to this topic

Format the response as a structured research report that can be used to write a professional legal article. Include specific section numbers, case names, and legal references where possible.`;

        const model = settings[0]?.selectedModel || "gemini-2.5-flash";
        const summary = await generateWithGemini(
          apiKey,
          model,
          researchPrompt
        );

        // Parse sources from the research
        const sources = [
          {
            title: `Research on ${input.topic}`,
            url: "#",
            snippet:
              summary?.slice(0, 200) + "..." || "Research summary available",
          },
        ];

        return { sources, summary: summary || "No research data available." };
      } catch (error) {
        const err = error instanceof Error ? error.message : "Unknown error";
        return {
          sources: [],
          summary: `Research could not be completed. ${err}`,
        };
      }
    }),

  generateArticle: publicQuery
    .input(
      z.object({
        topic: z.string().min(1),
        research: z.string(),
        sources: z
          .array(
            z.object({
              title: z.string(),
              url: z.string(),
              snippet: z.string(),
            })
          )
          .default([]),
        style: z
          .enum(["story-driven", "formal"])
          .default("story-driven"),
        length: z
          .enum(["short", "medium", "detailed"])
          .default("medium"),
        hook: z
          .enum(["shocking-fact", "question", "story", "quote"])
          .default("shocking-fact"),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const settings = await db.select().from(appSettings).limit(1);
      const apiKey = settings[0]?.geminiApiKey;

      if (!apiKey) {
        return {
          title: `Article: ${input.topic}`,
          content: `# ${input.topic}

## Error

No Gemini API key configured. Please add your API key in Settings to enable AI article generation.

## How to Get a Free Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com)
2. Sign in with your Google account
3. Go to "Get API Key" section
4. Copy the key and paste it in Settings

The free tier gives you up to 250 requests per day!`,
          wordCount: 50,
        };
      }

      const lengthMap = {
        short: "500-700 words",
        medium: "1000-1300 words",
        detailed: "1500-2000 words",
      };

      const hookExamples: Record<string, string> = {
        "shocking-fact":
          "Start with a shocking statistic or fact that grabs attention immediately.",
        question:
          "Start with a rhetorical question that makes the reader think and want to know the answer.",
        story:
          "Start with a short story or narrative about a person affected by the issue.",
        quote:
          "Start with a powerful quote from a judge, lawyer, or affected person.",
      };

      const styleGuide =
        input.style === "story-driven"
          ? `STORY-DRIVEN STYLE:
- Open with a compelling narrative hook (a story, shocking fact, or emotional scene)
- Write like you're telling a story to a friend, not like a legal textbook
- Use transition phrases: "But here's where it gets interesting...", "What happened next shocked everyone..."
- Simplify legal jargon - explain every legal term when you first use it
- Make the reader FEEL the impact of the law on real people`
          : `FORMAL STYLE:
- Open with a clear statement of the legal issue
- Use structured legal analysis (Issue-Rule-Analysis-Conclusion)
- Include precise legal citations and references
- Maintain professional tone throughout`;

      const prompt = `Write a complete legal article on the following topic.

TOPIC: ${input.topic}

RESEARCH DATA:
${input.research}

WRITING CONFIGURATION:
- Length: ${lengthMap[input.length]}
- Hook type: ${input.hook} — ${hookExamples[input.hook]}
${styleGuide}

REQUIRED STRUCTURE — Write the complete article now:

# [COMPELLING HEADLINE — hook style, attention-grabbing, curiosity-inducing]

## Introduction — The Hook
Open with a ${input.hook === "story" ? "short story about a real or representative person affected by this issue" : input.hook === "question" ? "thought-provoking rhetorical question" : input.hook === "quote" ? "powerful quote from a judge or affected person" : "shocking fact or statistic"}. Use simple, conversational language. Make it emotional and relatable. End with a curiosity bridge.

## Background — The Story
Present the case/issue details as a NARRATIVE. Who are the parties? What happened? What led to the dispute? Write like you're telling a story, not a textbook.

## Legal Analysis — The Law Made Simple
Explain the relevant legal sections in PLAIN ENGLISH:
- Quote the relevant RERA sections (3, 4, 7, 11, 18, etc.)
- Explain what each section means in simple terms
- Connect the law to the case facts
- Use analogies where helpful

## Court's Observations — The Judgment
Summarize the court's key observations, quotes, holdings, and precedents cited.

## Conclusion — What This Means for You
Practical takeaways for homebuyers and developers.

## References
List all sources.

RULES:
- NEVER use textbook-style legal language in the introduction
- ALWAYS start with a hook a common person wants to read
- Include section numbers with proper legal citations
- Short paragraphs (3-4 sentences max)
- Use **bold** for key terms and section references
- Total length: ${lengthMap[input.length]}

Write the complete article now in Markdown format.`;

      try {
        const model = settings[0]?.selectedModel || "gemini-2.5-flash";
        const response = await generateWithGemini(
          apiKey,
          model,
          prompt,
          "You are an expert legal article writer who specializes in story-driven legal analysis for Indian real estate law. You write for both lawyers and common people. Your articles blend storytelling hooks with professional legal analysis."
        );

        if (!response) {
          throw new Error("Empty response from AI");
        }

        // Extract title from the first heading
        const titleMatch = response.match(/^#\s+(.+)$/m);
        const title = titleMatch
          ? titleMatch[1].trim()
          : `Article: ${input.topic}`;

        // Remove the title heading from content
        const content = response.replace(/^#\s+.+\n/, "").trim();

        // Count words
        const wordCount = content.split(/\s+/).length;

        return { title, content, wordCount };
      } catch (error) {
        const err = error instanceof Error ? error.message : "Unknown error";
        return {
          title: `Article: ${input.topic}`,
          content: `# Error Generating Article

We encountered an error while generating your article: ${err}

**Please check:**
1. Your Gemini API key is valid
2. You haven't exceeded your daily quota (250 requests/day for free tier)
3. Try again in a few moments

**Research data that was gathered:**

${input.research}`,
          wordCount: 50,
        };
      }
    }),

  testConnection: publicQuery.query(async () => {
    const db = getDb();
    const settings = await db.select().from(appSettings).limit(1);
    const apiKey = settings[0]?.geminiApiKey;

    if (!apiKey) {
      return { success: false, message: "No API key configured" };
    }

    try {
      const model = settings[0]?.selectedModel || "gemini-2.5-flash";
      await generateWithGemini(
        apiKey,
        model,
        "Say 'Connection successful' if you receive this message."
      );
      return { success: true, message: "Connection successful!" };
    } catch (error) {
      const err = error instanceof Error ? error.message : "Unknown error";
      return { success: false, message: `Connection failed: ${err}` };
    }
  }),
});
