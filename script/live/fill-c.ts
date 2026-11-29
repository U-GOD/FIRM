import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import {
  accounts,
  bookAddress,
  connect,
  loadEnvFile,
  publicClient,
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
  const state = loadState();
  const transport = await connect();
  try {
    await runFill({
      transport,
      publicClient: publicClient(),
      maker,
      filler,
      book: bookAddress(),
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
