# Hashes

*Propositions, in the manner of a notebook kept in a library that holds every book.*

> Status: notes, written 2026-12-01, after the user, reading [long-memory.md](long-memory.md), was reminded of the Library of Babel and asked whether the swarm could key its memory on hashes of text instead of the text. Nothing here is built. One idea (proposition 4) was worth an experiment, which tempered it (4.8.1).

---

**0.** In Borges' story, the library holds every possible book: every arrangement of the letters, each exactly once. Somewhere on its shelves is the true history of the future, and beside it a million false ones, differing by a comma. The librarians go mad, not because the truth is missing, but because it is impossible to find.

**0.1** In 2015 Jonathan Basile built it as a website. Type any page of text, and the site gives you its place in the library: a hexagon, a wall, a shelf, a volume, a page. Go to that place, and your text is there, as it always was.

**0.2** It looks like compression. It is not. The site's trick is a reversible scrambling of numbers: the page's text, read as one enormous number, is scrambled into an address, and the address unscrambled back into the page. The hexagon's name is thousands of characters long, about as long as the page it points to. No page is stored, and none needs to be, because the address *is* the page, written differently.

---

**1. A hash cannot hold more than it is.**

**1.1** A short name can stand for a long text only if most long texts have no name. Sixteen bits name 65,536 things. There are more sentences than that.

**1.2** So there are two kinds of short name. A *reversible* one, like Babel's address, is as long as what it names. A *fingerprint*, like the hashes this project uses, is short because it forgets: many texts share each fingerprint, and from the fingerprint alone none can be recovered.

**1.3** No arrangement of hashes stores more knowledge in fewer characters. That is a law about counting, not a limit of the current design.

**1.4** But a fingerprint can still do three things a text cannot do as cheaply: **confirm** a text someone already has, **name** a text so it can be counted once, and **gather** similar texts in one place. Each is a use worth keeping.

---

**2. The swarm already keys on hashes.**

**2.1** The private memory ([private-memory.md](private-memory.md)) never stores a context. Each entry is filed under a hash of the 12 characters before a word, and carries 2-byte fingerprints (*tags*) of the 24, 48 and 64 characters before it. The asker computes the same fingerprints from what it typed, and checks.

**2.2** A tag costs 2 bytes whatever it fingerprints. A tag of 128 characters, or 1,000, costs the same as one of 24. In this sense the user's intuition is already true: with hashes, the length of a *key* is nearly free.

**2.3** It does not help, and the reason was measured ([long-memory.md](long-memory.md), Scene Two): on text nobody has written before, the longest exact match is typically 14 characters. A longer key is a stricter question, and almost nothing answers it. Adding a 128-character tag to the private table changed almost nothing in 12,000 lookups.

**2.4** The cost lies elsewhere. A key is 2 bytes; the *answer* (what came next, up to 30 bytes of text) is most of each entry. A record of 256 bytes holds 6 entries; when more than 6 continuations want the same record, the rarer ones are dropped. That, not the key, is what makes the private memory miss text it holds: on text it held, it offered a suggestion at 79-86% of positions and was right at 70-80%, where the open search was right at 99-100%.

---

**3. A hash does not hide what it names.**

**3.1** It would be tempting to ask the swarm with a fingerprint of the context instead of the context: "has anyone seen *a3f9*?" The answerer cannot reverse the fingerprint.

**3.2** It does not need to. It holds the text; it computes the fingerprints of everything it holds; it looks yours up. Whoever can answer the question can read it.

**3.3** And whoever cannot answer can still guess. Most of what people type is predictable, which is the whole premise of ghost text. A fingerprint of "see you tomorrow" is found by fingerprinting "see you tomorrow".

**3.4** So fingerprints are never privacy. The sealed question is.

---

**4. The swarm could check instead of write.**

*This is the idea worth testing.*

**4.1** Today, the memory *writes*: it hands back the text that came next, and the model is steered toward it. That is why each entry carries 30 bytes of text, and why a record holds only 6.

**4.2** A fingerprint cannot write. It can only confirm. So turn the memory around: let the model propose, and the swarm confirm.

**4.3** The model already has candidates at every step: the words it finds likely. Suppose each entry carried, instead of the continuation, a 2-byte fingerprint of the next word or two. The asker fingerprints each of the model's likely next words and looks for them in the record. Those that match are words the swarm has seen here; they are raised. Those that don't are left alone.

**4.4** The entries shrink from 40 bytes to about 11 (the key's fingerprint, three tags, the word's fingerprint, a count). A record holds 23 instead of 6. Most of the misses described in 2.4 would no longer be dropped.

**4.5** The memory can never make the model write something it would not have considered. For the user's aim, that is the right failure. A writer that only ever *endorses* what the model already considers cannot be confidently wrong on its own; it can only fail to help. The person at the keyboard steers; the swarm says "yes, people go this way" or says nothing.

**4.6** It also fits a pattern seen in the measurements so far: the open memory was often confidently wrong on text it had never seen (pushing hard toward a wrong word on 10-14% of positions), because a short exact match proposes whatever followed it somewhere else. A checker proposes nothing.

**4.7** And it leaks less of the answerers' text. Today, a record retrieved privately carries the continuations themselves; an asker could fetch records to read what the chat said. With fingerprints, an asker can only test guesses. Guessable text is still guessable (3.3), but nothing is handed over that the asker's own model did not propose.

**4.8** What it loses: the memory can no longer teach the model a word it does not know. A name only the chat uses, a line of Don Quijote in a model that barely speaks Spanish. The written memory does this well (with peers holding the book, the ghost wrote its lines word for word). So perhaps both: a checker for the common case, with a few written slots for continuations the model rarely proposes.

**4.8.1** Measured the same day, and it is not a small loss. A veto that let the memory raise only tokens inside the model's own top 95% (the checker's behavior, without its smaller table) took first-word accuracy on text the memory held from 83% to 49% with the open memory, and from 73% to 46% with the private one. Most of what the memory does for text it holds is exactly this: raising words the model would not have picked. On text the memory had never seen, the veto gained 2-5 points, within the noise of 150 lines.

**4.9** The experiment: give the model's top candidates at each step to a fingerprinted table, raise the matching ones, and compare against today's memory on first-word accuracy and on how often a guess is confidently wrong, in the same harness that compared the open and private memories.

---

**5. A fingerprint can be counted once.**

**5.1** Two library servers that read the same repositories vote twice for every line they share. This was noticed and left as a warning: "split the sources, or lower the weight".

**5.2** If each answer carried a short fingerprint of the line it came from, the asker could count each line once, however many peers hold it. A line held by ten browsers is still one line; ten different lines that agree are ten voices.

**5.3** This is the honest version of "one peer, one vote" from [proposal.md](proposal.md): not one peer, but one source.

**5.4** For the private memory, a fingerprint per slot costs 2 bytes. For the open memory, which unification would retire, nothing.

---

**6. A fingerprint can gather what is alike.**

**6.1** The fingerprints above are built so that nearby texts land far apart. There is another kind, built so that similar texts land in the same place: *locality-sensitive* hashes. Two passages sharing most of their words share most of their fingerprints.

**6.2** That is the Librarian's catalog ([long-memory.md](long-memory.md), Scene Three) in a form the sealed question can use. A sealed question retrieves one record at an address the asker computes alone. A search for the nearest passage needs a conversation; a locality-sensitive fingerprint turns "near this" into an address.

**6.3** Coarser than an embedder, and blind to synonyms. But it costs no model at all, and works the same in every browser, which the swarm's catalog has to.

---

**7. A judge kept at home.**

*Added the same day, from the user's next thought: a Siamese network, held locally like a witness, that learns to tell true continuations from fingerprints only claiming to be.*

**7.1** A Siamese network is two copies of one encoder, trained together so that things that belong together (a context and what really followed it) land close, and things that don't land far apart. Search engines find passages this way; it is what the Librarian's catalog would be.

**7.2** Held locally, such a network could judge what the swarm sends: given everything typed so far, does this continuation fit? It reads the whole context, not the last 12 to 64 characters the memory matched on. Two continuations of "the signal started before the" can both match exactly; only one fits a conversation about radio.

**7.3** But a judge of fit is not a judge of truth. A peer that lies *plausibly* passes any test of plausibility. Whether a line was really written, before the conversation, by someone, is something only the text's holder knows. No network the asker trains can learn it.

**7.4** That is where the word *witness* belongs. In a zero-knowledge proof the witness is the secret the *prover* holds (here, a peer's text), and the proof convinces the asker without showing it. [witness.md](witness.md) sketched this for the swarm: a peer commits to its memory before any conversation (a fingerprint of all of it), and each answer carries a short proof that the continuation is in what it committed to. Provenance comes from commitments; fit comes from a judge. They answer different questions, and the swarm could use both.

**7.5** The swarm already has a judge of fit, and it is very good: the language model itself. Its probability for a continuation, given everything it has read, is exactly the score a Siamese network would be trained to approximate. Today the model's opinion and the memory's are *averaged*: a span the memory backs gets its share even if the model finds it absurd. Let the model hold a veto instead (the memory may only raise what the model already considers), and the judge is in place, with nothing new to train. This is also proposition 4's checker, seen from the other side, and it can be measured without changing the table at all. (It was, the same day: see 4.8.1. A veto for every match costs far more than it saves; one for weak matches alone made no difference beyond the noise.)

**7.6** What a browser could train, cheaply and privately, is *calibration*: how much to trust the memory, learned from what this person actually keeps. Every Tab is a label: the swarm's suggestion was taken, or typed over. A small rule set (`rules.js` already fits weights to labeled examples) over the match's length, its count, how many peers agreed, how highly the model ranked it, and which peer sent it, would learn this person's swarm. A liar's suggestions, never kept, would fade without anyone deciding they were lies. This is the "trust earned by predicting" of [proposal.md](proposal.md), done at home, from evidence nobody else sees.

**7.7** Trained only on the terminal, where the person expects the chat to read along. What is typed on other sites is never stored, and a learner's weights are a summary of what was stored.

---

**8.** Borges' librarians were defeated by a library that held everything and organized nothing. The swarm's memory is the reverse: it holds little, and its order is the whole point. Fingerprints don't add knowledge. They help the swarm check, count and sort what it already holds.

---

## Where It Would Live

- `src/js/contexts.js`: the private table, its key, its tags and its slots (`KEY`, `TAGS`, `SPAN`, `SLOT`); a checking table would be a second layout beside it.
- `src/js/writer.worker.js` and `src/js/predict.js`: where the model's candidates are scored (`pick`) and where the memory's boost is applied (`boostFrom`); a checker would raise candidates instead of lending to spans.
- `src/js/memory.js`: `merge`, where counting by source (5) would go.
