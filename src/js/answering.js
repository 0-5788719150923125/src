// Private questions to the swarm memory, in the browser (next/private-memory.md):
// joining the private swarm (private.js) to ask, for the ghost text in the
// terminal and in the browser extension's page fields (recall.js), and to
// answer, from what this browser keeps of the chat (library.js), so asking
// does not hang on the library servers: if they go down, browsers still
// answer. The same table answers this browser's own questions, in the
// clear (`own`), and so does what this browser's visitor wrote in other
// sites' fields (library.js `writing`, in the extension), which is never
// offered.
//
// Answering runs in a worker (answer.worker.js): the first table and its
// hint take seconds, and the page stays free. The library is handed to it
// as the page starts, then again after each new line (a burst of chat
// within AGAIN as one), and the table changes only where the lines that
// came and went touch it (contexts.js createShelves).

import { config } from './config.js'
import * as library from './library.js'
import {
    ANSWERED,
    createAsker,
    privateExtension,
    send,
    swarmFile
} from './private.js'
import * as recall from './recall.js'
import { state } from './state.js'
import { announce, getClient } from './torrent.js'

const AGAIN = 250 // ms in which lines kept count as one change

let joined = null

// A test swarm named in the address (?memory=<name>), whose test peers
// answer no one else; none in the browser extension's pages.
const testSwarm = () =>
    (new URLSearchParams(globalThis.location?.search).get('memory') ?? '')
        .trim()
        .toLowerCase()

// Join the private swarm, once, on the radio's torrent client, with an
// asker (createAsker) and/or an answerer (answerer, below). Each message
// goes to the one that takes its kind.
export function join({ asker = null, answerer = null } = {}) {
    if (joined) return joined
    const Private = privateExtension((message, wire) =>
        (ANSWERED.has(message.type) ? answerer : asker)?.handle(message, wire)
    )
    joined = getClient()
        .then((client) =>
            client
                .seed(swarmFile(testSwarm()), { announce: announce() })
                .on('wire', (wire) => wire.use(Private))
        )
        .catch((err) => console.warn('answering:', err.message || err))
    return joined
}

// An answerer whose table a worker keeps, from the library, a line at a
// time.
export function answerer() {
    const worker = new Worker(new URL('./answer.worker.js', import.meta.url), {
        type: 'module'
    })
    const ids = new WeakMap() // wire -> id
    const wires = new Map() // id -> wire
    const reading = new Map() // own question id -> its resolve
    let next = 0
    let status = null
    worker.onmessage = ({ data }) => {
        if (data.send && wires.has(data.wire))
            send(wires.get(data.wire), data.send)
        if (data.status) status = data.status
        if (data.own) {
            reading.get(data.own)?.(data.records ?? null)
            reading.delete(data.own)
        }
    }
    worker.onerror = (event) => console.warn('answering:', event.message)
    const idOf = (wire) => {
        if (!ids.has(wire)) {
            const id = ++next
            ids.set(wire, id)
            wires.set(id, wire)
            wire.once('close', () => {
                wires.delete(id)
                worker.postMessage({ close: id })
            })
        }
        return ids.get(wire)
    }
    let timer = null
    const load = (after = 0) => {
        clearTimeout(timer)
        timer = setTimeout(
            () =>
                worker.postMessage({
                    library: library.snapshot(),
                    written: library.writing()
                }),
            after
        )
    }
    library.watch(() => load(AGAIN))
    load()
    return {
        handle: (message, wire) =>
            worker.postMessage({ message, wire: idOf(wire) }),
        // The records a question's hash picks in this browser's own tables.
        own: (hash) =>
            new Promise((resolve) => {
                const id = ++next
                reading.set(id, resolve)
                worker.postMessage({ own: id, hash })
            }),
        status: () => status
    }
}

// An asker that hears this browser's own table too. `cautious` by default
// (page fields); recall.js asks for the terminal without.
export const asker = (answering, { cautious = false } = {}) =>
    createAsker({ pinned: config.pinned ?? [], cautious, own: answering.own })

// The ticker's `memory`: how asking and answering go.
export function status(asking, answering) {
    const a = asking.status()
    const served = answering?.status()
    return {
        peers: a.peers,
        ready: a.ready,
        pinned: a.trusted,
        asked: a.asked,
        answered: a.answered,
        dropped: a.dropped,
        ...(a.refused ? { refused: a.refused } : {}),
        ...(served ? { serving: served.chars } : {})
    }
}

// The site's tabs: answer, from the library, and ask, for the terminal.
export function start() {
    const answering = answerer()
    const asking = asker(answering)
    recall.use(asking)
    setInterval(() => state.set('memory', status(asking, answering)), 2000)
    return join({ asker: asking, answerer: answering })
}
