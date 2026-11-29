# FIRM voiceover cue sheet

These are the captions in `firm-clean.mp4`. The synthetic track in
`firm-demo.mp4` follows the same order. Read them in your own voice over the
clean master if you want a human take.

Target: about 2:20 of speaking across the 2:39 cut. The pauses around the
recorded blocks are intentional.

| Time | Say something like |
| --- | --- |
| 0:00 | A firm offer is a standing promise. The maker signs one ML-DSA-87 price line, and the contract prices every fill. |
| 0:12 | On an ordinary chain, the same classical key can pull the offer. FIRM makes the offer a post-quantum object. The classical key can pay gas, but it cannot cancel, reprice, or redirect the inventory. |
| 0:28 | This is the live book on QoreChain Diana. Offer 3 is open: 0.01 fETH, a line from 20 to 16 fUSD, and a 40-block cancel delay. |
| 0:44 | Offer 1 is the recorded fill. The maker started a cancel at block 10,698,053. The fill cleared at 10,698,057, 36 blocks before the cancel matured. |
| 1:03 | The filler sends no price. The contract prices the fill from the signed line and the block time. The output goes to the recipient named in the signature. |
| 1:15 | The published classical key tried three calls: startCancel, a fill at a price of one, and withdraw. Three reverts. |
| 1:26 | The real ML-DSA key started the cancel. The fill still cleared during the delay. |
| 1:34 | Offer 2 is the other ending. The cancel matured, the fill reverted, and finalizeCancel returned the input to the maker's idle balance. |
| 1:46 | The record lists every receipt, grouped by offer. The filler of the recorded offer is our second key. There is no outside market maker. |
| 1:57 | A browser can read and fill while an EVM window is open. Opening, cancelling, and withdrawing stay in the signed scripts. Mainnet verification is not live. |
| 2:10 | The delay is the product. A fill before the ready block still clears. A cancel cannot land in the same block and take it back. |
| 2:20 | FIRM. A firm offer the classical key cannot pull. |

## If you record a human take

- Use `firm-clean.mp4`; it has captions and no audio.
- Record at 48 kHz, mono or stereo.
- Leave a short pause after each line. The cuts are already paced for it.
- Do not add a wallet popup or a transaction that is not in the repository.
- The filler of the recorded offer is our second key. Keep that sentence.
