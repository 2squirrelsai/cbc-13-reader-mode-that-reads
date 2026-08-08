/** Intent resolution. TECH-SPEC §4.
 *  `tables` and `code` are DETERMINISTIC — no model at any tier.
 *  Arbitrary intents send block LABELS and first sentences, and receive back block
 *  IDs. Selection, never generation. */
export const BUILT_IN = ['recipe', 'methods', 'tables', 'code', 'conclusion', 'no-preamble'];
export const MODEL_FREE = ['tables', 'code'];
export async function resolve(intent, blocks) {
  throw new Error('not implemented — TECH-SPEC §4');
}
