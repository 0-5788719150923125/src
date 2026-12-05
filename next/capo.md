# The Capo

*Instructions for use, folded inside the box: a small part that changes the key of everything PEN writes, without changing PEN.*

> Status: an idea, written 2026-12-04. Nothing here is built and nothing was measured. The user noted that the swarm's private memory returns only exact matches and that the model itself never learns, and pointed at `../praxis/next/steering_vectors.md`. The model's sizes come from SmolLM2's published configuration; the other numbers are estimates, marked. It is written as a package insert because its warnings matter most.

---

*Read all of this leaflet before you fit the capo, and keep it. If you have questions, ask the measurements, which have not been taken yet.*

---

## 1. What the capo is and what it is used for

A capo is a clamp a guitarist puts across the neck. The guitar doesn't change: same strings, same frets, same hands. But every chord now comes out in a new key, and a player who knows four shapes sounds like they learned the song somewhere else.

PEN, the model in your tab, is a guitar that cannot learn new songs. Its weights were fixed when it was trained and never move. Today the swarm helps it in one way. The Notebook, the private memory ([private-memory.md](private-memory.md)), hands PEN the exact words that followed the exact last dozen characters you typed, if anyone has seen them. That is ideal for a quote, a license, a line of code or the Source's lore. Most sentences have never been written before, though, and for those the Notebook has nothing to say. On new text, the longest exact match is usually 14 characters ([long-memory.md](long-memory.md)).

The capo is for that gap. It is a short run of made-up words placed before everything PEN reads. They are not words in any language: they are numbers in the shape PEN's memory of words takes. PEN reads them on every step, and everything after comes out a little differently: closer to a library's topics and voice, with its names and habits nearer to hand. The capo hands over no words. It moves the key.

**Indications.**

- Leaning the ghost toward a library's subject and style, on text the library never held.
- Leaning it slowly toward the person typing, using only how its guesses fared.

**Not indicated.** Teaching PEN facts: a capo adds no frets. Replacing the Notebook, which it complements: the Notebook gives exact words where they recur, and the capo gives a key everywhere else.

---

## 2. Before you use the capo

**Do not fit a capo:**

- **From a peer you have not pinned.** A capo shifts everything PEN writes, on the site and in every field the extension draws in. A preamble can be read; a capo cannot. It is only numbers, and you see what it does only by wearing it. `SRC_PINNED_KEYS` is not set today, so for now no peer may offer one.
- **Made for another model.** A capo fits one neck. One fitted for SmolLM2-135M means nothing to 360M, which has a different number of layers and heads. Every offer must name its model, as offers already state their table's layout ([dialects.md](dialects.md)). A tab must refuse a capo that is not for the model it runs.
- **If plain text does as well.** See the first warning.

**Warnings and precautions.**

- **The free baseline.** PEN already reads a preamble (`pen.md`) and the chat. Real library text placed there costs nothing to make. A capo is worth the trouble only if it beats real text of the same length, and stays close to a few hundred tokens of it. This is the first thing to measure, and the likeliest way the idea dies.
- **Small models take steering poorly.** Soft prompts, which tune only the input, trail fine-tuning badly at small sizes and catch up only near ten billion parameters (Lester et al. 2021, from memory). Prefix tuning sets every layer, not only the input, and holds up better on small models (Li and Liang 2021, on GPT-2). PEN has 135 million parameters. Expect a modest effect.
- **Steering after the fact is brittle.** From the praxis notes: directions found by averaging activations recovered 12-61% of a fine-tune's gain, and offsets fitted by gradient recovered 90-96%. That was a diffusion transformer after reinforcement learning, not a small language model. A capo must be fitted by gradient, and even so, a model never built to be steered may not bend gracefully. Kokoro steers well because it was trained with a style input in every layer. PEN has none.
- **Eight bits.** PEN runs at 8 bits, with its activations rounded on every run. A capo fitted in full precision may lose some of its effect. Unknown.

**Taking it with other parts.**

- **The Notebook.** Both push the same guess: the Notebook through PEN's scores after it plays (`boostFrom`), the capo through what PEN reads before. A library that offers both may count twice on its own text, so measure them together, not one at a time.
- **The kept reading.** PEN keeps what it has read, so a keystroke costs it one or two tokens (the K/V cache). Everything after the capo was read through it, so a new capo means reading it all again: about 7 s for a full preamble on four threads, 15 s on one. So the capo changes rarely: when the conversation's start jumps ahead anyway, or while PEN is idle. Never mid-guess.
- **`/model`.** Switching models drops the capo, which was cut for the old one.

---

## 3. How to use the capo

There are two ways to fit one.

**Cut at the workshop: a library's capo.** Whoever runs a library fits a capo to its text, on a machine with a GPU or with patience. The library servers, at 1 GB, cannot. PEN stays frozen, and only the capo's numbers are trained, until PEN predicts the library's text well (prefix tuning). The server offers the capo beside its table. Everyone downloads the same one, so taking it says nothing about who you are or what you type, and the text it was cut from is public.

**Worn in at home: your own mix.** A tab cannot train: ONNX Runtime in the browser only runs PEN forward. But it can choose. Given a few workshop capos, a tab can learn how much of each to wear, a handful of numbers. Every keystroke gives it a free label: how likely PEN thought the letter you actually typed was.

- While idle, it tries a nearby mix on the last few lines you wrote.
- It keeps the new mix if PEN would have guessed those lines better.
- It puts the mix on at the next jump.

That is learning, of a small kind: no gradient, a few numbers, and they never leave the tab. Whether capos mix by weight at all is unknown, since an average of two clamps is not obviously a clamp. The fallbacks are choosing one, or wearing two in a row.

**Dosage.** Start with 8 to 16 made-up words. Short prefixes were enough for style and topic in Li and Liang's tests. Longer ones cost attention on every step and invite overdose.

---

## 4. Possible side effects

Like all steering, a capo can have effects nobody asked for.

- **Common: the ghost talks about the library's subject when you are not.** That is an overdose: a capo strong enough to help on topic can pull you off topic. The trials must include text from elsewhere.
- **Common: guesses grow more confident and less varied.** A capo may narrow what PEN would pick. The token draw (temperature 0.7, top 0.9) only partly widens it again.
- **Uncommon: two capos worn together cancel or fight.**
- **Rare but serious: a hostile capo.** One could be fitted to push a product, a slur or a link into every field, and it cannot be read before wearing. Pinned keys only (section 2). If one gets through, the cure is the same as for a bad memory peer: unpin it, and the next jump takes it off.
- **Unknown: what store reviewers make of it.** A capo is data, not code, so Chrome's rule against remote code should not apply. It still changes behavior from a server, and the reviewer notes and `PRIVACY.md` should say so plainly.

---

## 5. How to store the capo

- **A library's capo:** in the server's data volume, beside its key. Refit it when the library's subject moves, which is far less often than the sources are pulled (`PEER_REFRESH`).
- **Your mix:** a few numbers in the tab's storage, forgotten by `/reset`, and never sent anywhere. A mix says what you write about, which is exactly what private questions exist to protect.
- Keep out of reach of unpinned peers.

---

## 6. Contents of the pack and other information

**What it is made of.** Each made-up word is a key and a value for every layer and K/V head.

| Model | Layers | K/V heads | Numbers per word | fp16 per word | 16 words |
|---|---|---|---|---|---|
| SmolLM2-135M | 30 | 3 of 64 | 11,520 | 23 KB | 369 KB |
| SmolLM2-360M | 32 | 5 of 64 | 20,480 | 41 KB | 655 KB |

For scale, one sealed question is 64 KiB.

The paper's alternative is one constant vector per layer, added to the residual stream: 30 x 576 = 17,280 numbers, 35 KB for 135M. In its setting it recovered most of a fine-tune. But it needs a new input in PEN's ONNX graph, and so our own build of the model, hosted and vendored by us. The capo needs no change to the graph. It rides `past_key_values`, which the worker already passes on every step (`step` in `writer.worker.js`).

**Where it would go in the code.**

- `writer.worker.js`: the cache starts with the capo, with placeholder ids so that `cache.ids` lines up, and `trim` and the preamble's jump never cut below it. The attention mask counts the capo's words, so real tokens' positions start after them, as in training.
- `private.js`: an offer from a pinned key may name a capo and its model. The tab fetches it once, unsealed, since it is the same for everyone.
- `peers.js`: serves a file its operator made. The server never fits one.
- A fitting script, Python with PyTorch, run outside the site against the same Hugging Face weights. The fitting is likely to live in `../praxis`.

**Clinical trials (not yet run), cheapest first.**

1. **Does it beat the free baseline?** Use SmolLM2-135M in full precision. Fit a 16-word capo on v3's lore plus one repository. On held-out text from the same sources, compare next-token loss and first-word accuracy (the private-memory harness's measure) for four cases: nothing, the capo, and the same text as a preamble at 16 and at 200 tokens. Repeat on unrelated text (TinyStories) to watch for overdose. Kill it if the capo does not beat 16 tokens of real text, or loses badly off topic.
2. **Does it survive eight bits?** Load the winner into the worker at q8 and take the same measures in headless Chromium.
3. **With the Notebook.** A library's table and its capo together, against each alone, on held and on new text.
4. **Can a tab choose?** Three capos (stories, code, lore), simulated writing from one source, and the idle mixer: does its mix find the source, and after how many lines?

**Related.**

- `../praxis/next/steering_vectors.md`, section 5: in a model trained with a steering input from the start, the capo would be built in, not added after. If `/model` ever loads a praxis model ([models.md](models.md)), this leaflet should be rewritten for it.
- [hashes.md](hashes.md) 4.8.1: most of what the memory does for text it holds is raising words PEN would not have picked. A capo that only flatters PEN's own choices adds nothing.
- [resemblance.md](resemblance.md): the profile kept at home, which a tab's mix resembles.

**Sources.**

- Read 2026-12-04: `../praxis/next/steering_vectors.md`, and through it its readings of MoSV (github.com/mhndayesh/MoSV-Mixture-of-Steering-Vectors) and of Meral et al., *RL Post-Training in Diffusion Transformers Is Activation Steering* (arXiv:2611.26627).
- From memory, unchecked: Li and Liang, *Prefix-Tuning: Optimizing Continuous Prompts for Generation* (ACL 2021); Lester, Al-Rfou and Constant, *The Power of Scale for Parameter-Efficient Prompt Tuning* (EMNLP 2021).
- SmolLM2's shapes: HuggingFaceTB's model configurations, from memory. Check them before fitting.
