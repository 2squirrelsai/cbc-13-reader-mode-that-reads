# 13 · Reader Mode That Reads

> The recipe without the 900-word memoir.

**Status:** skeleton. **Build order:** after `@cbc/core`.

## Why the incumbent fails

Reader Mode: ~100K installs, **3.1 stars**. Enough demand to prove the need, enough
unhappiness to prove the heuristic doesn't work. Every implementation keeps the
author's anecdote and drops the ingredient table, because the anecdote is prose and
the table is markup.

## Not a summarizer

Chrome ships a free on-device Summarizer. Anything producing shorter *new* text is
commoditized. This produces a **subset of the original**, so the output is citable
and **cannot hallucinate**.

The mechanism: **the model selects blocks; the extractor emits them.** The renderer
receives anchors and offsets, never generated prose, and `assertVerbatim` runs on
every block before render. That inversion makes hallucination structurally
impossible rather than merely unlikely.

## Free tier is the strategy

Six intents — recipe, methods, tables, code, conclusion, no-preamble — cover most
real use and run locally. `tables` and `code` need **no model at all**. Arbitrary
natural-language intents use Claude, and that's a real step up rather than a gate.

## Docs

| | |
|---|---|
| [`docs/PRD.md`](docs/PRD.md) | Problem, why not a summarizer, free-tier strategy |
| [`docs/TECH-SPEC.md`](docs/TECH-SPEC.md) | The verbatim guarantee, extraction passes, intent resolution |
| [`docs/CC-HANDOFF.md`](docs/CC-HANDOFF.md) | Paste-ready Claude Code build brief |
