# Threshold

*On sharing what many people wrote, and nothing that only one person did.*

> Status: an idea, written 2026-12-05, after the extension began keeping what each visitor writes for their own ghost alone (the user's call: the terminal will never fill the swarm, and writing in other sites' fields is where the voices are). Nothing here is built or measured. The protocol is from memory and unchecked, as marked.

---

## The Town Crier

A town crier never reads out one person's letter. They call out what the whole market is saying: if one baker says the bridge is out, that is the baker's business; if thirty people say it, it is news. Nobody can tell from the crier's call who said it first, or that any one person said it at all.

The swarm can work the same way. Your browser now keeps what you write and lets it steer only your own ghost. Sharing it as it stands would be reading out the letter. A peer's table answers anyone who asks, so a single opener ("Dear ", "my address is") gets back what followed. Each answer then supplies the next question, and so on, until one person's email is walked out, from one browser at one address. A threshold shares a line only once enough different people have written it.

## What It Would Share

- "Thank you so much for the", "let me know if you have any questions", a quote half the internet has typed: yes, once k different browsers hold it.
- "Mr. Smith went to the grocery store", written by two people: only if k is two.
- Your email to your doctor: never. It crosses no threshold, and no one learns it was held.

## How It Could Work

A protocol for exactly this exists: private heavy hitters (Poplar; Boneh, Boyle, Corrigan-Gibbs, Gilboa and Ishai, IEEE S&P 2021, from memory). Each browser splits each of its strings into two shares, meaningless alone, and sends one to each of two servers. The servers count together, a prefix at a time, and learn only the strings that at least k browsers sent. As long as the two servers never pool their shares, neither learns anything else. We already run two (59 and 95). The strings would be the table's own entries: a context and the 30 bytes that followed it. Whatever crosses the threshold goes into the libraries' tables, which already answer everyone privately.

## What Stands in the Way

- **It brings servers back.** They would count, not hold anyone's text, but the swarm would lean on them again, and the guarantee is that two servers never collude. Ours have one operator, so it rests on trust in that operator. A second party running one server would make it real.
- **Fake browsers.** Anyone can make k-1 fake browsers send a guessed phrase, then watch whether it crosses the threshold, which says that one real person wrote it. Poplar's answer is noise added to the counts, which hides rare phrases and costs the near-threshold ones.
- **Popular phrases may be what PEN already knows.** The memory earns its keep by raising words the model would not have picked (`hashes.md` 4.8.1). What thousands of people write is close to what a language model was trained on. The threshold may leave only what PEN would have guessed anyway.
- **Cost.** Each string sent is a few kilobytes of shares (from memory), and a browser writes thousands of entries a day. The servers' share of the counting, on 1 GB each, is unmeasured.

A version with no servers: a browser offers an entry only once some other peer's answer already agrees with it, so it only repeats what the swarm has said. It is simple and fully peer to peer, but the fake-browser problem is worse: one fake peer is enough to confirm that you wrote something.

## The Cheapest Trial

Before anything is built: take a public corpus with known authors (forum comments, say). Keep only the table entries that at least k authors wrote, for k of 2, 5 and 20. Measure the ghost's first-word accuracy on held-out writers with that memory, against the model alone. If the shared entries add little beyond PEN, the idea dies cheaply. If they help, the next question is noise: how much is needed against fake browsers, and what it leaves.

## In the Code

- `library.js` `write` and `writing`: what a visitor wrote, kept at home (built 2026-12-05).
- `private.js` `createAnswerer`: `wrote` fills shelves that only `own` reads, never the offered table.
- A threshold would sit beside these: the entries of `contexts.js` `createShelves`, sent as shares; the counted ones loaded into a library server's table by `peers.js`.
