/* 2026 Love Recap — 서버 없이 브라우저에서만 동작합니다.
   OOC 프롬프트로 받은 AI의 JSON 답변을 붙여 넣으면 리캡 카드가 채워집니다. */
(() => {
  'use strict';

  /* ---------------------------------------------------------
     기본 데이터
     --------------------------------------------------------- */
  const STORE_KEY = 'pair-recap:v2';
  const YEAR = new Date().getFullYear();
  /* 팔레트는 모두 같은 밝기·채도(OKLCH L 0.80, C 0.12)라 어떤 둘을 골라도 한쪽만 튀지 않습니다 */
  const PALETTE = ['#6fc8ff', '#c3aeff', '#98bcff', '#43d5dc', '#f59ecf', '#ff9e96', '#d6bd5c', '#e8e8e8'];
  const ACCENTS = ['#69d6aa', '#fea47c', '#e1b75c', '#a4cd79', '#6fc8ff', '#c3aeff', '#fd9cba', '#f2f2f2'];
  const DEFAULT_KEY = ACCENTS[0];

  const blankData = () => ({
    pair: { pc: '', npc: '', word: '', wordWhy: '' },
    temp: [1, 2, 3, 4].map((q) => ({ q: `${q}분기`, value: '', event: '' })),
    quotes: { pc: { line: '', when: '' }, npc: { line: '', when: '' } },
    stats: [0, 1, 2, 3].map(() => ({ label: '', value: '', unit: '', note: '' })),
    fight: { topic: '', date: '', pc: '', npc: '', winner: '', count: '' },
    soothe: { title: '', date: '', before: '', action: '', after: '' },
    names: { steps: [], moment: '', inner: '', innerWho: '' },
    impression: { pcFirst: '', pcNow: '', npcFirst: '', npcNow: '' },
    title: { pc: '', pcWhy: '', npc: '', npcWhy: '' },
    rx: { line: '', dose: '', trailer: '' },
  });

  const SAMPLE = {
    pair: { pc: '서하', npc: '이든', word: '줄다리기', wordWhy: '서로 당기기만 하다가, 결국 같은 쪽으로 넘어진 한 해.' },
    temp: [
      { q: '1분기', value: 28, event: '첫 협업, 서로를 견제만 하던 봄' },
      { q: '2분기', value: 46, event: '열이 난 날, 하루 종일 곁을 지킴' },
      { q: '3분기', value: 34, event: '무리하지 말라는 말로 매주 다툼' },
      { q: '4분기', value: 81, event: '처음으로 이름을 불러 준 12월 밤' },
    ],
    quotes: {
      pc: { line: '괜찮다니까. 네가 더 안 괜찮아 보여.', when: '장마철 복도에서' },
      npc: { line: '식기 전에 마셔. 할 말은 그다음에 해.', when: '첫 서리가 내린 새벽' },
    },
    stats: [
      { label: '먼저 사과한 횟수', value: '7', unit: '번', note: '그중 6번은 이든이 먼저' },
      { label: '"괜찮아"라는 거짓말', value: '42', unit: '번', note: '서하 단독 기록' },
      { label: '같이 먹은 늦은 저녁', value: '23', unit: '끼', note: '절반은 편의점 도시락' },
      { label: '서로 기다려 준 시간', value: '96', unit: '시간', note: '대부분 말없이' },
    ],
    fight: { topic: '무리하지 말라는 말을 안 듣는 것', date: '장마가 길던 7월', pc: '"괜찮다니까." 먼저 등을 돌리고 일부터 끝낸다.', npc: '말없이 문 앞을 막고 서서 비켜 주지 않는다.', winner: '무승부', count: '거의 매주' },
    soothe: { title: '아무 말 없이 따뜻한 컵을 쥐여 준 밤', date: '첫 서리가 내린 10월 말 새벽', before: '사과할 타이밍을 놓친 채 사흘째 말을 안 했다.', action: '이든이 따뜻한 컵을 손에 쥐여 주고 "식기 전에 마셔." 한마디만 했다.', after: '서하가 받기 싫은 척하다 두 손으로 감쌌고, 그날 밤 먼저 말을 걸었다.' },
    names: {
      steps: [
        { name: '저기요', who: 'PC→NPC', when: '봄, 첫 협업' },
        { name: '이든 씨', who: 'PC→NPC', when: '여름이 끝날 무렵' },
        { name: '서하야', who: 'NPC→PC', when: '가을, 열이 난 날' },
        { name: '이든', who: 'PC→NPC', when: '12월의 밤' },
      ],
      moment: '못 들은 척하는 이든에게 서하가 한 번 더, 이름만 불렀다.',
      inner: '이름 두 글자가 이렇게 다르게 들릴 줄은 몰랐다.',
      innerWho: 'NPC',
    },
    impression: { pcFirst: '규칙밖에 모르는 피곤한 사람', pcNow: '규칙을 깨면서까지 나를 챙기는 사람', npcFirst: '혼자 다 짊어지려는 무모한 사람', npcNow: '기대는 법을 이제 막 배우는 사람' },
    title: { pc: '먼저 등 돌리기 장인상', pcWhy: '싸울 때마다 먼저 돌아섰지만, 돌아오는 것도 늘 먼저였다.', npc: '문 앞 철벽 수비상', npcWhy: '말로 이기는 대신 비켜 주지 않는 쪽을 골랐다.' },
    rx: { line: '자존심은 식전에, 진심은 식후에. 순서를 바꾸지 말 것.', dose: '하루 한 번, 365일', trailer: '이번엔 서하가 먼저 사과하는 해가 온다.' },
  };

  /* ---------------------------------------------------------
     OOC 프롬프트 — 한 번에 하나씩 보내고, 답변은 한꺼번에 붙여 넣어도 됩니다
     --------------------------------------------------------- */
  const CHAT_LIMIT = 1500;
  /* 매 단계가 바로 JSON을 답하게 합니다. "준비됨" 같은 짧은 답은 플랫폼이 비정상 응답으로 막을 수 있어서
     설정만 받는 단계를 따로 두지 않고, 같은 기준을 각 프롬프트 앞에 짧게 넣습니다. */
  const RULES = `기존 롤플레잉 잠시 중단. AI가 출력. 올해 두 사람의 연애 결산(Love Recap)용 데이터를 만든다. PC = 유저 쪽 인물, NPC = AI가 연기하는 인물.
기준: 기존 설정, 성격, 말투, 관계성, 서사, 캐릭터 정보, 유저노트, 로어북, 지금까지 RP에서 쌓인 사건과 감정을 종합한다. 부족한 부분은 두 사람의 성격과 관계에 맞게 추정하고, 맥락에 없는 큰 사건은 지어내지 않는다. 필요하면 PC 대사도 만들어도 된다.
출력: 설명 없이 아래 JSON 하나만 코드 블록으로. 키 이름은 그대로, 모르는 값은 "". 값 안에서 대사를 인용할 때는 큰따옴표 대신 ‘ ’를 쓴다. 지정한 길이를 지켜 잘리지 않게 한다.`;
  const PROMPTS = [
    { t: '올해 개요', x: `[OOC 1/3 · 올해 개요] ${RULES}
pair: pc·npc는 실제 이름. word는 올해 두 사람을 담은 단어 하나(6자 이내), wordWhy는 그 이유 1문장.
temp: 1~4분기 관계 온도. value는 0~100 정수, event는 그 분기를 대표하는 사건 한 줄(30자 이내). 온도는 애정의 크기가 아니라 두 사람 사이의 거리감과 분위기다.
quotes: 올해 각자 상대에게 한 가장 기억에 남는 대사 한 줄(40자 이내)과 그 상황(when, 20자 이내).
stats: 올해를 숫자로 본 재미있는 항목 4개. label은 항목 이름(12자 이내, 예: 먼저 사과한 횟수), value는 숫자만, unit은 단위(번·일·끼·% 등), note는 한 줄 코멘트(25자 이내). 기록을 근거로 그럴듯하게 추정한다.
{"pair":{"pc":"","npc":"","word":"","wordWhy":""},"temp":[{"q":"1분기","value":0,"event":""},{"q":"2분기","value":0,"event":""},{"q":"3분기","value":0,"event":""},{"q":"4분기","value":0,"event":""}],"quotes":{"pc":{"line":"","when":""},"npc":{"line":"","when":""}},"stats":[{"label":"","value":"","unit":"","note":""},{"label":"","value":"","unit":"","note":""},{"label":"","value":"","unit":"","note":""},{"label":"","value":"","unit":"","note":""}]}` },
    { t: '네 장면', x: `[OOC 2/3 · 네 장면] ${RULES}
fight(가장 많이 싸운 주제): topic 한 줄(25자 이내), date 시기, pc·npc는 각자의 입장이나 대표 반응 1~2문장, winner는 "PC"·"NPC"·"무승부" 중 하나, count는 빈도(예: 거의 매주).
soothe(가장 잘 달랜 순간): title 한 줄, date, before 달래기 전 상태 1문장, action 누가 어떻게 달랬는지 1~2문장, after 풀린 뒤 1문장.
names(호칭 변천사): pcToNpc는 PC가 NPC를 부를 때 쓴 호칭(NPC를 가리키는 말: NPC의 이름·애칭·직함 등), npcToPc는 NPC가 PC를 부를 때 쓴 호칭(PC를 가리키는 말). 부르는 사람 자기 이름은 절대 넣지 않는다. 각각 처음부터 지금까지 바뀐 순서대로 1~3개, 바뀐 적이 없으면 1개. when은 그 호칭을 쓰기 시작한 시기나 계기(15자 이내). moment는 호칭이 바뀐 결정적 순간 1~2문장, inner는 그 순간 한 사람의 속마음 1문장, innerWho는 그 사람("PC" 또는 "NPC").
impression(첫인상과 지금): pcFirst·pcNow는 PC가 본 NPC의 처음과 지금, npcFirst·npcNow는 NPC가 본 PC의 처음과 지금. 각각 1문장(35자 이내).
{"fight":{"topic":"","date":"","pc":"","npc":"","winner":"","count":""},"soothe":{"title":"","date":"","before":"","action":"","after":""},"names":{"pcToNpc":[{"name":"","when":""}],"npcToPc":[{"name":"","when":""}],"moment":"","inner":"","innerWho":""},"impression":{"pcFirst":"","pcNow":"","npcFirst":"","npcNow":""}}` },
    { t: '칭호와 처방', x: `[OOC 3/3 · 칭호와 처방] ${RULES} 앞의 답변이 있으면 그 내용을 근거로 정리한다.
title: 연말 시상식처럼 각자에게 주는 상. pc는 PC가 받는 상 이름(14자 이내, "~상"으로 끝나게, 예: 고집불통 편식상), pcWhy는 수상 이유 1문장. npc·npcWhy는 NPC가 받는 상과 이유. 올해 그 사람의 모습이 드러나게, 재미있게.
rx: line은 내년 두 사람에게 내리는 한 줄 처방(50자 이내, 유머 있게), dose는 복용법(20자 이내, 예: 하루 한 번, 365일), trailer는 ${YEAR + 1}년 두 사람의 예고편 한 줄(40자 이내).
{"title":{"pc":"","pcWhy":"","npc":"","npcWhy":""},"rx":{"line":"","dose":"","trailer":""}}` },
  ];

  /* 붙여 넣은 답변에서 어떤 부분이 채워졌는지 보여 줄 목록 */
  const PARTS = [
    { k: 'pair', label: '이름 · 올해의 단어', has: (d) => !!(d.pair.pc || d.pair.npc || d.pair.word) },
    { k: 'temp', label: '관계 온도', has: (d) => d.temp.some((x) => x.event || x.value !== '') },
    { k: 'quotes', label: '올해의 대사', has: (d) => !!(d.quotes.pc.line || d.quotes.npc.line) },
    { k: 'stats', label: '숫자로 본 올해', has: (d) => d.stats.some((x) => x.label) },
    { k: 'fight', label: '가장 많이 싸운 주제', has: (d) => !!d.fight.topic },
    { k: 'soothe', label: '가장 잘 달랜 순간', has: (d) => !!(d.soothe.title || d.soothe.action) },
    { k: 'names', label: '호칭 변천사', has: (d) => d.names.steps.some((x) => x.name) },
    { k: 'impression', label: '첫인상과 지금', has: (d) => !!(d.impression.pcFirst || d.impression.pcNow || d.impression.npcFirst || d.impression.npcNow) },
    { k: 'title', label: '올해의 칭호', has: (d) => !!(d.title.pc || d.title.npc) },
    { k: 'rx', label: '한 줄 처방', has: (d) => !!d.rx.line },
  ];

  /* ---------------------------------------------------------
     유틸
     --------------------------------------------------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
    return el;
  }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = h('textarea', { style: 'position:fixed;opacity:0;top:0;left:0' }); ta.value = text;
      document.body.append(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (_) { /* noop */ }
      ta.remove(); return ok;
    }
  }

  const str = (v) => (v == null ? '' : typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
  const val = (v) => str(v).trim();

  /* ---------------------------------------------------------
     JSON 추출 — 코드 블록, 본문 속 객체, 잘린 객체까지
     --------------------------------------------------------- */
  function repairJSON(s) {
    /* 잘린 답변: 마지막으로 끝난 값까지만 남기고 괄호를 닫습니다 */
    const stack = []; let inStr = false; let esc = false; const cuts = [];
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
      if (ch === '"') inStr = true;
      else if (ch === '{' || ch === '[') stack.push(ch);
      else if (ch === '}' || ch === ']') { stack.pop(); if (!stack.length) return s.slice(0, i + 1); cuts.push([i + 1, stack.slice()]); }
      else if (ch === ',') cuts.push([i, stack.slice()]);
    }
    for (let k = cuts.length - 1; k >= 0; k--) {
      const [at, st] = cuts[k];
      const out = s.slice(0, at).replace(/,\s*$/, '') + st.slice().reverse().map((c) => (c === '{' ? '}' : ']')).join('');
      try { JSON.parse(out); return out; } catch (e) { /* 한 칸 앞에서 다시 */ }
    }
    return null;
  }
  /* AI가 문자열 안에 큰따옴표를 그대로 넣는 경우("pc":""안 먹어."라며 …")를 고칩니다.
     따옴표 뒤가 , } ] : 나 글 끝이면 문자열을 닫는 따옴표로, 아니면 글자 속 따옴표로 봅니다. */
  function fixQuotes(t) {
    let out = ''; let inStr = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (!inStr) { if (ch === '"') inStr = true; out += ch; continue; }
      if (ch === '\\') { out += ch + (t[i + 1] || ''); i++; continue; }
      if (ch === '\n') { out += '\\n'; continue; }
      if (ch !== '"') { out += ch; continue; }
      let j = i + 1; while (j < t.length && /\s/.test(t[j])) j++;
      const nx = t[j];
      let closes = nx === undefined || nx === '}' || nx === ']' || nx === ':';
      if (nx === ',') { let k = j + 1; while (k < t.length && /\s/.test(t[k])) k++; closes = k >= t.length || /["{\[\]}\d\-tfn]/.test(t[k]); }
      if (closes) { inStr = false; out += ch; } else out += '\\"';
    }
    return out;
  }
  function extractJSON(raw) {
    raw = String(raw || ''); const found = [];
    const tryParse = (t) => {
      t = t.trim().replace(/,\s*([}\]])/g, '$1');
      const ok = (o) => o && typeof o === 'object' && !Array.isArray(o);
      for (const c of [t, fixQuotes(t)]) {
        try { const o = JSON.parse(c); if (ok(o)) { found.push(o); return true; } } catch (e) { /* 다음 방법 */ }
        const r = repairJSON(c);
        if (r && r !== c) { try { const o = JSON.parse(r); if (ok(o)) { found.push(o); return true; } } catch (e) { /* noop */ } }
      }
      return false;
    };
    const fence = /```(?:json)?\s*([\s\S]*?)```/gi; let m;
    while ((m = fence.exec(raw))) tryParse(m[1]);
    if (found.length) return found;
    let i = 0;
    while ((i = raw.indexOf('{', i)) >= 0) {
      let depth = 0; let inStr = false; let esc = false; let end = -1;
      for (let j = i; j < raw.length; j++) {
        const ch = raw[j];
        if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
        if (ch === '"') inStr = true; else if (ch === '{') depth++; else if (ch === '}') { depth--; if (depth === 0) { end = j; break; } }
      }
      if (end < 0) { tryParse(raw.slice(i)); break; }
      if (tryParse(raw.slice(i, end + 1))) i = end + 1; else i++;
    }
    if (!found.length) { const a = raw.indexOf('{'); const b = raw.lastIndexOf('}'); if (a >= 0) tryParse(raw.slice(a, b > a ? b + 1 : undefined)); }
    return found;
  }

  /* 들어온 값만 덮어씁니다. 모양이 조금 달라도 받아 줍니다. */
  function applyJSON(cur, o) {
    const d = JSON.parse(JSON.stringify(cur)); const got = new Set();
    const setObj = (key, fields) => {
      if (!o[key] || typeof o[key] !== 'object') return;
      fields.forEach((f) => { if (o[key][f] != null) d[key][f] = str(o[key][f]); });
      got.add(key);
    };
    setObj('pair', ['pc', 'npc', 'word', 'wordWhy']);
    if (Array.isArray(o.temp)) {
      d.temp = d.temp.map((base, i) => {
        const x = o.temp[i] || {}; const v = parseInt(x.value, 10);
        return { q: val(x.q) || base.q, value: Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : base.value, event: x.event != null ? str(x.event) : base.event };
      });
      got.add('temp');
    }
    if (o.quotes) ['pc', 'npc'].forEach((w) => { const q = o.quotes[w]; if (q) { d.quotes[w] = { line: str(typeof q === 'string' ? q : q.line), when: str(q.when) }; got.add('quotes'); } });
    if (Array.isArray(o.stats)) { d.stats = d.stats.map((base, i) => { const x = o.stats[i]; return x ? { label: str(x.label), value: str(x.value), unit: str(x.unit), note: str(x.note) } : base; }); got.add('stats'); }
    setObj('fight', ['topic', 'date', 'pc', 'npc', 'winner', 'count']);
    setObj('soothe', ['title', 'date', 'before', 'action', 'after']);
    if (o.names && typeof o.names === 'object') {
      const conv = (arr, who) => (Array.isArray(arr) ? arr : []).filter((x) => x && (x.name || typeof x === 'string')).map((x) => (typeof x === 'string' ? { name: x, who, when: '' } : { name: str(x.name), who: who || str(x.who), when: str(x.when) }));
      if (Array.isArray(o.names.pcToNpc) || Array.isArray(o.names.npcToPc)) d.names.steps = [...conv(o.names.pcToNpc, 'PC→NPC'), ...conv(o.names.npcToPc, 'NPC→PC')].slice(0, 6);
      else if (Array.isArray(o.names.steps)) d.names.steps = conv(o.names.steps, '').slice(0, 6);
      /* 부르는 사람이 자기 이름을 호칭으로 적은 칸은 뺍니다(예: NPC가 PC를 부른 호칭에 NPC 이름) */
      const pcN = val((o.pair && o.pair.pc) || d.pair.pc); const npcN = val((o.pair && o.pair.npc) || d.pair.npc);
      const own = (st) => { const nm = val(st.name).replace(/\s/g, ''); const u = val(st.who).toUpperCase().replace(/\s/g, ''); const self = u.startsWith('NPC') ? npcN : u.startsWith('PC') ? pcN : ''; return nm.length >= 2 && self && self.replace(/\s/g, '').includes(nm) && !(u.startsWith('NPC') ? pcN : npcN).replace(/\s/g, '').includes(nm); };
      d.names.steps = d.names.steps.filter((st) => !own(st));
      if (o.names.moment != null) d.names.moment = str(o.names.moment);
      if (o.names.inner != null) d.names.inner = str(o.names.inner);
      if (o.names.innerWho != null) d.names.innerWho = str(o.names.innerWho);
      got.add('names');
    }
    setObj('impression', ['pcFirst', 'pcNow', 'npcFirst', 'npcNow']);
    setObj('title', ['pc', 'pcWhy', 'npc', 'npcWhy']);
    setObj('rx', ['line', 'dose', 'trailer']);
    return { d, got };
  }

  /* ---------------------------------------------------------
     상태
     --------------------------------------------------------- */
  const blankState = () => ({ keyColor: DEFAULT_KEY, pcColor: PALETTE[0], npcColor: PALETTE[1], data: blankData() });
  let state = blankState();
  /* 새로 들어오면 항상 빈 상태에서 시작합니다. 예전 버전이 남긴 기록도 지웁니다. */
  try { localStorage.removeItem(STORE_KEY); localStorage.removeItem('pair-recap:v1'); } catch (e) { /* noop */ }
  const names = () => ({ pc: val(state.data.pair.pc) || 'PC', npc: val(state.data.pair.npc) || 'NPC' });
  const whoName = (w) => { const n = names(); const s = val(w).toUpperCase(); if (s.startsWith('NPC')) return n.npc; if (s.startsWith('PC')) return n.pc; return val(w); };

  function applyColors() {
    const st = document.documentElement.style;
    st.setProperty('--a', state.pcColor); st.setProperty('--b', state.npcColor);
    st.setProperty('--key', state.keyColor); st.setProperty('--key-soft', mix(state.keyColor, '#ffffff', 0.45));
    st.setProperty('--on-key', onKey(state.keyColor));
  }

  /* ---------------------------------------------------------
     화면 전환
     --------------------------------------------------------- */
  /* 예시를 보는 동안에는 내 기록을 잠시 비켜 두었다가, 리캡 화면을 떠나면 그대로 되돌립니다 */
  let sampleBackup = null;
  function show(id) {
    if (id !== 'deck' && sampleBackup) { state.data = sampleBackup; sampleBackup = null; renderProgress(); }
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    if (id !== 'deck') cancelAnimationFrame(deck.raf);
    if (id === 'intro') startIntro(); else stopIntro();
    window.scrollTo(0, 0);
  }

  /* ---------------------------------------------------------
     만들기 화면 — 프롬프트 복사 · 답변 붙여넣기 · 색
     --------------------------------------------------------- */
  function buildMake() {
    const list = $('#prompt-steps'); list.textContent = '';
    PROMPTS.forEach((p, i) => {
      const n = p.x.length;
      list.append(h('li', { class: 'pstep' },
        h('span', { class: 'pstep-no', text: `${i + 1}/${PROMPTS.length}` }),
        h('span', { class: 'pstep-t' }, h('b', { text: p.t }), h('small', { class: n > CHAT_LIMIT ? 'over' : '', text: `${n.toLocaleString()}자` })),
        h('button', { type: 'button', class: 'btn ghost small', text: '복사', onclick: async (e) => {
          if (await copyText(p.x)) { copied.add(i); markSteps(); toast(`${i + 1}/${PROMPTS.length} 복사했어요. 답변이 오면 복사해서 ‘클립보드에서 바로 넣기’`); }
          else toast('복사하지 못했어요. 다시 눌러 주세요');
        } })));
    });
    [['keyColor', ACCENTS], ['pcColor', PALETTE], ['npcColor', PALETTE]].forEach(([prop, pal]) => {
      const row = $(`#sw-${prop}`); row.textContent = '';
      const code = h('span', { text: '직접' });
      const input = h('input', { type: 'color', 'aria-label': '직접 고르기', oninput: (e) => { state[prop] = e.target.value; sync(); } });
      const pick = h('label', { class: 'sw-pick' }, h('i'), code, input);
      const sync = () => {
        const cur = state[prop].toLowerCase(); let hit = false;
        $$('.sw', row).forEach((b) => { const on = b.dataset.c.toLowerCase() === cur; b.classList.toggle('on', on); hit = hit || on; });
        pick.classList.toggle('on', !hit); pick.style.setProperty('--c', cur); code.textContent = hit ? '직접' : cur.toUpperCase();
        input.value = cur; applyColors(); repaintIntro();
      };
      pal.forEach((c) => row.append(h('button', { type: 'button', class: 'sw', 'data-c': c, style: `background:${c}`, 'aria-label': `색상 ${c}`, onclick: () => { state[prop] = c; sync(); } })));
      row.append(pick); sync();
    });
    renderProgress();
  }

  function renderProgress(preview) {
    const d = state.data; const el = $('#progress'); el.textContent = '';
    PARTS.forEach((p) => {
      const done = p.has(d); const incoming = preview && preview.has(p.k);
      el.append(h('li', { class: [done ? 'done' : '', incoming ? 'incoming' : ''].join(' ').trim() }, h('i'), h('span', { text: p.label })));
    });
    const n = PARTS.filter((p) => p.has(d)).length;
    $('#progress-count').textContent = `${n} / ${PARTS.length}`;
    $('#btn-view').disabled = n === 0;
    const pn = names(); $('#lab-pc').textContent = pn.pc; $('#lab-npc').textContent = pn.npc;
    markSteps();
  }

  function onPaste() {
    const raw = $('#paste').value;
    if (!raw.trim()) { $('#btn-apply').disabled = true; renderProgress(); return; }
    const got = new Set(); extractJSON(raw).forEach((o) => applyJSON(state.data, o).got.forEach((k) => got.add(k)));
    $('#btn-apply').disabled = !got.size; renderProgress(got);
  }
  /* 글에서 JSON을 찾아 바로 반영합니다. 반영한 항목 수를 돌려줍니다. */
  function applyText(raw, quiet) {
    const objs = extractJSON(raw);
    if (!objs.length) { if (!quiet) toast('JSON을 찾지 못했어요. AI 답변의 코드 블록까지 함께 복사해 주세요'); return 0; }
    const got = new Set();
    objs.forEach((o) => { const r = applyJSON(state.data, o); state.data = r.d; r.got.forEach((k) => got.add(k)); });
    if (!got.size) { if (!quiet) toast('반영할 항목이 없어요'); return 0; }
    $('#paste').value = ''; $('#btn-apply').disabled = true; renderProgress();
    const nx = nextStep();
    const tail = nx < 0 ? ' · 전부 채워졌어요. 리캡 보기를 눌러요' : ` · 다음: ${nx + 1}/${PROMPTS.length} ${PROMPTS[nx].t} 복사`;
    toast(`${got.size}개 항목을 채웠어요${tail}`);
    return got.size;
  }
  function applyPaste() { applyText($('#paste').value); }
  async function applyClipboard() {
    let text = '';
    try { text = await navigator.clipboard.readText(); } catch (e) { text = null; }
    if (text == null) { $('#paste').focus(); toast('이 환경에서는 클립보드를 직접 못 읽어요. 칸에 붙여 넣으면 바로 반영돼요'); return; }
    if (!text.trim()) { toast('클립보드가 비어 있어요. AI 답변을 먼저 복사해 주세요'); return; }
    applyText(text);
  }

  /* 프롬프트 단계별로 받아야 할 항목 — 다 채워진 단계는 ✓, 다음 단계는 강조 */
  const STEP_PARTS = [['pair', 'temp', 'quotes', 'stats'], ['fight', 'soothe', 'names', 'impression'], ['title', 'rx']];
  const stepDone = (i) => STEP_PARTS[i].every((k) => PARTS.find((p) => p.k === k).has(state.data));
  const nextStep = () => PROMPTS.findIndex((_, i) => !stepDone(i));
  const copied = new Set();
  function markSteps() {
    const nx = nextStep();
    $$('#prompt-steps .pstep').forEach((li, i) => { li.classList.toggle('done', stepDone(i)); li.classList.toggle('next', i === nx); });
  }

  /* ---------------------------------------------------------
     리캡 — 모든 장은 1080×1920 캔버스에 직접 그립니다.
     화면의 리캡도 같은 함수로 그리므로 저장 이미지와 똑같습니다.
     --------------------------------------------------------- */
  const PW = 1080; const PH = 1920;
  const F_SANS = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
  const F_PX = '"Galmuri11", ' + F_SANS;
  const F_MONO = '"GalmuriMono11", "Galmuri11", ' + F_SANS;
  const BG = '#08090c';
  const MUTED = 'rgba(236,240,230,.74)'; const DIM = 'rgba(214,222,206,.45)';
  const HEART_D = 'M1 0h2v1h1V0h2v1h1v2h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-2h1z';
  const ANIM_END = 3.2;

  /* 데이터가 있는 장만 넣습니다 */
  const PAGE_DEFS = [
    { k: 'cover', name: '표지', has: () => true },
    { k: 'word', name: '올해를 한 단어로', has: (d) => !!val(d.pair.word) },
    { k: 'temp', name: '관계 온도', has: (d) => d.temp.some((x) => val(x.event) || x.value !== '') },
    { k: 'quotes', name: '올해의 대사', has: (d) => !!(val(d.quotes.pc.line) || val(d.quotes.npc.line)) },
    { k: 'stats', name: '숫자로 본 올해', has: (d) => d.stats.some((x) => val(x.label)) },
    { k: 'fight', name: '가장 많이 싸운 주제', has: (d) => !!val(d.fight.topic) },
    { k: 'soothe', name: '가장 잘 달랜 순간', has: (d) => !!(val(d.soothe.title) || val(d.soothe.action)) },
    { k: 'names', name: '호칭 변천사', has: (d) => d.names.steps.some((x) => val(x.name)) },
    { k: 'impression', name: '첫인상과 지금', has: (d) => !!(val(d.impression.pcFirst) || val(d.impression.pcNow) || val(d.impression.npcFirst) || val(d.impression.npcNow)) },
    { k: 'title', name: '올해의 칭호', has: (d) => !!(val(d.title.pc) || val(d.title.npc)) },
    { k: 'rx', name: '한 줄 처방', has: (d) => !!val(d.rx.line) },
  ];
  const pages = () => PAGE_DEFS.filter((p) => p.has(state.data));

  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const backOut = (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
  const rgb = (hex) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); const v = m ? parseInt(m[1], 16) : 0x888888; return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
  const rgba = (hex, a) => { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; };
  const mix = (h1, h2, r) => { const a = rgb(h1); const b = rgb(h2); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * r).toString(16).padStart(2, '0')).join(''); };
  const soft = (c) => mix(c, '#ffffff', 0.35);
  const lum = (hex) => { const [r, g, b] = rgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const onKey = (c) => (lum(c) > 0.3 ? '#06140e' : '#ffffff');

  function wrapLines(ctx, text, maxW) {
    const out = [];
    String(text).split('\n').forEach((para) => {
      let line = '';
      for (const ch of para) {
        if (ctx.measureText(line + ch).width > maxW && line) {
          const sp = line.lastIndexOf(' ');
          if (ch !== ' ' && sp > line.length * 0.45) { out.push(line.slice(0, sp)); line = line.slice(sp + 1) + ch; }
          else { out.push(line.trimEnd()); line = ch === ' ' ? '' : ch; }
        } else line += ch;
      }
      out.push(line);
    });
    return out;
  }
  /* 모서리를 두 계단으로 깎은 픽셀 사각형 */
  function prect(ctx, x, y, w, hh, s) {
    const p = [[2, 0], [-2, 0], [-2, 1], [-1, 1], [-1, 2], [0, 2], [0, -2], [-1, -2], [-1, -1], [-2, -1], [-2, 0], [2, 0], [2, -1], [1, -1], [1, -2], [0, -2], [0, 2], [1, 2], [1, 1], [2, 1]];
    ctx.beginPath();
    p.forEach(([dx, dy], i) => {
      const px = i >= 1 && i <= 10 ? x + w + dx * s : x + dx * s;
      const py = i >= 6 && i <= 15 ? y + hh + dy * s : y + dy * s;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    });
    ctx.closePath();
  }

  const LAYERS = new Map();
  function layerCache(id, paint) {
    let cv = LAYERS.get(id);
    if (!cv) {
      if (LAYERS.size > 8) LAYERS.delete(LAYERS.keys().next().value);
      cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; paint(cv.getContext('2d')); LAYERS.set(id, cv);
    }
    return cv;
  }

  /* 단어를 픽셀 글꼴 원래 크기로 찍어 켜진 픽셀 좌표를 돌려줍니다(글꼴이 다 불러와진 뒤 결과만 저장) */
  const DOTS = new Map();
  function dotMap(str) {
    const ready = document.fonts && document.fonts.check('700 12px "Galmuri11"');
    const k = str + '|' + ready; if (DOTS.has(k)) return DOTS.get(k);
    const c = document.createElement('canvas'); c.width = Math.max(16, [...str].length * 14 + 8); c.height = 18;
    const x = c.getContext('2d', { willReadFrequently: true }); x.font = '700 12px "Galmuri11"'; x.textBaseline = 'top'; x.fillStyle = '#fff'; x.fillText(str, 2, 2);
    const d = x.getImageData(0, 0, c.width, c.height).data; const on = [];
    let minC = 1e9, maxC = -1, minR = 1e9, maxR = -1;
    for (let r = 0; r < c.height; r++) for (let q = 0; q < c.width; q++) if (d[(r * c.width + q) * 4 + 3] > 127) { on.push([q, r]); minC = Math.min(minC, q); maxC = Math.max(maxC, q); minR = Math.min(minR, r); maxR = Math.max(maxR, r); }
    const res = on.length ? { w: maxC - minC + 1, h: maxR - minR + 1, on: on.map(([q, r]) => [q - minC, r - minR]) } : { w: 1, h: 1, on: [] };
    if (ready) DOTS.set(k, res);
    return res;
  }

  /* key: 장 종류, t: 장이 열린 뒤 흐른 시간(초, null이면 완성 상태), pos/total: 쪽 번호 */
  function paintPage(ctx, key, t, pos, total) {
    const D = state.data; const n = names();
    const A = state.pcColor; const B = state.npcColor;
    const KEY = state.keyColor; const KEY_SOFT = mix(KEY, '#ffffff', 0.45);
    const W = PW; const H = PH; const M = 96; const maxW = W - M * 2;
    const E = (delay, dur = 0.5) => (t == null ? 1 : easeOut(clamp01((t - delay) / dur)));

    const font = (w, s, f = F_PX) => { ctx.font = `${w} ${s}px ${f}`; };
    const txt = (s, x, y, color, align) => { ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.fillText(s, x, y); };
    const layer = (e, fn, dx = 0, dy = 20) => { if (e <= 0.002) return; ctx.save(); ctx.globalAlpha *= e; ctx.translate((1 - e) * dx, (1 - e) * dy); fn(); ctx.restore(); };
    const pop = (e, cx, cy, fn, from = 0.3) => { if (e <= 0.002) return; const s = from + (1 - from) * backOut(e); ctx.save(); ctx.globalAlpha *= Math.min(1, e * 1.6); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
    const ellipsize = (line, mw) => { if (ctx.measureText(line).width <= mw) return line; let s = line; while (s.length > 1 && ctx.measureText(s + '…').width > mw) s = s.slice(0, -1); return s.trimEnd() + '…'; };
    const lines = (s, mw, maxLines) => { const ls = wrapLines(ctx, s, mw); if (ls.length <= maxLines) return ls; const cut = ls.slice(0, maxLines); cut[maxLines - 1] = ellipsize(cut[maxLines - 1] + '…', mw); return cut; };
    const fit = (s, mw, maxLines, sizes, w, f = F_PX) => {
      /* 마지막 줄에 한두 글자만 남지 않는 크기를 먼저 고릅니다 */
      const ok = (ls) => ls.length === 1 || ls[ls.length - 1].replace(/\s/g, '').length >= 3;
      for (const sz of sizes) { font(w, sz, f); const ls = wrapLines(ctx, s, mw); if (ls.length <= maxLines && ok(ls)) return { size: sz, lines: ls }; }
      for (const sz of sizes) { font(w, sz, f); const ls = wrapLines(ctx, s, mw); if (ls.length <= maxLines) return { size: sz, lines: ls }; }
      const sz = sizes[sizes.length - 1]; font(w, sz, f); return { size: sz, lines: lines(s, mw, maxLines) };
    };
    const spaced = (px, fn) => { const ok = 'letterSpacing' in ctx; if (ok) ctx.letterSpacing = px + 'px'; fn(); if (ok) ctx.letterSpacing = '0px'; };
    const eyebrow = (s, x, y, align = 'left', color = KEY, size = 22) => { font(400, size, F_MONO); spaced(4, () => txt(s, x + (align === 'center' ? 2 : 0), y, color, align)); };
    /* 두 겹 글자: 강조색과 그 어두운 색이 살짝 어긋나 겹칩니다 */
    const duo = (s, x, y, size, align = 'left', gap = size / 40, e = 1) => {
      font(700, size); const g = gap * (1 + (1 - e) * 4);
      txt(s, x - g, y - g, KEY, align); txt(s, x + g, y + g, mix(KEY, BG, 0.55), align); txt(s, x, y, '#f6f7f2', align);
    };
    /* 지금 글꼴 기준으로 글자 몸통의 세로 가운데에 맞춘 네모 (y = 글자 기준선) */
    const dot = (x, y, c, s = 14) => { const m = ctx.measureText('가'); const mid = y - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; ctx.fillStyle = c; ctx.fillRect(x, Math.round(mid - s / 2), s, s); };
    const rule = (x, y, w, a = 0.14) => { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(x, y, w, 2); };
    const para = (s, x, y, mw, size, color, maxLines, lh = size * 1.5, w = 400) => { font(w, size); const ls = lines(s, mw, maxLines); ls.forEach((l, i) => txt(l, x, y + i * lh, color)); return ls.length * lh; };
    const paraH = (s, mw, size, maxLines, lh = size * 1.5, w = 400) => { if (!val(s)) return 0; font(w, size); return lines(s, mw, maxLines).length * lh; };
    /* 가운데 정렬 문단: 마지막 줄에 한두 글자만 남지 않게 폭을 조금씩 줄여 봅니다 */
    const centerLines = (s, size, maxLines) => { font(400, size); let best = lines(s, maxW, maxLines); for (let mw = maxW; mw > maxW * 0.7 && best.length > 1 && best[best.length - 1].replace(/\s/g, '').length < 4; mw -= 20) { const ls = wrapLines(ctx, s, mw); if (ls.length > maxLines) break; best = ls; } return best; };
    const centerPara = (s, size, lh, maxLines, delay) => { if (!val(s)) return { hh: 0, gap: 0, draw: () => {} }; const ls = centerLines(val(s), size, maxLines); return { hh: ls.length * lh, gap: 80, draw: (y) => layer(E(delay), () => { font(400, size); ls.forEach((l, i) => txt(l, W / 2, y + size + i * lh, MUTED, 'center')); }) }; };

    /* 배경과 비네트는 한 번 그려 두고 이미지로 붙입니다(매 프레임 그라디언트를 다시 그리지 않게) */
    const bg = (c2) => ctx.drawImage(layerCache(`bg|${KEY}|${c2}`, (c) => {
      c.fillStyle = BG; c.fillRect(0, 0, W, H);
      const blobOn = (x, y, r, color, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(color, a)); g.addColorStop(0.5, rgba(color, a * 0.3)); g.addColorStop(1, rgba(color, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H); };
      blobOn(W * 0.5, -260, 1300, KEY, 0.22); blobOn(W * 0.5, H + 200, 1100, c2, 0.1);
      c.fillStyle = 'rgba(255,255,255,.035)';
      for (let x = 0; x <= W; x += 60) c.fillRect(x, 0, 1, H);
      for (let y = 0; y <= H; y += 60) c.fillRect(0, y, W, 1);
    }), 0, 0, W, H);
    const vignette = () => ctx.drawImage(layerCache('vig', (c) => {
      const g = c.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.45, H * 0.9); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.4)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }), 0, 0, W, H);
    const topline = () => {
      eyebrow(`LOVE RECAP ${YEAR}`, M, 128, 'left', MUTED);
    };
    /* 장 제목: 영문 눈썹 + 한글 제목 */
    const head = (en, ko) => layer(E(0.05), () => { eyebrow(en, M, 236); font(700, 64); txt(ko, M, 316, '#ffffff'); });
    const box = (x, y, w, hh, label, c, o = {}) => {
      prect(ctx, x, y, w, hh, 4); ctx.fillStyle = o.fill || 'rgba(255,255,255,.035)'; ctx.fill();
      ctx.save(); if (o.dashed) ctx.setLineDash([10, 8]); ctx.lineWidth = 2; ctx.strokeStyle = c; prect(ctx, x, y, w, hh, 4); ctx.stroke(); ctx.restore();
      if (label) eyebrow(label, x + 36, y + 50, 'left', c, 20);
    };
    /* 블록을 먼저 재고 세로 가운데에 놓습니다. 넘치면 통째로 줄입니다. */
    const stack = (blocks, top = 380, bottom = H - 170) => {
      blocks = blocks.filter((b) => b.hh > 0);
      const tot = blocks.reduce((s, b, i) => s + b.hh + (i ? b.gap : 0), 0); const avail = bottom - top;
      const k = tot > avail ? avail / tot : 1;
      ctx.save(); if (k < 1) { ctx.translate(W / 2, top); ctx.scale(k, k); ctx.translate(-W / 2, -top); }
      let y = top + Math.max(0, (avail - tot) / 2);
      blocks.forEach((b, i) => { if (i) y += b.gap; b.draw(y); y += b.hh; });
      ctx.restore();
    };
    const nameTag = (who, x, y, mw = maxW) => {
      const c = who === 'pc' ? A : B; const nm = who === 'pc' ? n.pc : n.npc;
      font(700, 26); dot(x, y, c); txt(ellipsize(nm, mw - 26), x + 26, y, soft(c));
    };
    /* 큰 제목 + DATE 줄 */
    const headline = (s, date, sizes, maxLines = 3) => {
      const f = fit(s, maxW, maxLines, sizes, 700); const lh = Math.round(f.size * 1.3);
      return { hh: f.lines.length * lh + (val(date) ? 64 : 0), gap: 0, draw: (y) => {
        f.lines.forEach((l, i) => layer(E(0.25 + i * 0.12), () => { font(700, f.size); txt(l, M, y + (i + 0.82) * lh, '#ffffff'); }));
        if (val(date)) layer(E(0.6), () => { const yy = y + f.lines.length * lh + 50; eyebrow('DATE', M, yy, 'left', KEY, 20); font(400, 28); txt(ellipsize(val(date), maxW - 110), M + 100, yy, MUTED); });
      } };
    };

    ctx.save();
    ctx.clearRect(0, 0, W, H); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();

    /* ---------- 표지 ---------- */
    if (key === 'cover') {
      bg(B); topline();
      layer(E(0.1, 0.9), () => {
        let s = 320; font(700, s); while (ctx.measureText(String(YEAR)).width > W - M * 2 && s > 160) { s -= 10; font(700, s); }
        duo(String(YEAR), M - 6, 640, s, 'left', s / 40, E(0.1, 1.2));
      });
      layer(E(0.35), () => { font(700, 92); spaced(6, () => txt('LOVE RECAP', M, 770, '#ffffff')); });
      layer(E(0.5), () => { font(400, 38); txt('두 사람의 연애 결산', M, 850, MUTED); });
      layer(E(0.65), () => {
        let fs = 44; const fixed = 36 + 26 + 50 + 36; font(700, fs);
        while (ctx.measureText(n.pc + n.npc).width + fixed > maxW && fs > 30) { fs -= 2; font(700, fs); }
        const half = (maxW - fixed) / 2; const pcT = ellipsize(n.pc, ctx.measureText(n.npc).width < half ? maxW - fixed - ctx.measureText(n.npc).width : half);
        const npcT = ellipsize(n.npc, maxW - fixed - ctx.measureText(pcT).width);
        let x = M; dot(x, 980, A, 20); x += 36; txt(pcT, x, 980, '#ffffff'); x += ctx.measureText(pcT).width + 26;
        font(400, 38); txt('×', x, 978, DIM); x += 50; font(700, fs); dot(x, 980, B, 20); x += 36; txt(npcT, x, 980, '#ffffff');
      });
      const list = pages().slice(1); const ly = 1180; const rh = Math.min(64, 560 / Math.max(1, list.length));
      if (list.length) layer(E(0.9), () => { eyebrow('CONTENTS', M, ly - 40); rule(M, ly - 16, maxW, 0.22); }, 0, 0);
      list.forEach((p, i) => layer(E(1.0 + i * 0.06), () => {
        const y = ly + 40 + i * rh; font(400, 24, F_MONO); txt(String(i + 2).padStart(2, '0'), M, y, KEY);
        font(400, 32); txt(p.name, M + 80, y + 2, '#ffffff'); rule(M, y + 22, maxW, 0.08);
      }, 0, 10));
    }

    /* ---------- 올해를 한 단어로: 전광판 도트로 켜지는 단어 ---------- */
    else if (key === 'word') {
      bg(KEY); topline(); head('ONE WORD', '올해를 한 단어로');
      const word = val(D.pair.word); const why = val(D.pair.wordWhy);
      /* 픽셀 글꼴을 원래 크기(12px)로 찍어 한 픽셀 = 도트 하나로 옮깁니다. 5자 이상이면 두 줄로. */
      const chars = [...word]; const per = chars.length > 4 ? Math.ceil(chars.length / 2) : chars.length;
      const rowsTxt = []; for (let i = 0; i < chars.length; i += per) rowsTxt.push(chars.slice(i, i + per).join(''));
      const maps = rowsTxt.map(dotMap);
      const padC = 2; const gapR = 3;
      const colsN = Math.max(...maps.map((m) => m.w)) + padC * 2;
      const rowsN = maps.reduce((a, m) => a + m.h, 0) + gapR * (maps.length - 1) + padC * 2;
      const cell = Math.min(30, Math.floor(maxW / colsN)); const bw = cell * colsN; const bh = cell * rowsN;
      const bx = Math.round((W - bw) / 2); const dotS = Math.max(4, Math.round(cell * 0.8));
      const lit = []; let ry = padC;
      maps.forEach((m) => { const ox = Math.floor((colsN - m.w) / 2); m.on.forEach(([c, r]) => lit.push([ox + c, ry + r])); ry += m.h + gapR; });
      const litSet = new Set(lit.map(([c, r]) => c + ',' + r));
      const rnd = (c, r) => { const v = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453; return v - Math.floor(v); };
      const defLs = why ? (font(400, 40), lines(why, maxW - 90, 4)) : [];
      const meta = `명사  ·  ${n.pc} × ${n.npc}  ·  ${YEAR}`;
      stack([
        { hh: 46, gap: 0, draw: (y) => layer(E(0.15), () => {
          eyebrow(`WORD OF ${YEAR}`, M, y + 20, 'left', KEY, 22); eyebrow('NO.01', W - M, y + 20, 'right', DIM, 22);
          rule(M, y + 44, maxW, 0.2);
        }, 0, 0) },
        /* 전광판: 꺼진 도트 판 위로 글자 도트가 왼쪽부터 흰빛으로 켜졌다가 강조색으로 가라앉고, 마지막에 빛줄기가 한 번 훑고 지나갑니다 */
        { hh: bh, gap: 62, draw: (y) => {
          const e0 = E(0.15, 0.5);
          /* 켜진 판 뒤로 번지는 은은한 빛 */
          const gl = ctx.createRadialGradient(W / 2, y + bh / 2, 0, W / 2, y + bh / 2, bw * 0.7);
          gl.addColorStop(0, rgba(KEY, 0.16 * E(1.0, 1.0))); gl.addColorStop(1, rgba(KEY, 0));
          ctx.fillStyle = gl; ctx.fillRect(0, y - bw * 0.7 + bh / 2, W, bw * 1.4);
          ctx.save(); ctx.globalAlpha = e0;
          prect(ctx, bx - 14, y - 14, bw + 28, bh + 28, 4); ctx.fillStyle = 'rgba(255,255,255,.025)'; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.06)';
          const o = (cell - dotS) / 2;
          for (let c = 0; c < colsN; c++) for (let r = 0; r < rowsN; r++) if (!litSet.has(c + ',' + r)) ctx.fillRect(bx + c * cell + o, y + r * cell + o, dotS, dotS);
          ctx.restore();
          const scan = t == null ? -1 : (t - 1.9) / 0.9;
          const glow = rgba(KEY, 0.22);
          lit.forEach(([c, r]) => {
            const d = 0.35 + (c / colsN) * 0.9 + rnd(c, r) * 0.18; const e = E(d, 0.16);
            if (e <= 0.002) return;
            const flash = t == null ? 0 : clamp01(1 - (t - d - 0.16) / 0.35);
            const near = scan >= 0 && scan <= 1.2 ? Math.max(0, 1 - Math.abs(c / colsN - scan) * 8) : 0;
            const x = bx + c * cell; const yy = y + r * cell;
            ctx.fillStyle = glow; ctx.fillRect(x - 2, yy - 2, cell + 4, cell + 4);
            ctx.fillStyle = mix(KEY, '#ffffff', Math.max(flash, near * 0.7));
            const sz = Math.round(dotS * (0.4 + 0.6 * e)); const oo = (cell - sz) / 2;
            ctx.fillRect(x + oo, yy + oo, sz, sz);
          });
        } },
        { hh: 22, gap: 72, draw: (y) => layer(E(1.3), () => { font(400, 26, F_MONO); txt(ellipsize(meta, maxW), M, y + 21, MUTED); }, 0, 10) },
        { hh: defLs.length ? 40 + (defLs.length - 1) * 62 : 0, gap: 48, draw: (y) => layer(E(1.5), () => {
          ctx.fillStyle = KEY; ctx.fillRect(M, y - 6, 52, 52); font(700, 30, F_MONO); txt('1', M + 26, y + 31, onKey(KEY), 'center');
          font(400, 40); defLs.forEach((l, i) => txt(l, M + 90, y + 34 + i * 62, '#ffffff'));
        }, 0, 16) },
      ]);
    }

    /* ---------- 관계 온도 ---------- */
    else if (key === 'temp') {
      bg(B); topline(); head('TEMPERATURE', '관계 온도');
      const pts = D.temp; const cx0 = M + 40; const cx1 = W - M - 40; const top = 500; const bot = 900;
      const px = (i) => cx0 + ((cx1 - cx0) * i) / (pts.length - 1);
      const py = (v) => bot - ((bot - top) * (Number(v) || 0)) / 100;
      const pc = (i) => mix(A, B, i / (pts.length - 1));
      layer(E(0.2), () => {
        [0, 50, 100].forEach((v) => { ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(M, py(v), maxW, 2); });
        pts.forEach((p, i) => eyebrow(val(p.q) || `${i + 1}분기`, px(i), bot + 54, 'center', MUTED, 20));
      }, 0, 0);
      const e = E(0.5, 1.4);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, cx0 + (cx1 - cx0) * e, H); ctx.clip();
      const g = ctx.createLinearGradient(cx0, 0, cx1, 0); g.addColorStop(0, A); g.addColorStop(1, B);
      ctx.strokeStyle = g; ctx.lineWidth = 8; ctx.lineJoin = 'miter'; ctx.beginPath();
      pts.forEach((p, i) => { if (i) ctx.lineTo(px(i), py(p.value)); else ctx.moveTo(px(i), py(p.value)); }); ctx.stroke();
      ctx.restore();
      pts.forEach((p, i) => pop(E(0.6 + i * 0.32, 0.4), px(i), py(p.value), () => {
        const x = px(i); const y = py(p.value);
        ctx.fillStyle = BG; ctx.fillRect(x - 17, y - 17, 34, 34); ctx.fillStyle = pc(i); ctx.fillRect(x - 11, y - 11, 22, 22);
        font(700, 44); txt(p.value === '' ? '–' : `${p.value}°`, x, y - 36, '#ffffff', 'center');
      }));
      /* 줄마다 위아래 선 사이 정가운데에 놓습니다 */
      const ry = 1040; const rh = (H - 200 - ry) / pts.length;
      pts.forEach((p, i) => layer(E(1.5 + i * 0.12), () => {
        const y = ry + i * rh; rule(M, y, maxW, 0.12); if (i === pts.length - 1) rule(M, y + rh, maxW, 0.12);
        font(400, 32); const ls = lines(val(p.event) || '—', maxW - 180, 2); const th = 24 + (ls.length - 1) * 46;
        const top = y + (rh - th) / 2; const base = top + 24;
        font(400, 20, F_MONO); dot(M, base, pc(i), 16);
        eyebrow(val(p.q) || `${i + 1}분기`, M + 32, base, 'left', soft(pc(i)), 20);
        font(400, 32); ls.forEach((l, j) => txt(l, M + 180, base + 2 + j * 46, val(p.event) ? '#ffffff' : DIM));
      }));
    }

    /* ---------- 올해의 대사 ---------- */
    else if (key === 'quotes') {
      bg(A); topline(); head('QUOTE OF THE YEAR', '올해의 대사');
      const blocks = [];
      ['pc', 'npc'].forEach((w, k) => {
        const q = D.quotes[w]; if (!val(q.line)) return; const c = w === 'pc' ? A : B;
        const f = fit(`“${val(q.line)}”`, maxW - 40, 4, [68, 62, 56, 50, 44], 700); const lh = Math.round(f.size * 1.36);
        const qh = 64 + f.lines.length * lh + (val(q.when) ? 64 : 0);
        blocks.push({ hh: qh, gap: blocks.length ? 120 : 0, draw: (y) => layer(E(0.3 + k * 0.6, 0.6), () => {
          nameTag(w, M, y + 26);
          ctx.fillStyle = c; ctx.fillRect(M, y + 64, 6, f.lines.length * lh);
          font(700, f.size); f.lines.forEach((l, i) => txt(l, M + 40, y + 64 + (i + 0.78) * lh, '#ffffff'));
          if (val(q.when)) eyebrow(`— ${val(q.when)}`, M + 40, y + qh - 6, 'left', DIM, 22);
        }) });
      });
      stack(blocks);
    }

    /* ---------- 숫자로 본 올해 ---------- */
    else if (key === 'stats') {
      bg(B); topline(); head('BY THE NUMBERS', '숫자로 본 올해');
      const items = D.stats.filter((x) => val(x.label)).slice(0, 4);
      const gap = 24; const cw = (maxW - gap) / 2; const rows = Math.ceil(items.length / 2);
      const ch = Math.min(600, (H - 170 - 420 - gap * (rows - 1)) / rows); const top = 420 + (H - 170 - 420 - rows * ch - gap * (rows - 1)) / 2;
      items.forEach((s, i) => {
        const x = M + (i % 2) * (cw + gap); const y = top + Math.floor(i / 2) * (ch + gap); const c = [A, B, B, A][i];
        layer(E(0.3 + i * 0.15), () => {
          box(x, y, cw, ch, String(i + 1).padStart(2, '0'), 'rgba(255,255,255,.2)');
          const num = val(s.value) || '?'; const target = parseFloat(num.replace(/,/g, ''));
          const shown = /^\d[\d,]*$/.test(num) ? Math.round(target * E(0.4 + i * 0.15, 1.0)).toLocaleString() : num;
          font(700, 40); const unit = ellipsize(val(s.unit), (cw - 72) * 0.4); const uw = ctx.measureText(unit).width;
          let sz = 150; font(700, sz); while (ctx.measureText(shown).width > cw - 72 - uw - 10 && sz > 36) { sz -= 6; font(700, sz); }
          const by = y + 110 + sz * 0.9;
          txt(shown, x + 36, by, soft(c)); const nw = ctx.measureText(shown).width;
          font(700, 40); txt(unit, x + 46 + nw, by, MUTED);
          font(700, 32); const ls = lines(val(s.label), cw - 72, 2); ls.forEach((l, j) => txt(l, x + 36, by + 90 + j * 44, '#ffffff'));
          para(val(s.note), x + 36, by + 90 + ls.length * 44 + 30, cw - 72, 25, MUTED, 3, 36);
        });
      });
    }

    /* ---------- 가장 많이 싸운 주제 ---------- */
    else if (key === 'fight') {
      bg(A); topline(); head('SCENE · FIGHT', '가장 많이 싸운 주제');
      const F = D.fight; const cw = (maxW - 30) / 2;
      const sideH = Math.max(paraH(F.pc || '—', cw - 72, 30, 6, 44), paraH(F.npc || '—', cw - 72, 30, 6, 44));
      const vsH = 124 + sideH + 30;
      const blocks = [
        headline(val(F.topic), F.date, [80, 72, 64, 56]),
        { hh: vsH, gap: 70, draw: (y) => {
          [['pc', A, M], ['npc', B, M + cw + 30]].forEach(([w, c, x], k) => layer(E(0.9 + k * 0.3), () => {
            box(x, y, cw, vsH, '', c); nameTag(w, x + 36, y + 64, cw - 72);
            para(val(F[w]) || '—', x + 36, y + 124, cw - 72, 30, '#ffffff', 6, 44);
          }, k ? 30 : -30, 0));
          pop(E(1.5, 0.4), W / 2, y + vsH / 2, () => { ctx.fillStyle = BG; ctx.fillRect(W / 2 - 50, y + vsH / 2 - 38, 100, 76); font(700, 52); txt('VS', W / 2, y + vsH / 2 + 18, KEY, 'center'); });
        } },
      ];
      if (val(F.winner) || val(F.count)) blocks.push({ hh: 64, gap: 60, draw: (y) => layer(E(1.9), () => {
        rule(M, y, maxW, 0.14); let x = M;
        if (val(F.winner)) { const wn = /^무/.test(val(F.winner)) ? '무승부' : whoName(F.winner); eyebrow('WINNER', x, y + 58, 'left', KEY, 20); font(700, 32); txt(ellipsize(wn, W / 2 - M - 150), x + 130, y + 60, '#ffffff'); x = W / 2 + 10; }
        if (val(F.count)) { eyebrow('빈도', x, y + 58, 'left', KEY, 20); font(400, 30); txt(ellipsize(val(F.count), W - M - x - 90), x + 84, y + 60, MUTED); }
      }) });
      stack(blocks);
    }

    /* ---------- 가장 잘 달랜 순간 ---------- */
    else if (key === 'soothe') {
      bg(B); topline(); head('SCENE · SOOTHE', '가장 잘 달랜 순간');
      const S = D.soothe; const blocks = [];
      if (val(S.title)) blocks.push(headline(val(S.title), S.date, [72, 64, 56, 50]));
      const steps = [['BEFORE', S.before, 'rgba(255,255,255,.22)', MUTED], ['그래서', S.action, KEY, '#ffffff'], ['AFTER', S.after, mix(A, B, 0.5), '#ffffff']].filter((s) => val(s[1]));
      steps.forEach(([lab, v, c, tc], k) => {
        const bh = 80 + paraH(v, maxW - 72, 32, 4, 46) + 26; const more = k < steps.length - 1;
        blocks.push({ hh: bh, gap: blocks.length ? (k ? 56 : 70) : 0, draw: (y) => layer(E(0.8 + k * 0.4), () => {
          box(M, y, maxW, bh, lab, c); para(val(v), M + 36, y + 104, maxW - 72, 32, tc, 4, 46);
          if (more) { ctx.fillStyle = KEY; const ax = W / 2; const ay = y + bh + 12; ctx.fillRect(ax - 3, ay, 6, 16); ctx.beginPath(); ctx.moveTo(ax - 13, ay + 15); ctx.lineTo(ax + 13, ay + 15); ctx.lineTo(ax, ay + 30); ctx.fill(); }
        }) });
      });
      stack(blocks);
    }

    /* ---------- 호칭 변천사 ---------- */
    else if (key === 'names') {
      bg(KEY); topline(); head('SCENE · NAMES', '호칭 변천사');
      const N = D.names; const steps = N.steps.filter((x) => val(x.name)).slice(0, 6);
      /* 부른 방향끼리 묶습니다: "유노 → 데인" 아래에 유노가 데인을 부른 이름들 */
      const dirOf = (w) => { const u = val(w).toUpperCase().replace(/\s/g, ''); return u.startsWith('NPC') ? 'npc' : u.startsWith('PC') ? 'pc' : ''; };
      const groups = []; steps.forEach((st) => { const d = dirOf(st.who) || 'pc'; let g = groups.find((x) => x.d === d); if (!g) groups.push(g = { d, list: [] }); g.list.push(st); });
      const sh = 112; const blocks = []; let k0 = 0;
      groups.forEach((g, gi) => {
        const from = g.d === 'npc' ? n.npc : n.pc; const to = g.d === 'npc' ? n.pc : n.npc; const base = k0; k0 += g.list.length;
        blocks.push({ hh: 70 + g.list.length * sh - 30, gap: gi ? 60 : 0, draw: (y) => {
          layer(E(0.25 + base * 0.2), () => { font(700, 30); const t1 = `${from}  →  ${to}`; txt(ellipsize(t1, maxW - 200), M, y + 30, KEY_SOFT); font(400, 22); txt('부른 이름', M + Math.min(maxW - 200, (font(700, 30), ctx.measureText(t1).width)) + 18, y + 29, DIM); }, 0, 0);
          g.list.forEach((st, i) => layer(E(0.4 + (base + i) * 0.22), () => {
            const yy = y + 70 + i * sh; const last = i === g.list.length - 1;
            if (!last) { ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(M + 11, yy + 30, 4, sh - 30); }
            font(700, last ? 64 : 52); const by = yy + (last ? 50 : 44);
            dot(M, by, last ? KEY : 'rgba(255,255,255,.35)', 26);
            const nm = ellipsize(val(st.name), maxW - 60 - 260); txt(nm, M + 60, by, last ? '#ffffff' : 'rgba(255,255,255,.78)');
            if (val(st.when)) { const nw = ctx.measureText(nm).width; font(400, 22, F_MONO); txt(ellipsize(val(st.when), maxW - 60 - nw - 30), M + 60 + nw + 26, by - 4, DIM); }
          }));
        } });
      });
      if (val(N.moment)) { const mh = 80 + paraH(N.moment, maxW - 72, 32, 3, 46) + 26; blocks.push({ hh: mh, gap: 80, draw: (y) => layer(E(1.6), () => { box(M, y, maxW, mh, '결정적 순간', KEY); para(val(N.moment), M + 36, y + 104, maxW - 72, 32, '#ffffff', 3, 46); }) }); }
      if (val(N.inner)) {
        const who = dirOf(N.innerWho); const lab = who ? `${who === 'npc' ? n.npc : n.pc}의 속마음` : '속마음';
        const ih = 80 + paraH(N.inner, maxW - 72, 32, 3, 46) + 26; blocks.push({ hh: ih, gap: 30, draw: (y) => layer(E(1.9), () => { box(M, y, maxW, ih, lab, KEY_SOFT, { dashed: true }); para(val(N.inner), M + 36, y + 104, maxW - 72, 32, '#ffffff', 3, 46); }) });
      }
      stack(blocks);
    }

    /* ---------- 첫인상과 지금 ---------- */
    else if (key === 'impression') {
      bg(B); topline(); head('BEFORE / NOW', '첫인상과 지금');
      const I = D.impression; const cw = (maxW - 30) / 2; const blocks = [];
      [['pc', I.pcFirst, I.pcNow, `${n.pc}의 눈에 비친 ${n.npc}`], ['npc', I.npcFirst, I.npcNow, `${n.npc}의 눈에 비친 ${n.pc}`]].forEach(([w, a, b, lab], k) => {
        if (!val(a) && !val(b)) return; const c = w === 'pc' ? A : B;
        const ch = 104 + Math.max(paraH(a || '—', cw - 64, 30, 5, 44), paraH(b || '—', cw - 64, 32, 5, 46, 700)) + 30;
        blocks.push({ hh: 56 + ch, gap: blocks.length ? 90 : 0, draw: (y) => layer(E(0.3 + k * 0.6), () => {
          font(700, 28); dot(M, y + 28, c); txt(ellipsize(lab, maxW - 30), M + 26, y + 28, soft(c));
          box(M, y + 56, cw, ch, '처음', 'rgba(255,255,255,.22)'); para(val(a) || '—', M + 32, y + 56 + 104, cw - 64, 30, MUTED, 5, 44);
          box(M + cw + 30, y + 56, cw, ch, '지금', c); para(val(b) || '—', M + cw + 62, y + 56 + 104, cw - 64, 32, '#ffffff', 5, 46, 700);
          ctx.fillStyle = BG; ctx.fillRect(W / 2 - 24, y + 56 + ch / 2 - 22, 48, 44); font(700, 34); txt('→', W / 2, y + 56 + ch / 2 + 12, KEY, 'center');
        }) });
      });
      stack(blocks);
    }

    /* ---------- 올해의 칭호: 한 사람씩 받는 상 ---------- */
    else if (key === 'title') {
      bg(KEY); topline(); head('AWARDS OF THE YEAR', '올해의 칭호');
      const T = D.title; const blocks = [];
      [['pc', T.pc, T.pcWhy, n.pc], ['npc', T.npc, T.npcWhy, n.npc]].forEach(([w, name, why, who]) => {
        if (!val(name)) return; const k = blocks.length; const d0 = 0.2 + k * 1.0;
        const f = fit(val(name), maxW, 3, [104, 96, 88, 80, 72, 64], 700); const lh = Math.round(f.size * 1.18);
        const whyLs = val(why) ? (font(400, 30), lines(val(why), maxW, 3)) : [];
        const hh = 64 + 40 + f.lines.length * lh + (whyLs.length ? 40 + whyLs.length * 46 : 0);
        blocks.push({ hh, gap: k ? 110 : 0, draw: (y) => {
          ctx.fillStyle = KEY; ctx.fillRect(M, y, maxW * E(d0, 0.7), 6);
          layer(E(d0 + 0.2), () => {
            eyebrow(`AWARD NO.0${k + 1}`, M, y + 52); font(700, 30); txt(ellipsize(who, maxW - 340), W - M, y + 54, '#ffffff', 'right');
            const tw = ctx.measureText(ellipsize(who, maxW - 340)).width; eyebrow('TO', W - M - tw - 20, y + 52, 'right', DIM, 20);
          }, 0, 0);
          f.lines.forEach((l, i) => layer(E(d0 + 0.4 + i * 0.14, 0.6), () => {
            font(700, f.size); const by = y + 104 + (i + 0.86) * lh; const last = i === f.lines.length - 1; const m = last && /상$/.test(l);
            const hd = m ? l.slice(0, -1) : l; txt(hd, M, by, '#ffffff'); if (m) txt('상', M + ctx.measureText(hd).width, by, KEY);
          }, 0, 30));
          if (whyLs.length) layer(E(d0 + 0.8), () => { font(400, 30); whyLs.forEach((l, i) => txt(l, M, y + 104 + f.lines.length * lh + 40 + 30 + i * 46, MUTED)); });
        } });
      });
      stack(blocks);
    }

    /* ---------- 한 줄 처방 · 예고편 ---------- */
    else {
      bg(B); topline(); head(`${YEAR + 1} PATCH NOTE`, '한 줄 처방');
      const R = D.rx; const f = fit(val(R.line), maxW - 80, 5, [58, 52, 48, 44, 40], 700); const lh = Math.round(f.size * 1.4);
      const bh = 130 + f.lines.length * lh + (val(R.dose) ? 90 : 40);
      stack([
        { hh: bh, gap: 0, draw: (y) => {
          layer(E(0.3), () => {
            box(M, y, maxW, bh, `Rx · ${n.pc} · ${n.npc} 님께`, KEY);
            font(700, f.size); f.lines.forEach((l, i) => txt(l, M + 40, y + 120 + (i + 0.85) * lh, '#ffffff'));
            if (val(R.dose)) eyebrow(`복용법 ▸ ${val(R.dose)}`, M + 40, y + bh - 46, 'left', DIM, 22);
          });
          pop(E(1.0, 0.45), W - M - 170, y + bh, () => {
            ctx.save(); ctx.translate(W - M - 170, y + bh); ctx.rotate(-0.06);
            prect(ctx, -150, -48, 300, 96, 6); ctx.fillStyle = KEY; ctx.fill();
            font(700, 40); ctx.textBaseline = 'middle'; txt('최종 판정', 0, 3, onKey(KEY), 'center'); ctx.textBaseline = 'alphabetic'; ctx.restore();
          }, 1.6);
        } },
        { hh: val(R.trailer) ? 64 + paraH(R.trailer, maxW, 42, 3, 60, 700) : 0, gap: 160, draw: (y) => layer(E(1.5), () => {
          eyebrow(`COMING ${YEAR + 1}`, M, y + 22); para(val(R.trailer), M, y + 92, maxW, 42, '#ffffff', 3, 60, 700);
        }) },
      ]);
    }

    vignette();
    ctx.restore();
  }

  /* 화면 낭독기용 각 장의 내용 */
  function pageText(key) {
    const D = state.data; const n = names();
    switch (key) {
      case 'cover': return `${YEAR} Love Recap. ${n.pc}, ${n.npc}.`;
      case 'word': return `올해를 한 단어로: ${D.pair.word}. ${D.pair.wordWhy}`;
      case 'temp': return '관계 온도. ' + D.temp.map((x) => `${x.q} ${x.value}도, ${x.event}`).join('. ');
      case 'quotes': return `올해의 대사. ${n.pc}: ${D.quotes.pc.line}. ${n.npc}: ${D.quotes.npc.line}.`;
      case 'stats': return '숫자로 본 올해. ' + D.stats.filter((x) => x.label).map((x) => `${x.label} ${x.value}${x.unit}`).join(', ');
      case 'fight': return `가장 많이 싸운 주제: ${D.fight.topic}. ${n.pc}: ${D.fight.pc}. ${n.npc}: ${D.fight.npc}.`;
      case 'soothe': return `가장 잘 달랜 순간: ${D.soothe.title}. ${D.soothe.before} ${D.soothe.action} ${D.soothe.after}`;
      case 'names': return '호칭 변천사: ' + D.names.steps.map((x) => x.name).join(', ') + '. ' + D.names.moment;
      case 'impression': return `첫인상과 지금. ${n.pc}의 눈에 비친 ${n.npc}: ${D.impression.pcFirst}, 지금은 ${D.impression.pcNow}. ${n.npc}의 눈에 비친 ${n.pc}: ${D.impression.npcFirst}, 지금은 ${D.impression.npcNow}.`;
      case 'title': return `올해의 칭호. ${n.pc}: ${D.title.pc}. ${D.title.pcWhy} ${n.npc}: ${D.title.npc}. ${D.title.npcWhy}`;
      default: return `한 줄 처방, 최종 판정: ${D.rx.line}. ${D.rx.trailer}`;
    }
  }

  /* ---------- 화면: 리캡을 한 장씩 ---------- */
  const deck = { idx: 0, raf: 0, k: 1, hinted: false, list: [] };

  function sizeStage() {
    const st = $('#stage'); const cs = getComputedStyle(st);
    const aw = st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const ah = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    let w = aw; let hh = (w * PH) / PW; if (hh > ah) { hh = ah; w = (hh * PW) / PH; }
    const cv = $('#sheet'); const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.style.width = Math.floor(w) + 'px'; cv.style.height = Math.floor(hh) + 'px';
    cv.width = Math.max(1, Math.round(Math.floor(w) * dpr)); cv.height = Math.max(1, Math.round(Math.floor(hh) * dpr));
    deck.k = cv.width / PW;
  }
  function draw(t) {
    const ctx = $('#sheet').getContext('2d');
    ctx.setTransform(deck.k, 0, 0, $('#sheet').height / PH, 0, 0);
    paintPage(ctx, deck.list[deck.idx].k, t, deck.idx, deck.list.length);
  }
  function animate() {
    cancelAnimationFrame(deck.raf);
    if (reduced) { draw(null); return; }
    const t0 = performance.now();
    const tick = (now) => { const t = (now - t0) / 1000; if (t >= ANIM_END) { draw(null); return; } draw(t); deck.raf = requestAnimationFrame(tick); };
    deck.raf = requestAnimationFrame(tick);
  }

  function buildSegs() {
    const segs = $('#segs'); segs.textContent = '';
    deck.list.forEach((p, k) => segs.append(h('li', {}, h('button', { type: 'button', class: 'seg', 'aria-label': (k + 1) + '번째 장: ' + p.name, title: p.name, onclick: () => goPage(k) }))));
    $('#deck-total').textContent = '/ ' + String(deck.list.length).padStart(2, '0');
    $('#btn-save-all').firstElementChild.textContent = `전체 ${deck.list.length}장 저장`;
  }

  function goPage(i) {
    const N = deck.list.length;
    deck.idx = Math.max(0, Math.min(N - 1, i));
    const last = deck.idx === N - 1;
    $$('#segs li').forEach((li, k) => {
      li.classList.toggle('done', k < deck.idx); li.classList.toggle('now', k === deck.idx);
      if (k === deck.idx) li.firstElementChild.setAttribute('aria-current', 'step'); else li.firstElementChild.removeAttribute('aria-current');
    });
    $('#deck-now').textContent = String(deck.idx + 1).padStart(2, '0');
    $('#deck-name').textContent = deck.list[deck.idx].name;
    $('#btn-page-prev').disabled = deck.idx === 0;
    $('#btn-page-next').hidden = last; $('#btn-save-all').hidden = !last; $('#deck-end').hidden = !last;
    $('#btn-page-next').firstElementChild.textContent = deck.idx === 0 ? '시작하기' : deck.idx === N - 2 ? '마지막 장 보기' : '다음';
    if (last && N > 1) setTimeout(() => { if ($('#deck').classList.contains('active') && deck.idx === N - 1) confetti(); }, reduced ? 0 : 1500);
    $('#sheet').setAttribute('aria-label', pageText(deck.list[deck.idx].k));
    sizeStage(); animate();
  }
  function openDeck() {
    deck.list = pages(); $('#btn-edit').textContent = sampleBackup ? '내 리캡 만들기' : '다시 만들기';
    show('deck'); $('#deck').classList.remove('clean'); buildSegs();
    requestAnimationFrame(() => goPage(0));
    loadFonts().then(() => { if ($('#deck').classList.contains('active')) draw(null); });
  }

  function bindDeck() {
    const el = $('#deck'); let down = null;
    el.addEventListener('pointerdown', (e) => { down = e.target.closest('button, a') ? null : { x: e.clientX, y: e.clientY }; });
    el.addEventListener('pointerup', (e) => {
      if (!down) return; const dx = e.clientX - down.x; const dy = e.clientY - down.y; down = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) { goPage(deck.idx + (dx < 0 ? 1 : -1)); return; }
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) return;
      /* 빈 곳을 탭하면 버튼을 숨겨 캡처하기 좋은 화면만 남깁니다 */
      const clean = el.classList.toggle('clean');
      if (clean && !deck.hinted) { deck.hinted = true; toast('버튼을 숨겼어요. 다시 탭하면 돌아와요'); }
    });
    el.addEventListener('pointercancel', () => { down = null; });
    $('#btn-page-prev').addEventListener('click', () => goPage(deck.idx - 1));
    $('#btn-page-next').addEventListener('click', () => goPage(deck.idx + 1));
    $('#btn-save').addEventListener('click', () => savePages([deck.idx]));
    $('#btn-save-all').addEventListener('click', () => savePages(deck.list.map((_, k) => k)));
    /* 다시 만들기: 넣은 내용을 비우고 만들기 화면으로(내 기록이면 한 번 더 눌러 확인) */
    $('#btn-edit').addEventListener('click', () => {
      if (!sampleBackup && !twice('remake', '한 번 더 누르면 넣은 내용을 지우고 처음부터 만들어요')) return;
      sampleBackup = null; state.data = blankData(); copied.clear(); $('#paste').value = ''; $('#btn-apply').disabled = true; renderProgress(); show('make');
    });
    document.addEventListener('keydown', (e) => {
      if (!el.classList.contains('active') || e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { if (e.target.closest('button')) return; e.preventDefault(); goPage(deck.idx + 1); }
      else if (e.key === 'ArrowLeft') goPage(deck.idx - 1);
    });
    let rt;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (el.classList.contains('active')) { cancelAnimationFrame(deck.raf); sizeStage(); draw(null); } }, 120); });
  }

  function allText() {
    const flat = (o) => (o == null ? '' : typeof o === 'object' ? Object.values(o).map(flat).join('') : String(o));
    return flat(state.data) + PAGE_DEFS.map((p) => p.name).join('') + 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789×%/·→—…“”°▸?!:.,-–두 사람의 연애 결산 결정적 순간 속마음 처음 지금 눈에 비친 복용법 님께 최종 판정 빈도 그래서 분기 무승부';
  }
  async function loadFonts() {
    if (!(document.fonts && document.fonts.load)) return;
    const text = allText();
    await Promise.all([`400 40px ${F_PX}`, `700 40px ${F_PX}`, `400 40px ${F_MONO}`].map((f) => document.fonts.load(f, text).catch(() => null)));
  }

  function pageBlob(i) {
    const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
    paintPage(cv.getContext('2d'), deck.list[i].k, null, i, deck.list.length);
    return new Promise((res) => cv.toBlob(res, 'image/png'));
  }
  async function savePages(list) {
    toast(list.length > 1 ? `${list.length}장을 만드는 중…` : '이미지를 만드는 중…');
    try {
      await loadFonts();
      const files = [];
      for (const i of list) {
        const blob = await pageBlob(i); if (!blob) throw new Error('blob');
        files.push(new File([blob], `love-recap-${YEAR}-${String(i + 1).padStart(2, '0')}.png`, { type: 'image/png' }));
      }
      const touch = matchMedia('(pointer: coarse)').matches;
      if (touch && navigator.canShare && navigator.canShare({ files })) {
        try { await navigator.share({ files, title: `${YEAR} Love Recap` }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
      }
      for (const f of files) {
        const url = URL.createObjectURL(f);
        const a = h('a', { href: url, download: f.name }); document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        if (files.length > 1) await new Promise((r) => setTimeout(r, 350));
      }
      toast(files.length > 1 ? `${files.length}장을 저장했어요` : '이 장을 저장했어요');
    } catch (e) { toast('이미지를 만들지 못했어요. 다시 시도해 주세요'); }
  }

  /* 확인창 대신 같은 버튼을 한 번 더 누르게 합니다(확인창이 막힌 환경 대비) */
  let armed = null; let armTimer;
  function twice(id, msg) {
    if (armed === id) { armed = null; clearTimeout(armTimer); return true; }
    armed = id; clearTimeout(armTimer); armTimer = setTimeout(() => { armed = null; }, 3000);
    toast(msg); return false;
  }
  function resetAll(e) {
    if (!twice('reset:' + (e && e.currentTarget ? e.currentTarget.id : ''), '한 번 더 누르면 붙여 넣은 기록이 모두 지워져요')) return;
    state = blankState(); sampleBackup = null; copied.clear();
    applyColors(); buildMake(); $('#paste').value = ''; $('#btn-apply').disabled = true; show('intro');
  }

  /* ---------------------------------------------------------
     마지막 장 컨페티
     --------------------------------------------------------- */
  let confettiRaf = 0;
  function confetti() {
    if (reduced) return;
    const cv = $('#confetti'); const ctx = cv.getContext('2d');
    const dpr = Math.min(2, devicePixelRatio || 1); const W = innerWidth; const H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = [state.pcColor, state.npcColor, state.keyColor, '#ffffff'];
    const heart = new Path2D(HEART_D);
    const ps = Array.from({ length: 110 }, (_, i) => {
      const side = i % 2 ? 1 : -1; const ang = (-Math.PI / 2) + side * (0.2 + Math.random() * 0.7);
      const sp = 9 + Math.random() * 12;
      return { x: W / 2 - side * W * 0.42, y: H * 0.8, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, k: 2 + Math.random() * 2.5, shape: i % 2, rot: (Math.random() - 0.5) * 0.6, c: cols[i % cols.length], life: 1 };
    });
    cancelAnimationFrame(confettiRaf);
    const step = () => {
      ctx.clearRect(0, 0, W, H); let alive = false;
      for (const p of ps) {
        p.vy += 0.3; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.life -= 0.006;
        if (p.life <= 0 || p.y > H + 30) continue; alive = true;
        ctx.save(); ctx.globalAlpha = Math.min(1, p.life * 2); ctx.translate(Math.round(p.x), Math.round(p.y)); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        if (p.shape === 0) { ctx.scale(p.k, p.k); ctx.translate(-3.5, -3); ctx.fill(heart); } else ctx.fillRect(-p.k * 1.5, -p.k * 1.5, p.k * 3, p.k * 3);
        ctx.restore();
      }
      if (alive) confettiRaf = requestAnimationFrame(step); else ctx.clearRect(0, 0, W, H);
    };
    confettiRaf = requestAnimationFrame(step);
  }

  /* ---------------------------------------------------------
     인트로 — 큰 픽셀 그래픽이 모양을 바꾸는 배경
     --------------------------------------------------------- */
  const intro = { on: false, raf: 0, last: 0, start: 0, cell: 0, cols: 0, rows: 0, cx: 0, cy: 0 };

  /* 하트 → 두 하트 → × → 반짝 → 하트 … (# = 포인트, a/b = 두 사람 색, o = 겹침) */
  const SHAPES = [
    ['..##...##..', '.####.####.', '###########', '###########', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'],
    ['.aa.aa.bb.bb.', 'aaaaaaobbbbbb', 'aaaaaooobbbbb', 'aaaaaooobbbbb', '.aaaaoooobbb.', '..aaaooobbb..', '...aaobbbb...', '....aobbb....', '.....bbb.....', '......b......'],
    ['##.......##', '###.....###', '.###...###.', '..###.###..', '...#####...', '....###....', '...#####...', '..###.###..', '.###...###.', '###.....###', '##.......##'],
    ['.....#.....', '.....#.....', '....###....', '....###....', '..#######..', '###########', '..#######..', '....###....', '....###....', '.....#.....', '.....#.....'],
  ];

  function sizePix() {
    const cv = $('#pix'); const W = cv.offsetWidth; const H = cv.offsetHeight; if (!W || !H) return;
    const art = $('#art').getBoundingClientRect(); const box = cv.getBoundingClientRect();
    intro.cell = Math.max(16, Math.floor(Math.min(art.height / 11, art.width / 14)));
    intro.cols = Math.ceil(W / intro.cell) + 1; intro.rows = Math.ceil(H / intro.cell) + 1;
    /* 모양의 가운데 칸이 그림 자리의 정가운데에 오도록 격자를 밀어 맞춥니다 */
    const ax = art.left - box.left + art.width / 2; const ay = art.top - box.top + art.height / 2;
    intro.cx = Math.floor(ax / intro.cell); intro.cy = Math.floor(ay / intro.cell);
    intro.ox = ax - intro.cx * intro.cell - intro.cell / 2; intro.oy = ay - intro.cy * intro.cell - intro.cell / 2;
    cv.width = W; cv.height = H;
  }
  const shapeAt = (sh, gx, gy) => {
    const rows = SHAPES[sh]; const hgt = rows.length; const wid = rows[0].length;
    const x = gx - intro.cx + Math.floor(wid / 2); const y = gy - intro.cy + Math.floor(hgt / 2);
    return y < 0 || y >= hgt || x < 0 || x >= wid ? '.' : rows[y][x];
  };
  function drawPix(now) {
    const cv = $('#pix'); const ctx = cv.getContext('2d'); const { cell, cols, rows } = intro; if (!cell) return;
    const HOLD = 2.2; const MORPH = 1.2; const per = HOLD + MORPH;
    const T = Math.max(0, now - intro.start) / 1000; const k = Math.floor(T / per); const local = T - k * per;
    const cur = k % SHAPES.length; const nxt = (k + 1) % SHAPES.length;
    const col = { '#': state.keyColor, a: state.pcColor, b: state.npcColor, o: '#f6f7f2' };
    const g = Math.max(2, Math.round(cell * 0.07));
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (let gy = -1; gy < rows; gy++) {
      for (let gx = -1; gx < cols; gx++) {
        const d = Math.hypot(gx - intro.cx, gy - intro.cy);
        let ch = shapeAt(cur, gx, gy); let alpha = 1;
        if (local > HOLD) {
          const p = clamp01((local - HOLD - (d / 9) * 0.55) / 0.45);
          if (p >= 0.5) ch = shapeAt(nxt, gx, gy);
          alpha = Math.abs(p - 0.5) * 2;
        }
        if (ch !== '.') {
          ctx.globalAlpha = 0.92 * alpha; ctx.fillStyle = col[ch];
          ctx.fillRect(gx * cell + intro.ox + g, gy * cell + intro.oy + g, cell - g * 2, cell - g * 2);
        } else if (d < 9 && ((gx * 7 + gy * 13 + Math.floor(T * 1.5)) % 31) === 0) {
          ctx.globalAlpha = 0.22; ctx.fillStyle = state.keyColor;
          ctx.fillRect(gx * cell + intro.ox + g, gy * cell + intro.oy + g, cell - g * 2, cell - g * 2);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  function pixLoop(now) {
    if (!intro.on) return;
    if (now - intro.last > 1000 / 24) { intro.last = now; drawPix(now); }
    intro.raf = requestAnimationFrame(pixLoop);
  }

  function buildIntro() {
    /* 글자를 한 자씩 나눠 차례로 떨어지게 합니다 */
    $$('[data-split]').forEach((el) => {
      const text = el.textContent; el.textContent = ''; el.setAttribute('aria-label', text);
      [...text].forEach((ch, i) => el.append(h('span', { class: 'ch', 'aria-hidden': 'true', style: `--i:${i}`, text: ch })));
    });
    /* 크기가 바뀌면 처음부터 다시 돌리지 않고 그 자리에서 칸만 다시 맞춥니다 */
    const fit = () => { if (intro.on) { sizePix(); drawPix(performance.now()); } };
    if ('ResizeObserver' in window) { const ro = new ResizeObserver(fit); ro.observe($('#intro')); ro.observe($('#art')); }
    else addEventListener('resize', fit);
  }
  function repaintIntro() { if (intro.on && reduced) drawPix(intro.start); }
  function startIntro() {
    if (intro.on) return; intro.on = true;
    requestAnimationFrame(() => {
      if (!intro.on) return;
      sizePix(); intro.start = performance.now(); drawPix(intro.start);
      if (!reduced) intro.raf = requestAnimationFrame(pixLoop);
    });
  }
  function stopIntro() { intro.on = false; cancelAnimationFrame(intro.raf); }

  /* ---------------------------------------------------------
     시작
     --------------------------------------------------------- */
  function init() {
    $$('[data-year]').forEach((el) => { el.textContent = YEAR; });
    buildIntro(); applyColors(); buildMake(); bindDeck(); startIntro();

    $('#btn-start').addEventListener('click', () => show('make'));
    $('#btn-sample').addEventListener('click', () => {
      if (!sampleBackup) sampleBackup = state.data;
      state.data = applyJSON(blankData(), SAMPLE).d; openDeck();
    });
    $('#btn-home').addEventListener('click', () => show('intro'));
    $('#btn-main').addEventListener('click', () => { cancelAnimationFrame(confettiRaf); $('#confetti').getContext('2d').clearRect(0, 0, 1e5, 1e5); show('intro'); });
    $('#paste').addEventListener('input', onPaste);
    /* 칸에 붙여 넣으면 버튼 없이 바로 반영합니다 */
    $('#paste').addEventListener('paste', () => setTimeout(() => { if (applyText($('#paste').value, true) === 0) onPaste(); }, 0));
    /* 만들기 화면 어디서든 붙여 넣기(Ctrl+V)를 하면 바로 반영합니다 */
    document.addEventListener('paste', (e) => {
      if (!$('#make').classList.contains('active') || e.target.closest('input, textarea')) return;
      const text = (e.clipboardData || window.clipboardData).getData('text/plain');
      if (text) { e.preventDefault(); applyText(text); }
    });
    $('#btn-clip').addEventListener('click', applyClipboard);
    $('#btn-apply').addEventListener('click', applyPaste);
    $('#btn-view').addEventListener('click', openDeck);
    $('#btn-clear').addEventListener('click', resetAll);
  }

  init();
})();
