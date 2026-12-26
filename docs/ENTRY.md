# Fly.io Hack-mas 2026 | SOVIA TWIN — While You Slept

## Project description

SOVIA TWIN runs on a Fly Sprite and uses a custom Sprites connector to investigate why a shop offered only ₩17,000 for a ₩20,000 return. Two forks from one checkpoint compared the original checkout with a proposed fix that reduced short refunds from 26 to zero across 37 synthetic cases, leaving the decision to the shop owner.

## Entry links

- Source code — https://github.com/hibi89/SOVIA-TWIN
- Video demo — https://youtu.be/k8YSueAgh94
- Public social post tagging Fly.io — https://www.linkedin.com/feed/update/urn:li:activity:7542530072554156032/
- [Reproduction guide](RUN.md) · [Recorded evidence](../receipt.json) · [R3 code snapshot](https://github.com/hibi89/SOVIA-TWIN/tree/27f106f88ebf8c61a14c39c5d630b93adb4dfa97)

## How to check the demo

At 00:13, refunding shipping would overpay order B. At 00:16, both measured versions return ₩10,000. At 00:22, two forks share a checkpoint. The custom connector returned HTTP 200 for the coordinator and 403 for both forks. At 00:33, the second returned item takes the retained total below the free shipping threshold. At 00:41, the proposed rule has zero short refunds on this test set.

The agent searches three predefined rules. The UI replays recorded Fly results locally. Saving a proposal records a review only. No live customer data, payment, or deployment is involved.

## Submission checklist

Follow the [official instructions](https://fly.io/hackmas/#hackmas-submit). One entry per developer. Check for an existing receipt first. Use the video for a demo URL, the LinkedIn post for a social URL and the repository for the code URL. If a field requests a public post containing a demo, use the LinkedIn post. A public post alone does not confirm entry. Retain the organizer's confirmation privately.
