<!-- The browser extension's words outside the terminal. The first three are
how the browser lists it: scripts/extension.js writes them into
_locales/<language>/messages.json, which the manifest names. Chrome cuts a
name at 75 characters and a description at 132. "summary" and "listing" are
the store pages' short and long descriptions, which scripts/stores.js sends
to addons.mozilla.org (the Chrome Web Store takes them in its dashboard).
"reviewers" goes with each version sent to addons.mozilla.org, for
the people who review it. Each entry is used whole, as plain text. -->

# name

The Source

# description

Your browser as a peer in a swarm: an AI on your device writes ahead of you anywhere, with the swarm's memory, chat and radio.

# action

The Source

# summary

Makes your browser a peer in a peer-to-peer swarm. A small language model runs on your device and writes ahead of you in any text field, drawing on the memory the swarm's peers hold. The swarm's chat and radio live in its terminal.

# listing

The Source makes your browser a peer in a peer-to-peer swarm, and brings you what the swarm offers.

Writing. PEN@ROOT, a small language model (SmolLM2-135M, or SmolLM2-360M with /model), runs on your own device and guesses how the line you are typing goes on. Its guess shows as faded, rippling text after the cursor, in any text field: comment boxes, chat boxes, emails, forms. Press Tab to keep a word, or hold it to keep them all; Escape hides it. The guesses draw on the swarm's memory, what its peers have seen, asked for with encrypted questions they cannot read.

The terminal. Click the toolbar button. The swarm's public chat is there: type to talk in the default chat, trade, or join another with /chat <name>. What is said there becomes the swarm's memory. /radio plays the swarm's broadcast, which every peer hears in sync and helps carry. /help lists every command.

Being a peer. From the moment it is installed, and while the browser runs, the extension stays in the swarm: it carries the chat, shares the radio's songs with other listeners, and answers other peers' questions from the chat it has seen. That is what makes it a swarm.

The radio. One station, an album by the band Toehider, played on a shared clock, so every listener hears the same song at the same moment. The songs travel peer to peer: each copy of the extension holds some and shares them with other listeners while the browser runs, and a mirror fills in when no peer has a song. Rights holders who want a song removed can write to ryan@src.eco, and it will be removed.

Privacy. The model runs inside the extension, on your CPU. What you type in other sites' fields goes to it, and to the swarm only as an encrypted question (private information retrieval): the peers that answer cannot read it, and learn only that a question came, and when. Nothing typed there is stored. Ghost text never appears in password, payment, address or other personal-detail fields. Chat messages you send go to the other people in that chat, peer to peer, signed with a key your browser makes for itself. As in any peer-to-peer app, the peers you connect to see your network address. The model's weights (137 MB, or 365 MB for SmolLM2-360M) download once from Hugging Face.

The code is open: https://github.com/0-5788719150923125

# reviewers

Build: node main.js --extension, with Node.js 22 or newer (Node 24 works) and nothing installed. The source archive is the whole repository, plus release/: the public settings this version was built with (release/build.env: the trackers, the radio's mirror, the site) and the radio station's .torrent and song lengths (release/radio/), which are made from a folder of audio files that is not part of the source. With them, the build writes build/extension/firefox/ and src-firefox-<version>.zip, the same as the package byte for byte. The extension's own code is in extension/, the site's modules in src/, unminified; extension/page.js is packed into one classic script by scripts/extension.js (pack), since a content script cannot be a module.

Third-party files in vendor/ are published npm files, byte for byte, checked at build time against the SHA-256 hashes in scripts/extension.js (VENDOR). The build fetches them from jsDelivr's copy of npm; the same bytes are in npm's own tarballs:
- @huggingface/transformers 4.3.2, https://registry.npmjs.org/@huggingface/transformers/-/transformers-4.3.2.tgz: package/dist/transformers.min.js and package/LICENSE.
- onnxruntime-web 1.31.0-dev.20260914-8d85527a0, https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-1.31.0-dev.20260914-8d85527a0.tgz: package/dist/ort-wasm-simd-threaded.mjs and .wasm, its CPU-only WebAssembly build. The package has no license file, so vendor/ort/LICENSE is https://github.com/microsoft/onnxruntime/blob/8d85527a010e294a26b274749f74294b2a32cec5/LICENSE, the commit that version names.
- webtorrent 3.0.21, https://registry.npmjs.org/webtorrent/-/webtorrent-3.0.21.tgz: package/dist/webtorrent.min.js and package/LICENSE.
ONNX Runtime is a dev build because transformers.js 4.3.2, its latest release, depends on exactly that version (every 4.x release of transformers.js pins a dev build of ONNX Runtime), so it is the runtime the library was released with. The validator's warnings:
- vendor/transformers.min.js, the Function constructor (line 13): Emscripten glue of ONNX Runtime's that this extension never runs. The manifest's CSP has no 'unsafe-eval', so it would throw if it ran, and the model works.
- vendor/transformers.min.js, the dynamic import (line 15): where transformers.js loads ONNX Runtime's module glue. js/writer.worker.js points it at the vendored copy (RUNTIME = '../vendor/ort/'), so it loads vendor/ort/ort-wasm-simd-threaded.mjs only, and the CSP (script-src 'self') allows nothing from elsewhere.
- js/print.js, innerHTML (line 77): the markup comes only from js/markdown.js, rendering the extension's own text (text/en.js), with every value put into it escaped (escape in js/markdown.js). Text from peers, chat lines among them, goes in by textContent (the line before).

The language model's weights (HuggingFaceTB/SmolLM2-135M-Instruct, or SmolLM2-360M-Instruct when chosen with /model; ONNX) are data, downloaded from huggingface.co on first use and kept in the browser's cache.

What it does: from install, as the listing says, the background page makes the browser a peer in one swarm: it joins the public chat, shares the radio's songs (from other listeners over WebRTC and from the mirror, radio.src.eco, over HTTPS; kept in the extension's private file system), and answers other peers' questions from the chat it has seen. Chat messages are sent, by the user, to the other people in a chat, over WebRTC. Text typed in web pages goes to the background page, where the model runs, and is never stored or sent anywhere readable: to ask the swarm's memory, the background sends a private information retrieval query over WebRTC (LWE, in src/js/pir.js and src/js/private.js; the design in next/private-memory.md), from which the answering peer cannot recover the text. PRIVACY.md, at the root of the source archive, is the privacy policy: what the extension sends and stores, and how to check it. With nothing installed, node --test tests/privacy.test.js checks the private queries' encryption, and node main.js --privacy firefox (or chromium) loads the built extension into a fresh headless browser, types into a page's fields and checks that sensitive fields get no ghost text, that a peer's memory reaches the ghost privately, and that nothing typed is stored or sent in the clear.

Data collection: the manifest declares personalCommunications (chat messages go to the other people in a chat), and also websiteContent and websiteActivity, all required. Text typed in page fields leaves the browser only inside the private information retrieval queries above, which the answering peer cannot decrypt, and one query goes out as each word starts, so their timing shows when the user is typing. We declare both because Mozilla's definition of data transmission makes no exception for encrypted data, and we would rather say too much than too little. Nothing typed is ever stored, or sent where anyone can read it.

The radio plays one album, by the band Toehider, shared between listeners. Rights holders can ask for removal at ryan@src.eco.

Development traces: page.js can record the ghost's steps in the focused field, for bug reports (the tracing section, note), but only in a development install. The background sets storage.local "tracing" from management.getSelf(): true only when installType is "development" (loaded as a temporary add-on), so a copy installed from addons.mozilla.org never records. A record holds lengths, the caret, timing, and the text around the caret with every letter and digit masked; it stays in the extension's localStorage and is sent nowhere.
