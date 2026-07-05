export interface Article {
  id: number;
  title: string;
  content: string;
  summary: string | null;
  category: string;
  sources: Array<{ title: string; url: string; snippet: string }> | null;
  wordCount: number | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Topic {
  id: number;
  title: string;
  category: string;
  brief: string | null;
  sources: string[] | null;
  isHot: boolean | null;
  isNew: boolean | null;
  createdAt: Date;
}

export interface AppSettings {
  id: number;
  geminiApiKey: string | null;
  selectedModel: string | null;
  defaultStyle: "story-driven" | "formal" | null;
  defaultLength: "short" | "medium" | "detailed" | null;
  defaultHook: "shocking-fact" | "question" | "story" | "quote" | null;
  language: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ResearchResult {
  sources: Array<{ title: string; url: string; snippet: string }>;
  summary: string;
}

export interface GeneratedArticle {
  title: string;
  content: string;
  wordCount: number;
}
