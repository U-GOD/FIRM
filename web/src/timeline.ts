import { blockNumber } from "./format.js";
import { el } from "./dom.js";

type TimelineInput = {
  cancelStart?: bigint;
  cancelReadyAt: bigint;
  fillBlock?: bigint;
  fillStatus?: "success" | "reverted";
  live?: boolean;
};

type Row = {
  block: bigint;
  label: string;
  detail: string;
  tone: "ink" | "filled" | "cancelled" | "quiet";
};

/** The block sequence is the promise: a fill still clears before cancelReadyAt. */
export function blockTimeline(input: TimelineInput): HTMLElement {
  const wrap = el("div", "block-timeline");
  wrap.append(
    el(
      "p",
      "eyebrow",
      input.live ? "Cancel and fill sequence" : "Recorded block sequence",
    ),
  );

  const rows: Row[] = [];
  if (input.cancelStart !== undefined) {
    rows.push({
      block: input.cancelStart,
      label: "Cancel starts",
      detail: "ML-DSA-87 signature accepted",
      tone: "ink",
    });
  }
  const pricedFill = input.fillBlock !== undefined;
  const fillCleared =
    pricedFill && input.fillStatus === "success" && input.fillBlock! < input.cancelReadyAt;
  const fillReverted =
    pricedFill && (input.fillStatus === "reverted" || input.fillBlock! >= input.cancelReadyAt);
  rows.push({
    block: input.cancelReadyAt,
    label: "Cancel ready",
    detail: fillCleared
      ? "The delay matures after the fill"
      : fillReverted
        ? "The delay matures; a fill now reverts"
        : "After this block, a fill reverts",
    tone: "quiet",
  });
  if (input.fillBlock !== undefined) {
    const ready = input.cancelReadyAt;
    const diff = input.fillBlock - ready;
    const when =
      diff < 0n
        ? `${blockNumber(-diff)} blocks before ready`
        : diff === 0n
          ? "in the ready block"
          : `${blockNumber(diff)} blocks after ready`;
    rows.push({
      block: input.fillBlock,
      label: input.fillStatus === "reverted" ? "Fill reverts" : "Fill clears",
      detail: when,
      tone: input.fillStatus === "reverted" ? "cancelled" : "filled",
    });
  }
  rows.sort((a, b) => Number(a.block - b.block));

  const list = el("ol", "timeline-list");
  for (const row of rows) {
    const item = el("li", "timeline-row");
    item.dataset.tone = row.tone;
    const marker = el("span", "timeline-marker");
    const copy = el("div", "timeline-copy");
    const main = el("div", "timeline-main");
    main.append(el("span", "timeline-label", row.label));
    main.append(el("span", "timeline-detail", row.detail));
    const block = el("span", "timeline-block", `block ${blockNumber(row.block)}`);
    copy.append(main, block);
    item.append(marker, copy);
    list.append(item);
  }
  wrap.append(list);

  const caption = el(
    "p",
    "timeline-caption",
    input.live
      ? "A fill clears until the signed delay matures. After that block, the book refuses it."
      : "The fill and the cancel are separate signatures. The block order decides which one lands.",
  );
  wrap.append(caption);
  return wrap;
}
