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
