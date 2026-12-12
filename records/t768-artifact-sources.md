# t768 artifact sources: luck-turtle page

Each flow step on `/projects/luck-turtle/` names the source file it came from.
Source paths are relative to the luck-turtle project root.

| Page step | Original path (luck-turtle) | Copied path (this repo) | Notes |
|---|---|---|---|
| 1. 좌판 사진 한 장 | `app/public/stalls/stall_01.png` | `public/media/luck-turtle/stall-photo.png` | product photo, opened and checked: no personal data |
| 2. 검출과 누끼 | `app/public/turtles/stall1_13.png` | `public/media/luck-turtle/chip.png` | cut-out chip, no background, no personal data |
| 3. 좌판에서 고르기 | `02_screens/attachments/stall_6-1280.jpg` | `public/media/luck-turtle/storefront.jpg` | existing captured stall screen, no personal data |
| 4. 주문과 결제 | `06_design/attachments/screen_checkout.png` | `public/media/luck-turtle/order-checkout.png` | design screen, address fields are empty placeholders |
| 5. 발송과 정산 | `01_system/07_shipping-settlement.md` (§2 인터페이스) | inline plain-Korean "들어오는 것 / 나오는 것" list | rewritten from the design doc, no internal ids |
| 6. 운영 루프 | the job log files (`luck_ops_monitor`, `luck_daily_summary`, `luck_growth_snapshot`, `luck-turtle-notion-sync`; 2026-12-10 lines) | inline excerpt | today's real log lines, no secrets |

## Images opened and checked

- `stall_01.png`: many ceramic turtles on paper. No people, names, screens or text.
- `stall1_13.png`: one turtle cut-out. No personal data.
- `stall_6-1280.jpg`: the public stall screen. No customer or order data.
- `screen_checkout.png`: order form design; name/address/phone fields are empty.

## Images skipped

- `06_design/attachments/screen_seller.png` and `screen_stall.png`,
  `screen_seller_pricing.png`: seller/admin screens that can show real orders.
  Skipped to avoid any customer data, even though no name was visible.
- Live `/stall/6` body: entering takes an admission seat (a DB write), so only
  the waiting room was captured; the body is shown from the existing capture.

# ai-work-system page

Each flow step on `/projects/ai-work-system/` names its source on the page.
The page tells the building of this very site (plan card t768), so the
originals live in the project-manager records; they are read-only sources and
only sanitized excerpts were copied into this repo.

| Page step | Original | Copied path (this repo) | Notes |
|---|---|---|---|
| 1. 한 문장 요청 | project-manager: plans/t768-homepage-project-showcase.md ("Operator request" line) | inline excerpt | verbatim Korean request; no paths |
| 2. 계획 카드 | project-manager: plans/t768-homepage-project-showcase.md (Goal + the five step lines) | inline excerpt | verbatim excerpt; absolute paths and other card ids left out |
| 3. 후보 조사와 순서 정하기 | project-manager: plans/t768-homepage-project-showcase.md (plan_approved_note) | inline excerpt | the survey file itself is private and is not copied; only the operator pick note |
| 4. 워커 작업 지시 | project-manager: records/t768/task-pilot-luck-turtle.md (Accept gates + Must-not-appear) | inline excerpt | condensed excerpt; private names (company, client, internal hosts, service ids) replaced with general words |
| 5. 워커 실행 | this repo: `git log --oneline` | inline excerpt | verbatim commit subjects (008b23a, 7418223) |
| 6. 검토와 수정 | project-manager: records/t768/task-pilot-fix1.md (six fixes) + this repo records/t768-screens/diagram-390.png at 008b23a (before) and current (after) | public/media/ai-work-system/diagram-390-before-after.png | composite of the two real screenshots, no other edit; the fix list is summarized in plain Korean on the page, internal identifiers dropped |
| 7. 결과와 보고 | this repo: records/t768-screens/luck-turtle-1440.png, luck-turtle-390.png | public/media/ai-work-system/result-pages.png | top 1800 px crops of the two real captures, side by side |

## Images opened and checked (ai-work-system)

- diagram-390-before.png (git show 008b23a) and diagram-390.png (current):
  the luck-turtle system diagram in Korean, already public on this site. No
  personal data.
- luck-turtle-1440.png / luck-turtle-390.png: captures of this site's own
  pilot page. Public copy only, no personal data.
- The demo-state check took no screenshots: the workboard and terminal panes
  are private, so only counts and a status code were recorded (see
  t768-demo-check-ai-work-system.md).

## Images skipped (ai-work-system)

- project-manager records/t768/project-inventory.md: private candidate
  survey; not copied, only its existence and the operator's order pick are
  shown.
- Workboard screen: would show private and company items; not captured.


# sns-studio page

Each flow step on `/projects/sns-studio/` names its source on the page.
Originals are read-only files of the sns-studio checkout
(the sns-studio checkout root); nothing in that project was run or
written. The page follows ONE real item: the "우주 데이터센터" engineering
piece (X article t474 + the YouTube long-form built from it).

| Page step | Original path (sns-studio) | Copied path (this repo) | Notes |
|---|---|---|---|
| 1. 재료 수집 | `01_content/11_x-articles/attachments/7_space-dc-critique.md` (header lines) | inline excerpt | verbatim header; source-tag rules, no personal data |
| 2. 정리·판단 | `01_content/11_x-articles/7_space-datacenter-article.md` (title, v7 header lines, section headings) | inline excerpt | verbatim lines; section list joins the real `##` headings |
| 3. 카드·영상 | `records/youtube/2026-11_ep1-space-datacenter/out/thumbnail.png` | `public/media/sns-studio/video-thumbnail.png` | opened and checked: dark thumbnail, panel graphic + "479 m²", no personal data |
| 4. 대기열 | the live queue store (one real draft record, human-decided) | inline excerpt | real record; draft id/body/title and numbers below seconds masked as `<비공개>`/omitted, noted in the caption |
| 5. 승인 (사람) | `bot/sns_bot.py` (approval card keyboard builder) | inline excerpt | verbatim code excerpt of the button rows |
| 6. 게시 | `records/x-articles/7_space-dc-published.png` (title crop) | `public/media/sns-studio/article-published-top.png` | cropped to the title block only (750x118, two-step sips crop from the original, verified visually); the account row (name, handle, profile picture) is cut out |
| 7. 기록·측정 | `records/publish-ledger/ledger.jsonl` (1,412 rows) and the measurement event store (44,064 events), counted 2026-12-12 | inline list groups | counts only; urls, accounts and titles never copied |

Why steps 4-5 come from a different real item: the space-datacenter item
published through manual lanes (article via `hih social post --article`,
video via a scripted upload), so it has no queue record; the queue and
approval steps show one real, human-approved draft from the queue store, and
the page says so.

## Images opened and checked (sns-studio)

- `out/thumbnail.png` (video thumbnail): dark background, solar-panel graphic,
  "479 m²" numerals only. No people, handles or text besides the number.
- `7_space-dc-published.png`: the published article page. Shows the account
  display name, handle and profile picture; copied only as the top crop
  (1920x118) that ends above the account row. Verified after cropping.
- `7_space-dc-cover.png`: AI-generated satellite artwork from the article.
  Clean, but not used on the page (step 3 uses the video thumbnail).

## Images skipped (sns-studio)

- `records/t554-rotate/home-pasta-wine-before-after.png` and
  `queued-would-rotate-before-after.png`: food photos from the restaurant/
  visit series (forbidden lane). Not used.
- `90_docs/reports/card-redesign-preview.html` and its attachments: market
  data card redesigns (finance lane). Not used.
- `00_sns-pipeline.html` and `90_docs/reports/pipeline-flow-map.html`: the
  generated lane pages carry channel handles and counts; only their stage
  structure (수집 → 정리·판단 → … → 기록·보고) informed the diagram. Not copied.
- `90_docs/reports/content-calendar.html` and episode 003 card crops that
  show blurred handles or finance-lane cards (`XD-20261024-close`,
  `BF-2026-10-23`): not used.
- Telegram approval chat: never captured (private chat content); the
  approval step shows the button builder code from `bot/sns_bot.py` instead.
