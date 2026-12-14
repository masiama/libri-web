import type { CollectionDTO } from "#/generated/api/models";

export interface CollectionNode extends CollectionDTO {
  children: CollectionNode[];
}

export interface CollectionTree {
  roots: CollectionNode[];
  byId: Map<number, CollectionNode>;
}

export const buildTree = (list: CollectionDTO[]): CollectionTree => {
  const byId = new Map<number, CollectionNode>();
  for (const c of list) byId.set(c.id, { ...c, children: [] });
  const roots: CollectionNode[] = [];
  for (const c of list) {
    const node = byId.get(c.id)!;
    const parent = c.parentId === null ? undefined : byId.get(c.parentId);
    (parent ? parent.children : roots).push(node);
  }
  return { roots, byId };
};

export const pathOf = (tree: CollectionTree, id: number) => {
  const path: CollectionNode[] = [];
  for (
    let node = tree.byId.get(id);
    node;
    node = node.parentId === null ? undefined : tree.byId.get(node.parentId)
  ) {
    path.unshift(node);
  }
  return path;
};

export const descendantIds = (tree: CollectionTree, id: number) => {
  const ids: number[] = [];
  const stack = [...(tree.byId.get(id)?.children ?? [])];
  for (let node = stack.pop(); node; node = stack.pop()) {
    ids.push(node.id);
    stack.push(...node.children);
  }
  return ids;
};

export const COLLECTION_SEARCH = { page: 1, sort: "added-desc", sub: true } as const;
