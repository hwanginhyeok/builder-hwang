# t768 demo check: sns-studio (read-only)

- Date run: 2026-12-12 (KST), about 16:10-16:20.
- Scope: read-only counts against the live sns-studio checkout (project root
  as recorded in infra `data/projects.yaml`; path not printed here).
  No scripts or bots run, no writes, no queue or database changes.
- Channel names, handles, urls, titles and paths are redacted to counts and
  plain-word kinds, per the task's forbidden list.

## Loaded LaunchAgent jobs

Command: `launchctl list | grep -c 'hih\.sns\.'`

```text
41
```

41 `hih.sns.*` jobs loaded on the Mac (source plists tracked in the project's
`launchd/` folder).

## Which job kinds ran today

Command: for each `sns_*.log` under the system log folder for the hih jobs
(`Library/Logs/hih/`), `stat -f '%Sm' -t '%Y-%m-%d'`;
jobs whose log file was written today count as ran today.

Real output: 23 log files with today's date. Classified into plain-word kinds
(job label names never copied; several labels name private lanes):

```text
수집 (sources: news/kb/newsletter/schedule/self/youtube/growth/market data)
  11
정리·판단·검토 (content feedback, correction proposals, learning report,
  research drain, per-series content review)                 7
점검·관리 (bot freshness, pipeline health, session health,
  retention sweep)                                           4
대시보드 갱신                                                1
합계                                                        23
```

The publisher bot process itself is alive (checked with `pgrep -fl sns_bot`);
its log file only gains lines on events, last write 2026-12-06.

## Publish receipts (ledger)

Store: the project's `records/publish-ledger/ledger.jsonl` (1,412 rows, read only).

Latest receipt timestamp:

```text
2026-12-12T09:53:01+09:00
```

Receipts in the last 7 days (ts >= 2026-12-05), counted by channel and kind:

```text
유튜브 영상 게시      25
유튜브 쇼츠 게시      23
X 글 게시            17
X 글 예약 등록       16
블로그 글 예약 등록   13
X 릴스 게시          10
유튜브 예약 등록       7
실패                  1
합계                 112
```

(Counts only. Channel names are rendered in plain words; the ledger row urls
and account values were not copied.)

## Queue: items waiting for approval now

Store: the queue directory under the project's local state root
(`xdrafts/` store, 3,684 draft records, read only).
Counted by `status` field:

```text
expired (승인 없이 만료)   1847
skipped (스킵 판정)        1238
published (승인 후 게시)    560
failed (게시 실패)           39
pending/approved (승인 대기)   0
```

Items waiting for approval right now: 0.

## Measurement record

Store: the measurement event store under the project's local state root
(`measurement/events.jsonl`, 44,064 events,
earliest 2026-08-08). Counts by event type (gate vocabulary):

```text
artifact_version_created     6834
review_submitted             6834
review_terminal_decision     6680
publisher_receipt_recorded   5050
x_card_copy_generated        3116
publisher_attempt_started    2805
publisher_attempt_finished   2760
authorization_issued         2577
publisher_intent_created     2515
authorization_consumed       2515
external_content_confirmed   2213
operator_feedback_recorded     61
```

## Last commit

Command: `git log -1 --format='%h %ad %s' --date=short` in the project checkout.

```text
7be7180b 2026-12-12 Merge hih/t767-badge: rating sticker labels the overall
score as 맛 평점 (t767)
```

Last commit date: 2026-12-12 (today).
