# SOVIA TWIN

## Confirmed scope · 2026-12-25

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
