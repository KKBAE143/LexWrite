import { createRouter } from "./middleware";
import { articlesRouter } from "./routes/articles";
import { topicsRouter } from "./routes/topics";
import { aiRouter } from "./routes/ai";
import { settingsRouter } from "./routes/settings";

export const appRouter = createRouter({
  articles: articlesRouter,
  topics: topicsRouter,
  ai: aiRouter,
  settings: settingsRouter,
});

export type AppRouter = typeof appRouter;
