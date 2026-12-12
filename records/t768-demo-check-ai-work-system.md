# t768 demo check: ai-work-system (read-only)

- Date run: 2026-12-12 (KST), about 15:50.
- Scope: read-only counts. No card titles, no worker names, no board address
  in this file: the page and this record show counts and states only.
- Raw outputs were recorded first, then this file was redacted to counts
  before commit.

## Plan cards

`hih plan list` does not exist (the CLI rejects it), so the count comes from
the `pm_state:` frontmatter field of the plan card files, one line per file:

```text
for f in *.md; take first pm_state value | sort | uniq -c
```

Real output (counts only; card titles never copied):

```text
 696 done        = closed
  89 waiting  -|
  31 reviewing |- open = 150
  27 planning  -|
   2 active    -|
   1 none      -|
```

Total plan cards: 846.

## Workers

Command: `hih-worker list` (the name and model columns were dropped; only
state and cli columns were used for counts).

Real output (counts only; worker names never copied):

```text
states: running 6, stalled 3, blocked 1, pending-verdict 1, done 1,
        merged-leftover 1   (total 13)
cli families: glm 7, codex 4, opencode2 1, grok 1
```

## Queued scheduled jobs

Command: `hih at list`, rows counted.

Real output: `15` rows queued (all in the waiting state).

## Loaded launchd jobs

Command: `launchctl list | grep -c 'hih\.'`

Real output:

```text
156
```

## Tools repo recency

Commands (run in the harness tools repository):

```text
git log -1 --format=%ad --date=short
git log --since="30 days ago" --oneline | wc -l
```

Real output:

```text
2026-12-12            (last commit is from today)
700 commits in the last 30 days (of 2053 total)
```

## Workboard answer

The board address is private and is not written anywhere in this repo. The
check asked for the HTTP status code only:

```text
curl status-code-only probe of the board host (https)
```

Real output: `200` on https. A plain-http probe of the same port answered
`400` (it is a TLS port). The board answered today.
