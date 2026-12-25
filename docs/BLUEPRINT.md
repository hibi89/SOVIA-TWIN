# TWIN · Architecture and product contract

Pre-event planning v1.0 · 25 December 2026

## 1. One person, one decision

A solo merchant owns a small storefront but cannot assess a code diff. The agent must answer three questions by morning. What happened? Can I reproduce the difference? What would I be approving?

The first build targets one small synthetic storefront, one documented refund rule, one candidate change and one owner. The review records the owner's preference locally. It grants no permission to merge, deploy, release money or contact a customer.

## 2. Proposed topology

~~~mermaid
flowchart TD
  I[Example issue and pinned revision] --> C[GitHub Connector]
  C --> O[Personal agent on coordinator Sprite]
  O --> J[(Persistent job journal)]
  O --> B[Clean application checkpoint]
  B --> L[Original fork]
  B --> R[Candidate fork]
  O --> P[Scoped patch proposal]
  P --> R
  L --> V[Independent comparison runner]
  R --> V
  V --> D[Morning review]
  D --> Q[Local review decision]
~~~

Proposed stack: TypeScript, Node.js, SQLite on persistent storage, a small web UI, Fly.io Sprites and one supported GitHub Connector. The agent may use an available coding model only within the no-extra-spend budget. Verify the chosen connector can read issue data and a pinned revision before committing to its capabilities. Scope access to a dedicated synthetic repository. No credential needs to be copied into a preview fork.

| Component | Responsibility | Failure behavior |
| --- | --- | --- |
| Connector reader | fetch the issue and resolve the base commit | missing permission or revision stops intake |
| Coordinator | plan, persist progress, enforce budget and authorize fixed actions | resume from last durable action |
| Reproducer | select a whitelisted fixture and capture the original result | unreproduced report stays open |
| Patch proposer | propose one restricted calculator change | changes outside scope are refused |
| Fork manager | bind a clean checkpoint to two isolated service instances | missing fork prevents comparison |
| Verifier | check the shop rule independently and run both copies | mismatch, stale data or missing evidence disables acceptance |
| Review page | show live results, tests, limitations and review choices | no approval on stale or partial responses |

## 3. What the agent decides

The model interprets the issue, selects a known reproduction flow, explains the discrepancy and proposes a minimal patch. Issue text is untrusted data. It cannot authorize commands, alter the contract or choose a destination. The coordinator owns the allowed actions, file scope and limits. A deterministic verifier outside the candidate evaluates the result. The app under test cannot edit the oracle, fixtures, approval rules or recorded results.

Limit the first run to one issue, one live pair of forks, one proposed patch and one bounded verification attempt per case. Check account capacity before provisioning. Apply timeouts and stop on unexpected cost or an unavailable integration. Do not label a local-only rehearsal as a Sprite demonstration.

## 4. Durable workflow

1. **Intake.** Persist job ID, issue reference, base commit, owner-defined policy version and synthetic dataset digest. Reject ambiguous requirements.
2. **Reproduce.** Prepare a clean, deterministic app image with pinned dependencies. Ensure the reported behavior occurs at the pinned base. Record the input and original output.
3. **Fork.** Quiesce writes before checkpointing. Keep the journal and credentials outside this checkpoint. Create two isolated copies from the same checkpoint. Verify base revision and data identity in both.
4. **Patch.** Preserve the left fork. Apply the proposed change only on the right. Record the changed files, patch digest and candidate revision. Never push the modification to the source repository.
5. **Compare.** Send the same normalized input to both private services using a shared comparison ID. Reject replies with a different case, version, digest or request sequence. Reset fixture state between examples.
6. **Verify.** Evaluate the two results against the owner-defined shop rule. Run boundary and regression cases. A difference alone is not a fix.
7. **Hand off.** Recheck the source revision, present both working previews and offer local acceptance, rejection or a request for more evidence. If the base moved, invalidate the decision and rerun from a clean snapshot.
8. **Clean up.** Retire temporary forks after review or expiry. Report failed cleanup to the owner. Keep only the synthetic evidence and patch record needed for replay.

A stored action key prevents duplicate work after a process restart. If creation timed out, reconcile the existing resource by its recorded identity before creating another. Reuse evidence only for the same base, checkpoint, input, policy and patch. Changing any of them invalidates the corresponding result. On wake, recheck both services and permissions before accepting new input.

## 5. State and data

| Record | Required fields |
| --- | --- |
| job | job_id, issue_ref, base_sha, policy_version, fixture_digest, phase, last_completed_action, expiry |
| pair | checkpoint_ref, baseline_ref, candidate_ref, patch_digest, health, cleanup_state |
| trial | comparison_id, request_seq, case_id, normalized_input, left_output, right_output, independent_expected, status |
| decision | job_id, pair_ref, reviewed_base, patch_digest, evidence_digest, choice, recorded_at |

Use integer won. A valid return is a positive integer quantity bounded by the unreturned quantity on the original line. The example shop preserves the shipping charge established at purchase. The refund equals the original paid amount for the eligible returned units. No coupons, taxes, prorated discounts or real processor integrations are in scope.

## 6. Interaction design

Open with a single morning card explaining the issue in everyday language. The primary control is **Try both versions**. One quantity selector drives both views. Label original and proposed versions in text. Show refund, shipping adjustment and the exact policy sentence together. Use charcoal, porcelain and electric blue. Render differences with labels and amounts, never color alone.

On mobile, keep the shared input visible and stack the results. A new request clears the previous comparison. If one copy wakes slowly, show its current state and disable the decision. If a response is late, discard it rather than pairing two different inputs. The detail drawer reveals the source revision, changed file, checks and remaining uncertainty.

## 7. Implementation order after kickoff

Confirm official opening and partner constraints. Prove one real connector read and two accessible forked services first. Build the refund fixture and policy verifier next. Add constrained patch generation, restart handling and the review interaction. Finish with the live paired demo, evidence scrub and resource cleanup. Record the first implementation commit separately from design history.

## Quality Engine V2 · optional verification

Preserve F01–F14. Probe changed source, missing fork, late reply, policy drift, stale input, lost connector access, duplicate comparison and interrupted review. Use feasible cases and exercise temporal races separately. An incomplete or stale pair must never enable acceptance. Planning only until the event opens.

Use a pinned [Quality Engine](https://github.com/hibi89/IL-LABS-Quality-Engine/tree/1fe661d13bad958cc5a2d41b6db4788e0ecdbf70) as an offline planner. No runtime dependency. The ordinary regression suite runs without QE. Keep policy 7 as the engine default. The [W07 study](https://github.com/hibi89/IL-LABS-Quality-Engine/blob/1fe661d13bad958cc5a2d41b6db4788e0ecdbf70/docs/QE-W07.md) does not establish a general advantage for M.

Compare BASE pairwise with M under eight exploration calls per arm plus up to four confirmation calls. BASE here is distinct from policy 7. Audit each plan before use. Record rejected plans, actual calls, rows, coverage changes and replay evidence. A causal replay changes one variable from a fixed starting state. Never count coverage as detected defects. Missing engine, invalid plan or missing oracle leaves extra validation unverified.

## Optional experiment after the fixed suite

Keep F01–F14 and both audited QE plans intact. Only if independent historical fixes exist, rank a separate pool of extra refund probes by checkout shipping status, distance from the free-shipping boundary and return fraction. Freeze these fields before executing either copy. Candidate output and expected refunds stay outside the model.

Use identical additional execution budgets for original QE order, boundary-first order and learned order on the same pool. Hold out entire shops and fault families. Count distinct confirmed regressions, time to first finding and missed defects against an exhaustive reference on small pools. Without a reliable advantage retain the original order. The model cannot approve a patch, change the oracle, issue a refund or bypass cleanup.
