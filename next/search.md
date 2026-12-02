# A Trail

*On the extension as a search engine: a page's neighbors, found by what it is about, offered as links. Written as a trail, the way Vannevar Bush imagined people would leave them for each other.*

> Status: an idea, written 2026-12-02, after the user's thought that the extension could become a search engine: the Librarian notices content similar to the page you're on and offers links to it, like a search from inside the page. Nothing here is built and nothing was measured. It builds on [resemblance.md](resemblance.md) (the page's point, kept at home), [long-memory.md](long-memory.md) (the Librarian) and [hashes.md](hashes.md) (an address for meaning). Sources are from memory and unchecked, as marked.

---

*How to read this: each stop is one thing worth seeing, with a note on why the trail turns where it does. The stops are in order, but the turns matter more than the stops.*

---

### Stop 1. A man researching bows

In 1945, in an essay called "As We May Think", Vannevar Bush imagined a desk he called the memex. It held everything its owner had read, and it let them tie any two items together with a link. The example he gave: someone curious why the short Turkish bow seems to have beaten the English longbow in the Crusades reads an encyclopedia entry, then a history, then a text on the physics of elastic materials, linking each to the last as they go. The result was what he called an associative *trail*, which could be named, kept, and handed to a friend.

What Bush cared about was that the links were made by people, by association, the way a mind jumps from one thing to the next. A trail was knowledge in its own right. His essay predicted new kinds of encyclopedias, ready-made with trails running through them.

*The trail turns* because the web took the other road. Its links are one-way and mostly made for navigation, and finding things was handed to search engines.

---

### Stop 2. The index everyone asks

A search engine is a single index that everyone asks. Its crawler reads the web, its index decides what exists, and every question anyone types arrives at its door. That's why search works so well and why it knows so much about everyone who uses it.

The swarm can't be one of those, by its own rules: no server the site depends on, and nothing typed on other sites sent in the clear. So if the extension is going to search, the index has to be spread among peers, and the question has to be sealed.

*The trail turns* to the question of what an address for "something like this" could even be.

---

### Stop 3. The address of a thing

The swarm already finds things by what they are, not where they are. A chat is found by hashing its name, and the radio's songs by hashing their bytes. Whoever holds the bytes can serve them, and whoever has the hash can check them. This is *content addressing*. Its strength is that a link to content never breaks when the content moves. Its weakness is that it's exact: change one comma and the address changes.

A search engine needs a looser kind of address, one that sends *similar* things to the same place. [hashes.md](hashes.md) (proposition 6) describes one: fingerprints built so that passages sharing most of their words share most of their fingerprints. An embedder does better still. It turns a passage into a point in a space of a few hundred dimensions, where passages about the same thing land near each other whatever words they use. Divide that space into neighborhoods, number them, and the number is an address for "about this".

So the user's phrase fits closely: a search engine for the swarm is content addressing, loosened from "these exact bytes" to "this subject".

*The trail turns* because an address is only half a search. Someone has to ask, and someone has to answer.

---

### Stop 4. A sealed question

This stop is the part that is mostly solved, which is exactly why it's tempting to think all of it is.

You're on a page. At home, your browser embeds the page's main text (or a passage you've selected: the in-page search) and finds which neighborhood its point falls in. It asks the swarm for that neighborhood with the same private retrieval the ghost already uses ([private-memory.md](private-memory.md)): the question is noise to everyone but you, every answerer does the same work whatever you asked, and what comes back is a record you alone can read. Inside it are entries: a passage's point, the link it came from, a title, and how many sources hold it. Your browser ranks them by distance to your page, at home, and shows the nearest few.

Researchers have done this at the scale of the web. Tiptoe (Henzinger and others, 2023; from memory) searched a large crawl privately by exactly this pattern: neighborhoods of embeddings, a sealed fetch, ranking at home. And it is cheap for us in a way typing isn't. The ghost asks once per word; a page asks once per visit, or once per selection.

*The trail turns* to the hard stop. A search engine is its index, and nothing above says where the index comes from.

---

### Stop 5. Who fills the shelves

There are three possible sources, and they are not equally safe.

**What the swarm already holds publicly.** The library servers read the repositories they're given, and they could also read chosen sites: documentation, a public-domain shelf, a project's wiki. A chat's lines are public within that chat, links included. This is a small index, but it's honest: every entry is something already public, placed there on purpose.

**Pages people choose to share.** A command or a button that says "add this page to the swarm" is an act, like posting a link in a chat. The person knows the page will be visible. A shared page could carry a note on why it matters, which is Bush's trail in its smallest form.

**Pages people visit, automatically.** This is the tempting one: every browser contributing what it reads, so the index grows with the swarm. It's also browsing history. A sealed question protects *asking*, never *telling*. A browser that puts a page into the index has told the swarm it was there, and a rare page names its reader almost as surely as a name would. Turning the entry into an embedding doesn't help, because the point stands for the page, and anyone can embed the page. Waiting until many distinct readers have contributed a page sounds like a fix, but "distinct" needs identities, keys are free, and the rare page is often exactly the one worth finding.

So the rule from [resemblance.md](resemblance.md) holds here too: **browsing only ever asks.** The index starts as the first two sources. The third stays an open question, and perhaps a permanent no.

*The trail turns* to what the reader actually sees.

---

### Stop 6. A link in the margin

The user's picture is links offered in the page itself: next to a paragraph, a quiet mark that leads to related writing elsewhere. The extension already knows how to draw on other sites without disturbing them. The ghost lives in a closed shadow root in the top layer, never writes into the page's text, and stays out of fields where it would be dangerous. The links can follow the same rules:

- **Drawn beside the page, never written into it.** Grey and dismissable, like the ghost. A selection could bring them up ("elsewhere: 3"), and so could the side panel ("near this page").
- **The destination always plain**: the site's name in full, never just a title a peer supplied.
- **Never on pages where a planted link would do harm**: logins, payments, anything with a password field. These are the same exclusions as the ghost's, raised from the field to the page.
- **Never followed by itself.** A click is the reader's.

There are two dangers. First, a link from the swarm is the oldest trick in phishing: a lying peer puts "sign in here" beside your bank's page. The cautious mode the page fields already use (links and digits only when two peers agree) is a start, not a defense, since two keys are free.

Second, the stores have firm rules on *injecting* things into pages: no ads, no undisclosed affiliate links, nothing that passes for the page's own content. The extension's listing says it's a peer in one swarm whose work is memory, chat and radio. A search would have to be added there plainly, as the swarm's memory of pages, and to PRIVACY.md and both stores' data declarations, before it shipped, and it would be off until the reader turns it on.

*The trail turns* because once links lead somewhere, people will want them to lead to them.

---

### Stop 7. The long war

Search engines have always been fought over. PageRank (Brin and Page, 1998) came about because pages described themselves dishonestly, and counting the links between pages was harder to fake than what a page said about itself. Every search engine since has been an arms race with people who want to be found.

A swarm index would be fought over the same way, and our tools are the ones already sketched elsewhere:

- **Count a source once**, however many peers repeat it ([hashes.md](hashes.md), proposition 5).
- **Weight the project's own pinned servers** above strangers.
- **Learn from the reader, at home.** A link followed and stayed on is a vote; a link backed out of in five seconds is a vote against. It's the same idea as Tab for the ghost ([hashes.md](hashes.md), 7.6): calibration learned locally from evidence that never leaves. A peer whose links nobody stays on fades from each reader's results without anyone deciding it lied.

The embedder raises one more issue. Every browser must use the same one, because the neighborhoods are numbered in its space. A new embedder moves every point, so it's a new language for the swarm, with all the care [dialects.md](dialects.md) asks for: both spaces served during the change, the old one retired last.

*The trail turns* back to where it started.

---

### Stop 8. Back to the bows

Bush's memex wasn't a search engine. It was a way for people to leave trails for each other. The swarm is better placed to do that than to crawl the web, since everything it holds was put there by people: lines said in chats, pages chosen and shared, words kept with Tab.

So perhaps the search engine that suits the swarm finds trails rather than pages. Someone reading about bows is offered, in the margin, a few trails others shared, each starting near where they are and going somewhere they wouldn't have looked. The question is sealed and the ranking happens at home. The index holds only what people chose to give, and the reader's own history stays on the reader's own machine.

---

## Open Questions

- **Is the public index big enough to be useful?** The library servers' sources and the chats are small next to the web. A search that rarely finds anything won't get used, while one built from browsing would cost too much. The middle (curated crawls, shared pages, trails) needs a prototype to judge.
- **Which embedder?** The same question [resemblance.md](resemblance.md) and [long-memory.md](long-memory.md) leave open: small enough to ship, good on web pages in several languages, identical in every browser.
- **How big is a neighborhood?** One sealed fetch returns one record of a column. A neighborhood's entries have to fit in a record or a few, which sets the number of neighborhoods. The record size, and the pooling measured in [private-memory.md](private-memory.md), apply here too.
- **What is a page's text?** All of it, its main article, or the passage the reader selected? Boilerplate pulls every page toward the same neighborhood.
- **Can links be trusted at all from strangers?** Perhaps links from anyone but the pinned servers show only their site and a title, with the passage itself behind a click.
- **Trails as a format**: what a shared trail is (a list of addresses with a note each?), how it's signed, and whether it rides the chat or the index.

---

## The Numbers

- The sealed question today: 64 KB up, 1 to 4 KB down, 150-185 ms over a local data channel; one per word for the ghost, here one per page or selection.
- A small sentence embedder at the size of MiniLM: around 23 MB at 8 bits (its published size, from [resemblance.md](resemblance.md); not measured here).
- A record: 256 bytes today (`RECORD` in `contexts.js`). An entry with a point would need room for a coarse copy of it (perhaps 32 to 64 bytes), a link, a title and a count, so a neighborhood would likely span several records or use a larger record shape.
- Sources (from memory, unchecked): Bush, "As We May Think", The Atlantic, July 1945; Brin and Page, "The Anatomy of a Large-Scale Hypertextual Web Search Engine", 1998; Tiptoe, Henzinger, Dauterman, Corrigan-Gibbs and Zeldovich, 2023.

## Where It Would Live

- `extension/page.js`: reading a page's text or a selection once the reader opts in; drawing links beside it in the ghost's shadow root, under the ghost's exclusions.
- `extension/host.js`: the embedder beside the writer, the ranking at home, and the local record of links followed and backed out of.
- `src/js/private.js`, `src/js/pir.js`, `src/js/contexts.js`: the sealed question, and a neighborhood table beside the memory's (with its layout announced, per [dialects.md](dialects.md)).
- `containers/node/sources.js`: the library servers' reading, extended to chosen sites.
- `src/js/commands.js`: sharing a page or a trail.
- `PRIVACY.md`, `src/text/en/extension.md`, and both stores' data declarations: the plain statement, which comes before the feature.
