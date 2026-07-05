import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { articles } from "@db/schema";
import { eq, desc, like, sql } from "drizzle-orm";

export const articlesRouter = createRouter({
  list: publicQuery
    .input(
      z
        .object({
          page: z.number().default(1),
          limit: z.number().default(12),
          search: z.string().optional(),
          category: z.string().optional(),
        })
        .optional()
    )
    .query(async ({ input }) => {
      const db = getDb();
      const page = input?.page ?? 1;
      const limit = input?.limit ?? 12;
      const offset = (page - 1) * limit;

      let query = db.select().from(articles).orderBy(desc(articles.createdAt));

      const conditions = [];
      if (input?.search) {
        conditions.push(like(articles.title, `%${input.search}%`));
      }
      if (input?.category) {
        conditions.push(eq(articles.category, input.category));
      }

      if (conditions.length > 0) {
        query = query.where(conditions[0]) as typeof query;
      }

      const allArticles = await query.limit(limit).offset(offset);
      const countResult = await db
        .select({ count: sql<number>`count(*)` })
        .from(articles);
      const total = countResult[0]?.count ?? 0;

      return { articles: allArticles, total };
    }),

  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const result = await db
        .select()
        .from(articles)
        .where(eq(articles.id, input.id));
      return result[0] ?? null;
    }),

  create: publicQuery
    .input(
      z.object({
        title: z.string().min(1).max(500),
        content: z.string().min(1),
        summary: z.string().optional(),
        category: z.string(),
        sources: z
          .array(
            z.object({
              title: z.string(),
              url: z.string(),
              snippet: z.string(),
            })
          )
          .optional(),
        wordCount: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(articles).values({
        title: input.title,
        content: input.content,
        summary: input.summary,
        category: input.category,
        sources: input.sources,
        wordCount: input.wordCount,
      });

      const insertedId = Number(result[0].insertId);
      const newArticle = await db
        .select()
        .from(articles)
        .where(eq(articles.id, insertedId));
      return newArticle[0];
    }),

  update: publicQuery
    .input(
      z.object({
        id: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
        summary: z.string().optional(),
        category: z.string().optional(),
        sources: z
          .array(
            z.object({
              title: z.string(),
              url: z.string(),
              snippet: z.string(),
            })
          )
          .optional(),
        wordCount: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...updates } = input;

      await db.update(articles).set(updates).where(eq(articles.id, id));

      const updated = await db
        .select()
        .from(articles)
        .where(eq(articles.id, id));
      return updated[0];
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(articles).where(eq(articles.id, input.id));
      return { success: true };
    }),

  stats: publicQuery.query(async () => {
    const db = getDb();
    const countResult = await db
      .select({ count: sql<number>`count(*)`, words: sql<number>`COALESCE(SUM(word_count), 0)` })
      .from(articles);

    const totalArticles = countResult[0]?.count ?? 0;
    const totalWords = countResult[0]?.words ?? 0;

    return { totalArticles, totalWords };
  }),
});
