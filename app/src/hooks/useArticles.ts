import { trpc } from "@/providers/trpc";

export function useArticles(
  page: number = 1,
  limit: number = 12,
  search?: string,
  category?: string
) {
  return trpc.articles.list.useQuery(
    { page, limit, search, category },
    { staleTime: 1000 * 60 }
  );
}

export function useArticle(id: number) {
  return trpc.articles.getById.useQuery({ id }, { enabled: id > 0 });
}

export function useCreateArticle() {
  return trpc.articles.create.useMutation();
}

export function useUpdateArticle() {
  return trpc.articles.update.useMutation();
}

export function useDeleteArticle() {
  return trpc.articles.delete.useMutation();
}

export function useArticleStats() {
  return trpc.articles.stats.useQuery(undefined, {
    staleTime: 1000 * 30,
  });
}
