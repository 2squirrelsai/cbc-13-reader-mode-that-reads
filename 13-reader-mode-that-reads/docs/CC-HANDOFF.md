# Claude Code Handoff — Reader Mode That Reads

## Context

Build a reader-view extension that filters an article **by intent** — "just the
recipe", "methods only", "the tables, drop the prose" — and renders the author's
own words, verbatim, with everything else hidden but recoverable.

Reader mode has been solved badly for fifteen years. Every implementation runs the
same text-density heuristic and fails the same way: it keeps the author's 900-word
anecdote and drops the ingredient table, because the anecdote is prose and the
table is markup. Reader Mode sits at ~100K installs and **3.1 stars** — enough
people want it to prove demand, enough are unhappy to prove the heuristic fails.

**This is not a summarizer.** Chrome ships a free on-device Summarizer and anything
producing shorter *new* text is commoditized. This produces a *subset of the
original*, which means the output is citable and cannot hallucinate.

## Tech Stack

- Chrome Extension MV3, `minimum_chrome_version: 138`
- JavaScript, ESM, JSDoc types, no TypeScript
- `@cbc/core`: `capture/` (extract + anchor), `route/`, `consent/`, `store/`, `panel/`
- Local inference: Chrome Prompt API (stable in extensions at 138)
- Cloud inference: Anthropic Messages API, only for arbitrary intents
- Runtime dependencies: none. No backend.

## Project Location

```
/Users/anthonyturner/projects/claude-browser-extensions/13-reader-mode-that-reads
```

## Requirements

1. Ship the manifest in `docs/TECH-SPEC.md` §1.
2. Two deterministic extraction passes: structure classification and heading
   hierarchy. Tables and code blocks are preserved as units, never split.
3. Implement `assertVerbatim` and run it on every emitted block before render.
   Failure drops the block, logs it, and surfaces the count.
4. **The renderer receives anchors and offsets, never model-generated prose.**
5. Six built-in intents: `recipe`, `methods`, `tables`, `code`, `conclusion`,
   `no-preamble`. `tables` and `code` use no model at all.
6. Arbitrary intent via the cloud tier: send block labels and first sentences,
   receive block IDs. Selection, not generation.
7. Reader view is a full extension page, not a side panel.
8. Dropped-content count always visible and expandable.
9. Typography persisted per origin.
10. "Show original" always available; the source page is never modified.
11. Print stylesheet and Markdown export with source URL and a filtered note.
12. Handle every row of the §6 failure-mode table.

## Architecture & Design Decisions

Settled.

- **The model selects; the extractor emits.** This inversion is what makes
  hallucination structurally impossible rather than merely unlikely.
- **Every output span exists verbatim in the source**, enforced by assertion.
- **Tables and code are units.** Flattening a table into prose is the classic
  failure and it is unacceptable.
- **Free tier is the strategy.** Six intents cover most real use and run locally.
- **Full page, not side panel.** Reading in a 400px column is the problem.
- The underlying page is never modified.

## File Structure

```
13-reader-mode-that-reads/
├── manifest.json
├── icons/{16,32,48,128}.png     # node tools/icons.mjs 13-reader-mode-that-reads "#e08b5f"
└── src/
    ├── sw/{sw.js,extract.js,intent.js}
    ├── inject/structure.js       # injected, self-contained: block classification
    ├── reader/{reader.html,reader.js,reader.css}
    └── options/{options.html,options.js}
```

## What NOT to Do

- Do NOT rewrite, paraphrase, or summarize. If a word is in the output it was in
  the source.
- Do NOT let model-generated text reach the renderer. Anchors only.
- Do NOT split a table or a code block.
- Do NOT silently drop content — count it and make it expandable.
- Do NOT render a blank page when an intent matches nothing. Say so.
- Do NOT modify the underlying page.
- Do NOT OCR a scanned PDF silently.
- Do NOT put the reader view in the side panel.
- Do NOT require an API key for the six built-in intents.
- Do NOT add content scripts, `tabs`, or host permissions.
- Do NOT use `setTimeout`/`setInterval` in the service worker.
- Do NOT make the `onMessage` listener `async`.
- Do NOT add runtime npm dependencies.

## Phasing

1. **Extract + structure** — classification, heading hierarchy, `assertVerbatim`,
   reader page. *Verify:* tables and code survive; assertion fails loudly.
2. **Built-in intents** — six intents, `tables`/`code` model-free. *Verify:* recipe
   page drops the memoir and reports the count; all six work with no key.
3. **Arbitrary intent + polish** — cloud tier, typography per origin, print,
   export. *Verify:* every row of the failure table.

## Deliverable Checklist

- [ ] Loads unpacked with no permission dialog
- [ ] `pnpm verify 13` passes
- [ ] `assertVerbatim` on every block; failures visible
- [ ] Renderer never receives generated prose
- [ ] Tables and code survive as units
- [ ] `tables`/`code` need no model
- [ ] Six intents work with no API key
- [ ] Dropped count shown and expandable
- [ ] Zero-match says so rather than rendering blank
- [ ] Typography persists per origin
- [ ] Source page never modified; original one click away
- [ ] Export carries source URL + filtered note
- [ ] Zero runtime dependencies
