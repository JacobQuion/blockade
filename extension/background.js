// Plays the sad trombone from an offscreen page, which Chrome lets play audio without a click.
async function play(sfx) {
  try { if (await chrome.offscreen.hasDocument()) await chrome.offscreen.closeDocument(); } catch (e) {}
  await chrome.offscreen.createDocument({
    url: "offscreen.html?sfx=" + sfx, reasons: ["AUDIO_PLAYBACK"], justification: "Plays a sound when a blocked site is opened"
  });
}
chrome.runtime.onMessage.addListener((msg) => { if (msg && msg.play) play(msg.play).catch(() => {}); });
