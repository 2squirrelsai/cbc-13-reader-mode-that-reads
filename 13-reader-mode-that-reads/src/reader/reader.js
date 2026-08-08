/** Full extension page — reading in a 400px column is the problem, not the fix.
 *  Dropped content is COUNTED and expandable, never silently discarded.
 *  A zero-match intent says so; it never renders a blank page. */
const $ = (s) => document.querySelector(s);
const send = (kind, payload) =>
  chrome.runtime.sendMessage({ v: 1, kind, reqId: crypto.randomUUID(), payload });
$('#intent').addEventListener('change', (e) => {
  $('#custom').hidden = e.target.value !== 'custom';
  send('rm.filter', { intent: e.target.value });
});
