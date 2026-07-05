import { trpc } from "@/providers/trpc";

export function useTopics(category?: string, limit?: number) {
  return trpc.topics.list.useQuery(
    { category, limit },
    { staleTime: 1000 * 60 * 5 }
  );
}

export function useTrendingTopics() {
  return trpc.topics.trending.useQuery(undefined, {
    staleTime: 1000 * 60 * 5,
  });
}

export function useDiscoverTopics() {
  return trpc.topics.discover.useMutation();
}
