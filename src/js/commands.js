// Every command the terminal knows, as data.
//
//   run       called with the command's arguments
//   options   what its argument may be, best first: as the command is
//             typed, the ghost suggests the first that fits (complete),
//             and up and down step through them (cycle)

import { about } from './about.js'
import * as chat from './chat.js'
import { clear, say } from './print.js'
import { radio } from './radio.js'
import * as writer from './writer.js'

export const COMMANDS = [
    { name: '/about', run: about },
    { name: '/alert', run: chat.toggleAlerts },
    { name: '/clear', run: clear },
    { name: '/chat', run: chat.setChat },
    { name: '/help', run: help },
    { name: '/model', run: writer.setModel, options: writer.modelNames },
    { name: '/radio', run: radio },
    { name: '/reset', run: reset }
]

export const find = (name) => COMMANDS.find((command) => command.name === name)

// What the ghost suggests for a command line (ghost.js): the rest of the
// first option that starts with the argument typed so far, in any case,
// with the space before it while that is still to come; '' when none fits.
export function complete(line) {
    const [, name, space, typed] = /^\s*(\/\S+)(\s?)(\S*)$/.exec(line) ?? []
    const option = find(name?.toLowerCase())
        ?.options?.()
        .find(
            (option) =>
                option.length > typed.length &&
                option.toLowerCase().startsWith(typed.toLowerCase())
        )
    return option ? (space ? '' : ' ') + option.slice(typed.length) : ''
}

// The command line with the argument stepped `step` options along (up -1,
// down 1, around at the ends), for terminal.js; null when the line is no
// command with options. From an argument that is no option, down takes the
// first that fits what was typed (the ghost's suggestion), up the last.
export function cycle(line, step) {
    const [, name, typed] = /^\s*(\/\S+)(?:\s(\S*))?$/.exec(line) ?? []
    const options = find(name?.toLowerCase())?.options?.()
    if (!options?.length) return null
    const lower = (typed ?? '').toLowerCase()
    const at = options.findIndex((option) => option.toLowerCase() === lower)
    const fits = options.filter((option) =>
        option.toLowerCase().startsWith(lower)
    )
    const option =
        at >= 0
            ? options.at((at + step) % options.length)
            : ((step > 0 ? fits[0] : fits.at(-1)) ??
              options.at(step > 0 ? 0 : -1))
    return `${name} ${option}`
}

function help() {
    say({ list: COMMANDS.map((command) => command.name).sort() })
}

// /reset: forget everything, and start again (the browser extension
// restarts itself, and its background forgets as it starts: terminal.js).
async function reset() {
    window.history.pushState('name', '', window.location.href.split('?')[0])
    await forgetEverything()
    window.location.reload()
}

// Everything this browser holds for the site: storage, every IndexedDB
// database (v4 makes none, but v3 left some behind), torrent pieces in the
// origin's private file system, model weights in caches, and the HTTP cache
// (reset.txt is served with Clear-Site-Data, src/_headers), so a reload
// fetches the site anew.
export async function forgetEverything() {
    localStorage.clear()
    sessionStorage.clear()
    const steps = [
        async () => {
            for (const { name } of await indexedDB.databases())
                indexedDB.deleteDatabase(name)
        },
        async () => {
            const root = await navigator.storage.getDirectory()
            for await (const name of root.keys())
                await root.removeEntry(name, { recursive: true })
        },
        async () => {
            for (const key of await caches.keys()) await caches.delete(key)
        },
        () => fetch('/reset.txt', { cache: 'no-store' })
    ]
    // Each as far as the browser allows: what one refuses is said, and the
    // rest go on.
    for (const step of steps)
        await step().catch((err) => console.warn('reset:', err.message || err))
}
