# SOVIA TWIN · Where did ₩3,000 go?

A solo shop owner sees a short refund. Compare two versions of the same order and see exactly which delivery charge changed. This branch is a local rehearsal using synthetic orders.

## Run locally

Use Node.js 24. No packages or credentials required. From the repository root run `node --test`, then `node server.mjs`. Open http://127.0.0.1:18783/ and switch between A, B and C. Try returning two items on A. B already paid shipping. C leaves exactly ₩50,000 after one return.

## Direct tool use

PowerShell example using the same logic as the browser. Each call takes one JSON object on stdin. Errors return JSON and exit 1.

```powershell
$r = '{"action":"start","report":"refund-A-1"}' | node cli.mjs | ConvertFrom-Json
$pair = @{action="compare";id=$r.id;order="A";n=1;sequence=1} | ConvertTo-Json -Compress | node cli.mjs | ConvertFrom-Json
$pair.result
@{action="discard";id=$r.id} | ConvertTo-Json -Compress | node cli.mjs
```

Compare accepts an optional prior count and an increasing sequence. Read status with action status and id. Only keep a result after review using action keep, id and the latest ticket. Keep logs a local decision only. Never sends a refund or edits a store. Runs expire after 15 minutes. The server sweeps periodically and the CLI checks on invocation. Local SQLite records remain in .twin. Use one writer at a time.

## Evidence and limits

14 Node tests exercise the local equivalents of [F01–F14](docs/EVALUATION.md), including an extra below-threshold case. The narrow rule proposes one known configuration change after reproducing the shortfall. Six independent expected amounts check the proposal. The source digest covers shop.json only. The two settings run in one process. Restart testing reopens a SQLite checkpoint through the library. Access loss and missing results are injected locally. No model calls.

Next milestone for [Hack-mas](https://fly.io/hackmas/) is a personal agent on a Sprite using a real connector. Verify read-only intake, pinned source, isolated previews, restart, access revocation, cleanup and costs on platform before claiming live results.

## Original scope · 2026-12-25

Fork a stable checkout into two isolated shops. Compare a partial refund of ₩17,000 with the expected ₩20,000.

**Verification plan.** Keep F01–F14. The in-house ML engine and IL LABS Quality Engine (QE) are excluded from development, verification and delivery. Keep project-specific tests and required competition technology. Use a fixed boundary-first order for additional probes.

**Evidence still needed.** Verify the event window before coding. Prove isolation, connector provenance, restart and cleanup on the intended platform.

[Design](docs/BLUEPRINT.md) · [Portfolio](https://github.com/hibi89/hackathon-command-center-2026/blob/main/projects/SOVIA.md) · [Engine scope](https://github.com/hibi89/IL-LABS-SOVIA/blob/main/docs/ENGINE-SCOPE.md)

**While You Were Sleeping** · IL LABS · Fly.io Hack-mas

> A shop owner wakes up to a proposed fix. Can they try it before they trust it?

TWIN is a proposed personal agent for a solo merchant. It reads a reported problem, reproduces it on an isolated copy, prepares a candidate fix, and gives the owner two working previews. One action runs the same example on both versions.

**Pre-event design only · 25 December 2026.** This repository contains planning documents. No software, generated application assets or results are included. The event build is planned to start after the [Hack-mas opening](https://fly.io/hackmas/). Implementation history will be kept separate from planning.

[Technical blueprint](docs/BLUEPRINT.md) · [Acceptance tests and demo](docs/EVALUATION.md) · [한국어 설계 요약](docs/KO.md)

## A morning decision

An illustrative shop promises to preserve the delivery fee fixed at checkout. A customer returns a ₩20,000 item from a ₩60,000 order. A buggy calculator may deduct ₩3,000 when the remaining basket drops below ₩50,000. Should the customer receive ₩17,000 or ₩20,000?

Those numbers define a synthetic fixture. The demo must compute both results from the running versions. The owner can change the return quantity, check a second order and reject the proposal. No real refund, deployment or merge is involved.

## Why Fly.io

The proposed agent runs on a persistent Sprite. A GitHub Connector reads the demo issue and revision. Checkpoint forks hold the original and candidate environments. Private service URLs let the agent run both tests without exposing the preview services directly. [Sprites reference](https://fly.io/sprites/)

The public deliverable will be a standalone event build with a short demo and setup instructions. No private business records or proprietary platform runtime are required.
