import {
  mysqlTable,
  serial,
  varchar,
  text,
  int,
  timestamp,
  json,
  boolean,
} from "drizzle-orm/mysql-core";

export const articles = mysqlTable("articles", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  content: text("content").notNull(),
  summary: text("summary"),
  category: varchar("category", { length: 100 }).notNull(),
  sources: json("sources").$type<
    Array<{ title: string; url: string; snippet: string }>
  >(),
  wordCount: int("word_count"),
  status: varchar("status", { length: 20 }).notNull().default("published"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const topics = mysqlTable("topics", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  brief: text("brief"),
  sources: json("sources").$type<string[]>(),
  isHot: boolean("is_hot").default(false),
  isNew: boolean("is_new").default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const appSettings = mysqlTable("app_settings", {
  id: serial("id").primaryKey(),
  geminiApiKey: varchar("gemini_api_key", { length: 500 }),
  selectedModel: varchar("selected_model", { length: 100 }).default(
    "gemini-2.5-flash"
  ),
  defaultStyle: varchar("default_style", { length: 20 }).default("story-driven"),
  defaultLength: varchar("default_length", { length: 20 }).default("medium"),
  defaultHook: varchar("default_hook", { length: 20 }).default("shocking-fact"),
  language: varchar("language", { length: 20 }).default("english"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});
