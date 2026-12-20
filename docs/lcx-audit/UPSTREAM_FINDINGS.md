# Public LCX Git baseline

Scope: all advertised Git refs when snapped (five heads, six PR head/merge refs, two tags); 29 reachable commits and 24 byte-distinct named LCX JSON blobs. The exact blob SHA, SHA-256, entity counts, and every commit/path occurrence are in upstream_inventory.json. This identifies public source lineage, not a user's installed Voyage revision. Git refs and release asset associations are not proof of runtime behavior.

| Line | Tip / artifact | Evidence and reusable lesson |
|---|---|---|
| V37 stable | 992013c / 3dbd2cdf | Keep the historical complete world export separate from the installable template. Archive parity is a release invariant, not a constraint on experimental iterations. |
| Native-clock preview | 2e03d40 / 04d71291 | Native day/period is authoritative. Keep unprocessed catch-up as durable debt; bound each drain and preserve residual debt rather than coalescing it away. |
| Positive-practice preview | 89d0e0d / 17d230c2 | Keep a failed but actually attempted action distinct from an achieved capability; require native player attribution and source/receipt-based deduplication; filter owner-only practice before ranking/truncating retrieval. Do not use ambient multiplayer narration as attribution. |
| Alpha 38.7 review | 58bf010 / ac225642 and dfd85c56 | Use event-driven idle work only with a recovery wake; keep registry/build identity cheap; avoid idle serialization and empty work writes. Preserve existing staged recovery, actor attribution, and companion ownership. Grouped hooks can increase rollback blast radius and should not be combined just to save a slot. |
| V39 rev. 9 review | 8388b3e / 1384f95e | Keep the component envelope separate from behavior. Treat policy admission as opt-in and scoped per player; pre-init/recovery policy needs deterministic readback. Do not assume this candidate is validated on 39.20. |

Test command published in README and the main release workflow:
`python -m unittest discover -s tests -p 'test_*.py' -v`.

- main, Alpha review and V39 review: 3/3 pass. On review branches these published tests cover the unchanged stable root files only.
- native-clock preview: 2/3; positive-practice preview: 5/6. Both red results are archived full export parity against modified candidate root JSON. The three practice-specific assertions pass.
- JS syntax compile with Node Function constructor: 1,869 script occurrences, 188 byte-distinct bodies, zero errors. This is not Voyage Studio validation or evidence of runtime performance.
- The Alpha README describes smoke.cjs and validate.cjs, but those scripts are absent from the audited Git tree. Do not advertise that historical smoke run as reproduced.
