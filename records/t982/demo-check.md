# t982 demo state check: AI 폐지줍기 page

Date: 2026-12-25 (KST). Worker: t982-scrap-page. Branch: hih/t982-scrap-page.

Read-only check of the local scrap state (no writes, no live actions):

```
python3 - <<'PY'  # counts only; no titles, answers or personal fields printed
... reads ~/.local/state/hih/experience/scrap/{latest.json,decisions.json,joined.jsonl,runs.jsonl,join-runs.jsonl}
PY
```

Observed output (2026-12-25):

```
date 2026-12-25
latest.generated_at 2026-12-25T14:08:06+09:00 open_items 62 errors []
collector_runs [('2026-12-24T16:07:00+09:00', 36, 0), ('2026-12-24T21:26:32+09:00', 37, 0), ('2026-12-25T08:30:05+09:00', 51, 0), ('2026-12-25T14:08:06+09:00', 62, 0)]
decisions 26 Counter({('done', 'direct'): 17, ('done', 'scrap_join'): 6, ('skip', 'direct'): 2, ('skip', 'scrap_join'): 1})
entries_done_total 23
entries_done_by_day {'2026-12-24': 11, '2026-12-25': 12}
ledger_rows 18 submitted 6 unknown 3
ledger_submitted_per_id_max 1
join_runs [('2026-12-25T13:55:30+09:00', 5, ['...']), ('2026-12-25T14:27:02+09:00', 1, ['...'])]
identity_caveat_items 2 done_decisions 2
```

Page demo items use the task's source facts (2026-12-24..25: 23 entries = 11 + 5 by
hand-run scripts, 7 by the bot; no prize results yet; "응모 수, 당첨 수 아님").
Board crops were opened and checked on 2026-12-25: public event titles and organiser
names only; no personal name, phone, or account field.
