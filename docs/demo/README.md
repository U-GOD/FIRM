# FIRM demo cuts

Watch: https://youtu.be/zoSd1IKWAY8

Recorded on 30 November 2026 against the live settlement book on QoreChain
Diana. The cut uses the public page and live chain reads. It does not use a
browser wallet extension.

| File | Length | Audio | Notes |
| --- | --- | --- | --- |
| `firm-demo.mp4` | 2:37 | Synthetic narrator | The real Offer 4 open, cancel, and fill; the live Offer 5; the attack; the receipts. |
| `firm-clean.mp4` | 2:37 | None | The same caption-only master for a human voiceover. |

Both are 1920×1080, 25 fps, H.264. The captions are baked into the picture.

## What the recording shows

1. The live book on Diana with Offer 5 open for the judges and Offer 4 filled.
2. Offer 4's recorded block sequence: cancel at 11,000,704, fill at 11,000,707, 37 blocks before `cancelReadyAt` 11,000,744.
3. The published secp256k1 key's three reverted calls against Offer 1.
4. Offer B's matured cancel and reverted fill.
5. The full record, including the new Offer C receipts from the live workflow.
6. Offer 5's fill desk, the EVM-window caveat, and the signed-script boundary.

The real transactions were run before the capture: the funding, Offer 4 open,
the ML-DSA cancel, and the fill are in [`../RUN.md`](../RUN.md). The video shows
the resulting chain state and receipts, not a staged mock. Offer 3 expired after
the first take; Offer 4 is the new workflow. Offer 5 remains open until
7 December 2026.

The narrator is synthetic. Use `firm-clean.mp4` if you want to record the cue
sheet in your own voice. The exact cues are in [`VOICEOVER.md`](VOICEOVER.md).

## Why there is no wallet

The app reads the book with viem. A browser can deposit or fill only while a
Diana EVM authorisation window is open; the page cannot open one. The real
workflow therefore runs through the scripts with the keys in `.env`, and the
video shows the resulting receipts. No wallet popup, fake demo balance, or
invented signature appears in the cut.
