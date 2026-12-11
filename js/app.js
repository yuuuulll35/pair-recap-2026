/* 두 사람의 연말 결산 보고서 — 서버 없이 브라우저에서만 동작합니다. */
(() => {
  'use strict';

  /* ---------------------------------------------------------
     기본 데이터
     --------------------------------------------------------- */
  const STORE_KEY = 'pair-recap:v1';
  const YEAR = new Date().getFullYear();

  const CATS = [
    {
      key: 'fight', emoji: '⚡', label: '가장 많이 싸운 주제',
      q: '올해 두 사람이 가장 자주 부딪힌 건 뭐였을까요?',
      desc: '몇 번을 말해도 결국 또 그 얘기로 돌아오던 주제.',
      ph: { summary: '예: 무리하지 말라는 말을 안 듣는 것', date: '예: 장마가 길던 7월, 거의 매주', pc: '예: "괜찮다니까." 하고 먼저 등을 돌렸다', npc: '예: 말없이 문 앞을 막고 섰다', inner: '예: 걱정이라는 말을 화내는 것 말고는 할 줄 몰라서' },
    },
    {
      key: 'soothe', emoji: '🫧', label: '가장 잘 달랜 순간',
      q: '엉킨 마음을 가장 잘 풀어준 순간은 언제였을까요?',
      desc: '화가 스르르 풀려버렸던, 그 한 번.',
      ph: { summary: '예: 아무 말 없이 따뜻한 걸 손에 쥐여준 밤', date: '예: 첫 서리가 내린 10월 말 새벽', pc: '예: 받기 싫은 척하다 두 손으로 감쌌다', npc: '예: "식기 전에 마셔." 한마디만 했다', inner: '예: 사과보다 이게 더 어려웠다는 걸 알아서 웃음이 났다' },
    },
    {
      key: 'care', emoji: '🧣', label: '가장 챙겨준 날',
      q: '티 내지 않고 가장 챙겨준 날은 언제였을까요?',
      desc: '말보다 행동이 먼저였던 하루.',
      ph: { summary: '예: 열이 났던 날, 하루 종일 곁을 지킨 것', date: '예: 벚꽃이 다 지고 난 4월 어느 날', pc: '예: 자는 척하며 다 듣고 있었다', npc: '예: 약 먹을 시간마다 깨웠다', inner: '예: 이 사람이 이렇게까지 한다는 걸, 모른 척하기 어려워졌다' },
    },
    {
      key: 'name', emoji: '💌', label: '가장 호칭이 바뀐 순간',
      q: '서로를 부르는 이름이 달라진 순간은 언제였을까요?',
      desc: '입에 붙기 전, 처음 그렇게 불렀던 때.',
      ph: { summary: '예: "저기"에서 이름으로, 처음 불린 날', date: '예: 한 해가 며칠 남지 않은 12월 밤', pc: '예: 못 들은 척 다시 불러 달라고 했다', npc: '예: 귀가 빨개진 채 한 번 더 불렀다', inner: '예: 이름 두 글자가 이렇게 다르게 들릴 줄은 몰랐다' },
    },
  ];

  const FIELDS = [
    { k: 'summary', label: '한 줄 요약', type: 'input' },
    { k: 'date', label: '날짜 느낌', type: 'input', hint: '정확한 날짜가 아니어도 좋아요' },
    { k: 'pc', label: '{pc} 반응', type: 'textarea', who: 'a' },
    { k: 'npc', label: '{npc} 반응', type: 'textarea', who: 'b' },
    { k: 'inner', label: '속마음', type: 'textarea', hint: '말로는 못 한 것' },
  ];

  /* 종이 위에서 형광펜·색 탭으로 쓰이므로 밝고 맑은 색 위주 */
  const PALETTE = ['#ff7ab6', '#ff8a5c', '#f5c84c', '#7fcf8f', '#6cc4f0', '#8c9bff', '#c39bff', '#6fd6c6'];

  const TITLES = [
    '티격태격 끝에 결국 서로인 페어',
    '말은 차갑고 손은 따뜻한 페어',
    '싸우고 5분 뒤에 밥 챙기는 페어',
    '호칭 하나에 세계가 흔들리는 페어',
    '미운 정 고운 정 풀옵션 페어',
    '서로가 서로의 약점인 페어',
    '달래기도 만렙, 삐지기도 만렙 페어',
    '입으로는 부정하고 눈으로는 인정하는 페어',
    '올해도 서로한테 져준 페어',
    '한 발 물러서면 두 발 다가오는 페어',
  ];

  const RX_LIST = [
    '싸운 날에도 같은 식탁에 앉을 것. 식후 30분, 사과 한 마디 복용.',
    '하루 한 번, 바뀐 그 호칭으로 불러줄 것. 부작용: 귀 빨개짐.',
    '속마음은 삼키지 말고 하루 한 줄씩 소리 내어 말할 것.',
    '먼저 손 내미는 쪽이 이기는 걸로. 내년엔 번갈아 가며 이길 것.',
    '달래는 법은 이미 알고 있음. 내년엔 달랠 일을 절반으로 줄일 것.',
    '챙겨준 만큼 챙김받을 것. {pc:은는} 사양 금지, {npc:은는} 생색 금지.',
    '지금처럼만. 단, 표현은 올해의 두 배로 증량할 것.',
    '자존심은 식전에, 진심은 식후에. 순서를 바꾸지 말 것.',
  ];

  const GAUGES = [
    { label: '티격태격 지수', cat: 0 },
    { label: '달램 성공률', cat: 1 },
    { label: '챙김 농도', cat: 2 },
    { label: '호칭 설렘도', cat: 3 },
  ];

  const SAMPLE = {
    pc: '서하', npc: '이든', pcColor: '#ff7ab6', npcColor: '#6cc4f0', rx: '',
    items: [
      { summary: '무리하지 말라는 말을 안 듣는 것', date: '장마가 길던 7월, 거의 매주', pc: '"괜찮다니까." 하고 먼저 등을 돌렸다.', npc: '말없이 문 앞을 막고 서서 비켜주지 않았다.', inner: '걱정이라는 말을 화내는 것 말고는 할 줄 몰라서.' },
      { summary: '아무 말 없이 따뜻한 컵을 쥐여준 밤', date: '첫 서리가 내린 10월 말 새벽', pc: '받기 싫은 척하다 결국 두 손으로 감쌌다.', npc: '"식기 전에 마셔." 그 한마디가 전부였다.', inner: '사과보다 이게 더 어려웠을 걸 알아서, 웃음이 났다.' },
      { summary: '열이 났던 날 하루 종일 곁을 지킨 것', date: '벚꽃이 다 지고 난 4월 어느 날', pc: '자는 척하면서 전부 듣고 있었다.', npc: '약 먹을 시간마다 조심스럽게 깨웠다.', inner: '이 사람이 이렇게까지 한다는 걸, 더는 모른 척할 수 없게 됐다.' },
      { summary: '"저기요"에서 이름으로, 처음 불린 날', date: '한 해가 며칠 남지 않은 12월 밤', pc: '못 들은 척 한 번만 더 불러 달라고 했다.', npc: '귀가 빨개진 채로, 아주 작게 한 번 더.', inner: '이름 두 글자가 이렇게 다르게 들릴 줄은 몰랐다.' },
    ],
  };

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

  const hasJong = (s) => {
    const c = (s || '').trim().charCodeAt((s || '').trim().length - 1);
    return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0;
  };
  const josa = (s, withJong, without) => s + (hasJong(s) ? withJong : without);

  function hash(str) {
    let x = 2166136261;
    for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); }
    return x >>> 0;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = h('textarea', { style: 'position:fixed;opacity:0;top:0;left:0' }); ta.value = text;
      document.body.append(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (_) { /* noop */ }
      ta.remove(); return ok;
    }
  }

  /* ---------------------------------------------------------
     상태
     --------------------------------------------------------- */
  const blank = () => ({
    pc: '', npc: '', pcColor: PALETTE[0], npcColor: PALETTE[4], rx: '', rxSeed: 0,
    items: CATS.map(() => ({ summary: '', date: '', pc: '', npc: '', inner: '' })),
  });
  let state = blank();
  let restored = false;
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (raw && Array.isArray(raw.items) && raw.items.length === CATS.length) {
      state = Object.assign(blank(), raw);
      restored = !!(raw.pc || raw.npc || raw.items.some((it) => Object.values(it).some(Boolean)));
    }
  } catch (e) { /* 저장소를 쓸 수 없는 환경이면 그냥 진행 */ }

  let saveTimer;
  const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* noop */ } }, 250); };

  const names = () => ({ pc: (state.pc || '').trim() || 'PC', npc: (state.npc || '').trim() || 'NPC' });
  const fill = (tpl) => {
    const n = names();
    return tpl.replace(/\{(pc|npc)(?::은는)?\}/g, (m, who) => (m.includes(':은는') ? josa(n[who], '은', '는') : n[who]));
  };

  function derived() {
    const n = names();
    const seed = hash(n.pc + '×' + n.npc + state.items.map((i) => i.summary).join('|'));
    const r = rng(seed);
    const title = TITLES[Math.floor(r() * TITLES.length)];
    const gauges = GAUGES.map((g) => {
      const it = state.items[g.cat];
      const len = (it.summary + it.pc + it.npc + it.inner).length;
      return { label: g.label, value: Math.min(99, Math.round(64 + r() * 26 + Math.min(9, len / 14))) };
    });
    const rxAuto = fill(RX_LIST[(Math.floor(r() * RX_LIST.length) + (state.rxSeed || 0)) % RX_LIST.length]);
    const docNo = `${YEAR}-${String(1000 + (hash(n.pc + '|' + n.npc) % 9000))}`;
    return { title, gauges, rx: state.rx.trim() || rxAuto, rxAuto, docNo };
  }

  function applyColors() {
    document.documentElement.style.setProperty('--a', state.pcColor);
    document.documentElement.style.setProperty('--b', state.npcColor);
  }

  /* ---------------------------------------------------------
     화면 전환
     --------------------------------------------------------- */
  function show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    if (id !== 'deck') cancelAnimationFrame(deck.raf);
    window.scrollTo(0, 0);
  }

  /* ---------------------------------------------------------
     입력 폼
     --------------------------------------------------------- */
  const STEP_NAMES = ['시작하기 전에', ...CATS.map((c) => c.label), '한 줄 처방'];
  const STEP_COUNT = STEP_NAMES.length;
  let step = 0;

  function swatchRow(prop) {
    const row = h('div', { class: 'swatches' });
    const sync = () => {
      $$('.sw', row).forEach((b) => b.classList.toggle('on', b.dataset.c.toLowerCase() === state[prop].toLowerCase()));
      custom.value = state[prop];
      applyColors();
    };
    PALETTE.forEach((c) => row.append(h('button', {
      type: 'button', class: 'sw', 'data-c': c, style: `background:${c}`, 'aria-label': `색상 ${c}`,
      onclick: () => { state[prop] = c; sync(); save(); },
    })));
    const custom = h('input', { type: 'color', class: 'sw-custom', 'aria-label': '직접 고르기', oninput: (e) => { state[prop] = e.target.value; sync(); save(); } });
    row.append(custom);
    sync();
    return row;
  }

  function oocPrompt() {
    return [
      '[OOC: 잠시 역할극 중단. 새로운 에피소드. 조건 : NPC/PC 기존설정, 관계성, 성격, 성향, 말투, 서사, 캐릭터정보, 유저노트, 로어북 종합참고. PC 대사 임의 생성 허용.',
      '- 올해 두사람의 로그를 4개 항목으로 뽑아줘: 가장 많이 싸운 주제, 가장 잘 달랜 순간, 가장 챙겨준 날, 가장 호칭이 바뀐 순간.',
      '- 각 항목마다 날짜 느낌, PC 반응, NPC 반응, 속마음을 적어줘.',
      '- 마지막에 연말 결산 보고서 표로 정리하고, 내년 두사람에게 한 줄 처방을 최종 판정으로 내려줘.]',
    ].join('\n');
  }

  const cardHead = (left, right) => h('div', { class: 'card-head' }, h('span', { text: left }), h('span', { text: right }));

  function buildForm() {
    const stage = $('#form-stage'); stage.textContent = '';
    const stepsEl = $('#steps'); stepsEl.textContent = '';

    STEP_NAMES.forEach((nm, i) => stepsEl.append(h('button', {
      type: 'button', class: 'step-dot', role: 'tab', 'aria-label': nm, title: nm,
      text: i === 0 ? '00' : i === STEP_COUNT - 1 ? 'Rx' : '0' + i, onclick: () => goStep(i),
    })));

    /* 0. 페어 설정 */
    const ooc = h('details', { class: 'ooc-box', open: true },
      h('summary', { text: 'OOC 프롬프트' }),
      h('p', { text: '아래 문장을 채팅에 붙여 넣으면 네 항목과 처방을 정리해 줘요. 나온 내용을 다음 장들에 옮겨 적으면 돼요.' }),
      h('pre', { text: oocPrompt() }),
      h('button', { type: 'button', class: 'btn ghost small', text: 'OOC 프롬프트 복사', onclick: async () => toast((await copyText(oocPrompt())) ? '프롬프트를 복사했어요' : '복사에 실패했어요') }));
    const nameInput = (prop, who, label) => {
      const input = h('input', { type: 'text', autocomplete: 'off', maxlength: '12', placeholder: `비워 두면 ${label}`, oninput: (e) => { state[prop] = e.target.value; save(); refreshNames(); } });
      input.value = state[prop] || '';
      return h('label', { class: 'field' }, h('span', { class: 'lab' }, h('i', { class: 'dot ' + who }), `${label} 이름`), input);
    };
    stage.append(h('div', { class: 'step' }, h('div', { class: 'card sheet' },
      cardHead(`PAIR RECAP · ${YEAR}`, 'FORM 00'),
      h('p', { class: 'card-no', text: '00' }),
      h('h2', { class: 'card-title', text: '시작하기 전에' }),
      h('p', { class: 'card-desc', text: '채팅에서 OOC로 올해의 기록을 뽑아 오고, 두 사람의 이름과 색을 정해 주세요. 색은 서류의 형광펜과 탭에 쓰여요.' }),
      ooc,
      h('div', { class: 'grid2' }, nameInput('pc', 'a', 'PC'), nameInput('npc', 'b', 'NPC')),
      h('div', { class: 'grid2' },
        h('div', { class: 'field' }, h('span', { class: 'lab' }, h('i', { class: 'dot a' }), h('span', { 'data-tpl': '{pc} 색' })), swatchRow('pcColor')),
        h('div', { class: 'field' }, h('span', { class: 'lab' }, h('i', { class: 'dot b' }), h('span', { 'data-tpl': '{npc} 색' })), swatchRow('npcColor'))))));

    /* 1~4. 항목 카드 */
    CATS.forEach((cat, ci) => {
      const fields = FIELDS.map((f) => {
        const common = {
          placeholder: cat.ph[f.k], maxlength: f.type === 'input' ? '60' : '240',
          oninput: (e) => { state.items[ci][f.k] = e.target.value; save(); markDone(); },
        };
        const input = f.type === 'input' ? h('input', { type: 'text', autocomplete: 'off', ...common }) : h('textarea', { rows: '2', ...common });
        input.value = state.items[ci][f.k];
        return h('label', { class: 'field' + (f.k === 'inner' ? ' inner' : '') },
          h('span', { class: 'lab' }, f.who ? h('i', { class: 'dot ' + f.who }) : null, h('span', { 'data-tpl': f.label }), f.hint ? h('small', { text: f.hint }) : null),
          input);
      });
      stage.append(h('div', { class: 'step' }, h('div', { class: 'card sheet' },
        cardHead(`SCENE 0${ci + 1} / 04`, `FORM 0${ci + 1}`),
        h('p', { class: 'card-no', text: '0' + (ci + 1) }),
        h('h2', { class: 'card-title', text: cat.label }),
        h('p', { class: 'card-desc', text: cat.desc }),
        fields[0], fields[1], h('div', { class: 'grid2' }, fields[2], fields[3]), fields[4])));
    });

    /* 5. 처방 */
    const rxInput = h('textarea', { rows: '3', maxlength: '120', placeholder: '비워 두면 두 사람에게 어울리는 처방을 자동으로 내려 드려요', oninput: (e) => { state.rx = e.target.value; save(); markDone(); } });
    rxInput.value = state.rx;
    stage.append(h('div', { class: 'step' }, h('div', { class: 'card sheet' },
      cardHead('PRESCRIPTION', 'FORM Rx'),
      h('p', { class: 'card-no', text: 'Rx' }),
      h('h2', { class: 'card-title', text: '내년 두 사람에게, 한 줄 처방' }),
      h('p', { class: 'card-desc', text: '약봉투에 찍힐 최종 판정이에요. 직접 써도 되고, 맡겨도 돼요.' }),
      h('label', { class: 'field' }, h('span', { class: 'lab' }, '처방 ', h('small', { text: '선택' })), rxInput))));

    refreshNames(); goStep(step, true);
  }

  function refreshNames() {
    $$('[data-tpl]').forEach((el) => { el.textContent = fill(el.dataset.tpl); });
  }

  function markDone() {
    $$('.step-dot').forEach((d, i) => {
      const done = i === 0 ? !!(state.pc.trim() || state.npc.trim())
        : i <= CATS.length ? Object.values(state.items[i - 1]).some((v) => v.trim()) : !!state.rx.trim();
      d.classList.toggle('done', done);
    });
  }

  function goStep(i, silent) {
    const back = i < step;
    step = Math.max(0, Math.min(STEP_COUNT - 1, i));
    $$('.step').forEach((s, idx) => { s.classList.toggle('on', idx === step); s.classList.toggle('back', back); });
    $$('.step-dot').forEach((d, idx) => { d.classList.toggle('on', idx === step); d.setAttribute('aria-selected', idx === step); });
    $('#step-count').textContent = `${step + 1} / ${STEP_COUNT}`;
    $('#btn-prev').disabled = step === 0;
    $('#btn-next').textContent = step === STEP_COUNT - 1 ? '결산하기 →' : '다음';
    markDone();
    if (!silent) window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  /* ---------------------------------------------------------
     결산 서류 — 모든 장은 1080×1920 캔버스에 직접 그립니다.
     화면의 리캡도 같은 함수로 그리므로 저장 이미지와 똑같습니다.
     --------------------------------------------------------- */
  const PW = 1080; const PH = 1920;
  const F_SANS = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
  const F_SERIF = '"Nanum Myeongjo", "Noto Serif KR", AppleMyungjo, Batang, serif';
  const F_MONO = '"IBM Plex Mono", ui-monospace, Menlo, ' + F_SANS;
  const F_PEN = '"Nanum Pen Script", ' + F_SANS;
  const PAPER = '#f2ebdc'; const ENVELOPE = '#fbf8f1'; const NOTE = '#f6e7a6';
  const INK = '#1c1814'; const INK2 = 'rgba(28,24,20,.62)'; const INK3 = 'rgba(28,24,20,.4)'; const HAIR = 'rgba(28,24,20,.18)';
  const RED = '#b8342b';
  const PAGE_COUNT = CATS.length + 4;
  const PAGE_NAMES = ['표지', ...CATS.map((c) => c.label), '올해의 페어 칭호', '결산 대조표', '한 줄 처방'];
  const ANIM_END = 3.2;

  const val = (v) => (v && v.trim() ? v.trim() : '');
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const backOut = (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
  const rgb = (hex) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); const v = m ? parseInt(m[1], 16) : 0x888888; return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
  const rgba = (hex, a) => { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; };
  const mix = (h1, h2, r) => { const a = rgb(h1); const b = rgb(h2); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * r).toString(16).padStart(2, '0')).join(''); };
  const deep = (c) => mix(c, INK, 0.42);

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
  function rrect(ctx, x, y, w, hh, r) {
    r = Math.min(r, w / 2, hh / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r);
    ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  /* t: 장이 열린 뒤 흐른 시간(초). null이면 애니메이션이 끝난 완성 상태. */
  function paintPage(ctx, idx, t) {
    const n = names(); const d = derived();
    const A = state.pcColor; const B = state.npcColor;
    const W = PW; const H = PH; const M = 84; const maxW = W - M * 2;
    const E = (delay, dur = 0.6) => (t == null ? 1 : easeOut(clamp01((t - delay) / dur)));

    const font = (w, s, f) => { ctx.font = `${w} ${s}px ${f}`; };
    const txt = (str, x, y, color, align) => { ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.fillText(str, x, y); };
    const layer = (e, fn, dx = 0, dy = 30) => { if (e <= 0.002) return; ctx.save(); ctx.globalAlpha = e; ctx.translate((1 - e) * dx, (1 - e) * dy); fn(); ctx.restore(); };
    const pop = (e, cx, cy, fn, from = 2.2) => { if (e <= 0.002) return; const s = from + (1 - from) * backOut(e); ctx.save(); ctx.globalAlpha = Math.min(1, e * 1.8); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
    const ellipsize = (line, mw) => { if (ctx.measureText(line).width <= mw) return line; let s = line; while (s.length > 1 && ctx.measureText(s + '…').width > mw) s = s.slice(0, -1); return s.trimEnd() + '…'; };
    const lines = (str, mw, maxLines) => { const ls = wrapLines(ctx, str, mw); if (ls.length <= maxLines) return ls; const cut = ls.slice(0, maxLines); cut[maxLines - 1] = ellipsize(cut[maxLines - 1] + '…', mw); return cut; };
    const fit = (str, mw, maxLines, sizes, w, f) => {
      for (const s of sizes) { font(w, s, f); const ls = wrapLines(ctx, str, mw); if (ls.length <= maxLines) return { size: s, lines: ls }; }
      const s = sizes[sizes.length - 1]; font(w, s, f); return { size: s, lines: lines(str, mw, maxLines) };
    };
    const spaced = (px, fn) => { const ok = 'letterSpacing' in ctx; if (ok) ctx.letterSpacing = px + 'px'; fn(); if (ok) ctx.letterSpacing = '0px'; };
    const circle = (x, y, r, fillC, stroke, lw) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fillC) { ctx.fillStyle = fillC; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); } };
    const hgrad = (x0, x1, stops) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
    const rule = (y, wgt = 2, x = M, w = maxW, c = INK) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, wgt); };
    const label = (str, x, y, color = INK2, align, sp = 6) => { font(500, 24, F_MONO); spaced(sp, () => txt(str, x, y, color, align)); };

    /* 형광펜: 손으로 그은 듯 살짝 기울어진 띠가 왼쪽부터 쓱 지나갑니다 */
    const marker = (x, y, w, hh, e, k = 0) => {
      if (e <= 0.002 || w <= 0) return;
      const ww = w * e; const r = rng(hash('mk' + idx + k + Math.round(w)));
      ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = hgrad(x, x + w, [A, B]);
      ctx.beginPath(); ctx.moveTo(x - 6, y + 3 + r() * 4); ctx.lineTo(x + ww + 6, y + r() * 4);
      ctx.lineTo(x + ww + 2, y + hh - r() * 3); ctx.lineTo(x - 2, y + hh + 2); ctx.closePath(); ctx.fill(); ctx.restore();
    };
    const barcode = (x, y, w, hh, seed) => {
      const r = rng(seed); let cx = x; ctx.fillStyle = INK;
      while (cx < x + w) { const bw = r() < 0.5 ? 2 : r() < 0.7 ? 4 : 6; if (cx + bw > x + w) break; ctx.fillRect(cx, y, bw, hh); cx += bw + (r() < 0.5 ? 3 : 5); }
    };
    /* 빨간 도장: 크게 떨어져 내려와 쾅 찍히고, 잉크가 군데군데 빠져 있습니다 */
    const stamp = (cx, cy, rot, main, sub, e, round) => pop(e, cx, cy, () => {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.globalAlpha *= 0.86;
      ctx.strokeStyle = RED; ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      let w; let hh;
      if (round) {
        w = 240; hh = 240; circle(0, 0, 118, null, RED, 7); circle(0, 0, 100, null, RED, 2.5);
        font(800, 60, F_SERIF); ctx.fillText(main, 0, -8);
        font(600, 20, F_MONO); spaced(4, () => ctx.fillText(sub, 2, 50));
      } else {
        font(800, 58, F_SERIF); w = Math.max(ctx.measureText(main).width + 84, 250); hh = sub ? 156 : 116;
        rrect(ctx, -w / 2, -hh / 2, w, hh, 16); ctx.lineWidth = 7; ctx.stroke();
        rrect(ctx, -w / 2 + 12, -hh / 2 + 12, w - 24, hh - 24, 8); ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillText(main, 0, sub ? -14 : 4);
        if (sub) { font(600, 20, F_MONO); spaced(5, () => ctx.fillText(sub, 2, 38)); }
      }
      const r = rng(hash(main + sub)); ctx.fillStyle = idx === PAGE_COUNT - 1 ? ENVELOPE : PAPER;
      for (let i = 0; i < 180; i++) { ctx.globalAlpha = 0.5 + r() * 0.4; ctx.fillRect((r() - 0.5) * w, (r() - 0.5) * hh, 1.5 + r() * 4, 1 + r() * 2.5); }
      ctx.restore();
    });

    const paper = () => {
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
      const r = rng(hash('paper' + idx)); ctx.fillStyle = INK;
      for (let i = 0; i < 2200; i++) { ctx.globalAlpha = 0.015 + r() * 0.04; ctx.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
      ctx.globalAlpha = 1;
      const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.32, W / 2, H * 0.5, H * 0.85);
      g.addColorStop(0, 'rgba(120,90,50,0)'); g.addColorStop(1, 'rgba(120,90,50,.16)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    };
    const chrome = () => {
      label(`PAIR RECAP · ${YEAR}`, M, 104, INK, 'left', 5);
      label(`No. ${d.docNo}`, W - M, 104, INK, 'right', 5);
      rule(122, 3); rule(130, 1);
      rule(H - 160, 1);
      barcode(M, H - 132, 190, 48, hash(d.docNo));
      font(500, 26, F_MONO); txt(ellipsize(`${n.pc} × ${n.npc}`, 420), W / 2, H - 98, INK2, 'center');
      font(600, 26, F_MONO); txt(`${String(idx + 1).padStart(2, '0')} / ${String(PAGE_COUNT).padStart(2, '0')}`, W - M, H - 98, INK, 'right');
    };

    ctx.save();
    ctx.clearRect(0, 0, W, H); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.globalAlpha = 1;
    rrect(ctx, 0, 0, W, H, 0); ctx.clip();
    paper();
    chrome();

    /* ---------- 0. 표지 ---------- */
    if (idx === 0) {
      layer(E(0.05), () => label(`ANNUAL REPORT — ${YEAR}`, M, 250, INK2, 'left', 9));
      let s = 190; font(800, s, F_SERIF); while (ctx.measureText('결산 보고서').width > maxW && s > 90) { s -= 6; font(800, s, F_SERIF); }
      const w2 = ctx.measureText('결산 보고서').width; const y1 = 250 + s * 1.02; const y2 = y1 + s * 1.08;
      marker(M - 8, y2 - s * 0.36, w2 + 16, s * 0.4, E(0.9, 0.7));
      layer(E(0.2), () => { font(800, s, F_SERIF); txt('연말', M - 6, y1, INK); txt('결산 보고서', M - 6, y2, INK); });
      layer(E(0.45), () => { font(400, 36, F_SANS); txt('두 사람의 한 해를 네 장면으로 결산합니다.', M, y2 + 92, INK2); });

      const by = y2 + 170; const rowH = 80; const keyW = 210;
      const rows = [['대상', null], ['기간', `${YEAR}.01.01 — ${YEAR}.12.31`], ['문서번호', `No. ${d.docNo}`], ['분류', '페어 리캡 · 열람 주의']];
      layer(E(0.65), () => {
        ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(M, by, maxW, rowH * rows.length);
        ctx.fillStyle = INK; ctx.fillRect(M + keyW, by, 1.5, rowH * rows.length);
        rows.forEach(([k, v], i) => {
          const y = by + i * rowH; if (i) rule(y, 1.5, M, maxW, HAIR);
          label(k, M + 28, y + 50, INK2, 'left', 3);
          if (v) { font(500, 32, F_SANS); txt(v, M + keyW + 30, y + 52, INK); return; }
          let x = M + keyW + 30;
          [[n.pc, A], [n.npc, B]].forEach(([nm, c], j) => {
            if (j) { font(400, 32, F_SERIF); txt('×', x, y + 52, INK3); x += 44; }
            circle(x + 10, y + 41, 11, c); x += 34;
            font(700, 34, F_SANS); const nn = ellipsize(nm, 240); txt(nn, x, y + 53, INK); x += ctx.measureText(nn).width + 22;
          });
        });
      });

      const cy0 = by + rowH * rows.length + 110;
      layer(E(0.85), () => { font(600, 24, F_MONO); spaced(8, () => txt('CONTENTS', M, cy0, INK)); rule(cy0 + 22, 2); });
      PAGE_NAMES.slice(1).forEach((nm, k) => {
        const y = cy0 + 88 + k * 62;
        layer(E(0.95 + k * 0.07), () => {
          font(500, 26, F_MONO); txt(String(k + 1).padStart(2, '0'), M, y, INK2);
          font(500, 32, F_SANS); txt(nm, M + 74, y, INK); const tw = ctx.measureText(nm).width;
          font(500, 26, F_MONO); txt(String(k + 2).padStart(2, '0'), W - M, y, INK, 'right');
          ctx.fillStyle = INK3; for (let x = M + 74 + tw + 22; x < W - M - 62; x += 14) ctx.fillRect(x, y - 7, 3, 3);
        }, -24, 0);
      });
      stamp(W - M - 150, 390, -0.2, '결산 완료', `${YEAR}.12.31`, E(1.6, 0.5));
    }

    /* ---------- 1~4. 장면 기록지 ---------- */
    else if (idx <= CATS.length) {
      const ci = idx - 1; const cat = CATS[ci]; const it = state.items[ci];
      layer(E(0.05), () => { font(800, 230, F_SERIF); txt('0' + (ci + 1), M - 10, 392, INK); });
      const hx = M + 300; const hw = W - M - hx;
      layer(E(0.2), () => {
        label(`SCENE 0${ci + 1} / 04`, hx, 236, INK2);
        font(800, 48, F_SERIF); txt(ellipsize(cat.label, hw), hx, 306, INK);
        font(400, 29, F_SANS); lines(cat.q, hw, 2).forEach((l, i) => txt(l, hx, 356 + i * 42, INK2));
      });
      layer(E(0.25), () => rule(444, 2), 0, 0);

      /* 본문 블록을 먼저 재고, 가운데보다 조금 위에 놓습니다 */
      const blocks = [];
      const sm = val(it.summary);
      const f = fit(sm || '아직 적히지 않은 장면', maxW, 3, [86, 76, 68, 60], 800, F_SERIF); const lh = f.size * 1.32;
      blocks.push({ hh: f.lines.length * lh - lh + f.size + 10, draw: (y) => {
        f.lines.forEach((l, i) => { font(800, f.size, F_SERIF); const lw = ctx.measureText(l).width; if (sm) marker(M - 6, y + i * lh + f.size * 0.6, lw + 12, f.size * 0.42, E(1.1 + i * 0.25, 0.6), i); });
        layer(E(0.5), () => { font(800, f.size, F_SERIF); f.lines.forEach((l, i) => txt(l, M, y + f.size + i * lh, sm ? INK : INK3)); });
      } });
      if (val(it.date)) blocks.push({ hh: 56, draw: (y) => layer(E(0.8), () => {
        ctx.fillStyle = INK; ctx.fillRect(M, y, 112, 56); font(600, 22, F_MONO); spaced(4, () => txt('DATE', M + 58, y + 36, PAPER, 'center'));
        font(500, 30, F_SANS); const ds = ellipsize(val(it.date), maxW - 170); const dw = ctx.measureText(ds).width;
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(M + 112, y + 1, dw + 48, 54); txt(ds, M + 136, y + 39, INK);
      }) });
      const statement = (who, text, e) => {
        font(500, 36, F_SANS); const ls = lines(text, maxW - 92, 3); const c = who === 'a' ? A : B;
        const tag = who === 'a' ? 'PC' : 'NPC'; const nm = who === 'a' ? n.pc : n.npc;
        blocks.push({ hh: 96 + ls.length * 52, draw: (y) => layer(e, () => {
          const hh = 96 + ls.length * 52;
          ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(M, y, maxW, hh);
          ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(M, y, maxW, hh);
          ctx.fillStyle = c; ctx.fillRect(M, y, 18, hh); ctx.fillStyle = INK; ctx.fillRect(M + 18, y, 2, hh);
          label('STATEMENT', M + 52, y + 46, INK2, 'left', 4);
          font(800, 26, F_SANS); txt(nm === tag ? tag : `${tag} · ${nm}`, W - M - 30, y + 46, deep(c), 'right');
          font(500, 36, F_SANS); ls.forEach((l, i) => txt(l, M + 52, y + 100 + i * 52, INK));
        }, who === 'a' ? -70 : 70, 0) });
      };
      if (val(it.pc)) statement('a', val(it.pc), E(1.5));
      if (val(it.npc)) statement('b', val(it.npc), E(1.85));
      if (val(it.inner)) {
        font(400, 56, F_PEN); const ls = lines(val(it.inner), maxW - 140, 3);
        blocks.push({ hh: 120 + ls.length * 62 + 20, gap: 56, draw: (y) => layer(E(2.3, 0.8), () => {
          const x = M + 30; const w = maxW - 60; const hh = 120 + ls.length * 62;
          ctx.save(); ctx.translate(W / 2, y + hh / 2); ctx.rotate(-0.018); ctx.translate(-W / 2, -(y + hh / 2));
          ctx.save(); ctx.shadowColor = 'rgba(60,40,10,.28)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; ctx.fillStyle = NOTE; ctx.fillRect(x, y, w, hh); ctx.restore();
          ctx.save(); ctx.translate(W / 2, y + 2); ctx.rotate(0.05); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-90, -22, 180, 44); ctx.restore();
          label('MEMO — 속마음', x + 40, y + 70, INK2, 'left', 4);
          font(400, 56, F_PEN); ls.forEach((l, i) => txt(l, x + 40, y + 140 + i * 62, INK));
          ctx.restore();
        }) });
      }
      const top = 444; const bottom = H - 200; const gap = 44;
      const total = blocks.reduce((s2, b, i) => s2 + b.hh + (i ? (b.gap || gap) : 0), 0);
      let y = top + Math.max(60, (bottom - top - total) * 0.48);
      blocks.forEach((b, i) => { if (i) y += b.gap || gap; b.draw(y); y += b.hh; });
    }

    /* ---------- 5. 올해의 페어 칭호 (상장) ---------- */
    else if (idx === CATS.length + 1) {
      const fx = M; const fy = 190; const fw = maxW; const fh = H - 190 - 200; const iw = fw - 160;
      layer(E(0), () => {
        ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(fx, fy, fw, fh); ctx.lineWidth = 1.5; ctx.strokeRect(fx + 16, fy + 16, fw - 32, fh - 32);
        [[fx + 16, fy + 16], [fx + fw - 16, fy + 16], [fx + 16, fy + fh - 16], [fx + fw - 16, fy + fh - 16]].forEach(([x, y]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = INK; ctx.fillRect(-9, -9, 18, 18); ctx.restore(); });
      }, 0, 0);
      let y = fy + 130;
      layer(E(0.1), () => label(`CERTIFICATE OF PAIR — ${YEAR}`, W / 2 + 3, y, INK2, 'center'));
      y += 96;
      const yh = y; layer(E(0.2), () => { font(800, 66, F_SERIF); txt('올해의 페어 칭호', W / 2, yh, INK, 'center'); });
      y += 52;
      const yo = y; layer(E(0.3), () => { rule(yo, 2, W / 2 - 90, 180); ctx.save(); ctx.translate(W / 2, yo + 1); ctx.rotate(Math.PI / 4); ctx.fillStyle = INK; ctx.fillRect(-8, -8, 16, 16); ctx.restore(); });
      y += 70;
      const f = fit(d.title, iw, 3, [96, 86, 76, 66], 800, F_SERIF); const lh = f.size * 1.3;
      f.lines.forEach((l, i) => { font(800, f.size, F_SERIF); const lw = ctx.measureText(l).width; marker(W / 2 - lw / 2 - 6, y + i * lh + f.size * 0.6, lw + 12, f.size * 0.42, E(1.0 + i * 0.25, 0.6), i); });
      const yt = y; layer(E(0.55), () => { font(800, f.size, F_SERIF); f.lines.forEach((l, i) => txt(l, W / 2, yt + f.size + i * lh, INK, 'center')); });
      y += f.size + (f.lines.length - 1) * lh + 80;
      const ys = y; layer(E(0.9), () => {
        font(400, 30, F_SANS);
        txt(`${josa(n.pc, '과', '와')} ${n.npc}, 위 두 사람은`, W / 2, ys, INK2, 'center');
        txt('올 한 해 서로를 놓지 않았으므로 이 칭호를 드립니다.', W / 2, ys + 46, INK2, 'center');
      });
      y += 130;
      const gx = fx + 80; const gw = fw - 160;
      d.gauges.forEach((g, i) => {
        const gy = y + i * 98; const e = E(1.3 + i * 0.15, 1.0);
        layer(E(1.2 + i * 0.15), () => {
          font(600, 30, F_SANS); txt(g.label, gx, gy, INK);
          font(600, 30, F_MONO); txt(String(Math.round(g.value * e)).padStart(2, '0') + '%', gx + gw, gy, INK, 'right');
          ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(gx, gy + 20, gw, 20);
          ctx.fillStyle = INK; ctx.fillRect(gx, gy + 20, gw * (g.value / 100) * e, 20);
          ctx.fillStyle = PAPER; for (let k = 1; k < 10; k++) ctx.fillRect(gx + (gw * k) / 10, gy + 32, 2, 8);
        });
      });
      y += d.gauges.length * 98 + 6;
      const yn = y; layer(E(2), () => { font(400, 24, F_SANS); txt('※ 기록을 바탕으로 재미로 매긴 수치예요', W / 2, yn, INK3, 'center'); });
      const yb = fy + fh - 96;
      layer(E(2.1), () => {
        font(700, 34, F_SERIF); txt(`${YEAR}년 12월 31일`, gx, yb - 8, INK);
        font(500, 26, F_SANS); txt('연말 결산 위원회', gx, yb + 38, INK2);
      });
      stamp(fx + fw - 190, yb - 30, -0.16, '인증', `PAIR ${YEAR}`, E(2.4, 0.5), true);
    }

    /* ---------- 6. 결산 대조표 ---------- */
    else if (idx === CATS.length + 2) {
      layer(E(0), () => {
        label(`LEDGER — ${YEAR}`, M, 232, INK2, 'left', 8);
        font(800, 76, F_SERIF); txt('결산 대조표', M - 4, 322, INK);
        font(400, 28, F_SANS); txt('항목별 기록 대조', W - M, 318, INK2, 'right');
      });
      const top = 370; const blockH = 314; const keyW = 176;
      layer(E(0.2), () => { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(M, top, maxW, blockH * CATS.length); }, 0, 0);
      CATS.forEach((cat, i) => {
        const y = top + i * blockH; const it = state.items[i];
        layer(E(0.35 + i * 0.18), () => {
          ctx.fillStyle = INK; ctx.fillRect(M, y, maxW, 58);
          font(600, 24, F_MONO); txt('0' + (i + 1), M + 26, y + 39, PAPER);
          font(700, 28, F_SANS); txt(cat.label, M + 84, y + 40, PAPER);
          const sm = val(it.summary);
          font(800, 38, F_SERIF); txt(ellipsize(sm || '기록 없음', maxW - 52), M + 26, y + 112, sm ? INK : INK3);
          rule(y + 130, 1.5, M, maxW, HAIR);
          ctx.fillStyle = HAIR; ctx.fillRect(M + keyW, y + 130, 1.5, 184);
          [['날짜', it.date, INK2], [n.pc, it.pc, deep(A)], [n.npc, it.npc, deep(B)], ['속마음', it.inner, INK2]].forEach(([k, v, c], r) => {
            const ry = y + 130 + r * 46;
            if (r) rule(ry, 1, M, maxW, HAIR);
            font(700, 24, F_SANS); txt(ellipsize(k, keyW - 40), M + 26, ry + 32, c);
            font(500, 27, F_SANS); const vv = (val(v) || '—').replace(/\n/g, ' ');
            txt(ellipsize(vv, maxW - keyW - 50), M + keyW + 24, ry + 33, val(v) ? INK : INK3);
          });
        }, 0, 20);
      });
    }

    /* ---------- 7. 한 줄 처방 (약봉투) ---------- */
    else {
      const x = M + 6; const y = 200; const w = maxW - 12; const hh = H - 200 - 210; const ix = x + 56; const iw = w - 112;
      let f = fit(d.rx, iw, 2, [66, 60, 54], 800, F_SANS); if (wrapLines(ctx, d.rx, iw).length > 2) f = fit(d.rx, iw, 5, [54, 48, 42, 38], 800, F_SANS); const lh = f.size * 1.48;
      layer(E(0, 0.8), () => {
        ctx.save(); ctx.shadowColor = 'rgba(60,40,10,.3)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = ENVELOPE; ctx.fillRect(x, y, w, hh); ctx.restore();
        ctx.fillStyle = hgrad(x, x + w, [A, B]); ctx.fillRect(x, y, w, 22);
        ctx.fillStyle = INK3; for (let k = x + 20; k < x + w - 20; k += 22) ctx.fillRect(k, y + 46, 11, 2);
        font(800, 96, F_SERIF); spaced(34, () => txt('약 봉 투', W / 2 + 17, y + 184, INK, 'center'));
        label(`PRESCRIPTION · ${YEAR} → ${YEAR + 1}`, W / 2 + 3, y + 236, INK2, 'center', 6);
        const gy = y + 286; const keyW = 200; const rowH = 70;
        const rows = [['환자명', `${n.pc} · ${n.npc}`], ['조제일자', `${YEAR}.12.31`], ['조제', '연말 결산 위원회']];
        ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(ix, gy, iw, rowH * rows.length);
        ctx.fillStyle = INK; ctx.fillRect(ix + keyW, gy, 1.5, rowH * rows.length);
        rows.forEach(([k, v], r) => {
          const ry = gy + r * rowH; if (r) rule(ry, 1.5, ix, iw, HAIR);
          font(700, 26, F_SANS); txt(k, ix + 26, ry + 45, INK2);
          font(600, 30, F_SANS); txt(ellipsize(v, iw - keyW - 50), ix + keyW + 26, ry + 46, INK);
        });
      }, 0, 60);
      const ry = y + 286 + 210 + 70;
      layer(E(0.5), () => {
        font(800, 104, F_SERIF); txt('R', ix - 4, ry + 74, INK); const rw = ctx.measureText('R').width;
        font(800, 56, F_SERIF); txt('x', ix + rw - 14, ry + 92, INK);
        label('내년 두 사람에게', ix + 110, ry + 30, INK2, 'left', 4);
        font(700, 30, F_SANS); txt('한 줄 처방 · 최종 판정', ix + 110, ry + 72, INK);
      });
      const dy = y + hh - 390;
      const th = f.size + (f.lines.length - 1) * lh;
      const tyy = Math.max(ry + 140, ry + 120 + (dy - (ry + 120) - th) / 2 - 10);
      layer(E(0.8), () => { font(800, f.size, F_SANS); f.lines.forEach((l, i) => txt(l, ix, tyy + f.size + i * lh, INK)); });
      layer(E(1.1), () => { rule(dy, 1.5, ix, iw, HAIR); label('복용법', ix, dy + 52, INK2, 'left', 4); font(500, 26, F_SANS); txt('1일 1회 · 365일분', ix + iw, dy + 52, INK2, 'right'); });
      const times = ['아침', '점심', '저녁', '자기 전']; const bw = (iw - 3 * 16) / 4;
      times.forEach((tm, k) => {
        const bx = ix + k * (bw + 16); const byy = dy + 80;
        layer(E(1.2 + k * 0.08), () => {
          ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(bx, byy, bw, 76);
          ctx.strokeRect(bx + 22, byy + 24, 28, 28);
          font(600, 28, F_SANS); txt(tm, bx + 66, byy + 48, INK);
        });
        const ce = E(1.6 + k * 0.12, 0.3);
        if (ce > 0.002) {
          ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath(); const p0 = [bx + 20, byy + 36]; const p1 = [bx + 34, byy + 52]; const p2 = [bx + 58, byy + 14];
          ctx.moveTo(...p0);
          if (ce < 0.4) ctx.lineTo(p0[0] + (p1[0] - p0[0]) * (ce / 0.4), p0[1] + (p1[1] - p0[1]) * (ce / 0.4));
          else { ctx.lineTo(...p1); const q = (ce - 0.4) / 0.6; ctx.lineTo(p1[0] + (p2[0] - p1[0]) * q, p1[1] + (p2[1] - p1[1]) * q); }
          ctx.stroke(); ctx.restore();
        }
      });
      layer(E(1.9), () => { font(400, 24, F_SANS); txt('※ 반드시 두 사람이 함께 복용할 것.', ix, dy + 210, INK3); });
      stamp(x + w - 190, y + hh - 104, -0.18, '최종 판정', `${YEAR} → ${YEAR + 1}`, E(2.3, 0.5));
    }
    ctx.restore();
  }

  /* 화면 낭독기용 각 장의 내용 */
  function pageText(i) {
    const n = names(); const d = derived();
    if (i === 0) return `${YEAR} 연말 결산 보고서 표지. 대상 ${n.pc}, ${n.npc}.`;
    if (i <= CATS.length) {
      const it = state.items[i - 1]; const v = (x) => val(x) || '기록 없음';
      return `장면 ${i}, ${CATS[i - 1].label}: ${v(it.summary)}. 날짜 ${v(it.date)}. ${n.pc}: ${v(it.pc)}. ${n.npc}: ${v(it.npc)}. 속마음: ${v(it.inner)}.`;
    }
    if (i === CATS.length + 1) return `올해의 페어 칭호: ${d.title}. ` + d.gauges.map((g) => `${g.label} ${g.value}%`).join(', ');
    if (i === CATS.length + 2) return '결산 대조표. ' + CATS.map((c, k) => `${c.label}: ${val(state.items[k].summary) || '기록 없음'}`).join('. ');
    return `한 줄 처방, 최종 판정: ${d.rx}`;
  }

  /* ---------- 화면: 서류를 한 장씩 ---------- */
  const deck = { idx: 0, raf: 0, k: 1, hinted: false };

  function sizeStage() {
    const st = $('#stage'); const cs = getComputedStyle(st);
    const aw = st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const ah = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    let w = aw; let hh = (w * PH) / PW; if (hh > ah) { hh = ah; w = (hh * PW) / PH; }
    const cv = $('#sheet'); const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.style.width = Math.floor(w) + 'px'; cv.style.height = Math.floor(hh) + 'px';
    cv.width = Math.max(1, Math.round(Math.floor(w) * dpr)); cv.height = Math.max(1, Math.round(Math.floor(hh) * dpr));
    deck.k = cv.width / PW;
  }
  function draw(t) {
    const ctx = $('#sheet').getContext('2d');
    ctx.setTransform(deck.k, 0, 0, $('#sheet').height / PH, 0, 0);
    paintPage(ctx, deck.idx, t);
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
    PAGE_NAMES.forEach((nm, k) => segs.append(h('li', {}, h('button', { type: 'button', class: 'seg', 'aria-label': (k + 1) + '번째 장: ' + nm, title: nm, onclick: () => goPage(k) }))));
    $('#deck-total').textContent = '/ ' + String(PAGE_COUNT).padStart(2, '0');
  }

  function goPage(i) {
    deck.idx = Math.max(0, Math.min(PAGE_COUNT - 1, i));
    const last = deck.idx === PAGE_COUNT - 1;
    $$('#segs li').forEach((li, k) => {
      li.classList.toggle('done', k < deck.idx); li.classList.toggle('now', k === deck.idx);
      if (k === deck.idx) li.firstElementChild.setAttribute('aria-current', 'step'); else li.firstElementChild.removeAttribute('aria-current');
    });
    $('#deck-now').textContent = String(deck.idx + 1).padStart(2, '0');
    $('#deck-name').textContent = PAGE_NAMES[deck.idx];
    $('#btn-page-prev').disabled = deck.idx === 0;
    $('#btn-page-next').hidden = last; $('#btn-save-all').hidden = !last; $('#deck-end').hidden = !last;
    $('#btn-rx').hidden = !!state.rx.trim();
    $('#btn-page-next').textContent = deck.idx === 0 ? '열람 시작' : deck.idx === PAGE_COUNT - 2 ? '최종 판정 보기' : '다음 장';
    $('#sheet').setAttribute('aria-label', pageText(deck.idx));
    sizeStage(); animate();
  }
  function openDeck() {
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
      /* 빈 곳을 탭하면 버튼을 숨겨 서류만 남깁니다 */
      const clean = el.classList.toggle('clean');
      if (clean && !deck.hinted) { deck.hinted = true; toast('버튼을 숨겼어요. 다시 탭하면 돌아와요'); }
    });
    el.addEventListener('pointercancel', () => { down = null; });
    $('#btn-page-prev').addEventListener('click', () => goPage(deck.idx - 1));
    $('#btn-page-next').addEventListener('click', () => goPage(deck.idx + 1));
    $('#btn-save').addEventListener('click', () => savePages([deck.idx]));
    $('#btn-save-all').addEventListener('click', () => savePages(PAGE_NAMES.map((_, k) => k)));
    $('#btn-copy').addEventListener('click', async () => toast((await copyText(reportText())) ? '결과를 복사했어요' : '복사에 실패했어요'));
    $('#btn-rx').addEventListener('click', () => { state.rxSeed = (state.rxSeed || 0) + 1; save(); goPage(deck.idx); });
    $('#btn-edit').addEventListener('click', () => { show('form'); goStep(0); });
    $('#btn-reset').addEventListener('click', resetAll);
    document.addEventListener('keydown', (e) => {
      if (!el.classList.contains('active') || e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { if (e.target.closest('button')) return; e.preventDefault(); goPage(deck.idx + 1); }
      else if (e.key === 'ArrowLeft') goPage(deck.idx - 1);
    });
    let rt;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (el.classList.contains('active')) { cancelAnimationFrame(deck.raf); sizeStage(); draw(null); } }, 120); });
  }

  function allText() {
    const n = names(); const d = derived();
    return [n.pc, n.npc, d.title, d.rx, d.docNo, 'PAIRRECAPANNUALREPORTCONTENTSSCENELEDGERCERTIFICATEOFPRESCRIPTIONSTATEMENTMEMODATENo0123456789×%/·→℞—…※',
      '연말 결산 보고서 두 사람의 한 해를 네 장면으로 결산합니다 대상 기간 문서번호 분류 페어 리캡 열람 주의 완료 속마음 올해의 칭호 위 은 올 해 서로를 놓지 않았으므로 이 드립니다 기록을 바탕으로 재미로 매긴 수치예요 년 월 일 위원회 인증 대조표 항목별 대조 기록 없음 날짜 약 봉 투 환자명 조제일자 조제 내년 에게 한 줄 처방 최종 판정 복용법 1일 1회 365일분 아침 점심 저녁 자기 전 반드시 함께 복용할 것 혼자 삼키면 효과 아직 적히지 않은 장면 과 와',
      ...PAGE_NAMES, ...CATS.flatMap((c) => [c.label, c.q]), ...GAUGES.map((g) => g.label), ...state.items.flatMap((i) => Object.values(i))].join('');
  }
  async function loadFonts() {
    if (!(document.fonts && document.fonts.load)) return;
    const text = allText();
    await Promise.all([`800 40px ${F_SERIF}`, `700 40px ${F_SERIF}`, `400 40px ${F_PEN}`, `500 40px ${F_MONO}`, `600 40px ${F_MONO}`, `400 40px ${F_SANS}`, `500 40px ${F_SANS}`, `700 40px ${F_SANS}`, `800 40px ${F_SANS}`]
      .map((f) => document.fonts.load(f, text).catch(() => null)));
  }

  function pageBlob(i) {
    const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
    paintPage(cv.getContext('2d'), i, null);
    return new Promise((res) => cv.toBlob(res, 'image/png'));
  }
  async function savePages(list) {
    toast(list.length > 1 ? `${list.length}장을 만드는 중…` : '이미지를 만드는 중…');
    try {
      await loadFonts();
      const files = [];
      for (const i of list) {
        const blob = await pageBlob(i); if (!blob) throw new Error('blob');
        files.push(new File([blob], `pair-recap-${YEAR}-${String(i + 1).padStart(2, '0')}.png`, { type: 'image/png' }));
      }
      const touch = matchMedia('(pointer: coarse)').matches;
      if (touch && navigator.canShare && navigator.canShare({ files })) {
        try { await navigator.share({ files, title: `${YEAR} 페어 리캡` }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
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

  function resetAll() {
    if (!confirm('입력한 기록을 모두 지우고 처음부터 다시 할까요?')) return;
    state = blank(); step = 0; restored = false;
    try { localStorage.removeItem(STORE_KEY); } catch (e) { /* noop */ }
    applyColors(); buildForm(); $('#resume-note').hidden = true; show('intro');
  }

  function reportText() {
    const n = names(); const d = derived();
    const out = [`✦ ${YEAR} 연말 결산 보고서 | ${n.pc} × ${n.npc}`, `올해의 칭호: ${d.title}`, ''];
    CATS.forEach((cat, i) => {
      const it = state.items[i]; const v = (x) => val(x) || '기록 없음';
      out.push(`${i + 1}. ${cat.emoji} ${cat.label} — ${v(it.summary)}`,
        `   · 날짜 느낌: ${v(it.date)}`, `   · ${n.pc} 반응: ${v(it.pc)}`, `   · ${n.npc} 반응: ${v(it.npc)}`, `   · 속마음: ${v(it.inner)}`, '');
    });
    out.push('℞ 내년 두 사람에게 한 줄 처방 (최종 판정)', d.rx);
    return out.join('\n');
  }

  /* ---------------------------------------------------------
     시작
     --------------------------------------------------------- */
  function init() {
    $$('[data-year]').forEach((el) => { el.textContent = YEAR; });
    applyColors(); buildForm(); bindDeck();
    $('#resume-note').hidden = !restored;

    $('#btn-start').addEventListener('click', () => { show('form'); goStep(step); });
    $('#btn-sample').addEventListener('click', () => {
      if (restored && !confirm('작성 중인 기록 대신 예시를 불러올까요? (기존 기록은 지워져요)')) return;
      state = Object.assign(blank(), JSON.parse(JSON.stringify(SAMPLE)));
      restored = false; step = 0; save(); applyColors(); buildForm(); openDeck();
    });
    $('#btn-home').addEventListener('click', () => show('intro'));
    $('#btn-prev').addEventListener('click', () => goStep(step - 1));
    $('#btn-next').addEventListener('click', () => {
      if (step === STEP_COUNT - 1) openDeck(); else goStep(step + 1);
    });
  }

  init();
})();
