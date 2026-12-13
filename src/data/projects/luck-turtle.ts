import type { Project } from '../types';

export const luckTurtle: Project = {
  slug: 'luck-turtle',
  name: '행운의 거북이',
  kicker: '도자기 미니 거북이 입양 스토어',
  theme: 'warm',
  summary:
    '손님이 좌판 사진 위에서 거북이 한 마리를 직접 골라 입양하는 온라인 스토어입니다. 사진 처리, 판매 화면, 운영 자동화를 한 흐름으로 이어 붙였습니다.',
  problem:
    '사진 속 거북이를 손님이 직접 고르고 입양까지 이어지게 하려면, 사진 한 장에서 개체를 하나씩 떼어 내 상품으로 만들고 고르기, 담기, 주문, 발송, 정산을 한 흐름으로 연결해야 했습니다.',
  systemCaption:
    '역할을 셋으로 나눴습니다. 맥에서 도는 사진 처리 워커가 상품 사진과 개체 칩을 만들고, 웹 앱이 고르기와 주문을 맡고, 예약 작업이 운영을 자동으로 돌립니다. 셋은 하나의 데이터베이스로 이어집니다.',
  flow: [
    {
      title: '좌판 사진 한 장',
      body: '거북이를 한 번에 펼쳐 찍은 사진 한 장에서 시작합니다.',
      artifact: {
        image: '/media/luck-turtle/stall-photo.png',
        imageAlt: '흰 배경 위에 늘어놓은 도자기 미니 거북이 좌판 사진',
        imageWidth: 576,
        imageHeight: 476,
        caption: '실제 좌판 사진. 여기서 개체 하나하나를 찾아냅니다.',
        source: 'app/public/stalls/stall_01.png',
      },
    },
    {
      title: '검출과 누끼',
      body: '사진에서 개체를 찾는 모델(SAM)과 그 개체가 거북이인지 판별하는 모델(CLIP)을 거쳐, 배경을 지운 개체 칩을 만듭니다.',
      artifact: {
        image: '/media/luck-turtle/chip.png',
        imageAlt: '배경을 지운 도자기 거북이 한 마리 칩',
        imageWidth: 320,
        imageHeight: 320,
        caption: '검출 뒤 잘라 낸 개체 칩. 상품 카드와 그릇 미리보기에 쓰입니다.',
        source: 'app/public/turtles/stall1_13.png',
      },
    },
    {
      title: '좌판에서 고르기',
      body: '손님은 좌판 사진 위에서 개체를 눌러 살펴보고, 그릇에 담습니다.',
      artifact: {
        image: '/media/luck-turtle/storefront.jpg',
        imageAlt: '좌판 사진 위에서 거북이를 고르는 스토어 화면',
        imageWidth: 1600,
        imageHeight: 1040,
        caption: '좌판 화면. 사진 위 개체를 누르면 카드가 열리고, 그릇에 담을 수 있습니다.',
        source: '02_screens/attachments/stall_6-1280.jpg',
      },
    },
    {
      title: '주문과 결제',
      body: '그릇에 담은 개체를 주문서로 넘겨 배송지를 받고 결제로 이어 갑니다.',
      artifact: {
        image: '/media/luck-turtle/order-checkout.png',
        imageAlt: '배송지 입력과 결제로 이어지는 주문서 화면 시안',
        imageWidth: 390,
        imageHeight: 844,
        caption:
          '주문서 화면 시안. 결제는 지금 프로덕션에서 열리지 않아 실제 결제로는 확인하지 못했습니다.',
        source: '06_design/attachments/screen_checkout.png',
      },
    },
    {
      title: '발송과 정산',
      body: '결제된 주문은 발송 기록과 정산 집계로 이어집니다. 우체국 접수는 아직 모의 단계입니다.',
      artifact: {
        groups: [
          {
            heading: '들어오는 것',
            items: ['결제가 끝난 주문', '사장님이 입력한 발송 정보', '우체국 접수 설정'],
          },
          {
            heading: '나오는 것',
            items: ['발송 기록', '일별·월별 정산 집계', '구매자 배송 추적 링크'],
          },
        ],
        caption:
          '설계 문서에서 가져온 발송·정산 블록의 역할입니다. 지금까지 유료 주문이 0건이라 실제 거래로는 확인하지 못했습니다.',
        source: '01_system/07_shipping-settlement.md §2',
      },
    },
    {
      title: '운영 루프',
      body: '예약 작업이 5분마다 상태를 보고, 아침마다 요약과 스냅샷을 남기고, 노션 사본을 맞춥니다.',
      artifact: {
        code: '[2026-12-10 22:35:00] INFO === lt_ops_monitor 완료 ===\n[2026-12-10 09:15:06] INFO 일일 요약 발송 완료\n[2026-12-10 08:05:03] INFO 스냅샷 저장 완료: 2026-12-09\n2026-12-10 08:31:16 no changes',
        codeLang: 'text',
        caption: '오늘 실제로 남은 예약 작업 로그.',
        source: '예약 작업 로그 (2026-12-10 실행분)',
      },
    },
  ],
  demoChecked: '2026-12-10',
  demo: [
    {
      item: '공개 페이지 접속 (홈, 좌판 목록, 일정)',
      state: 'done',
      checked: '2026-12-10 · headless Chromium으로 열어 HTTP 200과 스크린샷 확인',
    },
    {
      item: '좌판 입장 대기 화면',
      state: 'done',
      checked: '2026-12-10 · /stall/6에서 5석 입장 대기 화면 확인',
    },
    {
      item: '좌판 사진 위에서 개체 고르기',
      state: 'unknown',
      checked:
        '2026-12-10 · 고르기는 로그인과 기록 쓰기가 필요해, 읽기만 한 점검에서는 확인 못 함(화면은 기존 캡처로 확인)',
    },
    {
      item: '담기, 주문, 결제',
      state: 'unknown',
      checked:
        '2026-12-10 · 결제 시작 금지와 프로덕션 결제 위젯 이슈(2026-08-13 빌드)로 오늘 확인 못 함',
    },
    {
      item: '이미지 검출 워커',
      state: 'partial',
      checked:
        '2026-12-10 · 워커가 5분마다 도는 것을 로그로 확인(22:31 대기 중인 검출 잡 없음). 새 검출 작업은 없었음',
    },
    {
      item: '운영 모니터 (5분 주기)',
      state: 'done',
      checked: '2026-12-10 · 22:29 로그 확인',
    },
    {
      item: '일일 요약',
      state: 'done',
      checked: '2026-12-10 · 09:15 로그 확인. 단 인스타 수집이 264시간 지연이라고 보고됨',
    },
    {
      item: '그로스 스냅샷',
      state: 'done',
      checked: '2026-12-10 · 08:05 로그, 2026-12-09 저장 확인',
    },
    {
      item: '노션 동기화',
      state: 'done',
      checked: '2026-12-10 · 08:31 no changes 로그 확인',
    },
    {
      item: '인스타 일정 수집',
      state: 'notdone',
      checked:
        '2026-12-10 · launchctl에 로드되지 않았고 마지막 실행(2026-11-29)이 로그인 실패로 끝남. /schedule 갱신이 멈춤',
    },
    {
      item: '발송과 정산',
      state: 'unknown',
      checked: '2026-12-10 · 유료 주문이 0건이라 실거래 흐름을 확인 못 함(문서 기준)',
    },
  ],
  reusable: [
    {
      title: '사진을 상품으로 바꾸는 파이프라인',
      body: '사진에서 개체를 찾아 잘라 내고 상품 데이터로 만드는 구조는 다른 낱개 상품 사진에도 그대로 씁니다.',
    },
    {
      title: '사진 위에서 직접 고르는 판매 화면',
      body: '개체 좌표와 칩만 바꾸면 다른 상품에도 같은 고르기 화면을 붙일 수 있습니다.',
    },
    {
      title: '예약 작업과 상태 점검',
      body: '5분 감시, 아침 요약, 외부 사본 동기화를 한 묶음으로 다른 시스템에 붙입니다.',
    },
    {
      title: '운영 알림과 승인 버튼',
      body: '작업을 알림으로 보내고 버튼으로 승인하는 흐름을 다른 운영에도 재사용합니다.',
    },
  ],
  links: [{ label: '사이트 열기', href: 'https://luck-turtle.vercel.app' }],
};
