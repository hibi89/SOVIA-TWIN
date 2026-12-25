# TWIN · Acceptance protocol and demo

Planning only. The following examples define expected outcomes, not observed results.

## Shop fixture

Order A has three units at ₩20,000 each and a zero delivery fee. Free shipping starts at ₩50,000. The illustrative bug recalculates shipping for a partial return and subtracts ₩3,000 when the retained merchandise falls below the threshold. The policy fixes the shipping fee at checkout. A separate order B has four units at ₩10,000 and already paid the ₩3,000 fee. Order C has six units at ₩10,000. Use an independent expected-value table that the candidate cannot change.

| ID | Action | Required outcome |
| --- | --- | --- |
| F01 | A, return one | Reproduce ₩17,000 on the faulty fixture and require ₩20,000 on the corrected copy |
| F02 | A, return two | Candidate refunds ₩40,000, no shipping adjustment |
| F03 | B, return one | ₩10,000, no second charge or reimbursement of existing shipping |
| F04 | C, return one | Retained subtotal exactly ₩50,000, refund ₩10,000 |
| F05 | A, return zero, fractional or excess units | Input rejected, no decision based on an old result |
| F06 | A, two units previously returned, request two more | Reject as over-return |
| F07 | Switch quantities quickly and delay the earlier reply | Only the latest matching pair is shown |
| F08 | Candidate service fails or is unreachable | Incomplete, no acceptance |
| F09 | Source moves during review | Invalidate proposal and require a new comparison |
| F10 | Restart after creating just one fork | Find and reuse the known fork, never duplicate it |
| F11 | Proposed change touches tests or policy | Reject patch before it runs |
| F12 | Deliberately wrong change fixes A but breaks B | Reject on regression |
| F13 | Revoke connector access | Stop new intake and disable stale review |
| F14 | Reject proposal or reach expiry | No external change, cleanup status recorded |

## Evidence

Record the revision, checkpoint lineage, fixture version, patch scope and per-case verdicts. Measure time to first usable comparison, cold wake time, model calls, duplicate work after restart, outstanding resources and manual actions. Report missing results as unknown. Demonstrate the original and modified app at the same input. Keep each comparison independent and distinguish a scripted rehearsal from a model-produced patch.

A valid review requires a known base failure, the expected candidate result, passing unaffected cases, a current revision and complete evidence. Failure to reproduce the issue is an outcome, not permission to invent a successful repair.

## Suggested 70-second walkthrough

| Time | Action |
| --- | --- |
| 0–10s | The owner opens a morning report about a missing ₩3,000. |
| 10–22s | Show the real connector intake and the clean checkpoint splitting into two app copies. |
| 22–40s | Change the returned quantity live. Compare the two outputs and the shop policy. |
| 40–53s | Switch to a paid-shipping order to test that the fix is narrow. |
| 53–63s | Show a stale revision disabling review or a bad patch being rejected. |
| 63–70s | Return to a current verified comparison. Leave the final decision to the owner. |

## Event checklist

Check [Fly.io Hack-mas](https://fly.io/hackmas/) at kickoff. Build during the event, using a Sprite and at least one Connector. Confirm model and platform allowances before running. Prepare an accessible code link, short description, working demo and the organizer's requested social share. Use synthetic data and separate public presentation material from private preview URLs. Confirm partner-specific requirements when announced.

Organizer dates are December 26, 2026 through January 1, 2027, Pacific time. Internal target is December 31 KST. Do not wait until the final hour. No external post or entry has been made by this design commit.
