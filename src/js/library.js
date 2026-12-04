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

import { quality } from './quality.js'
import { evaluate, part } from './rules.js'

const KEY = 'library' // localStorage
const ROOMS = 24
const ROOM_CHARS = 64000
const NOISE = -1.5

// name -> { lines, used }: read when first needed, not as the module loads
// (the browser extension's background may forget everything first).
let stored = null
const kept = () => (stored ??= read())
let saving = null
const watchers = new Set()

function read() {
    try {
        const value = JSON.parse(localStorage.getItem(KEY))
        return value && typeof value === 'object' ? value : {}
    } catch {
        return {}
    }
}

// Written a moment after the last change, not on every line.
function save() {
    clearTimeout(saving)
    saving = setTimeout(() => {
        try {
            localStorage.setItem(KEY, JSON.stringify(kept()))
        } catch (err) {
            console.warn('library: the chat was not kept:', err.message)
        }
    }, 1000)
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
    for (const watcher of watchers) watcher()
}

// Every room this browser keeps, and its lines, oldest first: what it
// answers private questions from (answering.js), whatever room they came
// through.
export const snapshot = () =>
    Object.fromEntries(
        Object.entries(kept()).map(([name, room]) => [name, room.lines])
    )

// Called after each line kept.
export const watch = (watcher) => watchers.add(watcher)
