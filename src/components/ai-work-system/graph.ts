// One source for the AI work system graph: node identities, edges, the real
// order of work and the pulse timing. Every rendering (the system diagram's
// desktop and mobile SVGs and the compact header visual) is generated from
// this module, so the header can never drift into a second hand-drawn copy.

export interface AwsNode {
  id: string;
  label: string;
  sub: string;
}

export interface AwsEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export const awsNodes: AwsNode[] = [
  { id: 'operator', label: '운영자', sub: '맡기고 검토' },
  { id: 'pm', label: 'PM AI', sub: '계획 · 결정 · 검토' },
  { id: 'plan', label: '계획 카드', sub: '목표 · 단계 · 승인' },
  { id: 'worker1', label: '워커 AI 1', sub: '각자 작업 사본' },
  { id: 'worker2', label: '워커 AI 2', sub: '각자 작업 사본' },
  { id: 'worker3', label: '워커 AI 3', sub: '각자 작업 사본' },
  { id: 'review', label: '검토 · 합치기', sub: 'PM이 검수하고 통과분을 합침' },
  { id: 'board', label: '작업 보드', sub: '진행 · 보고' },
  { id: 'lane', label: '규칙 파일 · 기록 · 예약 작업', sub: '' },
];

export const awsEdges: AwsEdge[] = [
  { id: 'op-pm', from: 'operator', to: 'pm', label: '요청' },
  { id: 'pm-op', from: 'pm', to: 'operator', label: '결정·보고' },
  { id: 'pm-plan', from: 'pm', to: 'plan' },
  { id: 'plan-worker1', from: 'plan', to: 'worker1' },
  { id: 'plan-worker2', from: 'plan', to: 'worker2' },
  { id: 'plan-worker3', from: 'plan', to: 'worker3' },
  { id: 'worker1-review', from: 'worker1', to: 'review' },
  { id: 'worker2-review', from: 'worker2', to: 'review' },
  { id: 'worker3-review', from: 'worker3', to: 'review' },
  { id: 'review-board', from: 'review', to: 'board' },
  // Dashed support lines into the rules, records and jobs lane (no pulses).
  { id: 'review-lane', from: 'review', to: 'lane' },
  { id: 'board-lane', from: 'board', to: 'lane' },
];

// ---------------------------------------------------------------------------
// The real order of work: pulses travel the edges in this sequence, holding
// before and after their window. start/end are fractions of the 6 s cycle.
// ---------------------------------------------------------------------------

export interface AwsPulse {
  edge: string;
  start: number;
  end: number;
}

export const AWS_CYCLE_MS = 6000;
export const AWS_PULSE_DELAY_S = 1.3; // SMIL begin: let the line draw-in read first

export const AWS_PULSES: AwsPulse[] = [
  { edge: 'op-pm', start: 0.0, end: 0.12 },
  { edge: 'pm-plan', start: 0.14, end: 0.26 },
  { edge: 'plan-worker1', start: 0.3, end: 0.45 },
  { edge: 'plan-worker2', start: 0.3, end: 0.45 },
  { edge: 'plan-worker3', start: 0.3, end: 0.45 },
  { edge: 'worker1-review', start: 0.48, end: 0.62 },
  { edge: 'worker2-review', start: 0.48, end: 0.62 },
  { edge: 'worker3-review', start: 0.48, end: 0.62 },
  { edge: 'review-board', start: 0.65, end: 0.78 },
];

// When a pulse reaches a node, the node glows briefly (fraction of the cycle).
export const AWS_GLOWS: { node: string; at: number }[] = [
  { node: 'operator', at: 0.02 },
  { node: 'pm', at: 0.12 },
  { node: 'plan', at: 0.26 },
  { node: 'worker1', at: 0.45 },
  { node: 'worker2', at: 0.45 },
  { node: 'worker3', at: 0.45 },
  { node: 'review', at: 0.62 },
  { node: 'board', at: 0.78 },
];

export const AWS_MOBILE_GLOWS: { node: string; at: number }[] = [
  { node: 'operator', at: 0.02 },
  { node: 'pm', at: 0.12 },
  { node: 'plan', at: 0.26 },
  { node: 'workers', at: 0.45 },
  { node: 'review', at: 0.62 },
  { node: 'board', at: 0.78 },
];

export function pulseWindow(layout: AwsLayout, edgeId: string): AwsPulse | undefined {
  const base = layout.pulseOf?.[edgeId] ?? edgeId;
  return AWS_PULSES.find((p) => p.edge === base);
}

function glowAt(table: { node: string; at: number }[], nodeId: string): number | undefined {
  return table.find((g) => g.node === nodeId)?.at;
}

// ---------------------------------------------------------------------------
// Layouts. Geometry is data, so each SVG below is rendered from this module.
// ---------------------------------------------------------------------------

export interface AwsNodeLayout {
  x: number;
  y: number;
  w: number;
  h: number;
  rx?: number;
  soft?: boolean;
  num?: number;
  /** Label override for collapsed render nodes (e.g. mobile "워커 AI들"). */
  label?: string;
  sub?: string;
  titleY?: number;
  subY?: number;
  titleSize?: number;
  subSize?: number;
  labelX?: number;
  labelAnchor?: 'middle' | 'start';
  subLines?: string[];
  subLineYs?: number[];
  glowAt?: number;
}

export interface AwsEdgeLayout {
  d: string;
  from: string;
  to: string;
  dashed?: boolean;
  labelX?: number;
  labelY?: number;
}

export interface AwsLayout {
  viewBox: string;
  /** Render-node ids; a collapsed id (e.g. "workers") maps to graph nodes. */
  collapse?: Record<string, string>;
  /** Collapsed edge ids reuse the window of the full-graph edge named here. */
  pulseOf?: Record<string, string>;
  nodes: Record<string, AwsNodeLayout>;
  edges: Record<string, AwsEdgeLayout>;
  /** Edge ids that carry a pulse, in work order. */
  pulses: string[];
}

export const AWS_DESKTOP: AwsLayout = {
  viewBox: '0 0 820 560',
  nodes: {
    operator: { x: 30, y: 40, w: 170, h: 86, soft: true, num: 1, titleY: 78, subY: 102, titleSize: 17, subSize: 14, glowAt: glowAt(AWS_GLOWS, 'operator') },
    pm: { x: 274, y: 40, w: 230, h: 86, soft: true, num: 2, titleY: 78, subY: 102, titleSize: 17, subSize: 14, glowAt: glowAt(AWS_GLOWS, 'pm') },
    plan: { x: 564, y: 40, w: 226, h: 86, num: 3, titleY: 78, subY: 102, titleSize: 17, subSize: 14, glowAt: glowAt(AWS_GLOWS, 'plan') },
    worker1: { x: 30, y: 190, w: 240, h: 76, num: 4, titleY: 222, subY: 245, titleSize: 16, subSize: 13.5, glowAt: glowAt(AWS_GLOWS, 'worker1') },
    worker2: { x: 290, y: 190, w: 240, h: 76, titleY: 222, subY: 245, titleSize: 16, subSize: 13.5, glowAt: glowAt(AWS_GLOWS, 'worker2') },
    worker3: { x: 550, y: 190, w: 240, h: 76, titleY: 222, subY: 245, titleSize: 16, subSize: 13.5, glowAt: glowAt(AWS_GLOWS, 'worker3') },
    review: { x: 240, y: 322, w: 340, h: 86, num: 5, titleY: 360, subY: 384, titleSize: 17, subSize: 14, glowAt: glowAt(AWS_GLOWS, 'review') },
    board: { x: 630, y: 322, w: 160, h: 86, num: 6, titleY: 360, subY: 384, titleSize: 17, subSize: 14, glowAt: glowAt(AWS_GLOWS, 'board') },
    lane: {
      x: 30, y: 434, w: 760, h: 82, titleY: 468, subY: 494, titleSize: 17, subSize: 14,
      labelX: 50, labelAnchor: 'start',
      subLines: ['모두가 같은 규칙을 읽고 · 실행 기록을 남기고 · 정해진 시간에 점검이 돈다'],
    },
  },
  edges: {
    'op-pm': { d: 'M206 70 H262', from: 'operator', to: 'pm', labelX: 236, labelY: 60 },
    'pm-op': { d: 'M266 96 H210', from: 'pm', to: 'operator', labelX: 236, labelY: 115 },
    'pm-plan': { d: 'M504 83 H560', from: 'pm', to: 'plan' },
    'plan-worker1': { d: 'M677 126 V160 H150 V186', from: 'plan', to: 'worker1' },
    'plan-worker2': { d: 'M677 126 V160 H410 V186', from: 'plan', to: 'worker2' },
    'plan-worker3': { d: 'M677 126 V160 H670 V186', from: 'plan', to: 'worker3' },
    'worker1-review': { d: 'M150 266 V292 H410 V318', from: 'worker1', to: 'review' },
    'worker2-review': { d: 'M410 266 V318', from: 'worker2', to: 'review' },
    'worker3-review': { d: 'M670 266 V292 H410 V318', from: 'worker3', to: 'review' },
    'review-board': { d: 'M580 365 H626', from: 'review', to: 'board' },
    'review-lane': { d: 'M410 408 V434', from: 'review', to: 'lane', dashed: true },
    'board-lane': { d: 'M710 408 V434', from: 'board', to: 'lane', dashed: true },
  },
  pulses: [
    'op-pm', 'pm-plan', 'plan-worker1', 'plan-worker2', 'plan-worker3',
    'worker1-review', 'worker2-review', 'worker3-review', 'review-board',
  ],
};

export const AWS_MOBILE: AwsLayout = {
  viewBox: '0 0 340 620',
  collapse: { workers: 'worker1,worker2,worker3' },
  pulseOf: { 'plan-workers': 'plan-worker1', 'workers-review': 'worker1-review' },
  nodes: {
    operator: { x: 50, y: 16, w: 240, h: 60, soft: true, num: 1, labelX: 176, titleY: 51, titleSize: 15, glowAt: glowAt(AWS_MOBILE_GLOWS, 'operator') },
    pm: { x: 50, y: 96, w: 240, h: 60, soft: true, num: 2, labelX: 176, titleY: 124, subY: 144, titleSize: 15, subSize: 12.5, glowAt: glowAt(AWS_MOBILE_GLOWS, 'pm') },
    plan: { x: 50, y: 176, w: 240, h: 60, num: 3, labelX: 176, titleY: 204, subY: 224, titleSize: 15, subSize: 12.5, glowAt: glowAt(AWS_MOBILE_GLOWS, 'plan') },
    workers: {
      x: 50, y: 256, w: 240, h: 60, num: 4, labelX: 176,
      label: '워커 AI들', sub: '각자 작업 사본에서 실행',
      titleY: 284, subY: 304, titleSize: 15, subSize: 12.5,
      glowAt: glowAt(AWS_MOBILE_GLOWS, 'workers'),
    },
    review: { x: 50, y: 336, w: 240, h: 60, num: 5, labelX: 176, titleY: 371, titleSize: 15, glowAt: glowAt(AWS_MOBILE_GLOWS, 'review') },
    board: { x: 50, y: 416, w: 240, h: 60, num: 6, labelX: 176, titleY: 444, subY: 464, titleSize: 15, subSize: 12.5, glowAt: glowAt(AWS_MOBILE_GLOWS, 'board') },
    lane: {
      x: 50, y: 496, w: 240, h: 100,
      titleY: 528, titleSize: 15, labelX: 170,
      subLines: ['모두가 같은 규칙을 읽고', '실행 기록을 남기고', '정해진 시간에 점검이 돈다'],
      subLineYs: [552, 572, 586], subSize: 12.5,
    },
  },
  edges: {
    'op-pm': { d: 'M170 78 V94', from: 'operator', to: 'pm' },
    'pm-op': { d: 'M170 94 V78', from: 'pm', to: 'operator' },
    'pm-plan': { d: 'M170 158 V174', from: 'pm', to: 'plan' },
    'plan-workers': { d: 'M170 238 V254', from: 'plan', to: 'workers' },
    'workers-review': { d: 'M170 318 V334', from: 'workers', to: 'review' },
    'review-board': { d: 'M170 398 V414', from: 'review', to: 'board' },
    'review-lane': { d: 'M170 478 V494', from: 'review', to: 'lane', dashed: true },
  },
  pulses: ['op-pm', 'pm-plan', 'plan-workers', 'workers-review', 'review-board'],
};

export const AWS_HEADER: AwsLayout = {
  viewBox: '0 0 420 300',
  nodes: {
    operator: { x: 20, y: 16, w: 92, h: 42, rx: 10, soft: true, glowAt: glowAt(AWS_GLOWS, 'operator') },
    pm: { x: 150, y: 16, w: 118, h: 42, rx: 10, soft: true, glowAt: glowAt(AWS_GLOWS, 'pm') },
    plan: { x: 306, y: 16, w: 94, h: 42, rx: 10, glowAt: glowAt(AWS_GLOWS, 'plan') },
    worker1: { x: 20, y: 118, w: 120, h: 46, rx: 10, glowAt: glowAt(AWS_GLOWS, 'worker1') },
    worker2: { x: 150, y: 118, w: 120, h: 46, rx: 10, glowAt: glowAt(AWS_GLOWS, 'worker2') },
    worker3: { x: 280, y: 118, w: 120, h: 46, rx: 10, glowAt: glowAt(AWS_GLOWS, 'worker3') },
    review: { x: 120, y: 212, w: 130, h: 46, rx: 10, glowAt: glowAt(AWS_GLOWS, 'review') },
    board: { x: 280, y: 212, w: 120, h: 46, rx: 10, glowAt: glowAt(AWS_GLOWS, 'board') },
    lane: { x: 20, y: 276, w: 380, h: 20, rx: 10 },
  },
  edges: {
    'op-pm': { d: 'M112 30 H150', from: 'operator', to: 'pm' },
    'pm-op': { d: 'M150 44 H112', from: 'pm', to: 'operator' },
    'pm-plan': { d: 'M268 37 H306', from: 'pm', to: 'plan' },
    'plan-worker1': { d: 'M353 58 V82 H80 V118', from: 'plan', to: 'worker1' },
    'plan-worker2': { d: 'M353 58 V82 H210 V118', from: 'plan', to: 'worker2' },
    'plan-worker3': { d: 'M353 58 V82 H340 V118', from: 'plan', to: 'worker3' },
    'worker1-review': { d: 'M80 164 V188 H185 V212', from: 'worker1', to: 'review' },
    'worker2-review': { d: 'M210 164 V212', from: 'worker2', to: 'review' },
    'worker3-review': { d: 'M340 164 V188 H185 V212', from: 'worker3', to: 'review' },
    'review-board': { d: 'M250 235 H280', from: 'review', to: 'board' },
    'review-lane': { d: 'M185 258 V276', from: 'review', to: 'lane', dashed: true },
    'board-lane': { d: 'M340 258 V276', from: 'board', to: 'lane', dashed: true },
  },
  pulses: [
    'op-pm', 'pm-plan', 'plan-worker1', 'plan-worker2', 'plan-worker3',
    'worker1-review', 'worker2-review', 'worker3-review', 'review-board',
  ],
};

// Build-time safety: every layout node/edge must reference known render ids,
// and every pulse edge must resolve a window in the shared work order.
export function assertLayoutValid(layout: AwsLayout, name: string): void {
  const nodeIds = new Set(awsNodes.map((n) => n.id));
  const collapsed = new Set(Object.keys(layout.collapse ?? {}));
  for (const id of Object.keys(layout.nodes)) {
    if (!nodeIds.has(id) && !collapsed.has(id)) {
      throw new Error(`[aws:${name}] layout node "${id}" is not in the shared graph`);
    }
  }
  const renderIds = new Set(Object.keys(layout.nodes));
  for (const [id, edge] of Object.entries(layout.edges)) {
    if (!renderIds.has(edge.from) || !renderIds.has(edge.to)) {
      throw new Error(`[aws:${name}] edge "${id}" references an unknown node`);
    }
  }
  for (const pulseId of layout.pulses) {
    if (!layout.edges[pulseId]) {
      throw new Error(`[aws:${name}] pulse edge "${pulseId}" has no layout`);
    }
    if (!pulseWindow(layout, pulseId)) {
      throw new Error(`[aws:${name}] pulse edge "${pulseId}" has no window in AWS_PULSES`);
    }
  }
}
