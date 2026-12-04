// The swarm memory as a table for private retrieval (pir.js): what followed
// each context, in fixed-size records, so a peer can answer a question
// without learning it (next/private-memory.md).
//
// The suffix array (memory.js) finds the longest match by a search whose
// every step depends on the question; private retrieval needs one lookup at
// a position the asker computes alone. So the table is keyed by the 12
// characters before each word start (case folded), hashed to one of its
// records, and each entry carries tags (16-bit hashes) of the 24, 48 and 64
// characters before that word, and what followed it, to the end of its
// line. The asker hashes the 12 characters before the word it is typing,
// retrieves that record from each peer, and finds the longest match itself
// from the tags: the suffix array's answer, at four lengths instead of every
// length.
//
// An entry: four tags (2 bytes each, little-endian; 0 where the text was
// too short), a count (1), the continuation's length (1), and the
// continuation (UTF-8, up to SPAN bytes), in a slot of SLOT bytes; a record
// is SLOTS slots (a count of zero: empty). It keeps the entries whose
// continuation is repeated most under their key (summed over the longer
// contexts it came after), then the most recent; what does not fit is left
// out. Slots, not entries end to end, so an entry that comes or goes
// changes its own slot and no other: a chat line changes a few slots, and
// askers are sent only those (private.js).
//
// Shared by the browser and the stack's peers.

import { folded } from './memory.js'

export const RECORD = 256 // bytes, as pir.js's SHAPE.record
// How the table is laid out, stated in every offer (private.js), so a
// later layout is data an older asker follows rather than a change it
// misreads. `key` and `keySeed` pick the record, and so the query: an asker
// needs them to be its own. The rest says how to read a record, and an
// asker reads any layout within bounds (readable).
export const LAYOUT = Object.freeze({
    key: 12, // characters the record is chosen by
    keySeed: 1,
    tags: Object.freeze([24, 48, 64]), // longer contexts an entry is tagged with
    tagSeed: 2,
    span: 30, // bytes of continuation an entry carries, at most
    slots: 6 // entries a record holds
})
export const { key: KEY, tags: TAGS, span: SPAN, slots: SLOTS } = LAYOUT
const { keySeed: KEY_SEED, tagSeed: TAG_SEED } = LAYOUT
export const NEAR = 0.75 // matches within a quarter of the longest count too (as memory.js)
// In a slot: the tags, then the count and the length, then the continuation.
const countAt = (layout) => 2 * (1 + layout.tags.length)
export const slotOf = (layout) => countAt(layout) + 2 + layout.span
export const SLOT = slotOf(LAYOUT) // bytes

// A layout as an offer states it, if this code can read records laid out
// so, else null: the same key, up to four tags longer than the key and
// growing, continuations a length byte can say, slots that fit a record.
const whole = (n, low, high) => Number.isInteger(n) && n >= low && n <= high
export function readable(layout, record = RECORD) {
    if (!layout || typeof layout !== 'object') return null
    const { key, keySeed, tags, tagSeed, span, slots } = layout
    if (key !== KEY || keySeed !== KEY_SEED) return null
    if (
        !Array.isArray(tags) ||
        tags.length > 4 ||
        !tags.every((t, i) => whole(t, (tags[i - 1] ?? key) + 1, 1024)) ||
        !whole(tagSeed, 0, 2 ** 32 - 1) ||
        !whole(span, 1, 255) ||
        !whole(slots, 1, record)
    )
        return null
    const stated = { key, keySeed, tags: [...tags], tagSeed, span, slots }
    return slots * slotOf(stated) <= record ? stated : null
}

const isSpace = (ch) => ch === ' ' || ch === '\n' || ch === '\t' || ch === '\r'

// FNV-1a over UTF-16 code units, then MurmurHash3's finalizer, so nearby
// contexts land far apart.
function hash(text, seed) {
    let h = (0x811c9dc5 ^ seed) >>> 0
    for (let i = 0; i < text.length; i++)
        h = Math.imul(h ^ text.charCodeAt(i), 0x01000193)
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b)
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
    return (h ^ (h >>> 16)) >>> 0
}

const tag = (text, seed) => 1 + (hash(text, seed) % 65535)

// The tags of the contexts before position `at` of folded text, by a
// layout: its key's, then each of its tags' (0 where the text is too
// short).
const tagsAt = (match, at, { key, tags, tagSeed } = LAYOUT) => [
    tag(match.slice(at - key, at), tagSeed),
    ...tags.map((k) => (at >= k ? tag(match.slice(at - k, at), tagSeed) : 0))
]

// A continuation as at most SPAN bytes of UTF-8, cut after its last whole
// word (a ghost that ends mid-word gets finished wrong), or between
// characters when one word fills it. Kept as text, encoded into one
// reused buffer: a table's build clips every word of its text, and a small
// array for each left a big library's server hundreds of megabytes it never
// got back.
const encoder = new TextEncoder()
let scratch = new Uint8Array(0)
function clip(text, span = SPAN) {
    if (scratch.length < 4 * (span + 1))
        scratch = new Uint8Array(4 * (span + 1))
    const { written } = encoder.encodeInto(text.slice(0, span + 1), scratch)
    if (written <= span) return text.slice(0, span + 1)
    const space = scratch.subarray(0, span + 1).lastIndexOf(0x20)
    let end = span
    if (space > 0) end = space
    else while (end > 0 && (scratch[end] & 0xc0) === 0x80) end--
    return decoder.decode(scratch.subarray(0, end))
}

// ------------------------------------------------------------ the peer

// The records of a table of `count` (a multiple of pir.js's columns),
// from `text`: lines of remembered text. With `weigh`, an occurrence
// counts for weigh(position) instead of 1 (the library weighs by how well a
// line was written); the count kept is rounded, at least 1. `layout`: how
// records are laid out (readable: another layout keeps the key).
//
// Every entry is held until its record's best are chosen, which for a long
// text is far more than the table (about 34 MB a million characters, and a
// library server has 1 GB), so it goes in passes, each holding the entries
// of every PASSES-th record only (PASS_CHARS of text's worth): the same
// table, a peak that no longer grows with the text.
export const PASS_CHARS = 1e6
export function build(text, count, { weigh = null, layout = LAYOUT } = {}) {
    const match = folded(text)
    let starts = 0
    for (let i = KEY; i < text.length; i++) if (isStart(match, i)) starts++
    const at = new Int32Array(starts)
    const record = new Int32Array(starts)
    for (let i = KEY, n = 0; i < text.length; i++) {
        if (!isStart(match, i)) continue
        at[n] = i
        record[n++] = hash(match.slice(i - KEY, i), KEY_SEED) % count
    }
    const passes = Math.max(1, Math.ceil(text.length / PASS_CHARS))
    const all = new Uint8Array(count * RECORD)
    const records = Array.from({ length: count }, (_, i) =>
        all.subarray(i * RECORD, (i + 1) * RECORD)
    )
    for (let pass = 0; pass < passes; pass++) {
        const shelves = new Map() // record -> Map(entry id -> entry)
        for (let i = 0; i < at.length; i++) {
            if (record[i] % passes !== pass) continue
            const entry = shelve(
                shelves,
                entryAt(text, match, at[i], count, layout)
            )
            entry.score += weigh ? weigh(at[i]) : 1
            entry.last = at[i]
        }
        for (const [index, shelf] of shelves)
            write(
                records[index],
                place(
                    best([...shelf.values()], layout.slots),
                    [],
                    layout.slots
                ),
                layout
            )
    }
    return records
}

const isStart = (match, at) => isSpace(match[at - 1]) && !isSpace(match[at])

// The entry for the word starting at `at` of `text` (`match`, its folded
// copy): the record its key picks, its tags, what followed to the end of
// the line, and an id that is the same wherever the same entry is made.
function entryAt(text, match, at, count, layout = LAYOUT) {
    const end = text.indexOf('\n', at)
    const span = clip(
        text.slice(
            at,
            Math.min(end < 0 ? text.length : end, at + layout.span + 1)
        ),
        layout.span
    )
    const tags = tagsAt(match, at, layout)
    return {
        record: hash(match.slice(at - KEY, at), KEY_SEED) % count,
        tags,
        span,
        id: `${tags.join(',')} ${span}`
    }
}

// The entry kept for `found` on its record's shelf, made if new.
function shelve(shelves, found) {
    if (!shelves.has(found.record)) shelves.set(found.record, new Map())
    const shelf = shelves.get(found.record)
    if (!shelf.has(found.id))
        shelf.set(found.id, { ...found, score: 0, last: 0 })
    return shelf.get(found.id)
}

// The same table, kept a line at a time, for a browser whose library
// changes with every chat line (answering.js): rooms of lines, each room's
// text read as build reads one ("\n", the lines, each ended by "\n"), so
// a word's contexts reach back into the room's earlier lines, never into
// another room. A line added makes an entry at each of its word starts; a
// line dropped (the oldest of its room) takes back what it made. `sync`
// takes the library as it now stands, works out what was added and
// dropped, and returns the records that changed; `record` packs one: the
// entries build would keep (recency being the order lines came in), each
// left in the slot it had.
export function createShelves(count) {
    const shelves = new Map() // record -> Map(entry id -> entry)
    const rooms = new Map() // name -> [{ text, made: [[entry, weight]] }]
    let clock = 0
    let changed = new Set()

    // A room's text before its next line, as far back as a context reaches.
    function tailOf(lines) {
        let tail = ''
        for (let i = lines.length - 1; i >= 0 && tail.length < TAGS.at(-1); i--)
            tail = `${lines[i].text}\n${tail}`
        return `\n${tail}`.slice(-TAGS.at(-1))
    }

    function add(room, text, weight) {
        if (!rooms.has(room)) rooms.set(room, [])
        const lines = rooms.get(room)
        const tail = tailOf(lines)
        const whole = `${tail}${text}\n`
        const match = folded(whole)
        const made = []
        for (
            let at = Math.max(KEY, tail.length);
            at < tail.length + text.length;
            at++
        ) {
            if (!isStart(match, at)) continue
            const entry = shelve(shelves, entryAt(whole, match, at, count))
            entry.score += weight
            entry.last = ++clock
            made.push([entry, weight])
            changed.add(entry.record)
        }
        lines.push({ text, made })
    }

    function drop(room) {
        const lines = rooms.get(room)
        const line = lines?.shift()
        if (!line) return
        for (const [entry, weight] of line.made) {
            entry.score -= weight
            const shelf = shelves.get(entry.record)
            // An entry gone and made again since is another object.
            if (entry.score <= 1e-9 && shelf?.get(entry.id) === entry)
                shelf.delete(entry.id)
            changed.add(entry.record)
        }
        if (!lines.length) rooms.delete(room)
    }

    // `library`: room name -> its lines, oldest first, as library.js keeps
    // them (lines leave a room's front, and come at its end). `weigh(line)`:
    // what a new line counts for (1).
    function sync(library, weigh = () => 1) {
        for (const room of [...rooms.keys()])
            if (!Object.hasOwn(library, room))
                while (rooms.has(room)) drop(room)
        for (const [room, texts] of Object.entries(library)) {
            const have = (rooms.get(room) ?? []).map((line) => line.text)
            // The lines dropped from the front: the fewest after which what
            // was kept is how the room now starts (all, if nothing fits).
            let dropped = 0
            while (
                dropped < have.length &&
                !have.slice(dropped).every((text, i) => texts[i] === text)
            )
                dropped++
            for (let i = 0; i < dropped; i++) drop(room)
            for (const text of texts.slice(have.length - dropped))
                add(room, text, weigh(text))
        }
        const out = changed
        changed = new Set()
        return out
    }

    // A record as it now stands: its kept entries stay in their slots.
    // `keep` false only reads it (the browser's own questions), leaving
    // the slots to the table's next change.
    const layouts = new Map() // record -> entry ids by slot
    function record(index, keep = true) {
        const slots = place(
            best([...(shelves.get(index)?.values() ?? [])]),
            layouts.get(index)
        )
        if (!keep) return write(new Uint8Array(RECORD), slots)
        if (slots.some(Boolean))
            layouts.set(
                index,
                slots.map((entry) => entry?.id)
            )
        else layouts.delete(index)
        return write(new Uint8Array(RECORD), slots)
    }

    return {
        sync,
        record,
        records: () => Array.from({ length: count }, (_, i) => record(i))
    }
}

// The `slots` entries a record keeps, best first.
function best(entries, slots = SLOTS) {
    const repeated = new Map() // key tag and continuation -> score over all its entries
    const of = ({ tags, span }) => `${tags[0]} ${span}`
    for (const entry of entries)
        repeated.set(of(entry), (repeated.get(of(entry)) || 0) + entry.score)
    return [...entries]
        .sort(
            (a, b) =>
                repeated.get(of(b)) - repeated.get(of(a)) ||
                b.score - a.score ||
                b.last - a.last
        )
        .slice(0, slots)
}

// The kept entries by slot: each in the slot it had, if it had one, else
// a free slot, best first. `had`: entry ids by slot (none: a new record).
function place(kept, had = [], count = SLOTS) {
    const byId = new Map(kept.map((entry) => [entry.id, entry]))
    const slots = Array.from(
        { length: count },
        (_, i) => byId.get(had[i]) ?? null
    )
    const placed = new Set(slots)
    for (const entry of kept)
        if (!placed.has(entry)) slots[slots.indexOf(null)] = entry
    return slots
}

function write(out, slots, layout = LAYOUT) {
    const view = new DataView(out.buffer, out.byteOffset, out.byteLength)
    const slot = slotOf(layout)
    const counted = countAt(layout)
    slots.forEach((entry, i) => {
        if (!entry) return
        const at = i * slot
        entry.tags.forEach((t, k) => view.setUint16(at + 2 * k, t, true))
        out[at + counted] = Math.min(255, Math.max(1, Math.round(entry.score)))
        const room = out.subarray(at + counted + 2, at + slot)
        out[at + counted + 1] = encoder.encodeInto(entry.span, room).written
    })
    return out
}

// The entries of a record laid out by `layout`: { tags, count, text }.
const decoder = new TextDecoder()
export function entries(record, layout = LAYOUT) {
    const view = new DataView(
        record.buffer,
        record.byteOffset,
        record.byteLength
    )
    const slot = slotOf(layout)
    const at0 = countAt(layout)
    const out = []
    for (let at = 0; at + slot <= record.length; at += slot) {
        const count = record[at + at0]
        const length = record[at + at0 + 1]
        if (!count || length > layout.span) continue
        const tags = Array.from({ length: 1 + layout.tags.length }, (_, i) =>
            view.getUint16(at + 2 * i, true)
        )
        out.push({
            tags,
            count,
            text: decoder.decode(
                record.subarray(at + at0 + 2, at + at0 + 2 + length)
            )
        })
    }
    return out
}

// ------------------------------------------------------------ the asker

// What a question about `context` (the text before the caret) asks: the
// hash that picks a record (recordOf), the tags to check entries against
// (tagsOf, by each peer's layout), and the word being typed, which
// continuations must begin with. Null when there are fewer than KEY
// characters before that word.
export function question(context) {
    const match = folded(context)
    let start = match.length
    while (start > 0 && !isSpace(match[start - 1])) start--
    if (start < KEY) return null
    return {
        hash: hash(match.slice(start - KEY, start), KEY_SEED),
        before: match.slice(0, start),
        partial: context.slice(start),
        tags: new Map() // layout's tags -> the question's tags by them
    }
}

// A question's tags by a layout, worked out once for each.
function tagsOf(asked, layout) {
    const id = `${layout.tags} ${layout.tagSeed}`
    if (!asked.tags.has(id))
        asked.tags.set(id, tagsAt(asked.before, asked.before.length, layout))
    return asked.tags.get(id)
}

// The record a question picks at a peer whose table holds `count`. Its
// column (count being a multiple of the columns) is the same at every peer.
export const recordOf = (asked, count) => asked.hash % count

// What a retrieved record, laid out by `layout`, says about a question, as
// memory.js's lookup did: L, the characters matched (the longest agreeing
// tag, and the word being typed), and spans, [continuation, count] pairs
// after the typed word, most frequent first, from every entry within NEAR
// of the longest.
export function match(record, asked, layout = LAYOUT) {
    const typed = folded(asked.partial)
    const tags = tagsOf(asked, layout)
    const found = []
    for (const entry of entries(record, layout)) {
        if (entry.tags[0] !== tags[0]) continue
        let length = layout.key
        for (
            let i = 0;
            i < layout.tags.length &&
            tags[i + 1] &&
            entry.tags[i + 1] === tags[i + 1];
            i++
        )
            length = layout.tags[i]
        if (!folded(entry.text).startsWith(typed)) continue
        found.push({
            length,
            text: entry.text.slice(typed.length),
            count: entry.count
        })
    }
    if (!found.length) return { L: 0, spans: [] }
    const longest = Math.max(...found.map((f) => f.length))
    const spans = new Map()
    for (const { length, text, count } of found)
        if (text && length >= longest * NEAR)
            spans.set(text, (spans.get(text) || 0) + count)
    return {
        L: Math.min(64, longest + typed.length),
        spans: [...spans].sort((a, b) => b[1] - a[1])
    }
}
