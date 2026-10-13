export function normalizeFcJson(json) {
  // LOCAL-TOLERANT (fork): upstream assumes fluxerReplyEmoji.replyL/replyR are
  // always populated, but a legacy fallback fluxcord.json (or interrupted
  // first-time setup) leaves them null — previously that crashed every mirrored
  // message with `Cannot read properties of null (reading 'startsWith')`.
  // Keep the message pipeline alive; reply emojis degrade instead. Mirrors must
  // never block on cosmetic emoji fields.
  if (!json || !json.fluxerReplyEmoji || !json.fluxerReplyEmoji.replyL || !json.fluxerReplyEmoji.replyR) {
    return json;
  }
  let j = json;
  /** @type {string} */
  let l = j.fluxerReplyEmoji.replyL;
  /** @type {string} */
  let r = j.fluxerReplyEmoji.replyR;
  if (!l.startsWith(":")) l = ":" + l;
  if (!r.startsWith(":")) r = ":" + r;
  return {
    ...j,
    fluxerReplyEmoji: {
      replyL: l,
      replyR: r,
    },
  };
}
