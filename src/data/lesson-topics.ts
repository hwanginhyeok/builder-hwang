export interface LessonTopic {
  slug: string;
  title: string;
  line: string;
  image: string;
  imageAlt: string;
}

export const lessonTopics: LessonTopic[] = [
  {
    slug: 'news-shorts',
    title: '매일 뉴스 쇼츠 파이프라인',
    line: '기사 여러 개를 넣으면 두 곳 이상에서 확인된 숫자만으로 세로 쇼츠 영상 초안이 나옵니다.',
    image: '/media/class/topics/news-shorts.png',
    imageAlt: '확인된 숫자와 출처, 제외된 숫자를 보여 주는 뉴스 쇼츠 파이프라인 예시 화면',
  },
  {
    slug: 'multi-image-judge',
    title: '여러 AI 이미지 + 비전 심판',
    line: '같은 이미지 프롬프트를 넣으면 여러 AI 후보를 모아 심판이 1등 한 장을 골라 이유와 점수표까지 남깁니다.',
    image: '/media/class/topics/multi-image-judge.png',
    imageAlt: '후보별 해상도·대비·안전 점수와 총점을 보여 주는 심판 결과 예시 화면',
  },
  {
    slug: 'blog-draft',
    title: '자료 → 사실 검증 → 블로그 초안',
    line: '원문 재료를 넣으면 원문에 있는 숫자만 통과시켜 블로그 초안과 대표 이미지를 만듭니다.',
    image: '/media/class/topics/blog-draft.png',
    imageAlt: '통과 문장과 기각 문장, 기각 사유를 보여 주는 사실 검증 예시 화면',
  },
  {
    slug: 'interview-clip',
    title: '인터뷰 클립 + 안전 영역 자막',
    line: '긴 인터뷰 영상과 자막 시각을 넣으면 문장 단위 세로 클립과 안전 영역 안 자막이 나옵니다.',
    image: '/media/class/topics/interview-clip.png',
    imageAlt: '자막 안전 영역 통과와 자막 위치를 보여 주는 인터뷰 클립 예시 화면',
  },
  {
    slug: 'scheduled-posting',
    title: '승인 기반 예약 발행 + 달력',
    line: '채널별 글 초안과 예약 시각을 넣으면 사람이 승인한 글만 발행하고 달력으로 모읍니다.',
    image: '/media/class/topics/scheduled-posting.png',
    imageAlt: '승인된 글과 미승인 글의 처리 결과를 보여 주는 예약 발행 예시 화면',
  },
  {
    slug: 'naver-blog-automation',
    title: '네이버 블로그 자동화',
    line: '블로그 글감·댓글·검색 결과·성장 지표를 작은 오프라인 데모로 넣으면 공개 키트의 승인 게이트와 상한 규칙대로 판정 결과를 만듭니다.',
    image: '/media/class/topics/naver-blog-automation.png',
    imageAlt: '댓글 분류와 게시·차단·건너뜀 판정 결과를 보여 주는 네이버 블로그 자동화 예시 화면',
  },
  {
    slug: 'agent-team',
    title: '매니저 AI + 워커 AI 팀',
    line: '목표를 넣으면 매니저 AI가 일을 쪼개 워커 AI에 배정하고 실행 증거가 있는 결과만 통과시킵니다.',
    image: '/media/class/topics/agent-team.png',
    imageAlt: '1차 반려와 2차 통과 기록을 보여 주는 매니저·워커 팀 예시 화면',
  },
  {
    slug: 'trading-journal',
    title: '매매 일지 + 아침 보고서 (교육용)',
    line: '체결 내역을 넣으면 누적 매매 일지와 위험 신호, 아침 복기 보고서 한 장이 나옵니다.',
    image: '/media/class/topics/trading-journal.png',
    imageAlt: '위험 신호가 표시된 매매 일지 예시 화면',
  },
  {
    slug: 'paper-trading-bot',
    title: '모의 매매 봇 (교육용)',
    line: '가상 가격 데이터를 넣으면 규칙 하나로 사고팔기를 흉내 내고 주문 장부와 결과 보고서를 남깁니다.',
    image: '/media/class/topics/paper-trading-bot.png',
    imageAlt: '최종 자산과 수익률, 결과 파일을 보여 주는 모의 매매 봇 예시 화면',
  },
  {
    slug: 'craft-stall-queue',
    title: '좌판 사이트 — 좌석 5석과 대기열',
    line: '손님 도착·체류 시나리오를 넣으면 좌석 5석과 대기열이 자동으로 승급되는 타임라인이 나옵니다.',
    image: '/media/class/topics/craft-stall-queue.png',
    imageAlt: '손님 대기열 승급과 좌석 상태를 보여 주는 좌판 사이트 예시 화면',
  },
  {
    slug: 'receipt-review',
    title: '영수증 리뷰 초안 서비스',
    line: '영수증과 음식 사진을 넣으면 메뉴–사진을 1:1로 짝지어 저장 전 검사를 통과한 후기 초안을 만듭니다.',
    image: '/media/class/topics/receipt-review.png',
    imageAlt: '메뉴–사진 1:1 연결과 합계 검사 항목을 보여 주는 영수증 리뷰 예시 화면',
  },
  {
    slug: 'my-ai-workboard',
    title: '나만의 AI 업무판',
    line: '내 자산·모델·업무 카드를 넣으면 AI 워커 배정과 진행 상태를 한 화면 업무판으로 보여 줍니다.',
    image: '/media/class/topics/my-ai-workboard.png',
    imageAlt: '업무 카드의 상태와 배정 워커를 보여 주는 AI 업무판 예시 화면',
  },
  {
    slug: 'job-hunt',
    title: 'AI 취업 준비 시스템',
    line: '가상 지원자의 경력과 공개 공고를 넣으면 수집→정리→제출→면접→합격→달력 6단계 산출물이 한 번에 나옵니다.',
    image: '/media/class/topics/job-hunt.png',
    imageAlt: '오퍼 A와 B의 2년 누적 기대 보상·주간 통근 시간·가중 점수 비교와 합격 추천을 보여 주는 취업 준비 예시 화면',
  },
];

export const toolboxTopic: LessonTopic = {
  slug: 'my-toolbox',
  title: '내 도구 상자: git·프로젝트·업무판 관리',
  line: '임시 git 저장소에서 업무 카드 작성, 브랜치 작업, 가짜 키 비밀 검사 차단, 병합, 4칸 업무판(종 알림 포함) 생성까지 한 번에 실행합니다.',
  image: '/media/class/topics/my-toolbox.png',
  imageAlt: '비밀 검사 차단과 재검사 통과를 보여 주는 내 도구 상자 예시 화면',
};
