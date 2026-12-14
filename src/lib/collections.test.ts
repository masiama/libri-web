import { expect, test } from "vitest";

import type { CollectionDTO } from "#/generated/api/models";

import { buildTree, descendantIds, pathOf } from "./collections";

const c = (id: number, parentId: number | null, name: string): CollectionDTO => ({
  id,
  parentId,
  name,
  bookCount: 0,
  totalCount: 0,
});

const list = [
  c(1, null, "NL"),
  c(2, 1, "Left Bookcase"),
  c(3, 2, "3rd shelf"),
  c(4, 2, "4th shelf"),
  c(5, null, "Non-fiction"),
  c(6, 5, "Encyclopedia"),
];

test("builds roots and children in list order", () => {
  const tree = buildTree(list);
  expect(tree.roots.map((n) => n.name)).toEqual(["NL", "Non-fiction"]);
  expect(tree.byId.get(2)!.children.map((n) => n.name)).toEqual(["3rd shelf", "4th shelf"]);
  expect(tree.byId.get(3)!.children).toEqual([]);
});

test("a child listed before its parent still lands under it", () => {
  const tree = buildTree([c(3, 2, "3rd shelf"), c(2, null, "Left Bookcase")]);
  expect(tree.roots.map((n) => n.id)).toEqual([2]);
  expect(tree.byId.get(2)!.children.map((n) => n.id)).toEqual([3]);
});

test("a collection whose parent is not in the list becomes a root", () => {
  const tree = buildTree([c(7, 99, "Lost"), c(8, null, "Home")]);
  expect(tree.roots.map((n) => n.id)).toEqual([7, 8]);
  expect(pathOf(tree, 7).map((n) => n.name)).toEqual(["Lost"]);
});

test("the path runs from the top level down to the collection", () => {
  const tree = buildTree(list);
  expect(pathOf(tree, 3).map((n) => n.name)).toEqual(["NL", "Left Bookcase", "3rd shelf"]);
  expect(pathOf(tree, 6).map((n) => n.name)).toEqual(["Non-fiction", "Encyclopedia"]);
  expect(pathOf(tree, 1).map((n) => n.name)).toEqual(["NL"]);
});

test("the path of an unknown id is empty", () => {
  expect(pathOf(buildTree(list), 42)).toEqual([]);
});

test("descendants cover every level below and not the collection itself", () => {
  const tree = buildTree(list);
  expect(descendantIds(tree, 1).sort((a, b) => a - b)).toEqual([2, 3, 4]);
  expect(descendantIds(tree, 2).sort((a, b) => a - b)).toEqual([3, 4]);
  expect(descendantIds(tree, 3)).toEqual([]);
  expect(descendantIds(tree, 42)).toEqual([]);
});

test("an empty list gives an empty tree", () => {
  const tree = buildTree([]);
  expect(tree.roots).toEqual([]);
  expect(tree.byId.size).toBe(0);
});
