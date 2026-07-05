import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { appSettings } from "@db/schema";
import { eq } from "drizzle-orm";

export const settingsRouter = createRouter({
  get: publicQuery.query(async () => {
    const db = getDb();
    const result = await db.select().from(appSettings).limit(1);

    if (result.length === 0) {
      // Create default settings
      await db.insert(appSettings).values({});
      const newSettings = await db.select().from(appSettings).limit(1);
      return {
        ...newSettings[0],
        geminiApiKey: newSettings[0]?.geminiApiKey
          ? "sk-***" + newSettings[0].geminiApiKey.slice(-4)
          : null,
      };
    }

    // Mask the API key
    return {
      ...result[0],
      geminiApiKey: result[0]?.geminiApiKey
        ? "sk-***" + result[0].geminiApiKey.slice(-4)
        : null,
    };
  }),

  update: publicQuery
    .input(
      z.object({
        geminiApiKey: z.string().optional(),
        selectedModel: z.string().optional(),
        defaultStyle: z
          .enum(["story-driven", "formal"])
          .optional(),
        defaultLength: z
          .enum(["short", "medium", "detailed"])
          .optional(),
        defaultHook: z
          .enum(["shocking-fact", "question", "story", "quote"])
          .optional(),
        language: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const existing = await db.select().from(appSettings).limit(1);

      const updates: Record<string, unknown> = {};
      if (input.geminiApiKey !== undefined) updates.geminiApiKey = input.geminiApiKey;
      if (input.selectedModel !== undefined) updates.selectedModel = input.selectedModel;
      if (input.defaultStyle !== undefined) updates.defaultStyle = input.defaultStyle;
      if (input.defaultLength !== undefined) updates.defaultLength = input.defaultLength;
      if (input.defaultHook !== undefined) updates.defaultHook = input.defaultHook;
      if (input.language !== undefined) updates.language = input.language;

      if (existing.length === 0) {
        await db.insert(appSettings).values(updates);
      } else {
        await db
          .update(appSettings)
          .set(updates)
          .where(eq(appSettings.id, existing[0].id));
      }

      const result = await db.select().from(appSettings).limit(1);
      return {
        ...result[0],
        geminiApiKey: result[0]?.geminiApiKey
          ? "sk-***" + result[0].geminiApiKey.slice(-4)
          : null,
      };
    }),

  getRawKey: publicQuery.query(async () => {
    const db = getDb();
    const result = await db.select().from(appSettings).limit(1);
    return { apiKey: result[0]?.geminiApiKey || null };
  }),
});
