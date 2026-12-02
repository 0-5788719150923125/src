# Resemblance

*On asking how much a page is like you, and keeping the answer at home.*

> Status: an idea, written 2026-12-01, after the user read ["Frontier models need only one text to unmask its human or AI author"](https://arxiv.org/html/2611.26216v2) (Desai, Bölöni-Turgut et al., arXiv 2611.26216, 23 Nov 2026) and saw something useful in it. Nothing here is built, and nothing was measured. The paper's abstract and introduction were read in full; its later sections only through a summary. A work in progress.

---

## A Number on Every Page

Imagine a small number beside every page you visit. It says how much the page is like you: like what you have read, like what you have written, like the things you keep coming back to. A page of 0.9 is home ground. A page of 0.1 is a country you have never been to. Most days you would not look. Some days it would tell you something: that a rabbit hole has turned into a rut, that a stranger's essay sits closer to your own thinking than anything you have read this year, that you have not read anything unfamiliar in a month.

The user's version goes one step further. Every browser running the extension is a peer in one swarm. Each could say, to the swarm, "here is a page; what is it near?" and get back an answer built from everyone's memory, without anyone learning which page it was. Your history gives you a position, the swarm gives you a map, and you find *yourself* on it, as the one who knows where you are.

We think that is a good idea, with one condition that the rest of this note is about: **the mirror stays at home.** The score is computed here, from your history, which never leaves. The swarm is asked questions, sealed, and answers them from what was public already. Nobody is ever sent a picture of you.

---

## What the Paper Says, and What It Does Not

The paper is about something else, and it helps to say so first. It shows that a frontier model, given one text and no tools, can say whether a human or a machine wrote it, which lab's model, and, for a human, often who. Its authors report that Claude Fable 5.2 names the reviewer of 55% of 15,000 anonymous ICML 2020 reviews. And, the finding that matters most here, that Opus 5.5 names the writer of 92% of stories by authors it says it knows well, and fewer than 2% of texts by authors it says it does not.

It does not define a similarity score between pages, or between people. Its models match from what they remember of the writer, which is why it works on people who have published, and hardly at all on people who have not. The authors also write that "deleting one's online writing does not remove it from the weights."

So the paper does not give us the idea. What it gives us is two things:

**A proof that text is a fingerprint.** Style, topic and habit add up to something that points at one person. We usually treat that as a threat, and it is. It is also the reason the mirror is possible at all: if your reading and writing did not have a shape, there would be nothing to compare a page against.

**A warning about where that shape goes.** Anything computed from a person's text carries some of the person. A summary of your history is not anonymous because it is a bunch of numbers. The paper's whole point is that the numbers do not have to be much.

---

## The Mirror

On your own device, the extension would do three things.

**Read.** After you have stayed on a page a while, it turns the page's main text into a point in a space of a few hundred dimensions, using a small embedder (the same kind of model as the Librarian's, in [long-memory.md](long-memory.md), Scene Three). Pages about the same thing land near each other whatever words they used. This is a different model from the ghost's: a writer guesses the next word, an embedder says what a passage is about. One at the size of MiniLM is around 23 MB at 8 bits; that is its published size and not something measured here.

**Remember, a little.** It does not keep every page. It keeps a few dozen points, the centers of the neighborhoods your reading has gathered in, each nudged a little by every page that falls near it, so old interests fade unless you return to them. That is your *profile*: small, forgetful, and meaningless to anyone who finds it without the embedder.

**Compare.** The score for a page is its distance to your nearest center. Optionally the same for your own writing: how close a draft is to what you usually write.

All three are plain arithmetic after the embedding. None of it touches the network.

---

## The Swarm's Part

A score against yourself says only that a page is like what you have read. It says nothing about the world. That is where the swarm helps: "this page is like you, *and* like almost nothing anyone else keeps" is a different fact from "like you, and like everything."

The question to ask is the Librarian's: which passages in the swarm's memory are near this point? The long-memory note already sketches how to ask it sealed: group the passages into neighborhoods, fetch the page's neighborhood with the same private retrieval the ghost uses ([private-memory.md](private-memory.md)), and rank inside it at home. The answerers see noise, do the same work whatever you asked, and learn nothing but that someone asked. It is asked once per page, not once per keystroke, so the heavier query is affordable.

What comes back is passages, and perhaps the names of the chats or sources they came from. Your browser lays them against your profile and shows you where the page sits.

The rule that already governs typing governs reading: **a sealed question protects asking, and nothing else.** What you read on other sites is never added to anyone's memory, as what you type is not. The swarm's memory is the chat and the projects the library servers read: public text. Your browsing only ever asks.

---

## Rooms Nobody Named

There is a second use, and it is the one that comes closest to "peering with everyone." Chats here are named by their name: the name is hashed, the hash is a torrent's info hash, and everyone who hashes the same name finds the same room. Nobody has to run a directory.

A coarse fingerprint of your profile could name a room too. The kind of fingerprint that puts similar things in the same place ([hashes.md](hashes.md), section 6) turns "near this" into an address, so people whose reading is alike would land on the same name without agreeing on one, and without anyone saying what it was about. Rooms would form around what people read, and you would find them by being yourself.

Here the paper's warning has a concrete form. A chat's info hash goes to the public trackers in the clear. Joining a room named by your profile tells the trackers, and anyone watching them, which bucket you are in. The defense is to make the bucket coarse on purpose: a few bits only, so that each room holds a large share of everyone, and no one is alone in theirs. Few bits means rooms about "science" and "cooking", not about your particular thing. That is a loss, and the right one. It is also a choice: nothing forces a profile to be joined to a room at all.

---

## Where It Could Go Wrong

**The profile is the dangerous part.** A person's browsing is a portrait. Google's FLoC, which put people into interest cohorts by their history, was dropped after criticism that it handed trackers a fingerprint. A cohort with few members, or a profile read by something that knows more than the embedder does, is that. Keep the profile on the device, never put it in a message, never in a backup, and have `/reset` forget it as it forgets the rest. Whatever is shared about it, if anything, should be a thing that many people share.

**The swarm can lie.** Anyone may answer, and a peer that wants to steer what your browser says about the world can answer wrongly with great confidence. The same defenses apply as elsewhere (several answerers, and counting a source once, [hashes.md](hashes.md) section 5), but a score that flatters or frightens people is a more attractive target than a word suggestion.

**A number can mislead.** A score of resemblance rewards what is familiar, and a tool that tells you what you are like will, if you let it, make you more like it. It is a mirror, and mirrors flatter. Whether to show the number at all, or to show instead the rarer thing (the page *least* like you that you stayed on), is a design question and a good one.

**Reading is a permission.** The extension already runs in every frame, and the Firefox listing already declares website content and activity ([extension.md](extension.md), Privacy and Review). Reading whole pages to embed them, even locally, is a larger promise than reading the text before the caret, and Chrome's rules on user data would call it web history. It should be off until the user turns it on, never on by default, and the listing and PRIVACY.md would have to say so plainly before it ships.

**A tiny model cannot do what the paper does.** It is tempting to read the paper as a case for a local "how identifying is this text?" check before you post. The authors' result depends on scale and on how much of the author was in the model's pretraining. A 135M model has read too little of the world to unmask anyone. What it could honestly offer is the mirror, not the alarm: how close a text is to your own other writing, which is part of what makes it traceable, not whether anyone could trace it.

---

## Open Questions

- Which embedder, small enough to ship with the extension, good enough on web pages in several languages, and the same in every browser, since the swarm's catalog needs one space?
- What the page's text is: the whole of it, a summary, only what was read (scrolled to, stayed on)? Pages full of boilerplate pull every profile toward the same place.
- What the profile forgets, how fast, and whether the user can see it, edit it, and delete a part of it.
- Whether the swarm could learn anything from many profiles at all (counts of how many readers fell in a neighborhood, said with noise) without keeping a record that is a person's portrait. The user's wording was "sharing knowledge with the swarm", and this is the only reading of it that gives the swarm something new; everything above only lets it answer. We have no answer that we trust yet, and the paper's lesson is not to guess one.
- Whether it is useful once the novelty is gone, which only a prototype can say.

---

## Where It Would Live

- `extension/page.js`: where a page's text would be read, once the user opts in and has dwelt on it.
- `extension/host.js`: where an embedder would run beside the writer, and where the profile would be kept.
- `src/js/private.js`, `src/js/pir.js`, `src/js/contexts.js`: the sealed question, which a neighborhood table would sit beside (the same plan as the Librarian's in [long-memory.md](long-memory.md)).
- `src/js/commands.js`: a command to show and clear the profile, and `forgetEverything`, which `/reset` would extend to it.
- `PRIVACY.md` and `src/text/en/extension.md`: the plain statement, which must come before the feature.
