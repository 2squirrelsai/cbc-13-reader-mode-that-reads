# PRD — Reader Mode That Reads

**Project 13 · Write-back · Low build**

> The recipe without the 900-word memoir. The paper's methods section only. The
> article minus the author clearing their throat.

---

## 1. Problem

Reader mode has been solved badly for fifteen years. Every implementation runs the
same heuristic — find the container with the highest text-to-link ratio, strip
everything else — and every implementation fails the same way: it keeps the
author's 900-word childhood anecdote and drops the ingredient table, because the
anecdote is prose and the table is markup.

The install numbers say both halves of this out loud. **Reader Mode: ~100,000
installs, 3.1 stars.** Enough people want it to prove demand; enough of them are
unhappy to prove the heuristic doesn't work. Just Read does better at 200,000 and
4.6 stars, and it still can't tell you which *part* of the article you wanted.

The missing capability isn't better extraction. It's **extraction conditioned on
what you're there for.**

## 2. The idea

You say what you want kept. It keeps that.

- "Just the recipe" → ingredients, quantities, steps. No memoir.
- "Methods and limitations only" → two sections of a paper, verbatim.
- "The tables, drop the prose" → exactly that.
- "What changed in this release" → the diff, not the marketing.
- "Skip the setup, show me the answer" → the bottom of a Stack Overflow thread.

The output is still the page's own text, restructured — never rewritten, never
summarized. That distinction is the product.

## 3. Why this isn't Chrome's Summarizer

Chrome ships a Summarizer API, stable in extensions since 138, free and on-device.
Anything that produces a shorter *new* text is commoditized and should be.

This produces **a subset of the original text**, selected by intent. The words on
screen are the author's words. You can quote them, cite them, and trust that
nothing was paraphrased into a claim the source didn't make.

| | Summarizer | Reader Mode That Reads |
|---|---|---|
| Output | New, shorter text | The original text, filtered |
| Can you cite it? | No | Yes — it's verbatim |
| Can it hallucinate? | Yes | Structurally, no |
| Cost | Free, local | Free for common intents, local |

## 4. The free tier is the strategy

Six or so intents cover most of what anyone ever wants: **recipe, methods, tables,
code, conclusion, remove-preamble.** Those are matchable with a local model plus
deterministic structure detection, which means the common case is free, instant,
private, and works with no API key.

Arbitrary natural-language intents — "just the parts about licensing" — need
Claude. That's the paid step, and it's a genuine step up rather than an artificial
gate.

## 5. Scope

### In
- Six built-in intents, handled locally
- Arbitrary natural-language intent via the cloud tier
- Output is always a subset of the source text, verbatim
- Typography controls: width, size, spacing, theme, font
- Original always one click away
- Deterministic structure detection: tables, lists, code blocks, headings, figures
- Print and export the filtered view

### Out
- **Rewriting, paraphrasing, or summarizing.** If a word appears in the output it
  appeared in the source. Non-negotiable.
- Translation.
- Modifying the live page. This renders a separate reading view.
- Ad blocking. uBlock exists.
- Saving or syncing articles — that's project 36.

## 6. Requirements

1. Extract with structure preserved: tables, lists, code, headings, figures
2. Six built-in intents, resolved locally with no network
3. Arbitrary intent via the cloud tier, gated
4. **Every span in the output must exist verbatim in the source.** Verified
   programmatically before render, not trusted
5. Show what was dropped, as a count and an expandable list
6. One click to the unfiltered original
7. Typography controls persisted per site
8. Print stylesheet and export to Markdown
9. Works where a PDF text layer exists
10. Never modify the underlying page

## 7. Success criteria

- **C1** Install shows no permission dialog
- **C2** A recipe page yields ingredients and steps with the memoir dropped, and
  reports how much was dropped
- **C3** Every character in the output is present in the source — verified by
  assertion, not inspection
- **C4** The six built-in intents work with no API key
- **C5** A paper renders methods-only with section boundaries respected
- **C6** Tables and code blocks survive extraction intact
- **C7** The original is one click away, always

## 8. Risks

| Risk | Mitigation |
|---|---|
| Drops something the reader needed | Dropped content is counted and expandable, never silently discarded. The original is one click away |
| Users expect a summary and get a filter | The listing leads with "the author's words, filtered" and shows a before/after |
| Heuristic extraction fails on an exotic layout | Fall back to full-page reader view and say the structural pass didn't find a confident boundary |
| Intent matching is wrong | Show the matched intent and let the user correct it before render |
| Commoditized by Chrome | Chrome summarizes; this filters. Different output, different guarantee |
