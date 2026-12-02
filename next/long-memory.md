# The Long Memory

*A play in one keystroke, about why the swarm remembers only the last few words you typed, and what it would take to remember more.*

> Status: an idea, written 2026-12-01, after the user asked why the swarm's influence stops at 50 characters when language models read thousands of tokens. Nothing here is built. The numbers in the stage directions were measured; the people are not real.

---

### Dramatis Personae

**THE TYPIST**, a visitor at the terminal, halfway through a sentence.
**PEN**, the small language model in the visitor's tab. Quick, a little forgetful.
**THE NOTEBOOK**, the swarm's memory as it is today. Remembers everything word for word, and nothing else.
**THE LIBRARIAN**, the swarm's memory as it might be. Remembers what things were about.
**THE TWINS**, a memory that reads minds, but only identical ones.
**THE TEACHER**, who would change PEN herself.
**THE CHORUS**, every other browser in the chat.

*The play takes place in the 150 milliseconds between two keystrokes, slowed down until everyone has time to talk.*

---

## Scene One: The Window

*A terminal. THE TYPIST has typed:*

> `The old station's logs say the signal started before the`

*and paused. PEN wakes.*

**PEN.** I have a guess. *network did.* Take it with Tab, or keep typing.

**THE TYPIST.** How far back can you see?

**PEN.** Further than you'd think, and less than I'd like. I was trained to read eight thousand tokens at once, about thirty thousand characters. In this tab I read 384: the preamble, the last stretch of chat, and your line.

**THE TYPIST.** Why so few?

**PEN.** Because reading is what costs me. Writing a token takes me about a twentieth of a second. Reading takes longer the more there is: 558 tokens took me seven seconds on four threads, fifteen on one. So I keep what I have read in my head (the *cache*), read only what changed since your last key, and when the chat grows past 384 tokens, I let go of its oldest half all at once, so I only start over now and then.

**THE TYPIST.** So the people who talk about models reading a hundred thousand tokens...

**PEN.** ...have a data center behind them. I have your laptop, and I share it with your other tabs.

*She shrugs. Seven seconds is a long time in a play this short.*

---

## Scene Two: The Notebook

*THE NOTEBOOK enters, carrying a stack of paper that reaches the ceiling: every line the CHORUS has kept, and the library servers' books and code.*

**THE NOTEBOOK.** Someone asked how a sentence ends. I may have seen it.

**THE TYPIST.** What do you need?

**THE NOTEBOOK.** The last characters you typed. I look for the longest stretch of my pages that ends exactly the way your line ends, and tell you what came next there. Every length at once: if eight characters match, I know; if sixty-four match, I know that too. I read backward from your cursor, so each character further back narrows what I have found.

**THE TYPIST.** And then?

**THE NOTEBOOK.** Then PEN listens to me, more or less. If only eight characters matched, she hears me at about a sixth of her attention. The longer the match, the more she trusts me, up to 85% at fifty characters.

**THE TYPIST.** Why stop at fifty? That's why I'm here. Language models read thousands of tokens, and you get fifty characters of say?

**THE NOTEBOOK.** You've mixed up three different lengths. Let me lay them out.

*He sets down three sheets of paper.*

**THE NOTEBOOK.** *The first sheet:* how far back I look. Sixty-four characters. *The second:* how much PEN trusts me. That grows with the length of the match and stops at 85%, at fifty characters, because trust can't grow forever and I'm never allowed to drown her out completely. *The third:* how much I can write. That one has no limit. I hand PEN up to 48 characters of what came next; as she writes, she comes back every few words and asks again, from where she is now. Given a book I hold, she'll write it out with me a line at a time.

**THE TYPIST.** Then what's the problem?

**THE NOTEBOOK.** *(quietly)* The first sheet. Ask me about something I've seen word for word, and I'm perfect. Ask me about something nobody has said in exactly those words, and listen.

*THE TYPIST types a sentence nobody in the swarm has ever written. THE NOTEBOOK leafs through his stack.*

**THE NOTEBOOK.** Fourteen characters. That's the longest stretch of yours I can find anywhere, typically. Nine times in ten, under thirty. Looking further back would change nothing: given 256 characters instead of 64, I changed my first suggestion between 0.65% and 2% of the time. Your sentence and mine part ways long before sixty-four characters, so looking further back finds nothing more.

**THE TYPIST.** So you're...

**THE NOTEBOOK.** A very large lookup table. Researchers built a version of me over a trillion words and called it *infini-gram*. I'm wonderful at "someone wrote exactly this". I'm useless at "someone wrote something like this". That second thing is called understanding, and it's PEN's job, not mine.

*He sits down on his stack of paper.*

---

## Scene Three: The Librarian

*THE LIBRARIAN enters. She carries no paper, only a card catalog, small enough to hold in one hand.*

**THE LIBRARIAN.** I don't remember words. I remember what things were about.

**THE TYPIST.** How?

**THE LIBRARIAN.** Every passage I keep, I run through a small model of my own, an *embedder*, which turns it into a point in a space of a few hundred dimensions. Passages about the same thing land near each other, whatever words they used. "The signal started before the network" lands near "the transmission predates the grid", which my colleague here would never match.

**THE NOTEBOOK.** *(from his stack)* Not one character in common past "the".

**THE LIBRARIAN.** When you've written a sentence, your browser runs the same embedder on it, and asks the CHORUS: who holds passages near this point? They send back the nearest few. Whole passages, not the next few words.

**THE TYPIST.** And what does PEN do with a whole passage?

**PEN.** I read it. That's the trick, and the cost. The Librarian doesn't predict for me; she gives me something to read, and I do the understanding. A passage about the old station's logs, read before your line, and suddenly I know things about the old station.

**THE TYPIST.** But reading is what costs you.

**PEN.** It is. A hundred tokens of passage would take me a second or more. So I couldn't read them between your keystrokes. I'd read them while you pause: after a sentence ends, or when the chat changes, and keep them in my cache. The guess at your next key uses what I've already read; the Librarian works a sentence behind you.

**THE LIBRARIAN.** That's the right pace for me anyway. Words change every keystroke. What you're talking about doesn't.

**THE TYPIST.** Where does PEN put the passages?

**PEN.** Carefully. My cache is a prefix: I can only keep what I read in order. If I read passages before the chat, every new passage makes me read the chat again. If I read them after the chat, every new line of chat makes me read the passages again. The second is cheaper: passages are short, and they change more slowly than you type.

**THE TYPIST.** Does everyone need the same PEN for this?

**THE LIBRARIAN.** No. Everyone needs the same *catalog*: the same embedder, or the points won't line up. One small model, the same in every browser, changed rarely and all at once. But the reader can be anyone. A visitor on SmolLM and a visitor on Qwen read the same passages, each in their own way.

*She glances at the stack of models in the corner, the one from the other note ([models.md](models.md)).*

**THE TYPIST.** And privacy? You said my browser asks: "who holds passages near this point?" Doesn't that tell them what I'm writing about?

**THE LIBRARIAN.** Asked openly, yes. A point in my space is a fingerprint of a topic. But it can be asked sealed, the way the extension already asks the Notebook ([private-memory.md](private-memory.md)). Researchers have done it for web search: group the passages into neighborhoods, fetch your neighborhood privately, rank inside it yourself. It's heavier than the Notebook's sealed question. It's also asked once a sentence instead of once a word.

---

## Scene Four: The Twins

*THE TWINS enter together. They finish each other's sentences, which is their whole act.*

**FIRST TWIN.** We don't need a catalog.

**SECOND TWIN.** We read PEN's mind.

**FIRST TWIN.** At every word, PEN's head holds a state: a few hundred numbers that sum up everything she has read so far. Not just the last sixty-four characters.

**SECOND TWIN.** Everything in her window. That state is our key. We remember the states other PENs were in, and what word came next.

**FIRST TWIN.** The papers call us kNN-LM. We're very good. A memory keyed by understanding, with no extra reading at all.

**THE TYPIST.** What's the catch?

**FIRST TWIN.** *(pause)* Only an identical twin can use what we remember.

**SECOND TWIN.** A state from SmolLM means nothing to Qwen. Different heads, different numbers.

**THE TYPIST.** So if everyone can choose their own model...

**FIRST TWIN.** ...the swarm splits into families that can't help each other.

**SECOND TWIN.** And a state can be read back into words, roughly. Sending one is nearly sending your sentence.

*The user decided, in the other note, that anyone may run any model. THE TWINS bow and leave. They'll be back if the swarm ever settles on one model.*

---

## Scene Five: The Teacher

*THE TEACHER enters last, and sits beside PEN.*

**THE TEACHER.** Everyone else here hands PEN something to look at. I would change what she knows. Small corrections to her weights, learned from what the swarm writes, passed from browser to browser. Knowledge that doesn't need to be looked up, because she simply has it.

**THE TYPIST.** That sounds like the real thing.

**THE TEACHER.** It is the real thing, and the slowest. Learning takes far more arithmetic than guessing. And a correction made for one PEN fits only that PEN. The same problem as THE TWINS, at the speed of homework.

**PEN.** We tried training in the browser once, in the old version of the site. It was dropped on purpose.

**THE TEACHER.** Then I'll wait in the hall.

---

## Epilogue

*The 150 milliseconds are nearly up. THE TYPIST looks at the four memories.*

**THE TYPIST.** So. The Notebook is exact and short. The Twins see far but split the swarm. The Teacher sees far but is slow, and splits it too. The Librarian...

**THE LIBRARIAN.** ...sees far, works with any PEN, can be asked sealed, and runs a sentence behind you.

**THE NOTEBOOK.** And I stay. When you're typing something someone has typed before (a quote, a name, a line of code), nobody beats me. She brings the topic; I bring the exact words.

**PEN.** And I read what you both give me, and write.

*THE TYPIST presses a key. The play is over before the next one.*

---

## Program Notes

*For the reader who stayed.*

**What exists.** PEN reads up to 384 tokens of preamble and chat (`MOST` in the worker; it lets go of the oldest half all at once, down to `LEAST`, 192). The Notebook is `memory.js`: a suffix array over remembered text read backward, matched to `DEPTH` (64) characters, trusted by `weight` (0.15 at 8 characters, plus a sixtieth per character, at most 0.85, reached at 50), handing over `SPAN` (48) characters, asked again every `ASK_EVERY` (4) tokens while writing. Questions carry `CONTEXT` (160) characters, of which only the last 64 are ever read (identical answers in 4,000 of 4,000 lookups).

**What the Librarian would need.**

- A shared embedder: one small sentence model in ONNX, the same in every browser, tens of megabytes. Its version would be part of the swarm's protocol, like the private table's shape.
- Passages: chat lines and the library servers' text in chunks of a few hundred characters, each kept with its point.
- A question per finished sentence (or per pause), asking for the nearest few passages; answered openly in chat at first, sealed later.
- PEN reading the passages after the chat and before the line, while idle, so the cache keeps the chat; a guess never waits for them.
- A cap on how much is read: perhaps 128 tokens of passages, about a second and a half of reading on four threads, done between sentences.

**What was measured.** On text the memory never saw (TinyStories, Don Quijote, this repository's code), the longest exact match had a median of 14 characters and was under 29 nine times in ten. Looking back 256 characters instead of 64 changed the first suggestion in 0.65% (unseen prose), 1.5% (code the memory holds) and 2% (stories it holds) of 2,000 lookups each. Reading: 558 tokens in about 7 s on four threads, 15 s on one; a short prompt's first token in about 0.1 s.

**Open questions.**

- How much does a passage help PEN, at 135M parameters? Small models are worse at using what they read than large ones. This is the first thing to measure, offline, before any of the rest.
- Which embedder, and how big? It runs once per sentence, so it can be slower than PEN, but it shares the same processor.
- What makes a passage worth keeping? The Notebook keeps everything; the Librarian's neighborhoods would need pruning, perhaps by what people actually kept with Tab.
- Does the sealed question by meaning fit a browser's budget? The sealed Notebook question is 64 KB up and 1-4 KB down, once a word. Once a sentence gives room for more.

**Sources** (from memory, unchecked): infini-gram (Liu et al., 2024), unbounded n-gram counts over a trillion tokens by suffix array; kNN-LM (Khandelwal et al., 2020), a memory keyed by a model's hidden states; RETRO (Borgeaud et al., 2022), passages retrieved by meaning and read by the model; Tiptoe (Henzinger et al., 2023), private search by embeddings, with clustering and lattice-based private retrieval.

---

## Where It Would Live

- `src/js/writer.worker.js`: `MOST`, `LEAST`, the cache, and where passages would be read (`conversation`, `context`).
- `src/js/memory.js`: the Notebook (`DEPTH`, `CONTEXT`, `SPAN`, `weight`).
- `src/js/recall.js`: where a guess asks the swarm, and where a once-a-sentence question would go.
- `src/js/private.js`, `src/js/pir.js`: the sealed question, which a sealed question by meaning would build on.
