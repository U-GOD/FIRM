# FIRM demo cuts

Recorded on 29 November 2026 against the live settlement book on QoreChain
Diana. The recording uses the public page and the chain reads. It does not use
a browser wallet extension.

| File | Length | Audio | Notes |
| --- | --- | --- | --- |
| `firm-demo.mp4` | 2:39 | Synthetic scratch voiceover | Captioned walkthrough of the live book, the recorded A/B evidence, and the attack. |
| `firm-clean.mp4` | 2:39 | None | The same caption-only master for a human voiceover. |

Both are 1920×1080, 25 fps, H.264. The captions are baked into the picture.

## What the recording shows

1. The live book on Diana, including Offer 3 open for the recording.
2. Offer 1's price line, cancel start, fill block, and recorded receipt.
3. The published secp256k1 key's three reverted calls.
4. Offer B's matured cancel and reverted fill.
5. The full receipt record.
6. The EVM-window caveat and the signed-script boundary.

Offer 3 was opened for the recording and was not filled in this cut. The
recorded A/B hashes remain the fill/cancel evidence. If Offer 3 is filled later,
its receipt belongs in [`../RUN.md`](../RUN.md).

The synthetic voiceover is a scratch track. Use `firm-clean.mp4` if you want to
record the cue sheet in your own voice. The exact cues are in
[`VOICEOVER.md`](VOICEOVER.md).

## Why there is no wallet

The app reads the book with viem. A browser can deposit or fill only while a
Diana EVM authorisation window is open; the page cannot open one. The recording
therefore shows the live read plus the already recorded hybrid transactions.
No wallet popup, fake demo balance, or invented signature appears in the cut.
