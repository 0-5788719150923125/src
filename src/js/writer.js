// PEN@ROOT writes ahead of you. As you type, a small language model in this
// tab (writer.worker.js) guesses how the line goes on, and ghost.js shows the
// guess after the cursor. It reads the room's conversation for context,
// and forgets it when you change rooms. Nothing is trained here, and
// nothing leaves the device.

import { say } from './print.js'
import * as recall from './recall.js'
import { state } from './state.js'
import { html, t } from './text.js'

// The models PEN@ROOT can write with (/model): ONNX builds on Hugging Face
// that transformers.js runs in the browser, all base models, not tuned to
// chat as an assistant, since PEN only ever goes on with a line. The first
// is the default; the rest are for trying, newest first. `size`: the
// download, at 8 bits (writer.worker.js); `file`: the ONNX file's name
// where it is not transformers.js's own default (older exports, whose
// default at 8 bits is twice the size). Left out: SmolLM2-1.7B, past the
// 4 GB WebAssembly can address (over 5 GB loading in Chromium, measured
// 2026-11-26), and Llama, whose weights are gated.
export const MODELS = [
    {
        name: 'SmolLM2-135M',
        repo: 'onnx-community/SmolLM2-135M-ONNX',
        size: '138 MB'
    },
    {
        name: 'SmolLM2-360M',
        repo: 'onnx-community/SmolLM2-360M-ONNX',
        size: '363 MB'
    },
    {
        name: 'Gemma-3-270M',
        repo: 'onnx-community/gemma-3-270m-ONNX',
        size: '438 MB'
    },
    {
        name: 'Qwen2.5-0.5B',
        repo: 'onnx-community/Qwen2.5-0.5B',
        size: '512 MB'
    },
    { name: 'Pythia-160M', repo: 'Xenova/pythia-160m', size: '164 MB' },
    {
        name: 'GPT-Neo-125M',
        repo: 'Xenova/gpt-neo-125M',
        size: '143 MB',
        file: 'decoder_model_merged'
    },
    {
        name: 'GPT-2',
        repo: 'Xenova/gpt2',
        size: '128 MB',
        file: 'decoder_model_merged'
    }
]

// The model chosen in this browser, kept in localStorage (which the
// browser extension's background shares with its terminal: host.js). A new
// choice is only tried until its model comes ready: one that never did
// (the tab ran out of memory loading it, or closed first) is dropped as
// the next page starts (dropUntried: the site's, or the extension's
// background), so it cannot fail on every visit.
const CHOSEN = 'model'
const TRYING = 'model-trying'
const stored = (key) =>
    MODELS.find(({ name }) => name === localStorage.getItem(key))
export const chosen = () => stored(TRYING) ?? stored(CHOSEN) ?? MODELS[0]
export const dropUntried = () => localStorage.removeItem(TRYING)
export function keepChosen() {
    const tried = stored(TRYING)
    if (tried) localStorage.setItem(CHOSEN, tried.name)
    localStorage.removeItem(TRYING)
}

// Lines kept for a worker that has yet to start; the worker keeps its own.
const MEMORY = 64
let lines = []
let worker = null
let ready = false
let current = null // the guess being written: { id, onGhost }
let next = 0
let welcome = null // the welcome line, said once the model is first ready
let switched = false // after /model: once ready, say which model writes

export function remember(line) {
    lines = [...lines, line].slice(-MEMORY)
    worker?.postMessage({ command: 'remember', line })
}

export function forget() {
    lines = []
    worker?.postMessage({ command: 'forget' })
}

export const isReady = () => ready

// Each is called whenever the model comes ready to guess: once it has
// loaded, and again after /model, so a line typed meanwhile gets its guess.
const listeners = []
export const onReady = (listener) => listeners.push(listener)

// What the swarm's memory is asked about `line`: it, after the
// conversation's last lines.
const contextOf = (line) => [...lines.slice(-4), line].join('\n')

// Ask for a guess at the rest of `line`. `onGhost` receives { text } for
// each piece as it is written, then { done: true }. Returns the guess's id.
// The guess starts at once, with what the swarm's memory (recall.js) has
// said by then (the word's record, fetched as it started, usually); the
// rest follows as it arrives.
export function guess(line, onGhost) {
    const id = ++next
    current = { id, onGhost }
    let started = false
    recall.ask(contextOf(line), (memory, done) => {
        if (current?.id !== id) return
        if (started)
            return worker.postMessage({ command: 'memory', id, memory, done })
        started = true
        worker.postMessage({ command: 'guess', id, line, memory, done })
    })
    if (!started) {
        started = true
        worker.postMessage({ command: 'guess', id, line, memory: null })
    }
    return id
}

// A word of `start` (the line before the word being typed) begins: what
// the memory holds for it is fetched now, for the guesses within it.
export const prefetch = (start) => recall.prefetch(contextOf(start))

export function stop() {
    current = null
    worker?.postMessage({ command: 'stop' })
}

// ONNX Runtime's threads sometimes never come up in Firefox (2 starts in
// 20, measured 2026-11-21; never with one thread). A start that takes this
// long after the weights arrive (normally 3-5 s) is taken for hung, and the
// worker is replaced by one on a single thread. The weights are cached by
// then.
const START_LIMIT = 12000
let watchdog = null

// How the worker is made. The browser extension's terminal uses the one its
// background runs for the whole browser instead (extension/terminal.js),
// which speaks the same messages.
let makeWorker = () =>
    new Worker(new URL('./writer.worker.js', import.meta.url), {
        type: 'module'
    })
export const useWorker = (make) => (makeWorker = make)

// `greet`: whether the line is said once the model can guess (the
// browser extension's background says its own, once).
export function load(greet = true) {
    if (worker) return
    // Shown at once: the worker and its library take a moment to start
    // before they can say how the download is going.
    state.set('writer', { download: '0%' })
    start()
    // Said once the model can guess, not before: until then the ticker
    // shows the download. A touchscreen has no Tab key; there, the ghost is
    // taken by a tap.
    const touch = matchMedia('(pointer: coarse)').matches
    if (greet) welcome = touch ? t('pen.info-touch') : t('pen.info')
}

// /model: which model writes, and the others; /model NAME switches to one,
// in this browser, from now on. As the command is typed, the ghost suggests
// the names (modelNames, commands.js).
export function setModel([name]) {
    const now = chosen()
    const usage = () =>
        say(
            html('model.usage', {
                models: MODELS.map((m) => `${m.name} (${m.size})`).join(', ')
            })
        )
    if (!name) {
        say(t('model.using', { model: now.name }))
        return usage()
    }
    const model = MODELS.find(
        (m) => m.name.toLowerCase() === name.toLowerCase()
    )
    if (!model) {
        say(t('model.unknown', { name }))
        return usage()
    }
    if (model === now) return say(t('model.using', { model: now.name }))
    localStorage.setItem(TRYING, model.name)
    say(t('model.loading', { model: model.name, size: model.size }))
    switched = true
    if (!worker) return
    // The worker goes, and the model with it (a worker's memory is given
    // back only when it ends); a new one loads the chosen model and reads
    // the chat again.
    clearTimeout(watchdog)
    worker.terminate()
    ready = false
    current = null
    state.set('writer', { download: '0%' })
    start()
}

// The names /model takes, for the ghost to suggest: the others first, the
// one in use last.
export function modelNames() {
    const now = chosen()
    return [...MODELS.filter((m) => m !== now), now].map((m) => m.name)
}

function start(threads = 0) {
    worker = makeWorker()
    worker.onmessage = ({ data }) => {
        if (data.starting && !threads) {
            clearTimeout(watchdog)
            watchdog = setTimeout(() => {
                console.warn(
                    'writer: the model did not start; trying again on one thread'
                )
                worker.terminate()
                start(1)
            }, START_LIMIT)
        }
        if (data.ghost && data.ghost.id === current?.id)
            current.onGhost(data.ghost)
        if (data.ready) {
            clearTimeout(watchdog)
            ready = true
            keepChosen()
            if (welcome) say(welcome)
            if (switched) say(t('model.using', { model: chosen().name }))
            welcome = null
            switched = false
            for (const listener of listeners) listener()
        }
        if (data.status) state.set('writer', data.status)
    }
    worker.onerror = (event) => {
        console.warn('writer:', event.message)
        state.set('writer.error', 'failed')
    }
    // The worker gets its words from here: what PEN reads before the
    // conversation.
    worker.postMessage({
        command: 'load',
        text: { preamble: t('pen.preamble'), threads },
        model: chosen(),
        lines
    })
}
