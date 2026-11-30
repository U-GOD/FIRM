import { el, hashRow } from "./dom.js";
import { blockNumber, shortHash } from "./format.js";
import { RECORDED, RUNS } from "./runs.js";
import { blockTimeline } from "./timeline.js";

export function recordView(): HTMLElement {
  const page = el("article", "view");
  const back = el("a", "back", "Book");
  back.href = "#/";
  page.append(back);

  const head = el("div", "record-head");
  const title = el("div");
  title.append(el("p", "eyebrow", "Run log / Diana testnet"), el("h1", "", "Record"));
  head.append(
    title,
    el(
      "p",
      "note",
      "Every hash below is copied from docs/RUN.md. Nothing on this page is a sample.",
    ),
  );
  page.append(head);
  page.append(
    el(
      "p",
      "record-lede",
      "The book has three recorded outcomes. Offer A fills before the post-quantum cancel matures. Offer B lets the cancel mature, and the fill reverts. Offer C is the new live-workflow fill during its cancel delay. The hashes are the evidence.",
    ),
  );
  page.append(
    el(
      "p",
      "record-warning",
      "Links open explore.qore.network. That site starts on mainnet. Set its header to Testnet before reading a Diana hash.",
    ),
  );

  for (const run of [...RUNS].sort((left, right) => Number(left.id - right.id))) {
    page.append(runSection(run));
  }
  return page;
}

function runSection(run: (typeof RUNS)[number]): HTMLElement {
  const { id, title, rows } = run;
  const section = el("section", "run");
  const recorded = id === 1n ? RECORDED.offerA : id === 2n ? RECORDED.offerB : RECORDED.offerC;
  const filled = recorded.fillStatus === "success";
  const runHead = el("div", "run-head");
  const heading = el("div");
  heading.append(
    el("p", "eyebrow", `Offer ${id} / run log`),
    el("h2", "", title),
  );
  runHead.append(
    heading,
    el(
      "p",
      `status ${filled ? "filled" : "cancelled"}`,
      filled ? "Filled" : "Cancelled",
    ),
  );
  section.append(runHead);

  const diff = recorded.cancelReadyAt - recorded.fillBlock;
  const attacker = title === "Offer A";
  const summary = filled
    ? attacker
      ? `The attacker's startCancel, fill at a price of 1, and withdraw all reverted. The ML-DSA cancel started at block ${blockNumber(recorded.cancelStart)} and matured at ${blockNumber(recorded.cancelReadyAt)}. The fill at ${blockNumber(recorded.fillBlock)} still cleared, ${blockNumber(diff)} blocks before the delay ended.`
      : `The ML-DSA cancel started at block ${blockNumber(recorded.cancelStart)} and matured at ${blockNumber(recorded.cancelReadyAt)}. The fill at ${blockNumber(recorded.fillBlock)} still cleared, ${blockNumber(diff)} blocks before the delay ended. The output went to the signed recipient.`
    : `The ML-DSA cancel started at block ${blockNumber(recorded.cancelStart)} and matured at ${blockNumber(recorded.cancelReadyAt)}. The fill at ${blockNumber(recorded.fillBlock)} reverted, ${blockNumber(-diff)} blocks after the delay ended. finalizeCancel returned the input to idle.`;
  section.append(el("p", "run-summary", summary));

  const grid = el("div", "run-grid");
  grid.append(
    blockTimeline({
      cancelStart: recorded.cancelStart,
      cancelReadyAt: recorded.cancelReadyAt,
      fillBlock: recorded.fillBlock,
      fillStatus: recorded.fillStatus,
    }),
  );

  const table = el("table", "receipts");
  const thead = el("thead");
  const headRow = el("tr");
  for (const label of ["Step", "Receipt", "Status"]) {
    const th = el("th", "", label);
    th.scope = "col";
    headRow.append(th);
  }
  thead.append(headRow);
  const tbody = el("tbody");
  for (const row of rows) {
    const item = el("tr");
    const step = el("td", "step", row.step);
    step.dataset.label = "Step";
    const receipt = el("td");
    receipt.dataset.label = "Receipt";
    receipt.append(hashRow(row.hash, shortHash(row.hash)));
    const status = el("td");
    status.dataset.label = "Status";
    const reverted = /attacker|matured fill/i.test(row.step);
    status.append(
      el(
        "span",
        `receipt-status ${reverted ? "revert" : "success"}`,
        reverted ? "Reverted" : "Confirmed",
      ),
    );
    item.append(step, receipt, status);
    tbody.append(item);
  }
  table.append(thead, tbody);
  grid.append(table);
  section.append(grid);
  return section;
}
