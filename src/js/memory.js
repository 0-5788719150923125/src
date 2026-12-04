// Swarm memory: merging what peers say about how a line goes on.
//
// A peer that remembers holds a table of what followed each context
// (contexts.js), asked privately (private.js); each answer is the longest
// match it found, L characters, and the spans that followed it there (a
// few short continuations, with how often each came). The writer mixes
// the merged spans into its own guess (writer.worker.js): the longer the
// match, the more they count, and with no match the ghost text is the
// model's alone. Everything is in characters, not tokens, so a peer needs
// no tokenizer and any language works.
//
// Shared verbatim by the browser and the stack's peers.

export const MIN_MATCH = 8 // shorter matches say nothing
// Matches within a quarter of the longest count too, between peers: what
// came just before a line should not decide alone which memory of it wins.
export const NEAR = 0.75

// Matching ignores case, so "the" remembers "The"; what comes back is the
// text as written. Lowercasing keeps every position where it was for plain
// text; where it would not, matching keeps case.
export const folded = (text) => {
    const lower = text.toLowerCase()
    return lower.length === text.length ? lower : text
}

const add = (counts, key, amount) =>
    counts.set(key, (counts.get(key) || 0) + amount)

// [text, count] pairs, most counted first.
const ranked = (counts) => [...counts].sort((x, y) => y[1] - x[1])

// ------------------------------------------------------------ answers

// The answers worth hearing, whose match comes within a quarter of the
// longest, and that longest match.
function nearest(answers) {
    const useful = answers.filter(
        (a) => a && a.L >= MIN_MATCH && a.spans.length
    )
    const L = Math.max(0, ...useful.map((a) => a.L))
    return { L, near: useful.filter((a) => a.L >= L * NEAR) }
}

// Many peers' answers as one: the nearest peers vote, each with its weight
// (private.js: unpinned peers count less where there are pinned keys),
// shared among its spans; w is their mean weight.
export function merge(answers) {
    const { L, near: voters } = nearest(answers)
    if (!voters.length) return { L: 0, peers: 0, w: 0, spans: [] }
    const weights = voters.map((a) => a.w ?? 1)
    const total = weights.reduce((sum, w) => sum + w, 0)
    const merged = new Map()
    voters.forEach((a, i) => {
        const counted = a.spans.reduce((sum, [, count]) => sum + count, 0)
        for (const [text, count] of a.spans)
            add(merged, text, (count / counted) * (weights[i] / total))
    })
    return {
        L,
        peers: voters.length,
        w: total / voters.length,
        spans: ranked(merged)
    }
}

// How much the memory counts against the model, by match length: nothing
// below MIN_MATCH, then more the longer the match (fitted, in tokens, on
// held-out chat: about a third at a word or two, most of it past a dozen).
export const weight = (L) =>
    L < MIN_MATCH ? 0 : Math.min(0.85, 0.15 + (L - MIN_MATCH) / 60)
