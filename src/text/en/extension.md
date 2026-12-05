<!-- The browser extension's words outside the terminal. The first three are
how the browser lists it: scripts/extension.js writes them into
_locales/<language>/messages.json, which the manifest names. Chrome cuts a
name at 75 characters and a description at 132. "summary" and "listing" are
the store pages' short and long descriptions, which scripts/stores.js sends
to addons.mozilla.org (the Chrome Web Store takes them in its dashboard).
"reviewers" goes with each version sent to addons.mozilla.org, for
the people who review it. Each entry is used whole, as plain text. -->

# name

Source

# description

Your browser as a peer in a swarm: an AI on your device writes ahead of you anywhere, with the swarm's memory, chat and radio.

# action

Source

# summary

Makes your browser a peer in a peer-to-peer swarm: a small language model on your device writes ahead of you in any text field, drawing on what the swarm's peers remember, and the swarm's chat and radio live in its terminal.

# listing

The Source makes your browser a peer in a peer-to-peer swarm. A small language model on your device writes ahead of you as you type, a public chat and a radio live in its terminal, and every installed copy helps carry them.

Writing ahead. A small language model (SmolLM2-135M, or another of a few open models with /model) runs on your own device and guesses how the line you are typing goes on. The guess shows as faded text after the cursor, in any text field: comment boxes, chat boxes, emails, forms. Press Tab to keep a word, or hold it to keep them all; Escape hides it. Guesses draw on what the swarm's peers remember, asked with encrypted questions they cannot read.

The terminal. Click the toolbar button to open it, or open it in the browser's side panel. Type to talk in the public chat (trade, by default), or join another with /chat <name>; what is said there becomes the swarm's memory. /radio turns on the radio: one station on a shared clock, so every listener hears the same song at the same moment. /help lists every command.

Being a peer. From install, and while the browser runs, the extension stays in the swarm: it carries the chat, shares the radio's songs with other listeners (a mirror fills in when no peer has a song), and answers other peers' questions from the chat it has seen. Rights holders who want a song removed can write to ryan@src.eco, and it will be removed.

Privacy. The model runs inside the extension, on your CPU. What you type, in other sites' fields and in the terminal, goes to it, and to the swarm only as an encrypted question (private information retrieval): the peers that answer cannot read it, and learn only that a question came, and when. What you write in other sites' fields is kept on your device, so the guesses learn how you write; no peer can ask for it, and nothing is kept from private windows. Ghost text never appears, and nothing is kept, in password, payment, address or other personal-detail fields. Chat messages you send go to the other people in that chat, peer to peer, signed with a key your browser makes for itself. As in any peer-to-peer app, the peers you connect to see your network address. The model's weights (138 MB, more for the others) download once from Hugging Face.

The code is open: https://github.com/0-5788719150923125/src

# reviewers

Build: node main.js --extension (Node 22+, no npm install). It writes build/extension/src-firefox-<version>.zip, identical to this upload. Any OS with Node.js 22+ (built on Linux; install Node from nodejs.org). The build needs network access: it downloads the three pinned libraries from jsDelivr and checks their SHA-256 hashes. release/ holds the public build settings and the radio's .torrent, made from audio files that are not in the source. Our code is extension/ and src/, unminified; scripts/extension.js concatenates extension/page.js into one content script.

Third-party files in vendor/ are unmodified npm files, SHA-256 pinned in scripts/extension.js (tarballs at registry.npmjs.org/<name>/-/<name>-<version>.tgz):
- @huggingface/transformers 4.3.2: dist/transformers.min.js
- onnxruntime-web 1.31.0-dev.20260914-8d85527a0: dist/ort-wasm-simd-threaded.mjs and .wasm. A dev build because transformers.js 4.3.2 pins exactly this version. Its LICENSE is from github.com/microsoft/onnxruntime at 8d85527a (the npm package has none).
- webtorrent 3.0.21: dist/webtorrent.min.js

Both validator warnings are in transformers.min.js:
- Function constructor (line 13): ONNX Runtime glue that never runs here; the CSP has no 'unsafe-eval'.
- Dynamic import (line 15): loads only vendor/ort/ort-wasm-simd-threaded.mjs (set in js/writer.worker.js); the CSP is script-src 'self'.

The model's weights (SmolLM2 by default, or another open model chosen with /model, as ONNX) are data, downloaded from huggingface.co.

Data collection: personalCommunications is the chat. Text typed in web pages leaves the browser only inside encrypted private information retrieval queries that peers cannot decrypt (src/js/pir.js, src/js/private.js). What the user writes in ordinary fields is kept in the extension's own localStorage (src/js/library.js write, never in private windows or sensitive fields) and read only by the user's own browser, for its own guesses: it is never offered to other peers (private.js createAnswerer, wrote and own). We declare websiteContent and websiteActivity anyway, since the policy makes no exception for encryption and query timing shows when someone types. PRIVACY.md has the details and a check: node main.js --privacy firefox.

page.js has a debug trace that only runs in a temporary add-on (management.getSelf().installType === 'development'). It masks letters and digits and is never sent.

Radio takedown requests: ryan@src.eco.
