# t768 demo check: luck-turtle (read-only)

- Date run: 2026-12-10 (KST), `date` => `2026-12-10 22:39:44 KST`
- Scope: read-only. No login, no form submit, no payment, no database write.
  The source luck-turtle project was not modified.
- `$LOG_DIR` below is the harness job-log directory on the Mac; only file names are shown.

## (a) Public pages: HTTP status and fresh screenshots

Command:

```bash
for p in / /stalls /stall/6 /schedule; do
  printf "%s " "$p"; curl -s -o /dev/null -w "%{http_code}\n" "https://luck-turtle.vercel.app$p"
done
```

Output:

```
/ 200
/stalls 200
/stall/6 200
/schedule 200
```

Screenshots were taken by headless Chromium through
`uv run --no-project --with playwright==1.63.0` (script `.scratch/shot-source.py`,
deleted after use). Viewports 1280 and 390 px, full page. Saved under
`records/t768-demo-source/`.

| page | path | status | images | broken (naturalWidth 0) | files |
|---|---|---|---|---|---|
| 홈 | `/` | 200 | 13 | none | `home-1280.png`, `home-390.png` |
| 좌판 목록 | `/stalls` | 200 | 2 | none | `stalls-1280.png`, `stalls-390.png` |
| 좌판 (6) | `/stall/6` | 200 | 1 | none | `stall-1280.png`, `stall-390.png` |
| 일정 | `/schedule` | 200 | 2 | none | `schedule-1280.png`, `schedule-390.png` |

Notes from the screenshots:

- `/stall/6` shows the 5-seat **admission waiting room** (`0 / 5명이 좌판 안에 있어요`,
  `지금 입장하기`), not the stall body. Entering would take a seat (a DB write),
  so it was not clicked. The stall body screen is shown on the page from the
  existing capture `02_screens/attachments/stall_6-1280.jpg`.
- `/schedule` renders the market list, but the newest entries are July dates;
  the collector has not updated it (see (c)).

## (b) Which scheduled jobs are loaded now

Command: `launchctl list | grep 'hih.luck-turtle'`

Output:

```
-	0	hih.luck-turtle.daily-summary
782	0	hih.luck-turtle.watch
797	0	hih.luck-turtle.serve
-	0	hih.luck-turtle.ops-monitor
800	0	hih.luck-turtle.bot
-	0	hih.luck-turtle.notion-sync
-	0	hih.luck-turtle.growth-snapshot
```

`hih.luck-turtle.insta-schedule` is **not loaded** (no row in `launchctl list`).
`hih.luck-turtle.site-atlas` is dropped by design (reference plist only).

## (c) Latest dated outputs of the scheduled jobs

Commands and real tail output:

```bash
tail -2 $LOG_DIR/luck_ops_monitor.log
```

```
[2026-12-10 22:35:00] INFO heartbeat upsert 완료 (status=200)
[2026-12-10 22:35:00] INFO === lt_ops_monitor 완료 ===
```

```bash
tail -3 $LOG_DIR/luck_daily_summary.log
```

```
[2026-12-10 09:15:04] INFO 인스타 수집 현황: {'status': 'stale', 'new_count': 0, 'reason': '', 'age_hours': 264}
[2026-12-10 09:15:06] INFO 일일 요약 발송 완료
[2026-12-10 09:15:06] INFO === lt_daily_summary 완료 ===
```

```bash
tail -2 $LOG_DIR/luck_growth_snapshot.log
```

```
[2026-12-10 08:05:03] INFO 스냅샷 대상 날짜: 2026-12-09
[2026-12-10 08:05:03] INFO 스냅샷 저장 완료: 2026-12-09
```

```bash
tail -2 $LOG_DIR/luck-turtle-notion-sync.log
```

```
2026-12-09 08:31:18 no changes
2026-12-10 08:31:16 no changes
```

```bash
tail -3 $LOG_DIR/luck_insta_schedule.log
```

```
[ERROR] 게시물 수집 실패 (automation Chrome): profile timeline response not seen (login lost or layout changed)
[INFO] 모드: APPLY, limit=12
[INFO] 기존 수집 shortcode 수: 37
```

Last insta-schedule log write: 2026-11-29 09:10 (file mtime). Not loaded now.

```bash
tail -3 $LOG_DIR/luck_turtle_watch.log
```

```
[2026-12-10 22:26:03] INFO 대기 중인 검출 잡 없음
[2026-12-10 22:31:03] INFO 대기 중인 검출 잡 없음
[2026-12-10 22:36:03] INFO 대기 중인 검출 잡 없음
```

## Conclusions mapped to the page demo state

- 오늘 됨: public pages open (HTTP 200 + screenshots); admission waiting room
  renders; ops-monitor ran 22:35; daily summary sent 09:15; growth snapshot
  saved 2026-12-09 at 08:05; Notion sync ran 08:31.
- 일부 됨: image worker is loaded and polling every 5 minutes (22:36 log) but no
  new detection job was queued, so a new detection run was not observed today.
- 아직 안 됨: Instagram schedule collection is not loaded and its last run
  failed on login; `/schedule` is stale.
- 확인 못 함: pick / hold / order / payment (needs login and DB writes; payment
  start is forbidden); shipping and settlement (no paid orders in production).
