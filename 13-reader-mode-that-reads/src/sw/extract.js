/** Structure + section passes, both DETERMINISTIC. TECH-SPEC §3.
 *  Tables and code blocks are preserved as UNITS and never split — a table
 *  flattened into prose is the classic reader-mode failure. */
export function onInstalled({ reason }) {
  if (reason === 'install') chrome.storage.local.set({ intent: 'no-preamble' });
}
export async function onAction(tab) {
  await chrome.tabs.create({ url: chrome.runtime.getURL('src/reader/reader.html') });
}
/** Throws if a block's text is not present character-for-character in the source.
 *  A failed assertion is a BUG and must be visible, never swallowed. */
export function assertVerbatim(blockText, sourceText) {
  if (!sourceText.includes(blockText))
    throw new Error('verbatim assertion failed — block text not present in source');
}
export const handlers = (msg, sender, sendResponse) => {
  if (msg?.v !== 1) return;
  const run = async () => {
    switch (msg.kind) {
      case 'rm.extract': throw new Error('not implemented — TECH-SPEC §3');
      case 'rm.filter':  throw new Error('not implemented — TECH-SPEC §4');
      default: return null;
    }
  };
  run().then((r) => sendResponse({ ok: true, result: r }),
             (e) => sendResponse({ ok: false, error: String(e?.message ?? e) }));
  return true;
};
