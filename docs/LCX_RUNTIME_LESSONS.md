# LCX runtime lessons and optimization

This review separates repository history, standalone candidate snapshots, embedded host revisions, and save state. A file name, mod reference, or prompt about LCX does not establish the runtime build. Public source provenance is in [the upstream inventory](lcx-audit/upstream_inventory.json); private source exports and identifying metadata are not included.

## Candidate change: rank active promises once

The V37 `lcx_context_relevance` planning trigger used the same score in both the sort comparator and the cooldown filter. It now scores each eligible, public, active promise once per invocation and reuses the number. This is a per-invocation calculation, not a cross-turn cache or a save format change. The comparison, string ID tie-break, cap order, cooldown override, visibility filter, and emitted text are unchanged. The historical release export remains unchanged.

The synthetic 500-promise fixture reduced tag walks from 7,347 to 500 (93.2%) with the same output. Scoring calls are linear in the eligible promise count; sorting remains O(P log P). This is an operation count on one fixture, not a latency or token-savings claim for Voyage. Run:

```sh
python -m unittest discover -s tests -p 'test_*.py' -v
node --test tests/context_relevance.mjs
```

## Reusable lessons

| Evidence from the review | Rule for subsequent changes | Smallest useful regression check |
| --- | --- | --- |
| The same core scripts occur in different host layouts, alongside host-only adapters. Legacy and component exports also give identical script sets different surrounding metadata. | Track engine, compatibility revision, normalized hook definitions, and script identity separately. Treat host hooks and embedded prompt prose as adapters, not patches to import wholesale. Never merge modular LC and fused LCX writers for the same state. | Compare effective trigger ownership, settings and phase after save/readback; require a single writer for each authoritative state key. |
| Native clock previews split authority from elapsed-time bookkeeping. A skip can span multiple scheduled callback windows. | Prefer native day/period when verified. Bound catch-up work and carry forward residual debt, including after reload. Do not invent exact minutes from a named period. | Identical-time replay, missed period, large jump, consecutive drains, and a reload between drains. |
| Historical work-result investigations distinguished emitted success text from an actual settled result. | Separate intent, attempted work, and committed effects. Use a durable receipt tied to the correct actor, job, outcome and replay identity. Never present generated prose or a queued action as completion. A failed real attempt may still be evidence for practice, not a completed task. | Queue a valid job, force one failed attempt, then deliver a valid receipt twice. Only one accepted receipt may commit the result, and the failed attempt must not become success. |
| Event-driven and forecast candidates reduced idle work but differed in wake and recovery coverage. | Filter early, compute reusable scores once, and omit empty writes only when their consumers do not depend on them. Keep a deterministic recovery wake for missed signals; keep staged recovery independent of routine work. | Compare idle, event arrival, missed event plus recovery, equal-score ties, and deferred work over save/reload. |
| Host experiments repeatedly depend on scoped knowledge, stable identity, and owner-only channels. | Filter visibility before ranking and truncation. Keep evidence, debug output and narration separate; do not surface a private candidate or an uncommitted result. | Private/public pair under a tight cap, two players with different permissions, and after reload. |
| A draft that parses may still differ from the installed runtime. Migration can change IDs, order, default resolution, or the host's trigger settings. | Keep engine migration separate from behavior changes. Preserve IDs and authored data. Distinguish absent keys, explicit blanks, and authored overrides; compare against a clean export from the same revision before changing them. | Run the target validator, save, export, and compare the exact installed state; use one targeted native test only for residual uncertainty. |

## What stays separate

- The V39 component-layout preview does not expose the same `lcx_context_relevance` trigger as V37. The optimization was not mechanically copied to it. Neither V39.20 compatibility nor Studio execution is claimed.
- Native time, practice semantics, save recovery, and host integration are independent changes requiring their own acceptance checks. This branch does not combine them or publish a replacement release.
- See [upstream branch findings](lcx-audit/UPSTREAM_FINDINGS.md) for covered baselines and the difference between historical archive parity, syntax checks, and runtime tests.
