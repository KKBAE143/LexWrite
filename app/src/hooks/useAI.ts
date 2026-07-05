import { trpc } from "@/providers/trpc";

export function useResearch() {
  return trpc.ai.research.useMutation();
}

export function useGenerateArticle() {
  return trpc.ai.generateArticle.useMutation();
}

export function useTestConnection() {
  return trpc.ai.testConnection.useQuery();
}
