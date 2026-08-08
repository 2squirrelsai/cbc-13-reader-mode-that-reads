# Technical Spec — Reader Mode That Reads

Depends on `@cbc/core` for `capture/` (extract + anchor), `route/`, `consent/`,
`store/`, `panel/`.

---

## 1. Manifest

```json
{
  "manifest_version": 3,
  "name": "Reader Mode That Reads — keep only the part you came for",
  "version": "0.1.0",
  "description": "Reader view that filters by intent: just the recipe, just the methods, just the tables. Shows the author's own words, never a summary.",
  "minimum_chrome_version": "138",
  "permissions": ["activeTab", "scripting", "storage", "sidePanel"],
  "optional_host_permissions": ["https://api.anthropic.com/*"],
  "background": { "service_worker": "src/sw/sw.js", "type": "module" },
  "options_page": "src/options/options.html",
  "action": { "default_title": "Read this, filtered" },
  "commands": {
    "_execute_action": { "suggested_key": { "default": "Alt+R", "mac": "Alt+R" },
                         "description": "Open reader view" }
  },
  "icons": { "16": "icons/16.png", "32": "icons/32.png", "48": "icons/48.png", "128": "icons/128.png" }
}
```

**Install-time warnings: zero.** No `sidePanel` usage for the reading surface —
the reader view is a full extension page, because reading in a 400px column is the
problem, not the solution.

---

## 2. The verbatim guarantee

The product's single distinguishing claim: **every span in the output exists,
character-for-character, in the source.**

This is enforced, not trusted:

```js
// before render, for every emitted block
assertVerbatim(block.text, sourceText)   // throws → render fails loudly
```

Blocks are identified by `@cbc/core` anchors into the captured document. The
renderer receives **anchors and offsets**, never model-generated prose. A model
that tries to return rewritten text produces an anchor that doesn't resolve, and
the block is dropped with a reported reason.

That inversion — the model selects, the extractor emits — is what makes
hallucination structurally impossible rather than merely unlikely.

---

## 3. Extraction

Two passes, both deterministic:

**Structure pass.** Classify every block: `heading`, `para`, `list`, `table`,
`code`, `figure`, `quote`, `nav`, `aside`. Tables and code blocks are preserved as
units and never split — the classic reader-mode failure is a table flattened into
prose.

**Section pass.** Build a heading hierarchy so "methods only" can resolve to a
contiguous range rather than scattered paragraphs. Where a document has no
headings, fall back to block ranges and say boundaries are approximate.

---

## 4. Intent resolution

| Intent | Resolution | Tier |
|---|---|---|
| `recipe` | Structure: ingredient list + numbered steps + times/temps | local |
| `methods` | Section headings matching a known vocabulary | local |
| `tables` | Every `table` block | **deterministic, no model** |
| `code` | Every `code` block | **deterministic, no model** |
| `conclusion` | Last section, or headings matching a vocabulary | local |
| `no-preamble` | Drop leading `para` blocks before the first structural element | local |
| *arbitrary* | Natural language → block selection | cloud |

`tables` and `code` need no model at all. `recipe` and `methods` are a local
classification over block labels — cheap, private, instant.

The **arbitrary** intent sends block labels and first sentences, not full text, and
receives back a list of block IDs. Selection, not generation.

---

## 5. The reader view

A full extension page (`reader.html`), not a side panel.

- Typography: width, size, line height, font, theme — persisted **per origin**,
  because the right settings for a docs site aren't the right settings for fiction
- A dropped-content bar: *"142 paragraphs hidden · show"* — expandable, never silent
- "Show original" reopens the source tab, untouched
- Print stylesheet that respects the filter
- Export to Markdown with the source URL and a note that content was filtered by
  intent

---

## 6. Failure modes

| Condition | Behavior |
|---|---|
| No confident article boundary | Full-page reader view, with a note that structural detection found nothing |
| Intent matches zero blocks | "Nothing on this page matches that." Offer the unfiltered view. **Never return an empty page silently** |
| Verbatim assertion fails | Drop the block, log it, show the count. A failed assertion is a bug and must be visible |
| PDF without a text layer | Say it's a scanned image. No OCR |
| Local model unavailable | `tables` and `code` still work — they're deterministic. Others need the cloud tier or fall back to full view |
| No API key | Six built-in intents work. Arbitrary intent explains what it needs |
| Infinite scroll | Read what's loaded; a Refresh button re-extracts |

---

## 7. Definition of done

- [ ] Loads unpacked with no permission dialog
- [ ] `assertVerbatim` runs on every emitted block and fails loudly
- [ ] The renderer never receives model-generated prose — anchors only
- [ ] Tables and code blocks survive extraction as units
- [ ] `tables` and `code` intents work with no model at all
- [ ] Six built-in intents work with no API key
- [ ] Dropped-content count is always shown and expandable
- [ ] "Show original" always available
- [ ] Typography persists per origin
- [ ] Zero-match intent says so rather than rendering blank
- [ ] Underlying page is never modified
- [ ] Export carries the source URL and a filtered-content note
- [ ] `pnpm verify 13` passes
