import { curveInput } from "./book.js";
import { readOne, type LiveOffer } from "./chain.js";
import { curve } from "./curve.js";
import { copyButton } from "./copy.js";
import { fillDesk } from "./desk.js";
import { el, hashRow, sectionHead } from "./dom.js";
import {
  agrees,
  blockNumber,
  displayStatus,
  displayStatusClass,
  isExpired,
  priceLabel,
  shortHash,
  whenUtc,
  wholeUnits,
} from "./format.js";
import { recordedFor, runHash } from "./runs.js";
import { blockTimeline } from "./timeline.js";

export async function sheetView(id: bigint): Promise<HTMLElement> {
  const read = await readOne(id);
  const page = el("article", "view");
  const back = el("a", "back", "Book");
  back.href = "#/";
  page.append(back);

  if (!read.offer) {
    const empty = el("section", "empty");
    empty.append(
      el("p", "eyebrow", "OfferBook / Diana testnet"),
      el("h1", "", `Offer ${id}`),
      el(
        "p",
        "",
        `Offer ${id} is not on this book. The next id is ${read.nextId}, so offers run through ${read.nextId > 1n ? read.nextId - 1n : 0n}.`,
      ),
    );
    const link = el("a", "button", "Back to the book");
    link.href = "#/";
    empty.append(link);
    page.append(empty);
    return page;
  }

  const offer = read.offer;
  const header = el("header", "sheet-head");
  const heading = el("div");
  heading.append(
    el("p", "eyebrow", "OfferBook / Diana testnet"),
    el("h1", "", `Offer ${offer.id}`),
  );
  header.append(
    heading,
    el(
      "p",
      `status ${displayStatusClass(offer)}`.trim(),
      displayStatus(offer),
    ),
  );
  page.append(header);
  page.append(el("p", "lede", introLine(offer)));

  const grid = el("div", "sheet-grid");
  const figure = el("figure", "curve-figure");
  try {
    figure.append(curve(await curveInput(offer)));
    figure.append(
      el("figcaption", "curve-caption", curveCaption(offer)),
    );
  } catch {
    figure.append(el("p", "note", "The price line could not be drawn."));
  }
  grid.append(figure, timelineFor(offer));

  const body = el("div", "sheet-body");
  const terms = el("section", "term-sheet");
  terms.append(sectionHead("Signature", "Signed terms"));
  terms.append(definition(offer));
  const aside = el("aside", "sheet-aside");
  aside.append(recordedBlock(offer));
  if (offer.status === 1 || offer.status === 3) aside.append(fillDesk(offer));
  body.append(terms, aside);
  page.append(grid, body);
  return page;
}

function timelineFor(offer: LiveOffer): HTMLElement {
  const recorded = recordedFor(offer.id);
  if (recorded && agrees(offer)) {
    return blockTimeline({
      cancelStart: recorded.cancelStart,
      cancelReadyAt: recorded.cancelReadyAt,
      fillBlock: recorded.fillBlock,
      fillStatus: recorded.fillStatus,
    });
  }
  if (offer.cancelReadyAt > 0n) {
    return blockTimeline({
      cancelReadyAt: offer.cancelReadyAt,
      live: true,
    });
  }
  const note = el("div", "block-timeline");
  note.append(
    el("p", "eyebrow", "Cancel and fill sequence"),
    el(
      "p",
      "attack-copy",
      isExpired(offer)
        ? `The signed window closed at ${whenUtc(offer.endTime)}. A fill reverts; a cancel returns the input to idle.`
        : "No cancel is recorded. A fill clears at the curve price while the signed window is open.",
    ),
  );
  return note;
}

function introLine(offer: LiveOffer): string {
  const locked = `${wholeUnits(offer.amountIn, offer.tokenIn)} locked. Line from ${priceLabel(offer.startPrice, offer.tokenOut)} to ${priceLabel(offer.endPrice, offer.tokenOut)}.`;
  const ready =
    offer.cancelReadyAt > 0n
      ? `Cancel ready at block ${blockNumber(offer.cancelReadyAt)}.`
      : "No cancel is pending.";
  const recorded = recordedFor(offer.id);
  if (!recorded || !agrees(offer)) {
    return isExpired(offer)
      ? `${locked} ${ready} The signed window closed at ${whenUtc(offer.endTime)}.`
      : `${locked} ${ready}`;
  }
  const diff = recorded.cancelReadyAt - recorded.fillBlock;
  if (diff > 0n) {
    return `${locked} ${ready} The recorded fill cleared ${blockNumber(diff)} blocks before the cancel matured.`;
  }
  if (diff < 0n) {
    return `${locked} ${ready} The recorded fill reverted ${blockNumber(-diff)} blocks after the cancel matured.`;
  }
  return `${locked} ${ready} The recorded fill landed in the cancel-ready block.`;
}

function curveCaption(offer: LiveOffer): string {
  const recorded = recordedFor(offer.id);
  if (recorded && agrees(offer) && recorded.fillStatus === "success") {
    return `Signed line, ${priceLabel(offer.startPrice, offer.tokenOut)} to ${priceLabel(offer.endPrice, offer.tokenOut)}. The dot is the recorded fill in block ${blockNumber(recorded.fillBlock)}.`;
  }
  if (recorded && agrees(offer) && recorded.fillStatus === "reverted") {
    return `Signed line, ${priceLabel(offer.startPrice, offer.tokenOut)} to ${priceLabel(offer.endPrice, offer.tokenOut)}. The attempted fill in block ${blockNumber(recorded.fillBlock)} reverted; there is no filled mark.`;
  }
  return `Signed line, ${priceLabel(offer.startPrice, offer.tokenOut)} to ${priceLabel(offer.endPrice, offer.tokenOut)}. The book prices a fill from this line and the block time.`;
}

function definition(offer: LiveOffer): HTMLDListElement {
  const list = el("dl", "fields");
  pair(list, "Maker", offer.maker, offer.maker);
  pair(list, "Input", wholeUnits(offer.amountIn, offer.tokenIn), offer.amountIn.toString());
  pair(list, "Start price", priceLabel(offer.startPrice, offer.tokenOut), offer.startPrice.toString());
  pair(list, "End price", priceLabel(offer.endPrice, offer.tokenOut), offer.endPrice.toString());
  pair(list, "Window", whenUtc(offer.startTime), `ends ${whenUtc(offer.endTime)}`);
  const delaySeconds = Math.round(Number(offer.cancelDelay) * 1.3);
  pair(
    list,
    "Cancel delay",
    `${offer.cancelDelay.toString()} blocks`,
    `signed delay · about ${delaySeconds} seconds`,
  );
  pair(
    list,
    "Cancel ready",
    offer.cancelReadyAt > 0n ? blockNumber(offer.cancelReadyAt) : "not requested",
    offer.cancelReadyAt > 0n ? `block ${offer.cancelReadyAt}` : "no cancel",
  );
  pair(list, "Fee", `${offer.feeBps} bps`, offer.feeBps === 0 ? "none taken" : offer.feeRecipient);
  pair(list, "Recipient", offer.recipient, "where the output goes");
  return list;
}

function pair(list: HTMLDListElement, label: string, whole: string, raw: string): void {
  const term = el("dt", "", label);
  const value = el("dd");
  value.append(whole);
  if (raw !== whole) value.append(el("span", "raw", raw));
  if (label === "Maker" || label === "Recipient") {
    value.append(" ", copyButton(whole, label));
  }
  list.append(term, value);
}

function recordedBlock(offer: LiveOffer): HTMLElement {
  const block = el("section", "outcome");
  block.append(sectionHead("Record", "Recorded outcome"));
  const recorded = recordedFor(offer.id);
  if (!recorded) {
    block.append(
      el("p", "", "This offer is not in the run log. The fields above are the chain."),
    );
    return block;
  }
  if (!agrees(offer)) {
    block.append(
      el(
        "p",
        "",
        "The chain and docs/RUN.md disagree. The fields above are the chain. The recorded hashes are still in the record.",
      ),
    );
    return block;
  }

  if (recorded.fillStatus === "success") {
    const diff = recorded.cancelReadyAt - recorded.fillBlock;
    block.append(
      el(
        "p",
        "",
        `The fill cleared in block ${blockNumber(recorded.fillBlock)}, ${blockNumber(diff)} blocks before cancelReadyAt. The book paid the signed recipient and moved the input to the filler.`,
      ),
    );
    const price = el("p", "mono");
    price.textContent = `unit price ${recorded.unitPrice.toString()} · payment ${recorded.gross.toString()} fUSD base units`;
    block.append(price);
  } else {
    block.append(
      el(
        "p",
        "",
        `The cancel matured at block ${blockNumber(recorded.cancelReadyAt)}. The fill at block ${blockNumber(recorded.fillBlock)} is a failed receipt. finalizeCancel returned the input to idle.`,
      ),
    );
  }

  const fillHash = runHash(recorded.runTitle, recorded.fillStep);
  if (fillHash) {
    block.append(el("p", "hash-label", "Fill receipt"));
    block.append(hashRow(fillHash, shortHash(fillHash)));
  }
  const cancelHash = runHash(recorded.runTitle, "ML-DSA startCancel");
  if (cancelHash) {
    block.append(el("p", "hash-label", "ML-DSA cancel signature"));
    block.append(hashRow(cancelHash, shortHash(cancelHash)));
  }
  if (recorded.fillStatus === "reverted") {
    const finalizeHash = runHash(recorded.runTitle, "finalizeCancel");
    if (finalizeHash) {
      block.append(el("p", "hash-label", "finalizeCancel receipt"));
      block.append(hashRow(finalizeHash, shortHash(finalizeHash)));
    }
  }
  block.append(
    el(
      "p",
      "note",
      "The explorer opens on mainnet. Set its header to Testnet before reading a Diana hash. Every hash here is from docs/RUN.md.",
    ),
  );
  const record = el("a", "quiet-button", "All receipts");
  record.href = "#/record";
  block.append(record);
  return block;
}
