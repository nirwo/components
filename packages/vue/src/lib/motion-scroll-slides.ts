import { Comment, Fragment, Text } from "vue";
import type { VNode } from "vue";

function isBlankText(node: VNode): boolean {
  return node.type === Text && typeof node.children === "string" && node.children.trim() === "";
}

/**
 * Turns the content of a slot into one node per slide: lists made with `v-for` are opened up,
 * and the placeholders left by `v-if` and by whitespace are dropped.
 */
export function slidesOf(nodes: ReadonlyArray<VNode> | undefined): VNode[] {
  const slides: VNode[] = [];
  for (const node of nodes ?? []) {
    if (node.type === Fragment && Array.isArray(node.children)) slides.push(...slidesOf(node.children as VNode[]));
    else if (node.type !== Comment && !isBlankText(node)) slides.push(node);
  }
  return slides;
}
