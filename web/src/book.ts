import { accountDock } from "./desk.js";
import { blockTime, head, readBook, type BookRead, type LiveOffer } from "./chain.js";
import { curve } from "./curve.js";
import { copyButton } from "./copy.js";
import { el, externalLink, hashLink, sectionHead } from "./dom.js";
import {
  agrees,
  blockNumber,
  displayStatus,
  displayStatusClass,
  isExpired,
  priceLabel,
  short,
  shortHash,
  statusName,
  tokenLabel,
  whenUtc,
  wholeUnits,
} from "./format.js";
import { BOOK, recordedFor, RUN_LOG, SPEC, runHash } from "./runs.js";

export async function bookView(): Promise<HTMLElement> {
  const [read, now] = await Promise.all([readBook(), head().catch(() => null)]);
  const live = read.offers.find(
    (offer) => (offer.status === 1 && !isExpired(offer)) || offer.status === 3,
  );
  const focus =
    live ??
    read.offers.find((offer) => offer.id === 1n) ??
    read.offers.reduce<LiveOffer | undefined>(
      (latest, offer) => (!latest || offer.id > latest.id ? offer : latest),
      undefined,
    );

  const page = el("article", "book");
  page.append(
    hero(read, now?.block ?? null),
    offersSection(read),
  );
  if (focus) page.append(await focusSection(focus));
  page.append(stepsSection(), attackSection(), deskSection(read), colophon());
  return page;
}

function hero(read: BookRead, block: bigint | null): HTMLElement {
  const section = el("section", "book-hero");
  const copy = el("div", "hero-copy");
  copy.append(el("p", "eyebrow", "Settlement book / Diana testnet"));
  copy.append(el("h1", "", "A Dutch offer the classical key cannot pull."));
  copy.append(
    el(
      "p",
      "lede",
      "The maker signs a price line. The contract prices the fill. A cancel waits out the delay the maker signed.",
    ),
  );
  copy.append(
    el(
      "p",
      "hero-note",
      "No owner. No upgrade. Full fill. A wallet can deposit or fill while an EVM window is open; opening, cancelling, and withdrawing are signed scripts.",
    ),
  );

  const facts = el("dl", "book-facts");
  const bookValue = el("span", "mono", short(BOOK, 6, 4));
  bookValue.title = BOOK;
  const bookRow = factRow("Book");
  bookRow.dd.append(bookValue, copyButton(BOOK, "book address"));
  facts.append(bookRow.row);

  const pair = factRow("Pair");
  const inToken = tokenLabel(read.tokenA);
  const outToken = tokenLabel(read.tokenB);
  pair.dd.textContent =
    read.tokenA === read.tokenB
      ? "—"
      : `${inToken?.symbol ?? short(read.tokenA, 6, 4)} → ${outToken?.symbol ?? short(read.tokenB, 6, 4)}`;
  facts.append(pair.row);

  const next = factRow("Next id");
  next.dd.textContent = read.nextId.toString();
  facts.append(next.row);

  const latest = factRow("Last block");
  latest.dd.textContent = block === null ? "—" : blockNumber(block);
  facts.append(latest.row);

  section.append(copy, facts);
  return section;
}

function factRow(label: string): { row: HTMLElement; dd: HTMLElement } {
  const row = el("div", "fact-row");
  const dt = el("dt", "", label);
  const dd = el("dd");
  row.append(dt, dd);
  return { row, dd };
}

function offersSection(read: BookRead): HTMLElement {
  const section = el("section", "book-offers");
  const aside = el("div", "section-aside");
  const refresh = el("button", "quiet-button", "Refresh");
  refresh.type = "button";
  refresh.addEventListener("click", () => {
    refresh.disabled = true;
    refresh.textContent = "Reading";
    window.dispatchEvent(new Event("firm-refresh"));
  });
  const record = el("a", "quiet-button", "Record");
  record.href = "#/record";
  aside.append(refresh, record);
  section.append(sectionHead("Live book", "Offers", aside));

  if (read.offers.length === 0) {
    const empty = el("div", "empty");
    empty.append(
      el("h1", "", "No offers yet."),
      el(
        "p",
        "",
        "A deposit sits idle until a maker signs an offer. The settlement desk below can make that deposit.",
      ),
    );
    section.append(empty);
    return section;
  }

  section.append(el("p", "book-count", countLine(read.offers)));

  const wrap = el("div", "table-wrap");
  const table = el("table", "data-table");
  const caption = el("caption", "visually-hidden", "Offers on the book");
  const headRow = el("tr");
  for (const label of ["Offer", "Input", "Line", "Status", "Cancel ready", "Recorded fill"]) {
    const th = el("th", "", label);
    th.scope = "col";
    headRow.append(th);
  }
  const thead = el("thead");
  thead.append(headRow);
  const tbody = el("tbody");
  for (const offer of read.offers) tbody.append(offerRow(offer));
  table.append(caption, thead, tbody);
  wrap.append(table);
  section.append(wrap);

  if (read.truncated) {
    section.append(
      el("p", "note", `Showing the latest 32 offers. Next id is ${read.nextId}.`),
    );
  }
  return section;
}

function offerRow(offer: LiveOffer): HTMLTableRowElement {
  const row = el("tr");
  row.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a, button")) return;
    location.hash = `#/offer/${offer.id}`;
  });

  const idCell = el("th", "offer-id");
  idCell.scope = "row";
  idCell.dataset.label = "Offer";
  const idLink = el("a", "", `Offer ${offer.id}`);
  idLink.href = `#/offer/${offer.id}`;
  idCell.append(idLink);

  const input = el("td", "num", wholeUnits(offer.amountIn, offer.tokenIn));
  input.dataset.label = "Input";

  const line = el(
    "td",
    "mono",
    `${priceLabel(offer.startPrice, offer.tokenOut)} → ${priceLabel(offer.endPrice, offer.tokenOut)}`,
  );
  line.dataset.label = "Line";

  const status = el("td");
  status.dataset.label = "Status";
  status.append(
    el(
      "span",
      `status ${displayStatusClass(offer)}`.trim(),
      displayStatus(offer),
    ),
  );

  const ready = el(
    "td",
    "block",
    offer.cancelReadyAt > 0n ? blockNumber(offer.cancelReadyAt) : "—",
  );
  ready.dataset.label = "Cancel ready";

  const recorded = el("td", "recorded-cell", recordedLabel(offer));
  recorded.dataset.label = "Recorded";

  row.append(idCell, input, line, status, ready, recorded);
  return row;
}

function countLine(offers: LiveOffer[]): string {
  const count = (status: number): number =>
    offers.filter((offer) => offer.status === status).length;
  const pending = count(3);
  const filled = count(2);
  const cancelled = count(4);
  const liveOpen = offers.filter(
    (offer) => offer.status === 1 && !isExpired(offer),
  ).length;
  const expired = offers.filter(
    (offer) => offer.status === 1 && isExpired(offer),
  ).length;
  const parts = [
    `${offers.length} offer${offers.length === 1 ? "" : "s"}`,
    `${liveOpen} open`,
  ];
  if (expired > 0) parts.push(`${expired} expired`);
  if (pending > 0) parts.push(`${pending} cancel pending`);
  parts.push(`${filled} filled`, `${cancelled} cancelled`);
  return parts.join(" · ");
}

function recordedLabel(offer: LiveOffer): string {
  const recorded = recordedFor(offer.id);
  if (!recorded) {
    if (isExpired(offer)) return "Window closed. No fill.";
    if (offer.status === 1) return "Open now. No fill yet.";
    if (offer.status === 3) return "Cancel pending. No fill yet.";
    return "Not in the run log.";
  }
  if (!agrees(offer)) return "Run log and chain differ.";
  const diff = recorded.cancelReadyAt - recorded.fillBlock;
  const where =
    diff > 0n
      ? `${blockNumber(diff)} blocks before cancel ready`
      : diff < 0n
        ? `${blockNumber(-diff)} blocks after cancel ready`
        : "in the cancel-ready block";
  if (recorded.fillStatus === "reverted") return `Reverted ${where}.`;
  return `Cleared ${where}.`;
}

async function focusSection(offer: LiveOffer): Promise<HTMLElement> {
  const section = el("section", "focus");
  const aside = el("a", "quiet-button", "Term sheet");
  aside.href = `#/offer/${offer.id}`;
  section.append(
    sectionHead("Offer in focus", `Offer ${offer.id} / ${displayStatus(offer)}`, aside),
  );

  const grid = el("div", "focus-grid");
  const figure = el("figure", "curve-figure");
  try {
    const input = await curveInput(offer);
    figure.append(curve(input));
    figure.append(el("figcaption", "curve-caption", curveCaption(offer)));
  } catch {
    figure.append(el("p", "note", "The price line could not be drawn."));
  }

  const summary = el("div", "focus-summary");
  summary.append(el("p", "eyebrow", "The promise"));
  summary.append(el("p", "focus-title", `${priceLabel(offer.startPrice, offer.tokenOut)} → ${priceLabel(offer.endPrice, offer.tokenOut)}`));
  summary.append(el("p", "focus-copy", focusCopy(offer)));

  const facts = el("dl", "focus-facts");
  focusFact(facts, "Input", wholeUnits(offer.amountIn, offer.tokenIn));
  focusFact(facts, "Window", whenUtc(offer.startTime));
  focusFact(
    facts,
    "Cancel ready",
    offer.cancelReadyAt > 0n ? blockNumber(offer.cancelReadyAt) : "not requested",
  );
  const recorded = recordedFor(offer.id);
  if (recorded) {
    focusFact(
      facts,
      "Fill block",
      `${blockNumber(recorded.fillBlock)}${recorded.fillStatus === "reverted" ? " / reverted" : ""}`,
    );
  } else {
    focusFact(facts, "Fill block", "not recorded");
  }
  summary.append(facts);
  grid.append(figure, summary);
  section.append(grid);
  return section;
}

function curveCaption(offer: LiveOffer): string {
  const recorded = recordedFor(offer.id);
  if (recorded && agrees(offer) && recorded.fillStatus === "success") {
    return `The line is the signed price. The dot marks the recorded fill in block ${blockNumber(recorded.fillBlock)}.`;
  }
  if (recorded && agrees(offer) && recorded.fillStatus === "reverted") {
    return `The line is the signed price. The attempted fill in block ${blockNumber(recorded.fillBlock)} reverted after the cancel matured.`;
  }
  if (isExpired(offer)) {
    return `The line is the signed price. The window closed at ${whenUtc(offer.endTime)}; a fill now reverts.`;
  }
  return "The line is the signed price. The book prices every fill from this line and the block time.";
}

function focusCopy(offer: LiveOffer): string {
  const recorded = recordedFor(offer.id);
  if (!recorded || !agrees(offer)) {
    if (isExpired(offer)) {
      return `The signed window closed at ${whenUtc(offer.endTime)}. A fill reverts; a cancel can return the input to idle.`;
    }
    return `The offer is ${statusName(offer.status).toLowerCase()}. The contract prices a fill at the block time.`;
  }
  const diff = recorded.cancelReadyAt - recorded.fillBlock;
  if (recorded.fillStatus === "success") {
    return `${wholeUnits(offer.amountIn, offer.tokenIn)} locked. The maker started a cancel at block ${blockNumber(recorded.cancelStart)}. The fill cleared at ${blockNumber(recorded.fillBlock)}, ${blockNumber(diff)} blocks before cancelReadyAt ${blockNumber(recorded.cancelReadyAt)}.`;
  }
  return `${wholeUnits(offer.amountIn, offer.tokenIn)} locked. The maker started a cancel at block ${blockNumber(recorded.cancelStart)}. The delay matured at ${blockNumber(recorded.cancelReadyAt)}. The fill at ${blockNumber(recorded.fillBlock)} reverted, and finalizeCancel returned the input to idle.`;
}

function focusFact(list: HTMLDListElement, label: string, value: string): void {
  const group = el("div");
  group.append(el("dt", "", label), el("dd", "", value));
  list.append(group);
}

function stepsSection(): HTMLElement {
  const section = el("section", "steps");
  section.append(sectionHead("Mechanism", "How the promise holds"));
  const list = el("ol", "step-list");
  const steps: [string, string, string][] = [
    [
      "01",
      "The maker signs the line",
      "Start price, end price, window, recipient, fee, and cancel delay are one ML-DSA-87 message. The book stores that line. The classical key is not an authority inside the book.",
    ],
    [
      "02",
      "The contract prices the fill",
      "The filler sends no price. The fill uses the block time and the signed line. The contest book moves the whole input or none of it, and the output goes to the signed recipient.",
    ],
    [
      "03",
      "The cancel waits",
      "A cancel is another ML-DSA-87 message. It starts a delay the maker signed. A fill that lands before cancelReadyAt still clears. After that block, the book refuses the fill.",
    ],
  ];
  for (const [number, title, body] of steps) {
    const item = el("li", "step");
    item.append(el("span", "step-num", number));
    const copy = el("div");
    copy.append(el("h3", "", title), el("p", "", body));
    item.append(copy);
    list.append(item);
  }
  section.append(list);
  return section;
}

function attackSection(): HTMLElement {
  const section = el("section", "attack");
  const record = el("a", "quiet-button", "Full receipts");
  record.href = "#/record";
  section.append(sectionHead("Evidence", "The attack", record));

  const grid = el("div", "attack-grid");
  const classical = el("div", "attack-col");
  classical.append(el("p", "eyebrow", "Published secp256k1 key"));
  classical.append(el("h3", "", "Three calls. Three reverts."));
  classical.append(
    el(
      "p",
      "attack-copy",
      "The maker's classical key is public. It can pay gas for a relayer. It cannot cancel, reprice, or redirect the inventory.",
    ),
  );
  const attacks = el("table", "attack-table");
  attacks.append(
    el(
      "caption",
      "visually-hidden",
      "Calls made with the maker's secp256k1 key, all reverted",
    ),
  );
  const attackRows: [string, string][] = [
    ["startCancel", runHash("Offer A", "Attacker startCancel") ?? ""],
    ["fill(id, 1)", runHash("Offer A", "Attacker fill(id, 1)") ?? ""],
    ["withdraw", runHash("Offer A", "Attacker withdraw") ?? ""],
  ];
  for (const [call, hash] of attackRows) {
    const row = el("tr");
    const name = el("td", "call", call);
    const result = el("td", "result revert", "Revert");
    const receipt = el("td");
    if (hash) receipt.append(hashLink(hash, shortHash(hash)));
    row.append(name, result, receipt);
    attacks.append(row);
  }
  classical.append(attacks);
  classical.append(
    el(
      "p",
      "attack-note",
      "Receipts open on the explorer. That site starts on mainnet; switch its header to Testnet before reading a Diana hash.",
    ),
  );

  const post = el("div", "attack-col");
  post.append(el("p", "eyebrow", "ML-DSA-87 maker key"));
  post.append(el("h3", "", "The cancel starts. The fill still clears."));
  post.append(
    el(
      "p",
      "attack-copy",
      "The maker starts a cancel at block 10,698,053 with a 40-block delay. Offer 1 fills at 10,698,057, before cancelReadyAt 10,698,093. Offer 2 waits until 10,758,165; the fill at 10,758,171 reverts.",
    ),
  );
  const postTable = el("table", "attack-table");
  postTable.append(
    el(
      "caption",
      "visually-hidden",
      "Recorded fills and the ML-DSA cancel",
    ),
  );
  const postRows: [string, string, string, "pass" | "revert"][] = [
    [
      "Offer 1 fill",
      "Cleared 36 blocks early",
      runHash("Offer A", "Fill") ?? "",
      "pass",
    ],
    [
      "Offer 2 fill",
      "Reverted 6 blocks late",
      runHash("Offer B", "Matured fill") ?? "",
      "revert",
    ],
    [
      "Offer 1 cancel",
      "ML-DSA signature",
      runHash("Offer A", "ML-DSA startCancel") ?? "",
      "pass",
    ],
  ];
  for (const [call, resultText, hash, tone] of postRows) {
    const row = el("tr");
    const name = el("td", "call", call);
    const result = el("td", `result ${tone}`, resultText);
    const receipt = el("td");
    if (hash) receipt.append(hashLink(hash, shortHash(hash)));
    row.append(name, result, receipt);
    postTable.append(row);
  }
  post.append(postTable);
  post.append(
    el(
      "p",
      "attack-note",
      "The delay is the product. A fill before the ready block is still a fill. A cancel cannot land in the same block and take it back.",
    ),
  );
  grid.append(classical, post);
  section.append(grid);
  return section;
}

function deskSection(read: BookRead): HTMLElement {
  const section = el("section", "desk");
  section.append(sectionHead("Settlement desk", "Deposit or fill"));
  section.append(
    el(
      "p",
      "lede",
      "A browser wallet can deposit either token and fill an open offer while your Diana account has an open EVM window. The scripts in script/live/ open that window; this page cannot. Opening, cancelling, and withdrawing need the maker's ML-DSA-87 signature. The connected wallet is not the maker.",
    ),
  );
  if (!read.offers.some((offer) => offer.status === 1)) {
    section.append(
      el(
        "p",
        "note desk-note",
        "No offer is open right now. A deposit still settles into idle inventory; a fill needs an open offer.",
      ),
    );
  }
  section.append(accountDock());
  return section;
}

function colophon(): HTMLElement {
  const foot = el("footer", "colophon");
  const address = el("p", "mono");
  address.append(BOOK, " ", copyButton(BOOK, "book address"));
  const chain = el("p");
  chain.append("Diana testnet, chain 9800. ");
  chain.append(externalLink(RUN_LOG, "docs/RUN.md"));
  chain.append(". The filler of the recorded offer is our second key.");
  const license = el("p");
  license.append("MIT. ");
  license.append(externalLink(SPEC, "Repository."));
  foot.append(address, chain, license);
  return foot;
}

export async function curveInput(offer: LiveOffer): Promise<Parameters<typeof curve>[0]> {
  const startLabel = priceLabel(offer.startPrice, offer.tokenOut);
  const endLabel = priceLabel(offer.endPrice, offer.tokenOut);
  const recorded = recordedFor(offer.id);
  let mark: { at: bigint; price: bigint; label: string } | null = null;
  if (recorded && "unitPrice" in recorded && agrees(offer)) {
    try {
      const at = await blockTime(recorded.fillBlock);
      if (at >= offer.startTime && at <= offer.endTime) {
        mark = {
          at,
          price: recorded.unitPrice,
          label: priceLabel(recorded.unitPrice, offer.tokenOut),
        };
      }
    } catch {
      mark = null;
    }
  }
  return {
    startPrice: offer.startPrice,
    endPrice: offer.endPrice,
    startTime: offer.startTime,
    endTime: offer.endTime,
    startLabel,
    endLabel,
    mark,
  };
}
