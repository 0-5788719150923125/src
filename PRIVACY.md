# Privacy policy

This policy covers The Source: the website at https://src.eco and its browser extension, Source, for Chrome and Firefox.

Effective December 5, 2026.

---

## In short

- There are no accounts, no analytics, no ads and no tracking. Nothing is sold, and nothing is collected for us to keep.
- The language model that writes ahead of you runs on your own device.
- What you write in other sites' fields is kept on your device, so the ghost text learns how you write. It is never shared, and never leaves your device in a form anyone can read.
- The terminal is a public chat: what you send there, and the line you are typing, reach the people in that chat.
- The extension is a peer from the moment it is installed: while the browser runs, it carries the chat, shares the radio's songs with other listeners, and answers other peers' questions from the chat it has seen.
- As in any peer-to-peer app, the peers you connect to see your network address.
- The extension follows the rules of the stores it is published in: in Firefox, Mozilla's add-on policies (https://extensionworkshop.com/documentation/publish/add-on-policies/); in Chrome, the use of information received from Chrome APIs adheres to the Chrome Web Store User Data Policy (https://developer.chrome.com/docs/webstore/program-policies/policies), including the Limited Use requirements.

---

## What leaves your device

- **Text you type** (in the terminal, and with the extension in other sites' fields) goes to up to four peers, as an encrypted query they cannot read (see "Asking the swarm's memory", below). What you write in a site's field is kept on your device for your own ghost text (below), never in anything another peer can ask.
- **What you type in the terminal** reaches the chat only when you press Enter.
- **Messages you send** go to everyone in that chat, peer to peer, signed with a key your browser keeps and encrypted in transit. Anyone who knows a chat's name can join it.
- **Radio songs** are shared with other listeners while the site or the extension runs, so peers see which songs you hold.
- **Your network address** is seen by the peers you connect to, the public trackers (which also see which chats and stations you join), STUN servers, and Cloudflare's relay.
- **Requests for downloads** go to Hugging Face (the model) and Cloudflare (the site, the radio's mirror), over HTTPS, with nothing about you beyond the request.

A signature covers a message's text, its chat, its id and its time, so no one can move your line to another chat or send it again later. Messages more than ten minutes old are dropped.

---

## What is kept on your device

The secret your chat key is made from, the newest chat lines of the chats you have been in (to answer other peers' questions), the songs you hold, the chat you were in, the model you chose, and, in the extension, the terminal's screen until the browser closes, and the newest 64,000 characters you have written in other sites' fields (only what you wrote: not a page's own text around it, nothing from a private window, nothing from the fields listed under "Asking the swarm's memory"). Only your own browser reads what you wrote, to make its guesses sound like you; no other peer can ask for it. What you write can hold personal details, such as the names and addresses in an email, and these are kept with the rest, on your device. `/reset` in the terminal forgets all of it, and removing the extension removes everything it kept.

A development copy of the extension (loaded unpacked, or as a temporary add-on) also keeps a trace of what the ghost text did in the last field used, for bug reports, with every letter and digit masked. It is never sent. Copies installed from a store keep none.

---

## Who else is involved

- **Cloudflare** hosts the site, the radio's mirror (radio.src.eco) and the chat's relay, and sees the requests made to them.
- **Hugging Face** serves the model's weights, once.
- **jsDelivr** serves the site its copy of transformers.js (the extension carries its own).
- **The public WebTorrent trackers** and **STUN servers** (Google's and Twilio's) help peers find and reach each other. They see network addresses and which chats and stations peers join, never what is said.
- **The project's servers** (59.src.eco and 95.src.eco) are peers like any other: a tracker, a peer that relays chat and seeds the radio, and a library that answers encrypted memory questions. Their logs hold counts, never what was said or asked.

---

## Asking the swarm's memory

The model guesses better with the swarm's memory: text that peers hold, all of it public already. To ask without telling, the site's terminal and the extension use private information retrieval (SimplePIR, built on the learning-with-errors problem behind post-quantum standards like ML-KEM). A peer computes its answer without learning what was asked, or whether it had an answer. One query goes out as each word starts, each under a fresh secret.

It does not hide that you are typing, or the rhythm of it, or your network address. A peer that kept queries could read them if this kind of lattice problem is ever broken.

Your own browser's memory (the chat it has kept, and in the extension what you wrote) is read on your device, and asks no one.

What the extension never does in other sites' fields:

- Share what you write in a page with any other peer, or send it in the clear.
- Keep anything typed in a private window.
- Show ghost text, keep what you type, or send a query, in password fields, fields for personal details (payment, address, phone, email, one-time codes, names), search boxes or code editors. A page can opt a field out with `data-src-ghost="off"`. With text after the caret, there is no ghost text and no query, but what you write is kept, as anywhere else you write (a reply above a quoted email, say).
- Put anything into a field before you press Tab. Suggestions with numbers, links or email addresses show only when two peers agree on them.

Because the queries come from what you type, and their timing shows when you type, the Firefox extension declares "website content" and "website activity", beside "personal communications" for the chat; its Chrome Web Store listing discloses the same. There is no setting yet to keep the ghost text and stop asking the swarm.

The design, its parameters and its measurements are in https://github.com/0-5788719150923125/src/blob/main/next/private-memory.md.

---

## Checking it yourself

With Node.js 22 or newer, and nothing else installed:

- `node --test tests/privacy.test.js` checks the encryption from an answering peer's side: the cost of the best known attacks (about 2^145 operations, or 2^132 on a quantum computer, by the core-SVP method; the full lattice estimator has not been run yet), that queries look random, that the record asked for cannot be found in one, and that no secret is used twice.
- `node main.js --privacy chromium` (or `firefox`, or `all`) loads the built extension into a fresh headless browser and types into a page of fields. It checks that sensitive fields get no ghost text, that private answers arrive, that only what was written in ordinary fields is kept, in the extension's own storage, that it steers this browser's own ghost, and that nothing typed is sent in the clear. A run takes a few minutes, most of it the model's download.

Each check was shown to fail when its safeguard was removed.

---

## Contact and changes

The code, including everything this policy describes, is public at https://github.com/0-5788719150923125/src. Questions can be asked there, as an issue. This policy is a file in that repository, so every change to it is public in its history, and the date above changes with it.
