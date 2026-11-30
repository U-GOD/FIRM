# FIRM — judge checklist

Category: **Post-Quantum dApp**  
Book: `0x9faf23f3014c0922ca7d70da87b6783a3d2b5619`  
Chain: QoreChain Diana, EVM chain id 9800  
Live: https://firm-wine.vercel.app  
Video: https://youtu.be/zoSd1IKWAY8  
Repository: https://github.com/U-GOD/FIRM  
Team: `@U-GOD` (solo)

## Category requirements

| Requirement | Evidence |
| --- | --- |
| Scoped EVM window | `docs/RUN.md` records the deployer, attacker, and filler windows. The page says browser writes need an EVM window; the scripts open it. The project page shows this feature verified. |
| `pqcVerify` and `pqcKeyStatus` | `contracts/OfferBook.sol` `_verify` calls `pqcKeyStatus` at `0x0000000000000000000000000000000000000a02` and `pqcVerify` at `0x0000000000000000000000000000000000000a01`. There is no owner and no upgrade. `npm run spike` checks the real precompile; `docs/SPIKE.md` has the receipts. |
| Two-stage QCAI audit | Stage 1: 72/100. Stage 2: 78/100. Both medium; quantum readiness was not scored. Reports and responses are in `docs/AUDIT.md`, with PDFs in `docs/audit/`. |
| Foundry tests | 32 tests across 5 suites, including curve fuzzing, replay rejection, classical-key rejection, and the balance invariant. Run `forge test`. |

The site currently labels **Solidity PQC signature check** and **PQC key status** as *Declared* rather than *Verified*. The automatic checker did not detect the internal staticcalls; the code path and precompile addresses above are the evidence. `qorechain-pqc` is also Declared; the repo imports the same ML-DSA-87 bytes and credits the package in `IMPLEMENTATION.md`.

## Real workflow

- **Offer 4** was opened, cancelled, and filled on Diana on 30 November 2026.
  - Open: `2AECE70748DE312B2731B362ED08B9AB39E58A5123F52D10D1E3A4F7CD0936C7`
  - ML-DSA cancel: `B542E874308F8CBBF66EF4937697058B9DA0F78DCD013F03462097379C703B73` at block 11,000,704
  - Fill: `10DD61A3686F6B89276A6E6956A7AB4ED08D0B13A5487743167AAC5AF9418CF0` at block 11,000,707
  - `cancelReadyAt`: 11,000,744 — the fill cleared 37 blocks before it.
- **Offer 5** is left open for the judges: 0.01 fETH, 20 → 16 fUSD, 40-block delay, until 7 December 2026 01:21 UTC.
  - Open: `7F81096674715679FAE35D334B36D82E713137060B1A6B549B55322AB5EEE76C`
- The full history is in `docs/RUN.md`; the app’s Record page lists all three recorded outcomes and 38 receipts.

## Limits, stated plainly

- Diana testnet only. Mainnet PQC precompiles are not live.
- The filler of the recorded offers is the team’s second key. There are no outside users or market makers, and the README says so.
- The browser can read the book. A browser deposit or fill also needs an EVM authorisation window; the page cannot open one. Opening, cancelling, and withdrawing stay in the signed scripts.
- The `QCAI` audits are risk reviews, not a guarantee. Both are medium.
- The automatic project-page badges are not the product. The code, tests, audits, and receipts are.

## Re-run the checks

```bash
cd /mnt/c/Users/HP/Documents/FIRM
forge test
npm run spike
npm run check
npm run build
```

The live page is the output of `web/`. The scripts use `.env` keys and never ask for a wallet extension.

## Suggested reading order

1. This checklist.
2. `README.md` — product story and limits.
3. `docs/RUN.md` — every recorded hash.
4. `contracts/OfferBook.sol` — the precompile calls and accounting.
5. `docs/AUDIT.md` — the two QCAI stages.
6. The live page and the 2:37 video.
