import { encodeFunctionData, getAddress, keccak256, type Address } from "viem";
import {
  FETH_TOKEN,
  FUSD_TOKEN,
  ZERO,
  accounts,
  bookAbi,
  confirm,
  connect,
  evmCall,
  loadEnvFile,
  publicClient,
  send,
  signMlDsa,
  verifyMlDsa,
} from "./book.js";
import { CHAIN_ID, encodeOffer, type OfferTerms } from "./message.js";

/** Small live offer for the recording. The maker keeps 1 base unit idle. */
const AMOUNT = BigInt(process.env.OFFER_AMOUNT ?? "10000000000000000");
const DURATION = BigInt(process.env.OFFER_DURATION ?? "7200");
const DELAY = 40n;
const START_PRICE = 20_000_000n;
const END_PRICE = 16_000_000n;

async function main(): Promise<void> {
  loadEnvFile();
  const { maker } = await accounts();
  const book = (process.env.BOOK_ADDRESS ?? "").trim() as Address;
  if (!book) throw new Error("BOOK_ADDRESS is not set");

  const transport = await connect();
  const client = publicClient();
  try {
    const makerEvm = getAddress(maker.evm) as Address;
    const [nextId, idle, nonce, block] = await Promise.all([
      client.readContract({ address: book, abi: bookAbi, functionName: "nextId" }),
      client.readContract({
        address: book,
        abi: bookAbi,
        functionName: "idle",
        args: [makerEvm, FETH_TOKEN],
      }),
      client.readContract({
        address: book,
        abi: bookAbi,
        functionName: "nonces",
        args: [makerEvm],
      }),
      client.getBlock(),
    ]);

    if (idle < AMOUNT) {
      throw new Error(`maker idle is ${idle}, need ${AMOUNT} fETH base units`);
    }

    const terms: OfferTerms = {
      maker: makerEvm,
      tokenIn: FETH_TOKEN,
      tokenOut: FUSD_TOKEN,
      amountIn: AMOUNT,
      startPrice: START_PRICE,
      endPrice: END_PRICE,
      startTime: block.timestamp,
      endTime: block.timestamp + DURATION,
      recipient: makerEvm,
      cancelDelay: DELAY,
      nonce,
      feeBps: 0n,
      feeRecipient: ZERO,
    };
    const message = encodeOffer(terms, book, CHAIN_ID);
    const signature = signMlDsa(message, maker.pqc.secretKey);
    verifyMlDsa(signature, message, maker.pqc.publicKey);

    const hash = await send(
      transport,
      maker,
      [
        evmCall(
          maker.cosmos,
          book,
          encodeFunctionData({ abi: bookAbi, functionName: "open", args: [terms, signature] }),
        ),
      ],
      "hybrid",
      20_000_000,
    );
    const height = await confirm(hash, true);
    const afterId = await client.readContract({ address: book, abi: bookAbi, functionName: "nextId" });
    const id = afterId - 1n;

    console.log(JSON.stringify({
      id: id.toString(),
      hash,
      height,
      maker: makerEvm,
      amountIn: AMOUNT.toString(),
      startPrice: START_PRICE.toString(),
      endPrice: END_PRICE.toString(),
      startTime: terms.startTime.toString(),
      endTime: terms.endTime.toString(),
      cancelDelay: DELAY.toString(),
      termsHash: keccak256(message),
      priorNextId: nextId.toString(),
      idleBefore: idle.toString(),
    }, null, 2));
  } finally {
    transport.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
