# FIRM voiceover cue sheet

Watch: https://youtu.be/zoSd1IKWAY8

These are the captions in `firm-clean.mp4`. The synthetic narrator in
`firm-demo.mp4` follows the same order. Read them in your own voice over the
clean master if you want a human take.

Target: about 2:20 of speaking across the 2:37 cut. The pauses around the
recorded blocks are intentional.

| Time | Say something like |
| --- | --- |
| 0:00 | A firm offer is a standing promise. The maker signs one ML-DSA-87 price line, and the contract prices every fill. |
| 0:12 | On an ordinary chain, the same classical key can pull the offer. FIRM makes the offer a post-quantum object. The classical key can pay gas, but it cannot cancel, reprice, or redirect the inventory. |
| 0:28 | This is the live book on QoreChain Diana. Offer 5 is open for the judges. Offer 4 is the new real fill. Both use the same 20 to 16 fUSD line and a 40-block cancel delay. |
| 0:45 | The published classical key tried three calls on Offer 1: startCancel, a fill at a price of one, and withdraw. Three reverts. |
| 0:56 | Offer 4 is the real workflow. The maker started a cancel at block 11,000,704. The fill cleared at 11,000,707, 37 blocks before the cancel matured. |
| 1:12 | The filler sends no price. The contract prices the fill from the signed line and the block time. The output goes to the recipient named in the signature. |
| 1:25 | The real ML-DSA key started the cancel. The fill still cleared during the delay. |
| 1:33 | Offer 2 is the other ending. The cancel matured, the fill reverted, and finalizeCancel returned the input to the maker's idle balance. |
| 1:44 | The record now holds three real outcomes, including the new Offer C receipts. The filler is our second key. There is no outside market maker. |
| 1:56 | A browser can read and fill while an EVM window is open. Opening, cancelling, and withdrawing stay in the signed scripts. Mainnet verification is not live. |
| 2:09 | Offer 5 remains open on Diana until 7 December. The recorded hashes are the evidence. |
| 2:18 | FIRM. A firm offer the classical key cannot pull. |

## If you record a human take

- Use `firm-clean.mp4`; it has captions and no audio.
- Record at 48 kHz, mono or stereo.
- Leave a short pause after each line. The cuts are already paced for it.
- Do not add a wallet popup or a transaction that is not in the repository.
- The filler of the recorded offers is our second key. Keep that sentence.
