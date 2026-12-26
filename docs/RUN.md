# Running TWIN

## Local tool protocol

From the repository root, send one JSON object per call. A failure returns JSON and exits 1. Local storage is .twin/local.sqlite. Use a single writer. The CLI is a fixture-level calculator. For connector enforcement and verified paired evidence, use the private service.

~~~powershell
$r = '{"action":"start","report":"refund-A-1"}' | node cli.mjs | ConvertFrom-Json
$p = @{action="compare";id=$r.id;order="A";n=1;prior=0;sequence=1} | ConvertTo-Json -Compress | node cli.mjs | ConvertFrom-Json
$p.result
@{action="discard";id=$r.id} | ConvertTo-Json -Compress | node cli.mjs
~~~

Use increasing sequence numbers. A later invalid quantity clears the earlier ticket. The status action reads one run, recover resumes it, and log returns recent summaries. Keeping a proposed change requires the latest ticket and run id. Only a synthetic local review record is saved. The order and source never change.

## Reproducing the hosted experiment

Cloud runs consume Fly resources. Use your own authorized organization, check remaining credits and require capacity for one coordinator plus two forks. Local review works without Fly. Use a dedicated test organization or sandbox with no private files or unrelated connector grants.

1. Install the official Fly CLI and sign in. Create a private coordinator with the name below. Keep URL authentication on. The tested CLI was 0.5.42, with Node 26.10 on the Sprite.
2. In the Fly dashboard create a Sprites Custom API connector with base URL https://api.github.com/repos/hibi89/SOVIA-TWIN and a custom X-GitHub-Api-Version header with public value 2022-11-28. This endpoint needs no personal token. Limit access to the name prefix sovia-twin-morning. Never grant it to all Sprites. Copy the internal gateway prefix shown by Fly, excluding the example endpoint, into the local TWIN_GATEWAY variable. A gateway call from an unauthorized fork must return 403.
3. Set TWIN_ORG locally. FLYCTL optionally points to the absolute CLI executable. Use a fresh checkout and a single controller. The example commands below use a POSIX shell.

~~~sh
flyctl sprites create -o "$TWIN_ORG" sovia-twin-morning --skip-console --idle-timeout 30s --max-cpus 1 --max-ram-gb 1
flyctl sprites spend-limit set -o "$TWIN_ORG" sovia-twin-morning 0.30
flyctl sprites file push -o "$TWIN_ORG" -s sovia-twin-morning agent.mjs twin.mjs shop.json receipt.json evidence.mjs app.mjs server.mjs index.html style.css shops.png Anton-Regular.ttf OFL.txt night.svg smoke.mjs /home/sprite/
node night-shift.mjs --run
~~~

The command executes intake on the Sprite. Only the report and calculator settings are read through the gateway, pinned to the store/checkout SHA in agent.mjs. Nothing downloaded is executed. A local journal in .twin/shift records the checkpoint, requested names and observed fork IDs. Temporary forks use the twin-case- prefix and a $0.15 spend limit each once created. These thresholds are service stops before credits, not a guarantee of zero fees. The cloud controller executes the variants, checks gateway denial, verifies all pairs and rechecks the source. On success it saves .twin/shift/receipt.json and retires its matching forks. A completed journal prevents repeating the billed experiment. Use a separate clean checkout for a new experiment.

After interruption, inspect the journal and Fly resource list before resuming the same command. An unresolved creation stays blocked to avoid a duplicate. On failure check for orphan forks, reconcile ownership and retire only the matching test resources. A crash before the checkpoint ID is journaled can leave an extra checkpoint. Coordinator and checkpoints remain for review. Do not commit the journal, CLI configuration or gateway route.

## Optional private service

Set TWIN_HOST to the coordinator URL's hostname without scheme or path. Keep the default authenticated URL. The service uses the bundled receipt. To present a different run, review its evidence and upload its validated receipt.json first.

~~~sh
flyctl sprites services register -o "$TWIN_ORG" -s sovia-twin-morning http --port 8080 --cwd /home/sprite --env TWIN_GATEWAY="$TWIN_GATEWAY" --env TWIN_HOST="$TWIN_HOST" -- node server.mjs
flyctl sprites exec -o "$TWIN_ORG" -s sovia-twin-morning --no-port-forward -- env TWIN_HOST="$TWIN_HOST" node smoke.mjs
~~~

## Observed on 2026-12-26

- Coordinator gateway HTTP 200. Each of two forks returned 403 for the same connector. No GitHub OAuth grant.
- A single pinned synthetic report reproduced the shortage. Checkpoint v1 produced 37 original and 37 proposed amounts. v2 repeated them using the controller. No differences between runs. Temporary fork cleanup verified.
- Node test suite covers F01–F14 at the local logic level. Late requests use sequence guards. Failures, changed revision, revocation and restart are injected locally. No claim of a live outage or destructive cloud recovery drill.
- HTTP smoke exercised all 37 pairs, review recovery, keep, duplicate rejection and discard locally and inside the private Sprite. Checks cover service behavior, not unauthenticated public access.
- The comparison is a replay backed by fresh calculations. The connector reads a report file instead of an issue. The owner can save or discard a proposal, with no deployment. The agent has no model subscription or scheduled background run. Cost and real merchant time savings were not measured.
