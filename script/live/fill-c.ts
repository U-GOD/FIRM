import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import {
  accounts,
  bookAddress,
  connect,
  loadEnvFile,
  publicClient,
  readOffer,
  type OfferState,
} from "./book.js";
import { runFill } from "./fill.js";

const STATE_PATH = "broadcast/offer-c-fill.json";

function loadState(): OfferState {
  if (!existsSync(STATE_PATH)) return { offerId: "3" };
  return JSON.parse(readFileSync(STATE_PATH, "utf8")) as OfferState;
}

function saveState(state: OfferState): void {
  mkdirSync("broadcast", { recursive: true });
  writeFileSync(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`);
}

async function main(): Promise<void> {
  loadEnvFile();
  const { maker, filler } = await accounts();
  const requestedId = process.env.OFFER_ID?.trim() || "3";
  let state = loadState();
  if (state.offerId !== requestedId) state = { offerId: requestedId };
  state.offerId = requestedId;

  const book = bookAddress();
  const client = publicClient();
  const id = BigInt(requestedId);
  const [offer, block] = await Promise.all([
    readOffer(client, book, id),
    client.getBlock(),
  ]);
  if (offer.status !== 1 && offer.status !== 3) {
    throw new Error(`Offer ${requestedId} status ${offer.status}; it is not open.`);
  }
  if (block.timestamp > offer.endTime) {
    throw new Error(
      `Offer ${requestedId} window closed at ${new Date(Number(offer.endTime) * 1000).toISOString()}; ` +
      "open a fresh offer before running fill-c.",
    );
  }
  if (offer.cancelReadyAt !== 0n && block.number >= offer.cancelReadyAt) {
    throw new Error(`Offer ${requestedId} cancel matured; a fill reverts.`);
  }

  const transport = await connect();
  try {
    await runFill({
      transport,
      publicClient: client,
      maker,
      filler,
      book,
      state,
      save: () => saveState(state),
    });
  } finally {
    transport.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
