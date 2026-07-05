import { trpc } from "@/providers/trpc";

export function useSettings() {
  return trpc.settings.get.useQuery(undefined, {
    staleTime: 1000 * 60,
  });
}

export function useUpdateSettings() {
  return trpc.settings.update.useMutation();
}

export function useRawApiKey() {
  return trpc.settings.getRawKey.useQuery(undefined, {
    staleTime: 1000 * 60,
  });
}
