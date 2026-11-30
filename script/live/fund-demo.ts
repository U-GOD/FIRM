import {
  FETH_TOKEN,
  approveData,
  bankBalances,
  bookAbi,
  bookAddress,
  confirm,
  connect,
  convertMsg,
  denomFor,
  erc20Abi,
  erc20Balance,
  evmCall,
  loadEnvFile,
  accounts,
  publicClient,
  send,
} from "./book.js";
import { encodeFunctionData, type Address } from "viem";

/** Fund the maker's idle balance once, enough for the recording offer and a judge-facing offer. */
const DEPOSIT = 30_000_000_000_000_000n;

async function main(): Promise<void> {
  loadEnvFile();
  const { maker } = await accounts();
  const book = bookAddress();
  const client = publicClient();
  const transport = await connect();
  const makerEvm = maker.evm as Address;
  const hashes: Record<string, string> = {};
  try {
    const held = await erc20Balance(client, FETH_TOKEN, makerEvm);
    if (held < DEPOSIT) {
      const balances = await bankBalances(maker.cosmos);
      const denom = denomFor(balances, FETH_TOKEN);
      hashes.convert = await send(
        transport,
        maker,
        [convertMsg(maker.cosmos, maker.evm, denom, DEPOSIT - held)],
        "hybrid",
      );
      console.log(`convert ${hashes.convert}`);
      await confirm(hashes.convert, true);
    }

    const allowance = await client.readContract({
      address: FETH_TOKEN,
      abi: erc20Abi,
      functionName: "allowance",
      args: [makerEvm, book],
    });
    if (allowance < DEPOSIT) {
      hashes.approve = await send(
        transport,
        maker,
        [evmCall(maker.cosmos, FETH_TOKEN, approveData(book, DEPOSIT))],
        "hybrid",
      );
      console.log(`approve ${hashes.approve}`);
      await confirm(hashes.approve, true);
    }

    const idle = await client.readContract({
      address: book,
      abi: bookAbi,
      functionName: "idle",
      args: [makerEvm, FETH_TOKEN],
    });
    if (idle < DEPOSIT) {
      hashes.deposit = await send(
        transport,
        maker,
        [
          evmCall(
            maker.cosmos,
            book,
            encodeFunctionData({ abi: bookAbi, functionName: "deposit", args: [FETH_TOKEN, DEPOSIT] }),
          ),
        ],
        "hybrid",
      );
      console.log(`deposit ${hashes.deposit}`);
      await confirm(hashes.deposit, true);
    }

    hashes.clear = await send(
      transport,
      maker,
      [evmCall(maker.cosmos, FETH_TOKEN, approveData(book, 0n))],
      "hybrid",
    );
    console.log(`clear ${hashes.clear}`);
    await confirm(hashes.clear, true);

    const idleAfter = await client.readContract({
      address: book,
      abi: bookAbi,
      functionName: "idle",
      args: [makerEvm, FETH_TOKEN],
    });
    console.log(JSON.stringify({ hashes, idleAfter: idleAfter.toString() }, null, 2));
    if (idleAfter < DEPOSIT) throw new Error(`idle after funding is ${idleAfter}, expected at least ${DEPOSIT}`);
  } finally {
    transport.disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
