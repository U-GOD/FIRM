import { copyButton } from "./copy.js";
import { EXPLORER } from "./runs.js";

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function sectionHead(
  eyebrow: string,
  title: string,
  aside?: HTMLElement | string,
): HTMLElement {
  const head = el("div", "section-head");
  const copy = el("div");
  copy.append(el("p", "eyebrow", eyebrow), el("h2", "section-title", title));
  head.append(copy);
  if (aside) {
    const slot = el("div", "section-aside");
    if (typeof aside === "string") slot.append(el("span", "note", aside));
    else slot.append(aside);
    head.append(slot);
  }
  return head;
}

export function hashLink(hash: string, label = hash): HTMLAnchorElement {
  const link = el("a", "hash-link", label);
  link.href = `${EXPLORER}${hash}`;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.title = hash;
  return link;
}

export function hashRow(hash: string, label?: string): HTMLElement {
  const row = el("span", "hash-row");
  row.append(hashLink(hash, label), copyButton(hash, "hash"));
  return row;
}

export function externalLink(href: string, label: string): HTMLAnchorElement {
  const link = el("a", "", label);
  link.href = href;
  link.target = "_blank";
  link.rel = "noreferrer";
  return link;
}
