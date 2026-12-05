// What this browser remembers of the chats it has been in: their lines,
// sent and received, kept so they outlast the page. Its private table is
// made from them (answering.js, contexts.js), which answers the swarm's
// questions and this browser's own, every chat alike: a question carries
// nothing of the chat it came from.
//
// The newest ROOM_CHARS of each chat are kept, for the ROOMS chats used
// last. Chats have never had a history; with this, their past can surface
// as suggestions to people who were not there.
//
// Lines are judged by the quality rules (quality.js): a line whose signs of
// noise (mashing, shouting, repetition, links...) add up to NOISE or less
// is not kept, and in the table a line counts from a quarter (plain) up to
// 1 (written with care; answer.worker.js), so careful writing outweighs the
// rest.
//
// Apart from the chats, what this browser's own visitor wrote in other
// sites' fields (the extension's page.js, through host.js): the newest
// WRITTEN_CHARS, kept for this browser's own guesses alone. Its table is
// read only by this browser's own questions (private.js `wrote`), never
// offered, so their voice steers their ghost and no one else's.

import { quality } from './quality.js'
import { evaluate, part } from './rules.js'

const KEY = 'library' // localStorage
const ROOMS = 24
const ROOM_CHARS = 64000
const NOISE = -1.5
const WRITTEN = 'written' // localStorage
const WRITTEN_CHARS = 64000
const PIECE_CHARS = 16000 // of one piece of writing, at most
const AGAIN = 20 // newest pieces a piece kept again may replace

// name -> { lines, used }: read when first needed, not as the module loads
// (the browser extension's background may forget everything first).
let stored = null
const kept = () => (stored ??= read(KEY, {}))
// [{ id, text }], oldest first: what was written in page fields.
let pieces = null
const written = () => (pieces ??= read(WRITTEN, []))
const saving = new Map() // key -> timer
const watchers = new Set()

// What a key holds, or `empty` when it holds nothing readable (never
// written, or written by something else).
function read(key, empty) {
    try {
        const value = JSON.parse(localStorage.getItem(key))
        const fits =
            value &&
            typeof value === 'object' &&
            Array.isArray(value) === Array.isArray(empty)
        return fits ? value : empty
    } catch (err) {
        console.warn(`library: ${key} was unreadable:`, err.message)
        return empty
    }
}

// Written a moment after the last change, not on every line.
function save(key = KEY, value = kept) {
    clearTimeout(saving.get(key))
    saving.set(
        key,
        setTimeout(() => {
            try {
                localStorage.setItem(key, JSON.stringify(value()))
            } catch (err) {
                console.warn(`library: ${key} was not kept:`, err.message)
            }
        }, 1000)
    )
    for (const watcher of watchers) watcher()
}

export function remember(room, line) {
    if (part(evaluate(quality, line), 'noise') <= NOISE) return
    const rooms = kept()
    const chat = (rooms[room] ??= { lines: [], used: 0 })
    chat.lines.push(line)
    chat.used = Date.now()
    let chars = chat.lines.reduce((sum, l) => sum + l.length + 1, 0)
    while (chars > ROOM_CHARS && chat.lines.length > 1)
        chars -= chat.lines.shift().length + 1
    for (const name of Object.keys(rooms)
        .sort((a, b) => rooms[b].used - rooms[a].used)
        .slice(ROOMS))
        delete rooms[name]
    save()
}

// A piece of writing from a page field, as it now stands. `was`: what the
// same field gave last (page.js), which this replaces when it is among the
// newest pieces, so a message kept as it grows is kept once.
export function write(text, was = '') {
    text = text.slice(0, PIECE_CHARS)
    if (!/\S/.test(text)) return
    const list = written()
    const old =
        was &&
        list
            .slice(-AGAIN)
            .find((piece) => piece.text === was.slice(0, PIECE_CHARS))
    if (old) old.text = text
    else list.push({ id: (list.at(-1)?.id ?? 0) + 1, text })
    let chars = list.reduce((sum, piece) => sum + piece.text.length + 1, 0)
    while (chars > WRITTEN_CHARS && list.length > 1)
        chars -= list.shift().text.length + 1
    save(WRITTEN, written)
}

// What was written, piece by piece (a piece's id -> its lines, those not
// noise), for this browser's own table: each piece its own room, so a
// piece kept again changes only its own entries, and no context reaches
// from one message into another.
export const writing = () =>
    Object.fromEntries(
        written().map(({ id, text }) => [
            id,
            text
                .split('\n')
                .map((line) => line.trimEnd())
                .filter(
                    (line) =>
                        /\S/.test(line) &&
                        part(evaluate(quality, line), 'noise') > NOISE
                )
        ])
    )

// Every room this browser keeps, and its lines, oldest first: what it
// answers private questions from (answering.js), whatever room they came
// through.
export const snapshot = () =>
    Object.fromEntries(
        Object.entries(kept()).map(([name, room]) => [name, room.lines])
    )

// Called after each line or piece kept.
export const watch = (watcher) => watchers.add(watcher)
