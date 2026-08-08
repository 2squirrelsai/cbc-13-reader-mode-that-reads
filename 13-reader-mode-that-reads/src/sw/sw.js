/** Reader Mode That Reads — service worker entry.
 *  Static top-level listeners only. No globals. No timers.
 *  THE GUARANTEE: every span in the output exists verbatim in the source. The
 *  model SELECTS blocks; the extractor EMITS them. That inversion makes
 *  hallucination structurally impossible, not merely unlikely. */
import { onAction, onInstalled, handlers } from './extract.js';
chrome.runtime.onInstalled.addListener(onInstalled);
chrome.action.onClicked.addListener(onAction);
chrome.runtime.onMessage.addListener(handlers);
