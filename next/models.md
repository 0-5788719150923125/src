# More Models

*On a shelf of thousands, why only a handful fit, and why the swarm should choose anyway.*

> Status: an idea, written 2026-12-01. Nothing here is built. `/model` today offers two models, both SmolLM2, listed by hand in `writer.js`. The user's call, the same day: no gatekeeping; anyone may load any model, by name or by link.

---

## The Shelf

Picture a record store where anyone can stock the shelves. Some records are classics. Some were pressed last week and are better than the classics. Some are one person's experiment, a minute long. Some are the same album pressed three ways. A few are things you would not want playing in a stranger's house. And nobody at the store sorts any of it.

That is Hugging Face, seen from our side. The Source writes ahead of you with a small language model, and the same kind of model, packaged the same way (ONNX, for transformers.js), has been uploaded by the hundreds. Hugging Face's own `onnx-community` account alone holds 257 text-writing models; 176 of them come in the 8-bit form we run. It would be lovely to let anyone pick any of them: type `/model`, press Up and Down to walk the shelf, and choose.

The trouble is not walking the shelf. It is who keeps it, what is on it, and how much of it would ever play.

---

## Who Keeps the List

There are two obvious ways, and each has a catch.

**We keep it.** A script asks Hugging Face what exists, filters it, and writes a list into the repository, which ships with the site and the extension. Every model on it was seen by someone before a visitor could pick it. The list is reviewable, and the extension's source archive still rebuilds byte for byte, which the stores' reviewers check. But then the list is ours to keep. Models age in months: Qwen2.5 came in September 2024 and Qwen3 replaced it seven months later. A list nobody updates goes stale without saying so, and "update the model list" becomes one more chore that only gets done when someone remembers.

**Hugging Face keeps it.** The browser asks Hugging Face directly, when someone types `/model`, and filters what comes back. Nothing to maintain; new models appear on their own. The worry is load, and it is smaller than it looks: the list is 129 KB (1.1 MB with the file names and settings we would need to filter), asked only when someone opens the shelf, and kept a day. Every new visitor already downloads 137 MB of weights from Hugging Face, so the list would be about a tenth of a percent of what we already cost them. The real long-run risks are elsewhere: the API is not a promise (its shape can change), anonymous callers can be limited, and the shelf would change under visitors with no one having looked at what was added.

That last part matters more than the load. Taken straight from the shelf, sorted by downloads, the top of the list today includes a model trained to detect when someone has finished talking (not a writer at all), a "heretic-abliterated-uncensored" variant, a model of a tenth of a million parameters that writes noise, a math tutor, and three packagings of the same SmolLM2. An unfiltered shelf would offer all of that, in a product whose whole point is that its suggestions read as yours.

And sorting does not fix it. Downloads reward what was popular, not what is good: Qwen2.5-0.5B has 57,000 downloads this month, its successor Qwen3-0.6B 21,000. A shelf sorted by popularity is a shelf sorted by age.

---

## Why the Shelf Is Smaller Than It Looks

Before asking who keeps the list, it is worth asking how long it could be. Four limits cut it down, and they compound.

**Memory.** The model runs in WebAssembly, which today can address 4 GB, and loading a model takes far more memory than its download: the whole browser peaked at 1.1 GB with the 137 MB model and 1.8 GB with the 365 MB one, and SmolLM2-1.7B (1.7 GB) passed 5 GB and was killed. Roughly, loading takes three times the download, on top of what the browser already uses. So nothing much over 1.1 GB at 8 bits loads at all, on any machine. Llama 3.2 1B is 1.24 GB; Gemma 3 1B is 1.53 GB. Both are out before we look at anyone's device.

**Speed.** A ghost that arrives after you have typed the next letter is no ghost. SmolLM2-135M shows a guess about 0.2 s after the last key; the 360M takes about 0.49 s. A model three times larger again would be slower than typing. The best model for writing ahead is not the best model; it is the best one that answers before your next keystroke.

**Shape.** The writer keeps what the model has read (its keys and values, the "K/V cache") and trims it by hand, so that each keystroke reads one or two new tokens instead of the whole line. That works for plain attention models: Llama, Qwen, Gemma, Phi, GPT-2 and their kin. The newer hybrid models (LFM2, Granite 4) keep a running state that cannot be trimmed back to an earlier point, so the writer would have to read everything again on every key. They would need their own path, or wait.

**Spelling.** The writer heals a half-typed word, and the swarm's memory boosts tokens that agree with what peers remember; both read each token as text. Gemma's tokenizer, like older Llamas', drops a token's leading space when it is read on its own, so "▁the" reads as "the". Loaded as things stand, such a model would work but guess worse, and nothing would say why. A small fix (read the raw token and turn its space marker into a space) covers every family, and should come first.

Apply all four, and of the 176 models in the right form, about 150 have a plain shape, and of those, the ones small enough to load, and likely to keep up, are a handful (by size alone; none of the new ones has been tried): SmolLM2 135M and 360M, Qwen2.5-0.5B (512 MB), Qwen3-0.6B (618 MB), and Gemma 3 270M (545 MB, mostly its vocabulary of 262,000 tokens). The shelf of thousands is a shelf of five, and three of them are new to us.

---

## What a Visitor Would See

This part is easy, and does not depend on who keeps the list.

`/model ` already suggests the models' names as ghost text, best first, taken with Tab. Up and Down, while that suggestion shows, would step through the rest instead of walking the command history. A model this device cannot run still shows, so people know it exists, but marked: "Qwen3-0.6B (618 MB, too large here)", dimmer than the ghost, and Tab or Enter on it explains instead of loading it. `/model` alone lists every one with the same marks.

What "cannot run" means, cheapest first:

- **Too large for any browser**: an 8-bit download over about 1.1 GB.
- **Too large for this device**: Chrome reports the device's memory, roughly (`navigator.deviceMemory`, rounded, capped at 8 GB); a model whose estimated peak passes half of it is marked. Firefox reports nothing, so there only the first rule applies.
- **No room**: the browser says how much storage is free (`navigator.storage.estimate()`).
- **A phone**: perhaps a stricter cap on a touchscreen, where the tab is the first thing the system kills.

These are guesses about memory, and guesses fail. So the last safeguard matters most: a model that crashes the tab must not crash it again. Half of that exists. A new choice is only *tried* until its model is ready, and the next page drops a choice that never came ready, so a model that kills the tab while loading cannot do it on every visit. The other half is missing: if loading fails without taking the tab down (the worker reports an error), the ghost simply stops. It should go back to the last model that worked, load it, and say so.

---

## Let the Swarm Choose

Everything above treats the list as a gate: who decides what is on it, and how to keep the bad records off. But a gate has a cost that does not show up in any table. Whatever we put on the list is the best the swarm can ever be. A better model comes out next spring, and the swarm waits for someone here to notice, try it, and ship a new version through two stores' reviews. Somebody fine-tunes a small model on Spanish poetry for their own chat, and has no way to use it. The swarm cannot evolve past its keepers.

So the gate should not be ours to keep. Let anyone run any model they like: a name from Hugging Face, or a link to weights of their own.

Two things make this safe to allow.

**A model touches only its owner.** The model writes the ghost in your own field, on your own device. Nothing it writes leaves unless you keep it with Tab and then send it yourself. A strange model makes strange suggestions to one person, who chose it. The swarm never runs anyone's model but its own.

**The swarm does not care which model you run.** The swarm's memory works in characters, not tokens: a question is the end of what you are typing, an answer is what people wrote next. A peer running Qwen answers a peer running SmolLM as well as it answers itself. Peers with different models are not different networks; they are one network with different voices.

And what we would expect to happen is what happens to any open ecosystem with a good default. Most people never change it. The ones who do mostly move to whatever is plainly better, and word spreads in the chat. The odd models (the uncensored fine-tune, the poetry model, somebody's experiment) stay with the person who wanted them, or in the small chat that shares their taste. A healthy swarm fills up with good models on its own, and stays open to the next one.

That leaves us two smaller jobs instead of one large one.

**A short shelf, as a starting point, not a gate.** Four or five names we have actually run, each loaded once in a memory-capped browser, with its real peak memory and speed written beside it. These are what Up and Down walk through, with the greying driven by measured numbers instead of the three-times rule. It stays short on purpose, so it is easy to keep. The script that helps keep it can ask Hugging Face what is new in the size range and say so, so staleness announces itself: "three new models under 1 GB since the list was made".

**A door for everything else.** `/model` followed by anything that is not on the shelf tries it:

- **A Hugging Face repository** (`/model onnx-community/Qwen3-0.6B-ONNX`): the browser asks Hugging Face about that one repository, a few kilobytes, one request per person who goes looking.
- **A link to weights anywhere** (`/model https://example.com/my-model/`): a folder laid out the way a Hugging Face repository is (`config.json`, the tokenizer's files, `onnx/model_quantized.onnx`). transformers.js already loads from hosts other than Hugging Face (its `remoteHost` and path template, set in the worker before loading). The one requirement is CORS: the site and the extension are cross-origin isolated, so the host must say other sites may read the files. Hugging Face, R2 and GitHub's raw files all do.

Before downloading hundreds of megabytes, the door looks: `config.json` says the model's shape (plain attention, or a hybrid the writer cannot run yet), and asking the weights' size without downloading them (`Content-Length`) says whether it can fit. What fails these checks is refused with a reason; what passes is tried the cautious way, so a model that crashes the tab is dropped on the next visit and falls back to the last one that worked.

The weights are data, not code: the ONNX file is a description of arithmetic, run by the runtime that ships inside the extension, so the stores' rule against code from elsewhere does not touch it. Still worth saying plainly to their reviewers, as the notes already do for the default model's download.

---

## Waiting On: Olmicro

At the end of November 2026, Ai2 released Olmicro: five small base models, from 275M to 2.7B, trained on about a hundred times the data their size usually gets. They are hybrids. For every four layers that keep a running state (Gated DeltaNet), one is ordinary attention, and none of them knows token positions. Being base models, they continue text instead of answering it, which may suit a ghost better than a chat model does.

There is no ONNX build yet. We could make one, but the community most likely will within days, so we wait (the user's call, 2026-12-01). What we checked, so whoever picks it up knows it can be done:

- **ONNX can express it.** The fast path is GPU kernels (`flash-linear-attention`, written in Triton), but the model falls back to plain PyTorch without them: matrix products, `exp`, `softplus`, `sigmoid`, a small convolution and a loop over tokens.
- **Its near relative is already done.** Olmicro is built on OLMo Hybrid, which `onnx-community` already exports. In that graph the running state is a standard `Scan` loop, and the only special operators are ONNX Runtime's own, which our CPU build runs. The transformers.js we ship knows `olmo_hybrid`, and its cache names fit Olmicro exactly. An Olmicro export that declares `olmo_hybrid` should load unchanged.
- **The tokenizer is fine.** It is byte-level, like GPT's, so it does not need the spelling fix above.

When a build appears, the work is ours: the writer's cache must learn to rewind a running state (the "Shape" limit above), which would open the door to LFM2 and Granite 4 too. Keep a snapshot of the state every few tokens, go back to the nearest one, and read forward from there. The two attention layers trim as before.

Our reason to try it is quality for the size. Its low-memory claims matter less to us: they come mostly from a small K/V cache, and we read only about 400 tokens. "Trainable on CPU" is about PyTorch; ONNX gives inference only.

---

## Open Questions

- **Is bigger worth it here?** With peers holding the text being typed, the ghost matched it 76% of the time; the model alone, 7%. Much of a good guess comes from the swarm's memory, not the model. How much a 0.6B model adds over the 135M, at three times the wait, is unmeasured.
- **4-bit.** A 4-bit build would bring the 1B models under the memory ceiling, but on this machine 4-bit wrote 2.5-3 times slower than 8-bit. Worth measuring again with newer runtimes.
- **Memory64.** WebAssembly's 64-bit memory lifts the 4 GB ceiling, and browsers are shipping it. When ONNX Runtime's CPU build uses it, the first limit moves, and speed becomes the only one.
- **The swarm's memory is tokenizer-free.** It works in characters, so peers running different models still answer each other. That should stay true whatever is added: any future memory keyed by a model's insides would split the swarm by model.
- **How would good models spread?** Evolution needs visibility: people move to a better model when they see others using it. A peer could say which model it runs, but that is one more thing that tells peers apart. Perhaps only as a chat command, said on purpose ("I'm on Qwen3-0.6B, and it's good"), not announced on its own.
- **Links that change.** A link to weights can serve different weights tomorrow. The choice could remember the size and a fingerprint of what came ready, and say so when it changes.

---

## The Numbers

Hugging Face, asked on 2026-12-01:

| | |
|---|---|
| Text-writing models in `onnx-community` | 257 |
| With an 8-bit build (`onnx/model_quantized.onnx`) | 176 |
| Of those, plain attention, not test models | about 150 (34 from 2024, 73 from 2025, 43 from 2026) |
| The list, as the API returns it | 129 KB; 1.1 MB with files and settings |

8-bit downloads:

| Model | Download | |
|---|---|---|
| SmolLM2-135M-Instruct | 137 MB | the default |
| SmolLM2-360M-Instruct | 365 MB | offered |
| Qwen2.5-0.5B-Instruct | 512 MB | fits, untried |
| Gemma 3 270M | 545 MB | fits, untried; needs the spelling fix |
| Qwen3-0.6B | 618 MB | fits, untried |
| LFM2.5-350M | 510 MB | hybrid: needs its own cache path |
| Olmicro 275M / 450M base | about 280 / 460 MB (estimated) | hybrid; no ONNX build yet |
| Llama 3.2 1B | 1,237 MB | too large |
| Gemma 3 1B | 1,526 MB | too large |
| SmolLM2-1.7B-Instruct | 1.7 GB | too large (passed 5 GB loading) |

Olmicro, read from its repositories on 2026-12-01 (`allenai/olmicro-*-base`): `model_type: olmicro`, custom code (`modeling_olmicro.py`), and `torch_recurrent_gated_delta_rule` as the plain-PyTorch path. 275M: 10 layers (8 + 2), recurrent state about 8 MiB in fp32. Compared with OLMo Hybrid, an export must add no positions (`GroupQueryAttention` with `do_rotary=0`), a norm before and after each block, a norm per attention head on queries and keys, a sigmoid gate on attention's output, and a scaled, normalized embedding (`embed_scale`, `embed_norm`). The OLMo Hybrid graph checked was `onnx-community/Olmo-Hybrid-Instruct-SFT-7B-ONNX`, `model_quantized.onnx`.

Measured in headless Chromium, 8 cores: 135M ghost about 0.2 s after the last key, browser peak 1.1 GB; 360M 0.49 s, 1.8 GB.

---

## Where It Would Live

- `src/js/writer.js`: `MODELS`, the choice and its fallback (`chosen`, `keepChosen`, `dropUntried`), and `worker.onerror`, where the in-session fallback would go.
- `src/js/writer.worker.js`: the vocabulary read with `tokenizer.decode([id])` (the spelling fix), and the K/V cache's renaming and trimming (`step`), which decides what shape of model can run; and where the door would set transformers.js's `env.remoteHost` and `env.remotePathTemplate` for a link.
- `src/js/commands.js`: `options` and `complete`, which the ghost's suggestions and Up/Down would build on.
- `src/js/ghost.js` and `src/js/terminal.js`: where Up and Down are heard today (the history walk).
- `extension/host.js`: the extension's copy of the choice, read from the localStorage it shares with the terminal.
