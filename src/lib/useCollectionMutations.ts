import { useQueryClient } from "@tanstack/react-query";

import {
  getListMyCollectionsQueryKey,
  useCreateMyCollection,
  useDeleteMyCollection,
  useMoveMyCollection,
  useRenameMyCollection,
} from "#/generated/api/endpoints";

export const useCollectionMutations = () => {
  const queryClient = useQueryClient();
  const refresh = () =>
    queryClient.invalidateQueries({
      predicate: ({ queryKey: [path] }) =>
        String(path).startsWith(getListMyCollectionsQueryKey()[0]),
    });
  const create = useCreateMyCollection();
  const rename = useRenameMyCollection();
  const move = useMoveMyCollection();
  const remove = useDeleteMyCollection();

  return {
    refresh,
    create: async (name: string, parentId: number | null) => {
      const created = await create.mutateAsync({ data: { name, parentId } });
      await refresh();
      return created;
    },
    rename: async (id: number, name: string) => {
      await rename.mutateAsync({ id, data: { name } });
      await refresh();
    },
    move: async (id: number, parentId: number | null) => {
      await move.mutateAsync({ id, data: { parentId } });
      await refresh();
    },
    remove: (id: number) => remove.mutateAsync({ id }),
  };
};
