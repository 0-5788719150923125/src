// Asking the swarm what it remembers, for the ghost text: one way, for the
// terminal and the browser extension's page fields alike, privately
// (private.js): a sealed query that the answering peers cannot read, and
// this browser's own table, read in the clear (answering.js). The guess
// never waits for it: it starts with what has come, and every answer that
// arrives is merged with the ones before and handed on, so it steers
// whatever the guess has yet to write.
//
// A question is about the word being typed, fetched as the word starts
// (`prefetch`), so the guesses within it are answered at once. The
// terminal is never cautious: what it hears came from the chat.

let asker = null // the site's (answering.js start)
let elsewhere = null // the browser extension's terminal: { ask, prefetch } in its background

export const use = (to) => (asker = to)
export const askElsewhere = (to) => (elsewhere = to)

// What the swarm remembers about how `context` goes on: `update(memory,
// done)` is called with what has come so far (at once, if anything has),
// then as answers arrive, and a last time with done = true. memory is null
// when nothing matched. Never throws.
export function ask(context, update) {
    if (elsewhere) return elsewhere.ask(context, update)
    if (!asker) return update(null, true)
    asker.ask(context, update, { cautious: false })
}

// A word starts after `context`: fetch what the memory holds for it.
export function prefetch(context) {
    if (elsewhere) return elsewhere.prefetch(context)
    asker?.prefetch(context)
}
