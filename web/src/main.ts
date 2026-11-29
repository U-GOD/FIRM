import { bookView } from "./book.js";
import { recordView } from "./record.js";
import { sheetView } from "./sheet.js";
import { mountWallet } from "./wallet.js";

type Route = { name: "book" } | { name: "record" } | { name: "sheet"; id: bigint };

const outlet = document.querySelector("#outlet");
const notice = document.querySelector("#notice");
const connect = document.querySelector("#connect");
const walletNote = document.querySelector("#wallet-note");
if (connect instanceof HTMLButtonElement && walletNote instanceof HTMLElement) {
  mountWallet(connect, walletNote);
}

function route(): Route {
  const hash = location.hash.replace(/^#/, "");
  const offer = /^\/offer\/(\d+)$/.exec(hash);
  if (offer) return { name: "sheet", id: BigInt(offer[1]) };
  if (hash === "/record") return { name: "record" };
  return { name: "book" };
}

function markNav(here: Route): void {
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-nav]")) {
    const current = here.name === "sheet" ? "book" : here.name;
    if (link.dataset.nav === current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

let rendering = false;
let queued = false;
let lastRoute = "";

async function render(): Promise<void> {
  if (rendering) {
    queued = true;
    return;
  }
  rendering = true;
  try {
    await paint();
  } finally {
    rendering = false;
    if (queued) {
      queued = false;
      void render();
    }
  }
}

async function paint(): Promise<void> {
  if (!outlet || !notice) return;
  const here = route();
  markNav(here);
  document.body.dataset.view = here.name;
  outlet.replaceChildren();
  notice.textContent = here.name === "record" ? "" : "Reading the book.";
  try {
    const view =
      here.name === "record"
        ? recordView()
        : here.name === "sheet"
          ? await sheetView(here.id)
          : await bookView();
    notice.textContent = "";
    outlet.replaceChildren(view);
    document.title = titleFor(here, view);
    const key = routeKey(here);
    if (key !== lastRoute) {
      window.scrollTo(0, 0);
      lastRoute = key;
    }
  } catch (error) {
    notice.textContent = "";
    outlet.replaceChildren(failure(here, error));
    document.title = "FIRM";
  }
}

function routeKey(here: Route): string {
  return here.name === "sheet" ? `sheet:${here.id}` : here.name;
}

function failure(here: Route, error: unknown): HTMLElement {
  const panel = document.createElement("section");
  panel.className = "empty";
  if (here.name !== "book") {
    const back = document.createElement("a");
    back.className = "back";
    back.href = "#/";
    back.textContent = "Book";
    panel.append(back);
  }
  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Diana testnet";
  const title = document.createElement("h1");
  title.textContent = "The book did not answer.";
  const text = document.createElement("p");
  text.textContent = error instanceof Error ? error.message : "The read failed.";
  const retry = document.createElement("button");
  retry.type = "button";
  retry.className = "button";
  retry.textContent = "Try again";
  retry.addEventListener("click", () => {
    void render();
  });
  panel.append(eyebrow, title, text, retry);
  return panel;
}

function titleFor(here: Route, view: HTMLElement): string {
  if (here.name === "record") return "Record — FIRM";
  if (here.name === "sheet") {
    const heading = view.querySelector("h1")?.textContent;
    return heading ? `${heading} — FIRM` : "FIRM";
  }
  return "FIRM — settlement book";
}

window.addEventListener("hashchange", () => {
  void render();
});

window.addEventListener("firm-refresh", () => {
  void render();
});

void render();
