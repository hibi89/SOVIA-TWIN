# TWIN · While you slept

[Watch the 54-second demo](https://youtu.be/k8YSueAgh94) · [Hack-mas entry details](docs/ENTRY.md) · [한국어 인계](docs/KO.md#submission)

**A customer returned a ₩20,000 item. Why did the store offer only ₩17,000?**

TWIN is a personal refund investigator for a solo shop owner. It reads one synthetic report through a Fly Sprites connector, reproduces it, searches a small set of shipping rules and tests a change on copies of the checkout. The owner can try the same return in both versions before deciding whether to keep the proposal. It cannot pay, deploy, merge or contact anyone.

## Try the morning review

Use Node.js 24.22+ or 26. No package install or API key needed for replay.

~~~sh
node --test
node server.mjs
~~~

Open http://127.0.0.1:18784/ and select **Order A**. Try two units. Switch to **Order B** to see why always refunding delivery would introduce another error. With **Order C**, return one, then two to cross the free-delivery threshold. Drag the case selector to replay previous partial returns. **View report** opens the decision trail. **Save proposal** records a review locally. A reload resumes the current review for up to 15 minutes.

Run `node smoke.mjs` in another terminal to exercise all 37 inputs and decision recovery against the local server. It writes synthetic history. Run `node server.mjs --studio` for an independent, in-memory instance on port 18785.

## What actually ran

[Hack-mas](https://fly.io/hackmas/) · [Pinned shop and synthetic report](https://github.com/hibi89/SOVIA-TWIN/tree/d569b1b04504c273779d006591bc6b0d1a59521a) · [Paired observations](receipt.json) · [Reproduction guide](docs/RUN.md)

| Rule | Wrong refunds / 37 | Where measured |
| --- | ---: | --- |
| Reprice shipping after a return | 26 | Original Sprite fork |
| Refund the original delivery charge as well | 10 | Agent counterexample search |
| Keep delivery fixed at checkout | 0 | Proposal Sprite fork |

The counts cover every valid (prior returns, new returns) combination for three synthetic orders. They do not estimate real-world failure rates. The two fork runs used checkpoints v1 and v2 and produced identical amounts. The stored receipt is from v1. No live customer data or model inference.

## Architecture

1. **Agent on a Sprite** — [agent.mjs](agent.mjs) reads a public branch through a prefix-scoped Custom API connector. It rejects unknown reports, changed revisions and failures to reproduce. A deterministic search evaluates three hypotheses. Only a unique, policy-compatible solution advances.
2. **Experiment controller** — [night-shift.mjs](night-shift.mjs) runs on a trusted workstation. The Fly CLI handles checkpoints and temporary forks. The forks have no connector grant. Each writes its own delivery configuration and measures all 37 cases. No management credentials are sent to the agent.
3. **Verification** — [evidence.mjs](evidence.mjs) checks lineage, both result sets and a separate expected-amount calculation. [twin.mjs](twin.mjs) adds six fixed probes, request sequencing, expiring decisions and a SQLite journal.
4. **Morning review** — [server.mjs](server.mjs) checks the stored evidence at startup. Each interaction compares a new calculation with a captured pair. In Sprite mode intake, recovery and save also check the live source through the connector. Offline mode is explicitly labeled. The interactive page does not run new forks on every click.

This is a bounded rule-search agent for one checkout. No general-purpose code agent, overnight scheduler or external write access. The in-house ML and QE engines are excluded. [Original design](docs/BLUEPRINT.md) and [acceptance plan](docs/EVALUATION.md) describe the initial intent. The run guide records delivered scope and deviations.


The Midnight Heist interface uses [Anton](OFL.txt) under the SIL Open Font License and an AI-generated illustration of the two shops. Receipt values, stamps and the replay strip are rendered from the checked comparison. **Trace the fee** opens the interactive order controls.
