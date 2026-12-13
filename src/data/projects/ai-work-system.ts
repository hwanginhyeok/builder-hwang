import type { Project } from '../types';

export const aiWorkSystem: Project = {
  slug: 'ai-work-system',
  name: 'AI 작업 시스템',
  kicker: '운영자 한 명과 PM AI, 워커 AI로 돌리는 작업 체계',
  theme: 'tech-dark',
  summary:
    '한 사람이 PM AI와 함께 계획을 세우고, 일을 워커 AI에게 나눠 주고, 결과를 검토해 합치는 작업 체계입니다. 정확한 문제와 시스템을 정의하고, 반복해서 확장되는 시스템을 만든다는 원칙으로 돌립니다. 이 사이트를 만든 일이 그대로 첫 사례입니다.',
  problem:
    '여러 일을 동시에 벌이려면 계획과 실행과 검토를 한 사람이 전부 순서대로 하기 어렵습니다. 계획과 검토는 사람이 맡고, 실행은 여러 AI 작업자가 각자의 작업 사본에서 나눠 하게 하는 체계가 필요했습니다.',
  systemCaption:
    '운영자가 PM AI와 주고받아 계획을 정하면, 계획 카드가 만들어집니다. 워커 AI는 카드에서 일을 받아 각자의 작업 사본에서 실행합니다. PM AI가 결과를 검토해 합치고, 작업 보드로 보고를 돌려줍니다. 규칙 파일, 기록, 예약 작업이 이 흐름을 받쳐 줍니다.',
  flow: [
    {
      title: '한 문장 요청',
      body: '모든 일은 운영자의 요청 한 문장에서 시작합니다. 이 사이트도 한 문장으로 시작했습니다.',
      artifact: {
        code: '"우리 홈페이지 만들고 각 프로젝트 소개하는것도 만들자. 우선 하나하나 프로젝트 단위로 구성하고 하나하나 같이 검토하고 제대로 만들고 시연가능한 상태인지 보고 이걸 가시적으로 잘 표현하고. 결과물과 중간 생성물을 토대로 플로우를 제대로 설명해보자."',
        codeLang: 'text',
        caption: '2026-12-10 운영자 요청 원문. 지시서와 기록에 그대로 남습니다.',
        source: 'project-manager: plans/t768-homepage-project-showcase.md',
      },
    },
    {
      title: '계획 카드',
      body: 'PM AI가 요청을 목표와 방법, 다섯 단계가 적힌 계획 카드로 정리합니다. 운영자가 계획을 승인하면 일이 시작됩니다.',
      artifact: {
        code: '## Goal\nOne home page plus one page per project. Each project page is built one at a time,\nreviewed with the operator, checked for whether it can be demonstrated today, and\nexplains the flow from real outputs and intermediate artifacts.\n\n1. [x] PM: inventory of candidate projects (what it is, runs today?, artifacts available, public or private) and a proposed order; operator picks the list and order | 프로젝트 목록·순서 정하기\n2. [x] Worker: page form and new home draft, plus the pilot project page with a verified demo check | 양식·홈 초안·첫 프로젝트 페이지\n3. [x] Operator reviews the pilot page and the form | 첫 페이지 검토 | operator\n4. [ ] Workers: remaining project pages one by one, each reviewed by the operator before the next | 나머지 프로젝트 페이지\n5. [ ] PM: publish, read back at desktop and phone width, link from the Kmong profile where allowed | 공개·확인',
        codeLang: 'markdown',
        caption:
          '계획 카드의 목표와 다섯 단계. 체크 표시는 지금까지 끝난 단계를 나타냅니다.',
        source: 'project-manager: plans/t768-homepage-project-showcase.md',
      },
    },
    {
      title: '후보 조사와 순서 정하기',
      body: '어떤 프로젝트를 소개할지 PM이 조사하고 순서를 제안하면, 운영자가 순서를 직접 골랐습니다. 파일럿은 행운의 거북이, 그다음이 이 페이지입니다. 조사 목록은 비공개 항목이 섞여 있어 내용을 보여 주지 않습니다.',
      artifact: {
        code: 'plan_approved_note: operator replied "ㄱㄱ" (2026-12-10) to the PM message listing the candidate projects, the recommended order (luck-turtle pilot first) and the plan approval request for t768.',
        codeLang: 'text',
        caption:
          '운영자가 순서를 고르고 계획을 승인한 기록. 조사 목록 자체는 비공개라 보여 주지 않습니다.',
        source: 'project-manager: plans/t768-homepage-project-showcase.md',
      },
    },
    {
      title: '워커 작업 지시',
      body: 'PM이 워커 AI에게 일을 나눠 줍니다. 지시서에는 무엇을 만들지, 무엇을 통과해야 하는지, 절대 나와서는 안 되는 것이 함께 적힙니다.',
      artifact: {
        code: '## Accept gates (run and paste real output in your done report)\n- npm run build exits 0; astro check clean.\n- Screenshots of the built site at 1440 and 390 px; no horizontal overflow,\n  every image loads.\n- Every flow step names its source file.\n- The grep for forbidden strings over dist/ returns nothing.\n- Commit on your branch. Do not merge, do not change repo visibility.\n\n## Must not appear on any page or in the repo\nSecrets, tokens, internal hostnames, admin screens with real orders, customer\nnames, company or client material, the operator\'s real name, phone, email or\nhome area. Before copying an image, open it and check it for personal data;\nskip it and note it if unsure.',
        codeLang: 'markdown',
        caption:
          '지시서의 검수 기준과 금지 목록 부분을 발췌해 옮겼습니다. 비공개 이름과 주소는 일반 단어로 바꿨습니다.',
        source: 'project-manager: records/t768/task-pilot-luck-turtle.md 발췌',
      },
    },
    {
      title: '워커 실행',
      body: '워커 AI는 자기 작업 사본에서 사이트를 만들고, 직접 돌려 확인하고, 확인 기록을 저장소에 남긴 뒤 PM에게 보고합니다.',
      artifact: {
        code: '$ git log --oneline\n7418223 Fix pilot review: mobile diagram, plain copy, derived demo counts\n008b23a Add Astro site skeleton, home, and luck-turtle pilot page\n620370d Start the builder-hwang site project',
        codeLang: 'text',
        caption:
          '이 저장소의 실제 커밋 목록. 첫 실행에서 사이트와 파일럿 페이지가 만들어졌고, 검토 뒤 수정이 하나 더 붙었습니다.',
        source: '이 저장소 git log',
      },
    },
    {
      title: '검토와 수정',
      body: 'PM이 결과를 검토해 여섯 가지를 고치게 합니다: 폰 폭에서 잘리던 구조도, 페이지에 남은 내부 경로, 내부 식별자 문구, 사진 속 개발 배지, 직접 넣어 둔 홈 카드 숫자, 시연 요약 위치. 워커가 모두 고쳐 검수를 다시 통과합니다.',
      artifact: {
        image: '/media/ai-work-system/diagram-390-before-after.png',
        imageAlt:
          '폰 폭 구조도 비교. 왼쪽은 잘려 보이던 이전 모습, 오른쪽은 세로로 전체가 보이는 고친 뒤 모습.',
        imageWidth: 1452,
        imageHeight: 1412,
        caption:
          '검토에서 고친 대표 사례. 왼쪽은 폰 폭에서 구조도 오른쪽이 잘려 보이던 모습이고, 오른쪽은 세로 배치로 전체가 보이게 고친 뒤 모습입니다.',
        source: '이 저장소 records/t768-screens/diagram-390.png (008b23a 커밋 이전과 이후)',
      },
    },
    {
      title: '결과와 보고',
      body: '검토를 통과한 페이지가 홈과 함께 한 사이트로 합쳐지고, 작업 보드로 보고가 올라갑니다. 운영자가 검토하면 다음 프로젝트 페이지가 시작됩니다.',
      artifact: {
        image: '/media/ai-work-system/result-pages.png',
        imageAlt:
          '합쳐진 사이트 화면. 왼쪽은 데스크톱 폭의 파일럿 프로젝트 페이지, 오른쪽은 폰 폭 화면.',
        imageWidth: 1866,
        imageHeight: 1800,
        caption:
          '지금까지 합쳐진 결과물. 홈과 파일럿 프로젝트 페이지(행운의 거북이)를 데스크톱과 폰 폭으로 담았습니다.',
        source: '이 저장소 records/t768-screens/',
      },
    },
  ],
  demoChecked: '2026-12-12',
  demo: [
    {
      item: '계획 카드 관리',
      state: 'done',
      checked:
        '2026-12-12 · 계획 카드 846장 (닫힘 696 · 진행 150). 카드 제목은 비공개라 세지 않음',
    },
    {
      item: '워커 실행 현황',
      state: 'done',
      checked:
        '2026-12-12 · 워커 13개 (실행 중 6 · 멈춤 3 · 막힘 1 · 판정 대기 1 · 끝남 1 · 합치고 남음 1). 도구는 여러 회사의 AI 코딩 도구를 섞어 씀',
    },
    {
      item: '예약 작업 대기열',
      state: 'done',
      checked: '2026-12-12 · 대기 예약 작업 15건',
    },
    {
      item: '예약 작업 로드',
      state: 'done',
      checked: '2026-12-12 · 시스템에 올라간 예약 작업 156개',
    },
    {
      item: '자동 기록',
      state: 'done',
      checked:
        '2026-12-12 · 작업 도구 저장소 마지막 커밋 2026-12-12 · 최근 30일 커밋 700개',
    },
    {
      item: '작업 보드 응답',
      state: 'done',
      checked: '2026-12-12 · 작업 보드 응답 200 (주소는 비공개)',
    },
    {
      item: '작업 보드 화면 캡처',
      state: 'unknown',
      checked:
        '2026-12-12 · 보드에 비공개·회사 항목이 섞여 있어 화면을 찍지 않았습니다. 응답 확인만 했습니다',
    },
  ],
  reusable: [
    {
      title: '계획 카드와 단계 승인',
      body: '요청을 목표와 순서가 적힌 카드로 바꾸고, 단계마다 승인을 남기는 방식은 다른 여러 일에 그대로 씁니다.',
    },
    {
      title: '작업 사본으로 나눠 실행',
      body: '일마다 독립된 작업 사본을 주는 방식은 여러 작업을 동시에 돌려도 서로를 망가뜨리지 않게 합니다.',
    },
    {
      title: '검수 기준과 금지 목록',
      body: '무엇을 통과해야 하는지와 절대 나오면 안 되는 것을 지시서에 미리 적는 방식은 품질과 안전을 같이 지킵니다.',
    },
    {
      title: '실행한 날의 시연 상태',
      body: '그날 직접 실행해 본 것만 오늘 됨으로 적는 기록 방식은 어떤 시스템 소개에도 붙일 수 있습니다.',
    },
  ],
  links: [],
};
