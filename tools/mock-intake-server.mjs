#!/usr/bin/env node
// Local mock of the t846 lesson intake API.
//
// Contract: ~/Workspace/project-manager/records/t846/contract.md
//   GET  /lesson-q/api/form/<token>
//   POST /lesson-q/api/submit/<token>
//   GET  /lesson-q/healthz
//
// Run: node tools/mock-intake-server.mjs [--port 8011] [--host 127.0.0.1]
//      [--origins http://localhost:4321,http://127.0.0.1:4321]
//
// Tokens: `demo-token` (valid), `expired-token` (410), `judged-token`
// (submitted + judged, POST returns 409). Any other token is 404.
// State is in memory; restart resets submissions.

import http from 'node:http';

const QUESTIONS = [
  {
    id: 'q1',
    label: '만들고 싶은 것은 무엇인가요? (딱 하나만)',
    hint: '예: "매주 정리하는 엑셀 보고서 자동으로 만들기", "우리 가게 소개 페이지 만들기" 처럼 한 가지로 적어 주세요.',
    required: true,
    max: 600,
  },
  {
    id: 'q2',
    label: '어떻게 되면 "완성"인가요? (완성 판정 기준)',
    hint: '예: "파일을 넣으면 표가 정리된 엑셀이 나온다", "휴대폰에서 접속해 소개 페이지가 보인다"처럼 눈으로 확인할 수 있는 기준으로 적어 주세요.',
    required: true,
    max: 600,
  },
  {
    id: 'q3',
    label: '그 일을 지금 어떻게 하고 계신가요?',
    hint: '수동으로 하는 방식을 짧게 적어 주세요.',
    required: false,
    max: 600,
  },
  {
    id: 'q4',
    label: '쓰고 계신 AI 도구와 계정이 있나요?',
    hint: 'ChatGPT / Claude / 구독 여부 / 없음',
    required: false,
    max: 600,
  },
  {
    id: 'q5',
    label: '노트북은 어떤 것인가요?',
    hint: 'Windows 또는 macOS, 모델명까지 알려주면 더 좋습니다.',
    required: false,
    max: 600,
  },
  {
    id: 'q6',
    label: '코딩 경험은 어느 정도인가요?',
    hint: '전혀 없음 / 조금 해봄 / 자주 씀',
    required: false,
    max: 600,
  },
  {
    id: 'q7',
    label: '세션이 끝난 뒤 바라는 최종 결과물 형태는?',
    hint: '예: 실행되는 사이트 주소 / 클릭해서 도는 자동화 파일 / 챗봇 계정 / 문서 템플릿',
    required: false,
    max: 600,
  },
  {
    id: 'q8',
    label: '선호 요일과 시간대',
    hint: '토·일 위주, 10:00–19:00 안에서',
    required: false,
    max: 600,
  },
  {
    id: 'q9',
    label: '선호 장소',
    hint: '잠실 / 강남 / 왕십리 / 용산 — 정확한 장소는 주문 후 플랫폼 메시지로 안내',
    required: false,
    max: 600,
  },
  {
    id: 'q10',
    label: '미리 알려 주셔야 할 것',
    hint: '줄 서 있는 계정, 쓰면 안 되는 데이터, 사내 규정 등',
    required: false,
    max: 600,
  },
];

const MAX_BODY = 8 * 1024;
const MAX_ANSWER = 600;
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60 * 1000;

function parseArgs(argv) {
  const out = {
    port: process.env.PORT ?? '8011',
    host: process.env.HOST ?? '127.0.0.1',
    origins: (process.env.MOCK_ALLOWED_ORIGINS ?? 'http://localhost:4321,http://127.0.0.1:4321')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--port') out.port = argv[++i] ?? out.port;
    else if (arg === '--host') out.host = argv[++i] ?? out.host;
    else if (arg === '--origins') {
      out.origins = (argv[++i] ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const allowedOrigins = new Set(args.origins);

const states = new Map([
  ['demo-token', { submitted: false, judged: false, answers: null }],
  ['expired-token', { submitted: false, judged: false, expired: true, answers: null }],
  ['judged-token', { submitted: true, judged: true, answers: null }],
]);

const rate = new Map();

function corsHeaders(req) {
  const origin = req.headers.origin;
  const headers = { Vary: 'Origin' };
  if (origin && allowedOrigins.has(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function send(req, res, status, body, extraHeaders = {}) {
  const payload = typeof body === 'string' ? body : JSON.stringify(body);
  const type = typeof body === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8';
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    ...corsHeaders(req),
    ...extraHeaders,
  });
  res.end(payload);
}

function sendJson(req, res, status, data) {
  send(req, res, status, data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        tooLarge = true;
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve({ tooLarge, raw: Buffer.concat(chunks).toString('utf8') }));
    req.on('error', reject);
  });
}

function hasPhoneOrEmail(text) {
  const email = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
  const mobile = /(?:\+?82[-.\s]?)?0?1[016789][-.\s]?\d{3,4}[-.\s]?\d{4}/;
  const landline = /\b0\d{1,2}[-.\s]\d{3,4}[-.\s]\d{4}\b/;
  return email.test(text) || mobile.test(text) || landline.test(text);
}

function clientIp(req) {
  return req.socket.remoteAddress ?? 'unknown';
}

function checkRate(ip) {
  const now = Date.now();
  const hits = (rate.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (hits.length >= RATE_LIMIT) {
    rate.set(ip, hits);
    return false;
  }
  hits.push(now);
  rate.set(ip, hits);
  return true;
}

function validateSubmission(body) {
  if (!body || typeof body !== 'object') {
    return { error: '요청 형식이 올바르지 않습니다.' };
  }
  const { answers, consent, hp } = body;
  if (typeof hp !== 'string' || hp.length > 0) {
    return { error: '요청을 처리할 수 없습니다.' };
  }
  if (consent !== true) {
    return { error: '개인정보 수집·이용 안내에 동의해 주세요.' };
  }
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
    return { error: '답변 형식이 올바르지 않습니다.' };
  }

  const clean = {};
  for (const question of QUESTIONS) {
    const raw = answers[question.id];
    if (raw === undefined || raw === null) {
      clean[question.id] = '';
      continue;
    }
    if (typeof raw !== 'string') {
      return { error: '답변은 글자로 적어 주세요.' };
    }
    const value = raw.trim();
    if (value.length > MAX_ANSWER) {
      return { error: `답변은 항목당 ${MAX_ANSWER}자까지 쓸 수 있습니다.` };
    }
    if (question.required && !value) {
      return { error: `${question.id.slice(1)}번 질문은 꼭 적어 주세요.` };
    }
    clean[question.id] = value;
  }

  for (const question of QUESTIONS) {
    if (hasPhoneOrEmail(clean[question.id])) {
      return { error: '전화번호와 이메일 주소는 적을 수 없습니다. 답변에서 지워 주세요.' };
    }
  }

  return { answers: clean };
}

const server = http.createServer(async (req, res) => {
  const host = req.headers.host ?? `127.0.0.1:${args.port}`;
  const url = new URL(req.url ?? '/', `http://${host}`);
  const pathname = url.pathname;

  if (req.method === 'OPTIONS') {
    const headers = corsHeaders(req);
    res.writeHead(204, {
      ...headers,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '600',
    });
    res.end();
    return;
  }

  if (req.method === 'GET' && pathname === '/lesson-q/healthz') {
    send(req, res, 200, 'ok');
    return;
  }

  const formMatch = pathname.match(/^\/lesson-q\/api\/form\/([^/]+)$/);
  if (req.method === 'GET' && formMatch) {
    const token = decodeURIComponent(formMatch[1]);
    const state = states.get(token);
    if (!state) {
      sendJson(req, res, 404, { ok: false, error: '없는 문진표 링크입니다.' });
      return;
    }
    if (state.expired) {
      sendJson(req, res, 410, { ok: false, error: '기간이 지난 문진표 링크입니다.' });
      return;
    }
    sendJson(req, res, 200, { ok: true, questions: QUESTIONS, submitted: state.submitted });
    return;
  }

  const submitMatch = pathname.match(/^\/lesson-q\/api\/submit\/([^/]+)$/);
  if (req.method === 'POST' && submitMatch) {
    const token = decodeURIComponent(submitMatch[1]);
    const state = states.get(token);
    if (!state) {
      sendJson(req, res, 404, { ok: false, error: '없는 문진표 링크입니다.' });
      return;
    }
    if (state.expired) {
      sendJson(req, res, 410, { ok: false, error: '기간이 지난 문진표 링크입니다.' });
      return;
    }
    if (!checkRate(clientIp(req))) {
      sendJson(req, res, 429, { ok: false, error: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.' });
      return;
    }

    let body;
    try {
      body = await readBody(req);
    } catch {
      sendJson(req, res, 400, { ok: false, error: '요청을 읽지 못했습니다.' });
      return;
    }
    if (body.tooLarge) {
      sendJson(req, res, 400, { ok: false, error: '요청 본문이 너무 큽니다.' });
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(body.raw);
    } catch {
      sendJson(req, res, 400, { ok: false, error: '요청 형식이 올바르지 않습니다.' });
      return;
    }

    if (state.judged) {
      sendJson(req, res, 409, { ok: false, error: '이미 판정이 끝나 문진표를 수정할 수 없습니다.' });
      return;
    }

    const checked = validateSubmission(parsed);
    if (checked.error) {
      sendJson(req, res, 400, { ok: false, error: checked.error });
      return;
    }

    state.answers = checked.answers;
    state.submitted = true;
    console.log(
      JSON.stringify({
        event: 'submit',
        token,
        at: new Date().toISOString(),
        answers: checked.answers,
      }),
    );
    sendJson(req, res, 200, { ok: true });
    return;
  }

  sendJson(req, res, 404, { ok: false, error: 'not found' });
});

server.listen(Number(args.port), args.host, () => {
  console.log(
    `mock-intake listening on http://${args.host}:${args.port} (origins: ${[...allowedOrigins].join(', ') || 'none'})`,
  );
});
