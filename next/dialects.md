# Dialects

*Field notes on how one swarm could become three, and what languages do to stay one.*

> Status: notes, written 2026-12-02, after the user asked for an upgrade path. A new build reaches the web at once, but the extensions wait on two stores' reviews, and the swarm must not split into the site, Firefox's extension and Chrome's. Part of it was built the same day (see "What Was Built", at the end): the private table's layout is now stated in every offer and followed by askers, what a peer cannot understand is counted, and the open memory is gone, so the terminal and the extension ask one way.

---

## How a Language Splits

Nobody decided that Latin would become Spanish, French and Romanian. Each valley changed a word here and a sound there, as every community always does. While people traveled between the valleys, the changes spread and the language stayed one. Where the roads were bad, each valley went on changing alone. After a few centuries, a shepherd from one could no longer follow a sermon in the next.

Linguists have a picture for this, the wave model: a new word starts somewhere and spreads outward like a ripple in a pond. It stops at mountains, at borders, at anything that slows people meeting. Where two ripples fail to cross, a dialect line forms.

The swarm is a speech community. Its speakers are the site's tabs, the two extensions, the library servers and any stack someone else runs. Its language is the handful of things two peers must say alike to understand each other. And it has mountains. A change to that language reaches different speakers on different clocks:

- **The library servers** rebuild from source every 30 minutes. They hear every change first, whether or not anyone meant them to.
- **The site** deploys in seconds, but a tab keeps the code it loaded. Someone who leaves a tab open for a week speaks last week's dialect for a week.
- **Chrome's extension** waits for the Web Store's review, then for each browser's next update check, every few hours.
- **Firefox's extension** waits for its own review on AMO, on its own schedule, then for Firefox's daily update check.
- **Everyone else**: a stack image built last month, a browser with updates turned off. These never quite catch up.

So the swarm always speaks at least four dialects at once, and the oldest one never quite dies out. That's not a failure to avoid. It's the weather. The question is whether these dialects can still understand each other.

---

## What Must Be Said Alike

A language has parts that change at very different speeds. Place names barely change at all (London is still recognizably Londinium). Greetings and grammar change slowly. Slang changes every year. The swarm's language has the same layers, and a mismatch shows up differently in each.

### Place names

Peers find each other on torrents whose names every build derives the same way. A chat meets at a torrent made from the bytes `The Source / focus / <chat>`. The private memory meets at `The Source / private memory / 1`. If two builds derive different names, they never meet. No handshake fails and no error is logged. Each side simply looks at an empty room.

That `/ 1` at the end of the private memory's name is a version number inside a place name. Raising it is the one change certain to split the swarm.

### Greetings

When two peers connect, each lists the extensions it speaks (`src_chat`, `src_pir`; `src_memory` too, until 2026-12-02), and each sends the other only what the other has listed. BitTorrent designed this for exactly the problem we have: thousands of clients by different authors, updated at different times, sharing one network. A peer that doesn't know a name just never hears those messages.

### Grammar

Chat messages are JSON. Readers take the fields they know and ignore the rest, so a newer build can add a word without confusing an older one. (The open memory's questions did the same with context lengths: the asker sent up to 160 characters, and the answerer used as many as its own index reached.) The private memory's messages are binary, a type byte first. An unknown type is dropped; the offer is JSON, and gained a field the same way (see "What Was Built").

### Things said once and passed along

Chat is gossip: each peer passes on what it hasn't seen yet. A peer passes on only what it can read and verify, which is what stops forgeries and floods at the first honest peer. But it also means a new kind of message stops at the first old peer. Wherever old peers sit in the mesh, new messages die there. The chat splits along them, and nobody on either side can see that it has.

It has happened once already. On 2026-11-26, signatures grew to cover the chat, the id and the time along with the text, and messages from older pages stopped verifying. In early development that was fine. With extensions in the stores, the same change would cut every extension user off from the site's chat until both reviews came through, and from each other in the meantime.

Another one is waiting. The ghost can't write ñ or é because the chat accepts only plain ASCII (`isPlain`). If the site learns to send ñ, every older peer drops those lines and doesn't pass them on. So the Spanish speakers whose ghosts we just helped would vanish from the extension users' screens.

### Agreements nobody states

The private memory's answerer says, in its first message, how its table is built: the shape of the encryption (dimension, noise, modulus, record size, column count, seed). The asker refuses any shape but its own. That's correct, and it should stay a refusal. If an answerer could pick those numbers, it could choose weak ones and read the questions.

But the table's layout is stated nowhere: the 12 characters a record is chosen by, the fingerprints of the 24, 48 and 64 characters before a word, slots of 40 bytes with up to 30 bytes of continuation, and the two hash seeds (all in `contexts.js`). Both sides just assume them. If the servers change any of them, every older asker keeps reading the new records with the old rules. It finds the right record by the wrong key, or slices it at the wrong places. The fingerprints mostly fail to match, so the asker hears nothing, without a word. Rarely, a 2-byte fingerprint matches by chance (about 1 in 65,000 per comparison) and some bytes are taken for a continuation.

Pooled columns, the change measured yesterday (`private-memory.md`), are exactly this kind of change. And the servers would pick it up within 30 minutes of a push, weeks before either store had approved an extension that reads it.

### Silence

None of these mismatches makes a sound. A peer with a different shape is ignored without a word. A peer in a different meeting place is never seen. The ticker counts peers, not peers it could understand. The swarm could already be split today and none of us would know.

---

## How Languages Stay Together

Languages that span mountains and centuries without splitting do a few things consistently. Each has a counterpart here.

### Say which dialect you speak when you meet

Travelers open with where they're from. Peers could too. The handshake that lists extensions can carry more than names: BitTorrent's own metadata extension adds its own field to the handshake, and ours could add a list of features (`pooled`, `wide-text`, `sig2`). Features, not version numbers. Firefox's build and Chrome's may differ in which changes each store has approved so far, and a version number can't say "has the new table but not the new text". With a feature list, each pair uses what both of them have.

### Understand before you speak

A child understands a new word for months before using it. Database people make schema changes the same way and call it expand, then contract. Every change is split into separate releases, each safe on its own:

1. **Understand.** A release that reads the new form and still sends the old one. Nobody notices anything.
2. **Speak.** Once every clock has shipped release 1 (both stores approved, the update checks done), a release that sends the new form. Every reader is ready for it.
3. **Forget.** Much later, a release that stops reading the old form.

For the signature change, that means a message carries both signatures for a while, old and new. Readers already ignore fields they don't know, so an old reader verifies the old signature and passes the message on with both intact. For ñ, every peer learns to accept it first, and the ghost learns to write it only after the extensions have caught up. It costs one more release per change and nothing else.

### Let the travelers be bilingual

At a border, the merchants learn both languages and the farmers don't need to. The library servers are our merchants: they update first and answer everyone, so they carry the old dialect for as long as anyone speaks it. For the private memory there are two ways to do that:

- **Keep the change readable by old askers.** Pooling may already be close to this. An old asker reads only its own shelf of a column. Each slot there still carries its key's fingerprint, so it should find fewer of its entries than before, never false ones. That's untested; it is exactly what an old-build check (below) would measure.
- **Hold two tables during the window**, one in each layout. Each OFFER names which one it is for. The server needs twice the memory for a few weeks. Browsers pay nothing.

### Never rename a place

Peers negotiate after they meet, so nothing they negotiate can tell them where to meet. A meeting place has to stay fixed. If one really must move, new builds stand in both places for the whole window, and the old one is let go last.

### Put what might change into words, keep what must not into rules

Stores forbid an extension from downloading new code, but data is allowed. A layout announced in the OFFER is data. So if the extension's code takes the key length, the fingerprint lengths and the slot size from the OFFER, within bounds it checks, then a later layout is a new set of numbers the old code already knows how to follow. The encryption's shape stays the opposite: fixed in the code and refused if different, because those numbers are what keep a question secret. In short: anything that affects only how good the answers are can be announced, and anything that affects privacy has to be in the code.

### Count the dialects

Linguists can only say a dialect has died once they've counted its last speakers. Each library server can count which features its askers announce. That's counts only, like everything its logs hold today, and it tells us when no one speaks an old dialect anymore and it's safe to drop. A tab can count the peers it couldn't understand, and the ticker can show that number. A tab that hears a newer dialect could say so. On the site that means a reload. For the extension it means waiting, and at least knowing why.

### Practice with the old speakers

Every extension build already leaves behind the zip the stores were given (`src-<browser>-<version>.zip`). Before a deploy, a check could load the last approved zip of each extension next to the new site and the new server, in the same headless setup the privacy check uses. Then it confirms they chat, ask and answer, in both directions. Nothing goes out that the slowest speaker can't follow.

---

## What Can't Be Bridged

Some changes really do split the swarm: a new meeting place, a new encryption shape, a change to what a signature means with no room to carry both. For those, the only humane thing is a schedule. Announce the change, run both forms for the whole window, then retire the old one, in that order.

And some people will run an old build forever. The aim isn't to stop that. It's to make it fade rather than break: an old build should get less (fewer answers, a quieter memory), never something wrong (garbage continuations, a crash, a chat that silently stops). That's the same rule the user gave the ghost: it needn't be right every time, as long as it's never confidently wrong.

---

## Open Questions

- **How long is the window?** We don't know yet how long either store's review takes for us. A log of each submission (sent, approved, live) would turn a guess into a number after a few releases.
- **Should a build that has fallen far behind say so, or stop?** The servers could announce the oldest feature set they still answer. An extension below it can't update itself, but it could stop asking and say why, instead of asking into silence.
- **Who decides when a dialect is retired?** The servers' counts give the evidence. The decision, like deploys, is the user's.
- **Stacks run by others** have no store and no reload. They update when their owners rebuild, which may be never. Should the servers' feature list be published so they can tell they've fallen behind?
- **The chat's clock.** A message more than 10 minutes from the reader's clock is dropped. That isn't a version, but it's one more thing two peers must agree on, and a phone with a wrong clock already speaks a dialect of its own.

---

## The Numbers

- Clocks: servers rebuild from source every 30 minutes; the site deploys in seconds, and a tab keeps its code until reloaded; Chrome checks for extension updates every few hours, Firefox about daily; a store review takes hours to weeks (ours unmeasured).
- Place names: `The Source / focus / <chat>` (`roomFile`, `room.js`), `The Source / private memory / 1` (`swarmFile`, `private.js`).
- Greetings: `src_chat` (`room.js`), `src_pir` (`private.js`), through `wire.js`; `src_memory` (the open memory) is gone since 2026-12-02.
- Stated and refused: `shapeOf` (`cols`, `n`, `sigma`, `p`, `record`, `seed`) in `private.js`, checked by `sameShape` in `onOffer`.
- Assumed: `KEY` 12, `TAGS` [24, 48, 64], `SPAN` 30, `SLOT` 40, `SLOTS` 6, `KEY_SEED` 1, `TAG_SEED` 2 (`contexts.js`).
- Gossip: `signed` covers `[room, id, at, message]`, `AGE` 10 minutes (`room.js`); `read` in `chat.js` drops what fails `toVerify` or `isPlain`, and only what it reads is passed on.

## Where It Would Live

- `src/js/wire.js`: `extension()` could put a feature list in the handshake, and `speaks` could ask for a feature as well as a name.
- `src/js/private.js`: the layout in the OFFER beside the shape, read by the asker within bounds; one table per layout during a window.
- `src/js/contexts.js`: `KEY`, `TAGS`, `SPAN` taken as arguments rather than constants.
- `src/js/room.js` and `src/js/chat.js`: a second signature field, and `isPlain` widened before the ghost writes more.
- `src/js/state.js` and the ticker: peers heard but not understood.
- `scripts/privacy.js`'s setup, reused: the last approved zips against the new site and server, before each deploy.
- `scripts/stores.js`: a log of each submission's wait.

---

## What Was Built

On 2026-12-02 the user chose to do the work at once rather than in staged releases: there are no users yet, so a split costs nothing today, and the path is what matters for later.

**One way to ask.** The open memory is gone. The terminal, on the site and in the extension, asks the swarm's memory the way the extension's page fields always did: a sealed question as each word starts, its answers read as they come. A browser's own table, kept from the chat it has seen, answers its own questions in the clear, since nothing leaves the device. Every chat counts alike (the open search had counted other chats at 0.3, a number nobody had measured). With one way to ask, there is one dialect of the memory to keep, and one algorithm to improve.

**The layout is stated.** Every offer now carries the table's layout: the key (12 characters, its hash seed), the tags (24, 48, 64, their seed), the continuation's length (30 bytes) and the slots per record (6). An asker reads each peer's records by that peer's layout, within bounds it checks, so a later layout is data an older asker follows. The key is the exception: it decides which record a question asks for, so it is the same query for every peer, and an asker refuses a key that is not its own, as it refuses an encryption shape that is not its own. An offer with no layout, from a build before this one, is read as the layout it was built with. A server can build its table in a newer layout today (`createAnswerer({ layout })`), and askers of this build will read it.

Pooled columns, the change measured in `private-memory.md`, would be one more field: the asker reads the whole column it already receives, and an older asker, which knows nothing of the field, reads only its own shelf. That is untested.

**Nothing silent.** An asker counts the peers whose offers it refused, and the ticker shows them (`memory.refused`). A tab counts the chat messages it heard and could not read, another build's format, a clock far off or a forgery (`unread`). Both are counts, never contents.

**No one picks a version.** An extension's version is the time it was built, in UTC (`2026.12.2.1530`: year, month, day, then hours and minutes as one number). Both stores take only versions above the last, and Mozilla never takes one twice, so a clock is all the bookkeeping there is. The version tells nobody what changed; the features an offer states do that, and the stores' notes say it in words.

**Still to build:** a feature list in the handshake, for the chat (signatures that can carry two forms, wider text); the check that runs the last approved zips against the new site and servers; a log of how long each store's review takes; servers counting the layouts their askers can read.

