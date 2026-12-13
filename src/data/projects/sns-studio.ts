import type { Project } from '../types';

export const snsStudio: Project = {
  slug: 'sns-studio',
  name: 'SNS 스튜디오',
  kicker: '재료 수집부터 승인·게시·측정까지 한 흐름으로',
  theme: 'editorial',
  summary:
    '재료를 모아 채널별 콘텐츠(카드, 짧은 영상, 글)로 만들고, 사람이 승인 버튼을 누른 것만 게시하는 콘텐츠 파이프라인입니다. 대기열 항목, 승인, 영수증까지 모든 단계가 기록으로 남습니다.',
  problem:
    '매일 올릴 재료를 모아 채널마다 다른 형태로 만들고, 사람이 승인한 것만 게시하고, 게시 뒤 결과까지 기록하는 흐름이 한 시스템 안에 필요했습니다.',
  systemCaption:
    '예약 작업이 정해진 시간에 재료를 모으고 판단합니다. 만들어진 초안은 대기열에 담기고, 사람이 승인 카드의 버튼을 누른 초안만 게시기가 채널로 발행합니다. 게시 뒤에는 영수증과 측정 기록이 쌓입니다. 예약 작업과 게이트(승인 토큰·영수증 검사)가 이 흐름을 받칩니다.',
  flow: [
    {
      title: '재료 수집',
      body: '주제를 정하면 먼저 재료를 모읍니다. 이 주제(우주 데이터센터)는 숫자 하나하나를 출처 문서에서 직접 확인했고, 확인한 것과 못 한 것을 구분해 표시했습니다.',
      artifact: {
        code: '# t474 dc-critic: independent critique of the space-DC thermal and power constants\nSource tags: **[opened]** = I opened the document and read the number; **[snippet]** = seen only in a search\nresult, not opened (treat as unverified); **[calc]** = my own derivation, equations in the script.',
        codeLang: 'markdown',
        caption:
          '재료 조사 기록의 머리말. 문서를 직접 연 경우와 검색 결과로만 본 경우를 구분하고, 못 연 문서의 숫자는 미검증으로 취급합니다.',
        source: 'sns-studio: 01_content/11_x-articles/attachments/7_space-dc-critique.md',
      },
    },
    {
      title: '정리·판단',
      body: '모은 숫자가 글 한 편으로 정리됩니다. 모든 숫자는 계산 프로그램 출력값만 쓰고, 출처 표시 규칙을 붙입니다. 다른 워커가 같은 계산을 다시 해 검증했고, 제목은 운영자가 직접 정했습니다.',
      artifact: {
        code: '# 우주 데이터센터 / 돈이 귀한 고금리 환경에서 시간도 금. 돈도 금. 안 짓고 우주로 가버려\n\n> 초안 v7 (t474, 2026-10-31). 제목 운영자 확정. 문제·단위가 바뀌면 줄을 바꿈.\n> v7: 공학 상수와 온도 변수를 다른 워커가 독립 검증한 결과(`attachments/7_space-dc-critique.md`)를 반영. 발사비는 머스크 목표 kg당 $100~200으로 고정.\n> 본문은 핵심식만, 공학 분석 전체는 유첨. 숫자는 모두 `attachments/7_space-dc-model.py` 출력값, 차트는 `attachments/7_space-dc-charts.py`.\n> [표준] 물리 상수 · [확인] 1차 출처 본문 열람 · [발췌] 1차 출처 검색 발췌 · [2차] 보도·판매처 · [가정] 우리가 정한 값 · [계산] 직접 계산\n\n## 1. 이슈\n## 2. 풀어야 할 문제 - 해결책\n## 3. 왜 중요한가\n## 4. 해결\n## 5. 판정',
        codeLang: 'markdown',
        caption:
          '만들어진 글의 머리말과 목차. 출처 표시 규칙(여섯 종류)과 숫자의 출처(계산 프로그램)가 글 맨 위에 적힙니다.',
        source: 'sns-studio: 01_content/11_x-articles/7_space-datacenter-article.md',
      },
    },
    {
      title: '카드·영상',
      body: '검증된 글 하나가 채널 형태로 바뀝니다. 이 주제는 글 1편에서 유튜브 롱폼 영상 1편(장면 20개, 9분 36초)과 쇼츠로 이어졌고, 영상의 차트는 글의 숫자를 그대로 써서 다시 그렸습니다.',
      artifact: {
        image: '/media/sns-studio/video-thumbnail.png',
        imageAlt:
          '우주 데이터센터 영상 썸네일. 어두운 배경에 태양 전지판 그림과 479 제곱미터라는 숫자.',
        imageWidth: 1280,
        imageHeight: 720,
        caption:
          '실제로 게시된 영상의 썸네일. 영상이 계산한 판 면적(479제곱미터)을 담았습니다. 2026-11-02에 게시됐습니다.',
        source: 'sns-studio: records/youtube/2026-11_ep1-space-datacenter/out/thumbnail.png',
      },
    },
    {
      title: '대기열',
      body: '만들어진 초안은 대기열에 담기고, 승인 카드가 사람에게 발송됩니다. 이 영상은 유튜브 수동 발행 레인이라 대기열을 거치지 않았기에, 이 단계는 대기열을 실제로 통과한 다른 항목 하나로 보여 줍니다.',
      artifact: {
        code: '{\n  "id": "<비공개>",\n  "channel": "x",\n  "status": "published",\n  "created_at": "2026-10-14T01:03:44+00:00",\n  "notified_at": "2026-10-14T01:05:47+00:00",\n  "decided_by": "human",\n  "decided_at": "2026-10-14T01:29:34+00:00",\n  "review": {\n    "verdict": "pass",\n    "note": "최종 본문이 번역 전 본문과 완전히 동일하고 새 숫자가 없으며 C22 제목 규격(39자·무마침표·빈 줄)을 충족해 그대로 게시 가능"\n  }\n}',
        codeLang: 'json',
        caption:
          '대기열의 실제 항목 하나(필드 발췌, 초 단위 이하 생략). 초안이 만들어진 뒤 승인 카드가 발송되고(notified_at), 사람이 판정하기 전까지 상태가 대기로 남습니다. 이 항목은 26분 뒤 사람이 승인해 게시됐습니다. 항목의 제목·본문·번호는 비공개라 가렸습니다.',
        source: 'sns-studio: 대기열 저장소의 실제 초안 레코드 (비공개 값 가림)',
      },
    },
    {
      title: '승인 (사람)',
      body: '승인은 채팅 메시지의 버튼으로 합니다. 게시·다시 쓰기·스킵의 세 가지 판정과, 제목 고치기·코멘트 붙이기의 두 가지 수정이 전부입니다. 이 버튼을 누르기 전에는 아무것도 게시되지 않습니다.',
      artifact: {
        code: '    edit_row = [\n        InlineKeyboardButton("✏️ 제목만 고치기", callback_data=_callback_data("xd", "edittitle", draft_id)),\n        InlineKeyboardButton("💬 내 코멘트 붙이기", callback_data=_callback_data("xd", "addcomment", draft_id)),\n    ]\n    return InlineKeyboardMarkup([\n        [InlineKeyboardButton("🚀 게시", callback_data=_callback_data("xd", "pub", draft_id)),\n         InlineKeyboardButton("✍️ 의견 보내서 다시쓰기", callback_data=_callback_data("xd", "rev", draft_id)),\n         InlineKeyboardButton("🗑 스킵", callback_data=_callback_data("xd", "skip", draft_id))],\n        edit_row,\n    ])',
        codeLang: 'python',
        caption:
          '승인 카드를 만드는 실제 코드 발췌. 승인 토큰은 발급된 것만 쓸 수 있고, 지금까지 승인 토큰 2,577개가 발급돼 2,515개가 사용됐습니다(2026-12-12 실측).',
        source: 'sns-studio: bot/sns_bot.py (승인 카드 버튼 발췌)',
      },
    },
    {
      title: '게시',
      body: '승인된 초안만 게시기가 채널로 발행합니다. 이 주제는 10월 31일에 글이 게시됐고, 11월 2일에 영상이 이어서 게시됐습니다. 게시가 확정되면 플랫폼 응답이 영수증 파일로 남습니다.',
      artifact: {
        image: '/media/sns-studio/article-published-top.png',
        imageAlt:
          '실제로 게시된 글의 제목 화면. 우주 데이터센터 / 돈이 귀한 고금리 환경에서 시간도 금. 돈도 금. 안 짓고 우주로 가버려.',
        imageWidth: 750,
        imageHeight: 118,
        caption:
          '실제로 게시된 글의 제목 부분(게시 화면 캡처). 이 글의 영수증은 result: committed로 기록됐고, 계정 이름과 주소는 가렸습니다.',
        source:
          'sns-studio: records/x-articles/7_space-dc-published.png (상단 발췌, 계정 행 잘라냄)',
      },
    },
    {
      title: '기록·측정',
      body: '모든 단계는 기록을 남깁니다. 대기열 항목과 승인과 영수증이 각각 파일로 쌓이고, 게시 장부가 한 곳에 모입니다. 아래 숫자는 2026-12-12에 직접 세어 확인했습니다.',
      artifact: {
        groups: [
          {
            heading: '게시 장부',
            items: [
              '누적 영수증 1,412건',
              '최근 7일 112건 (유튜브 영상 25 · 유튜브 쇼츠 23 · X 글 17 · 블로그 예약 13 외)',
              '최근 영수증: 2026-12-12 오전',
            ],
          },
          {
            heading: '측정 기록 (44,064건)',
            items: [
              '승인 토큰 발급 2,577 · 사용 2,515',
              '게시 영수증 기록 5,050',
              '검토 판정 6,680',
              '초안·검토 기록 6,834',
            ],
          },
        ],
        caption:
          '게시 장부와 측정 기록 저장소의 실제 개수. 승인 없이 나간 게시물을 찾으려면 승인 토큰 발급 수와 사용 수를 비교하면 됩니다.',
        source:
          'sns-studio: records/publish-ledger/ledger.jsonl (1,412행)과 측정 기록 저장소 (2026-12-12 실측)',
      },
    },
  ],
  demoChecked: '2026-12-12',
  demo: [
    {
      item: '예약 작업 로드',
      state: 'done',
      checked: '2026-12-12 · 시스템에 올라간 예약 작업 41개',
    },
    {
      item: '오늘 실행된 예약 작업',
      state: 'done',
      checked:
        '2026-12-12 · 오늘 로그를 남긴 작업 23개 (수집 11 · 정리·판단 7 · 점검 4 · 대시보드 1)',
    },
    {
      item: '게시 봇',
      state: 'done',
      checked: '2026-12-12 · 게시 봇 프로세스 실행 중 확인. 로그는 기록이 생길 때만 남습니다',
    },
    {
      item: '게시 영수증',
      state: 'done',
      checked:
        '2026-12-12 · 최근 영수증 오늘 오전 · 최근 7일 112건 (유튜브 영상 25 · 유튜브 쇼츠 23 · X 글 17 · 블로그 예약 13 외)',
    },
    {
      item: '승인 대기열',
      state: 'done',
      checked:
        '2026-12-12 · 승인 대기 0건 (승인 후 게시 560 · 스킵 1,238 · 만료 1,847 · 실패 39)',
    },
    {
      item: '측정 기록',
      state: 'done',
      checked:
        '2026-12-12 · 측정 기록 44,064건 (승인 토큰 발급 2,577 · 게시 영수증 5,050 · 검토 판정 6,680)',
    },
    {
      item: '소스 저장소 마지막 커밋',
      state: 'done',
      checked: '2026-12-12 · 마지막 커밋 2026-12-12',
    },
  ],
  reusable: [
    {
      title: '사람 승인 게이트',
      body: '대기열에 담고, 버튼 승인에 토큰을 발급하고, 토큰이 있을 때만 게시하는 방식은 어떤 자동 게시 시스템에도 그대로 붙일 수 있는 안전 장치입니다.',
    },
    {
      title: '영수증 장부',
      body: '게시가 확정될 때만 영수증을 남기고, 장부 한 곳에 모으는 방식은 무엇이 언제 나갔는지 나중에 다시 세게 만듭니다.',
    },
    {
      title: '출처 태그와 독립 검수',
      body: '숫자마다 출처를 표시하고 못 본 문서는 미검증으로 두며, 다른 워커가 같은 계산을 다시 해 검증하는 방식은 조사·글쓰기 작업 전반에 재사용합니다.',
    },
    {
      title: '한 주제, 여러 형태',
      body: '검증된 글 하나에서 카드·영상·쇼츠를 만드는 채널별 변환은 같은 재료를 여러 채널에 맞게 다시 쓰는 방법입니다.',
    },
  ],
  links: [],
};
