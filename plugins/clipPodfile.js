const CLIP_TARGET = 'RecapClip';

/**
 * CocoaPods rejects duplicate `target 'RecapClip'` blocks. Insert `podLine`
 * into the existing RecapClip target, or create that target once.
 */
function upsertRecapClipPod(contents, { sentinel, podLine }) {
  if (contents.includes(podLine)) {
    return contents;
  }

  const targetMatch = contents.match(/target ['"]RecapClip['"] do\n/);
  if (targetMatch && targetMatch.index != null) {
    const fromTarget = contents.slice(targetMatch.index);
    const endIndex = fromTarget.indexOf('\nend\n');
    if (endIndex !== -1) {
      const insertAt = targetMatch.index + endIndex;
      const note = sentinel && !contents.includes(sentinel) ? `\n  ${sentinel}` : '';
      return `${contents.slice(0, insertAt)}${note}\n  ${podLine}${contents.slice(insertAt)}`;
    }
  }

  return `${contents.replace(/\s*$/, '')}\n\n${sentinel}\ntarget '${CLIP_TARGET}' do\n  ${podLine}\nend\n`;
}

module.exports = { CLIP_TARGET, upsertRecapClipPod };
