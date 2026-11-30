# Project page copy

The text below is the replacement for the project page **How it's made** field. It adds the two QCAI audit scores and makes the precompile calls visible to a judge who is skimming.

## How it's made

```text
FIRM is one Solidity 0.8.28 contract, OfferBook, with a linear Curve library and domain-separated OfferBytes messages. There is no owner and no upgrade. The maker, cancel, and withdraw authority is an ML-DSA-87 signature verified by the Diana PQC precompiles at 0x0000000000000000000000000000000000000a01 (pqcVerify) and 0x0000000000000000000000000000000000000a02 (pqcKeyStatus); the classical key can pay gas but is not an authority in the book. The book is deployed at 0x9faf23f3014c0922ca7d70da87b6783a3d2b5619.

Two QCAI reports score the build: stage 1 is 72/100 and stage 2 is 78/100, both medium. Every finding is mapped in docs/AUDIT.md, and the PDFs are in docs/audit/.

The open, cancel, fill, approve, and deposit flow uses QoreChain hybrid MsgCrossVMCall transactions signed with @qorechain/sdk, @qorechain/pqc, and @noble/post-quantum. The frontend is Vite, TypeScript, and viem; it reads offers, block times, balances, and receipts directly from Diana and never holds a key. Browser deposit/fill needs an EVM authorization window; the page states that, and the scripts open the window. Opening, cancelling, and withdrawing stay in scripts.

Foundry covers the curve, replay, classical-key rejection, and a balance invariant (32 tests). Forge uses a mock PQC precompile; npm run spike exercises the real ML-DSA-87 precompile. The hard parts were the cross-VM transaction path, the 512-byte signed payload, and making the block-order story readable without hiding the trust boundary. The book uses fETH and fUSD; fBTC is not used.
```

## Optional About addendum

If the About field has room, append:

```text
Two QCAI reports (72/100 and 78/100) and 32 Foundry tests are in the repository. The full judge checklist is docs/JUDGES.md.
```

## Before saving

- The project page currently shows **Quantum Campus** and **Regional (GH, Middle East and Africa)**. Keep them only if every team member is a verified student and Ghana is the correct region. Otherwise remove them; false eligibility is worse than no award.
- The page may re-run its automatic checks after the edit. If the two Solidity PQC badges stay Declared, leave them: `docs/JUDGES.md` explains the code path and the exact precompile addresses.
- Do not add a wallet popup, a demo balance, or a transaction that is not in `docs/RUN.md`.
