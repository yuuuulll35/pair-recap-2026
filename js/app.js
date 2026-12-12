/* 두 사람의 연말 페어 리캡 — 서버 없이 브라우저에서만 동작합니다. */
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

  const PALETTE = ['#ff7ac3', '#ff8a5c', '#ffd166', '#8be28b', '#7ad7ff', '#8b9bff', '#c79bff', '#f4f1ea'];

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
    pc: '서하', npc: '이든', pcColor: '#ff7ac3', npcColor: '#7ad7ff', rx: '',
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

  const STEP_ICONS = ['✦', ...CATS.map((c) => c.emoji), '℞'];

  function buildForm() {
    const stage = $('#form-stage'); stage.textContent = '';
    const stepsEl = $('#steps'); stepsEl.textContent = '';

    STEP_ICONS.forEach((ic, i) => stepsEl.append(h('button', {
      type: 'button', class: 'step-dot', role: 'tab', 'aria-label': STEP_NAMES[i], title: STEP_NAMES[i], text: ic, onclick: () => goStep(i),
    })));

    /* 0. 페어 설정 */
    const ooc = h('details', { class: 'ooc-box', open: true },
      h('summary', { text: 'OOC 프롬프트' }),
      h('p', { text: '아래 문장을 채팅에 붙여 넣으면 네 항목과 처방을 정리해 줘요. 나온 내용을 다음 카드들에 옮겨 적으면 돼요.' }),
      h('pre', { text: oocPrompt() }),
      h('button', { type: 'button', class: 'btn ghost small', text: 'OOC 프롬프트 복사', onclick: async () => toast((await copyText(oocPrompt())) ? '프롬프트를 복사했어요' : '복사에 실패했어요') }));
    const nameInput = (prop, who, label) => {
      const input = h('input', { type: 'text', autocomplete: 'off', maxlength: '12', placeholder: `비워 두면 ${label}`, oninput: (e) => { state[prop] = e.target.value; save(); refreshNames(); markDone(); } });
      input.value = state[prop] || '';
      return h('label', { class: 'field' }, h('span', { class: 'lab' }, h('i', { class: 'dot ' + who }), h('span', { text: `${label} 이름` }), h('small', { text: '선택' })), input);
    };
    stage.append(h('div', { class: 'step' }, h('div', { class: 'card' },
      h('p', { class: 'card-no', text: 'STEP 0' }),
      h('h2', { class: 'card-title', text: '시작하기 전에' }),
      h('p', { class: 'card-desc', text: '채팅에서 OOC로 올해의 기록을 뽑아 오고, 두 사람의 이름과 이미지 컬러를 골라 주세요.' }),
      ooc,
      h('div', { class: 'grid2' }, nameInput('pc', 'a', 'PC'), nameInput('npc', 'b', 'NPC')),
      h('div', { class: 'grid2' },
        h('div', { class: 'field' }, h('span', { class: 'lab' }, h('i', { class: 'dot a' }), h('span', { 'data-tpl': '{pc} 컬러' })), swatchRow('pcColor')),
        h('div', { class: 'field' }, h('span', { class: 'lab' }, h('i', { class: 'dot b' }), h('span', { 'data-tpl': '{npc} 컬러' })), swatchRow('npcColor'))))));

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
      stage.append(h('div', { class: 'step' }, h('div', { class: 'card' },
        h('p', { class: 'card-no', text: `0${ci + 1} / 04` }),
        h('span', { class: 'card-emoji', text: cat.emoji, 'aria-hidden': 'true' }),
        h('h2', { class: 'card-title', text: cat.label }),
        h('p', { class: 'card-desc', text: cat.desc }),
        fields[0], fields[1], h('div', { class: 'grid2' }, fields[2], fields[3]), fields[4])));
    });

    /* 5. 처방 */
    const rxInput = h('textarea', { rows: '3', maxlength: '120', placeholder: '비워 두면 두 사람에게 어울리는 처방을 자동으로 내려 드려요', oninput: (e) => { state.rx = e.target.value; save(); markDone(); } });
    rxInput.value = state.rx;
    stage.append(h('div', { class: 'step' }, h('div', { class: 'card' },
      h('p', { class: 'card-no', text: 'FINAL' }),
      h('span', { class: 'card-emoji', text: '💊', 'aria-hidden': 'true' }),
      h('h2', { class: 'card-title', text: '내년 두 사람에게, 한 줄 처방' }),
      h('p', { class: 'card-desc', text: '최종 판정으로 찍힐 한 문장이에요. 직접 써도 되고, 맡겨도 돼요.' }),
      h('label', { class: 'field inner' }, h('span', { class: 'lab' }, '처방 ', h('small', { text: '선택' })), rxInput))));

    refreshNames(); goStep(step, true);
  }

  function refreshNames() {
    $$('[data-tpl]').forEach((el) => { el.textContent = fill(el.dataset.tpl); });
  }

  function markDone() {
    $$('.step-dot').forEach((d, i) => {
      const done = i === 0 ? true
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
    $('#btn-next').firstElementChild.textContent = step === STEP_COUNT - 1 ? '리캡 보기 ✦' : '다음';
    markDone();
    if (!silent) window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }
  /* ---------------------------------------------------------
     리캡 — 모든 장은 1080×1920 캔버스에 직접 그립니다.
     화면의 리캡도 같은 함수로 그리므로 저장 이미지와 똑같습니다.
     --------------------------------------------------------- */
  const PW = 1080; const PH = 1920;
  const F_SANS = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
  const F_DISP = '"LotteriaChab", ' + F_SANS;
  const F_ACC = '"Tenada", ' + F_SANS;
  const NIGHT = '#0b0716'; const INK = '#170b28'; const CARD = '#fffdf8'; const STAMP = '#e0245e';
  const MUTED = 'rgba(255,255,255,.68)'; const DIM = 'rgba(255,255,255,.42)'; const LINE = 'rgba(255,255,255,.18)';
  const PAGE_COUNT = CATS.length + 4;
  const PAGE_NAMES = ['시작', ...CATS.map((c) => c.label), '올해의 페어 칭호', '연말 결산 보고서', '한 줄 처방'];
  const ANIM_END = 3.4;

  const val = (v) => (v && v.trim() ? v.trim() : '');
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const backOut = (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
  const rgb = (hex) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); const v = m ? parseInt(m[1], 16) : 0x888888; return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
  const rgba = (hex, a) => { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; };
  const mix = (h1, h2, r) => { const a = rgb(h1); const b = rgb(h2); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * r).toString(16).padStart(2, '0')).join(''); };
  const lum = (hex) => { const [r, g, b] = rgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const inkOn = (bg) => (lum(bg) > 0.3 ? INK : '#ffffff');
  const soft = (c) => mix(c, '#ffffff', 0.3);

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
    const W = PW; const H = PH; const M = 80; const maxW = W - M * 2;
    const T = t == null ? ANIM_END : t;
    const E = (delay, dur = 0.6) => (t == null ? 1 : easeOut(clamp01((t - delay) / dur)));

    const font = (w, s, f) => { ctx.font = `${w} ${s}px ${f}`; };
    const txt = (str, x, y, color, align) => { ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.fillText(str, x, y); };
    const layer = (e, fn, dx = 0, dy = 40) => { if (e <= 0.002) return; ctx.save(); ctx.globalAlpha = e; ctx.translate((1 - e) * dx, (1 - e) * dy); fn(); ctx.restore(); };
    const pop = (e, cx, cy, fn, from = 0.3) => { if (e <= 0.002) return; const s = from + (1 - from) * backOut(e); ctx.save(); ctx.globalAlpha = Math.min(1, e * 1.6); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
    const ellipsize = (line, mw) => { if (ctx.measureText(line).width <= mw) return line; let s = line; while (s.length > 1 && ctx.measureText(s + '…').width > mw) s = s.slice(0, -1); return s.trimEnd() + '…'; };
    const lines = (str, mw, maxLines) => { const ls = wrapLines(ctx, str, mw); if (ls.length <= maxLines) return ls; const cut = ls.slice(0, maxLines); cut[maxLines - 1] = ellipsize(cut[maxLines - 1] + '…', mw); return cut; };
    const fit = (str, mw, maxLines, sizes, w, f) => {
      /* 마지막 줄에 한두 글자만 남지 않는 크기를 먼저 고릅니다 */
      const ok = (ls) => ls.length === 1 || ls[ls.length - 1].replace(/\s/g, '').length >= 3;
      for (const s of sizes) { font(w, s, f); const ls = wrapLines(ctx, str, mw); if (ls.length <= maxLines && ok(ls)) return { size: s, lines: ls }; }
      for (const s of sizes) { font(w, s, f); const ls = wrapLines(ctx, str, mw); if (ls.length <= maxLines) return { size: s, lines: ls }; }
      const s = sizes[sizes.length - 1]; font(w, s, f); return { size: s, lines: lines(str, mw, maxLines) };
    };
    const spaced = (px, fn) => { const ok = 'letterSpacing' in ctx; if (ok) ctx.letterSpacing = px + 'px'; fn(); if (ok) ctx.letterSpacing = '0px'; };
    const circle = (x, y, r, fillC, stroke, lw) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fillC) { ctx.fillStyle = fillC; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); } };
    const hgrad = (x0, x1, stops) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
    const blob = (x, y, r, color, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(color, a)); g.addColorStop(0.55, rgba(color, a * 0.35)); g.addColorStop(1, rgba(color, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
    const sparkle = (x, y, k, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y - k); ctx.quadraticCurveTo(x, y, x + k, y); ctx.quadraticCurveTo(x, y, x, y + k); ctx.quadraticCurveTo(x, y, x - k, y); ctx.quadraticCurveTo(x, y, x, y - k); ctx.fill(); };
    const eyebrow = (str, x, y, align = 'left', color = MUTED) => { font(800, 26, F_SANS); spaced(8, () => txt(str, x + (align === 'center' ? 4 : 0), y, color, align)); };

    /* 밤하늘: 장마다 PC·NPC 색이 다른 자리에서 번지고, 별이 반짝입니다 */
    const sky = (seed, c1, c2) => {
      ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, W, H);
      const r = rng(seed);
      blob(W * (0.05 + r() * 0.3), H * (0.06 + r() * 0.18), 1100, c1, 0.7);
      blob(W * (0.7 + r() * 0.3), H * (0.5 + r() * 0.3), 1150, c2, 0.62);
      blob(W * (0.3 + r() * 0.4), H * 1.05, 950, '#7c4dff', 0.5);
      for (let i = 0; i < 130; i++) {
        const x = r() * W; const y = r() * H; const s = 0.8 + r() * 2.6; const ph = r() * 6.28; const sp = 0.8 + r() * 1.6;
        const tw = 0.5 + 0.5 * Math.sin(T * sp * 2 + ph);
        ctx.globalAlpha = (0.25 + r() * 0.55) * (0.45 + 0.55 * tw); circle(x, y, s, '#ffffff');
      }
      for (let i = 0; i < 7; i++) {
        const x = r() * W; const y = r() * H; const k = 10 + r() * 14; const ph = r() * 6.28;
        ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(T * 1.3 + ph)); sparkle(x, y, k, '#ffffff');
      }
      ctx.globalAlpha = 1;
    };
    /* 두 사람을 잇는 별자리 */
    const star = (x, y, k, c, e) => {
      if (e <= 0.002) return;
      ctx.save(); ctx.globalAlpha = e;
      const g = ctx.createRadialGradient(x, y, 0, x, y, k * 5); g.addColorStop(0, rgba(c, 0.75)); g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g; ctx.fillRect(x - k * 5, y - k * 5, k * 10, k * 10);
      sparkle(x, y, k * (0.6 + 0.4 * e), '#ffffff'); circle(x, y, k * 0.3, mix(c, '#ffffff', 0.5));
      ctx.restore();
    };
    const link = (x0, y0, x1, y1, e) => {
      if (e <= 0.002) return;
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.setLineDash([2, 14]); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + (x1 - x0) * e, y0 + (y1 - y0) * e); ctx.stroke(); ctx.restore();
    };
    const head = () => {
      eyebrow(`${YEAR} PAIR RECAP`, M, 118);
      font(800, 28, F_SANS); const pw = ctx.measureText(n.pc).width; const nw = ctx.measureText(n.npc).width; const xw = 46;
      let x = W - M - (pw + nw + xw + 44);
      circle(x + 8, 108, 8, A); x += 22; txt(n.pc, x, 118, '#ffffff'); x += pw;
      font(400, 26, F_SANS); txt('×', x + xw / 2, 117, DIM, 'center'); x += xw;
      circle(x + 8, 108, 8, B); x += 22; font(800, 28, F_SANS); txt(n.npc, x, 118, '#ffffff');
    };
    const foot = () => {
      font(700, 24, F_SANS); spaced(6, () => txt(`PAIR RECAP  ·  ${String(idx + 1).padStart(2, '0')} / ${String(PAGE_COUNT).padStart(2, '0')}`, W / 2 + 3, H - 74, DIM, 'center'));
    };
    /* 흰 띠 위에 올린 굵은 글자 — 그림자 띠는 두 사람의 색 */
    const boxed = (str, size, x, y, shadowC, align = 'left') => {
      font(400, size, F_ACC); const w = ctx.measureText(str).width; const pad = size * 0.34; const bh = size * 1.36; const bw = w + pad * 2;
      const x0 = align === 'center' ? x - bw / 2 : x;
      if (shadowC) { ctx.fillStyle = shadowC; rrect(ctx, x0 + 12, y + 12, bw, bh, 10); ctx.fill(); }
      ctx.fillStyle = '#ffffff'; rrect(ctx, x0, y, bw, bh, 10); ctx.fill();
      txt(str, x0 + pad, y + size * 1.06, INK); return bw;
    };
    const chip = (str, x, y, rot, left) => {
      font(700, 30, F_SANS); const w = ctx.measureText(str).width + 56; const x0 = left ? x : x - w;
      ctx.save(); ctx.translate(x0 + w / 2, y); ctx.rotate(rot);
      ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#ffffff'; rrect(ctx, -w / 2, -34, w, 68, 34); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.textBaseline = 'middle'; txt(str, 0, 2, INK, 'center'); ctx.restore(); ctx.textBaseline = 'alphabetic';
    };
    /* 블록을 먼저 재고 세로 가운데에 놓습니다 */
    const stack = (blocks, top, bottom) => {
      const total = blocks.reduce((s, b, i) => s + b.hh + (i ? b.gap : 0), 0);
      let y = top + Math.max(0, (bottom - top - total) / 2);
      blocks.forEach((b, i) => { if (i) y += b.gap; b.draw(y); y += b.hh; });
    };

    ctx.save();
    ctx.clearRect(0, 0, W, H); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.globalAlpha = 1;
    rrect(ctx, 0, 0, W, H, 0); ctx.clip();

    /* ---------- 0. 표지 ---------- */
    if (idx === 0) {
      sky(hash('cover' + YEAR), A, B);
      head();
      const yy = 820;
      layer(E(0, 1.0), () => {
        let s = 440; font(400, s, F_DISP); while (ctx.measureText(String(YEAR)).width > W - 70 && s > 200) { s -= 10; font(400, s, F_DISP); }
        const w = ctx.measureText(String(YEAR)).width;
        ctx.save(); ctx.shadowColor = rgba(mix(A, B, 0.5), 0.6); ctx.shadowBlur = 80;
        txt(String(YEAR), W / 2, yy, hgrad(W / 2 - w / 2, W / 2 + w / 2, [A, '#ffffff', B]), 'center'); ctx.restore();
      }, 0, 80);
      const sa = [150, 520]; const sb = [W - 140, 900];
      link(sa[0], sa[1], sb[0], sb[1], E(0.7, 1.1));
      star(sa[0], sa[1], 30, A, E(0.4)); star(sb[0], sb[1], 30, B, E(1.2));
      layer(E(0.35), () => { font(400, 124, F_DISP); txt('두 사람의', W / 2, yy + 230, '#ffffff', 'center'); });
      layer(E(0.55), () => {
        let s = 132; font(400, s, F_DISP); while (ctx.measureText('연말 페어 리캡').width > W - 120 && s > 70) { s -= 4; font(400, s, F_DISP); }
        const w = ctx.measureText('연말 페어 리캡').width; txt('연말 페어 리캡', W / 2, yy + 390, hgrad(W / 2 - w / 2, W / 2 + w / 2, [A, '#ffffff', B]), 'center');
      });
      layer(E(0.8), () => { font(500, 36, F_SANS); txt('싸우고, 달래고, 챙기고, 부르는 이름이 달라지기까지.', W / 2, yy + 490, MUTED, 'center'); txt('올해 두 사람의 로그를 네 장면으로 펼쳐볼게요.', W / 2, yy + 544, MUTED, 'center'); });
      const chips = [[M - 10, 300, -0.12, true], [W - M + 10, 410, 0.1, false], [M, 1660, 0.07, true], [W - M, 1550, -0.08, false]];
      CATS.forEach((c, k) => { const [x, y, rot, left] = chips[k]; pop(E(1.0 + k * 0.15), x, y, () => chip(c.emoji + ' ' + c.label, x, y, rot, left)); });
      foot();
    }

    /* ---------- 1~4. 네 장면 ---------- */
    else if (idx <= CATS.length) {
      const ci = idx - 1; const cat = CATS[ci]; const it = state.items[ci];
      const c1 = ci % 2 === 0 ? A : B; const c2 = ci % 2 === 0 ? B : A;
      sky(hash(cat.key + YEAR), c1, c2);
      layer(E(0, 1.2), () => { font(400, 780, F_DISP); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.textAlign = 'right'; ctx.strokeText('0' + (ci + 1), W + 110, 1020); }, 0, 0);
      head();
      const blocks = [];
      font(400, 36, F_SANS); const qs = lines(cat.q, maxW, 2);
      blocks.push({ hh: 116, gap: 0, draw: (y) => {
        layer(E(0.1), () => eyebrow(`SCENE 0${ci + 1}`, M, y + 26));
        layer(E(0.2), () => boxed(`${cat.emoji} ${cat.label}`, 40, M, y + 52, c1), -40, 0);
      } });
      blocks.push({ hh: qs.length * 52, gap: 40, draw: (y) => layer(E(0.4), () => { font(400, 36, F_SANS); qs.forEach((l, i) => txt(l, M, y + 38 + i * 52, MUTED)); }) });
      const sm = val(it.summary);
      if (sm) {
        const f = fit(sm, maxW - 70, 3, [100, 90, 80, 70, 62], 400, F_ACC); const lh = f.size * 1.36 + 20;
        blocks.push({ hh: f.lines.length * lh, gap: 40, draw: (y) => f.lines.forEach((l, i) => layer(E(0.8 + i * 0.2, 0.55), () => boxed(l, f.size, M, y + i * lh, i % 2 ? c2 : c1), -70, 0)) });
      } else blocks.push({ hh: 90, gap: 40, draw: (y) => layer(E(0.8), () => { font(400, 70, F_ACC); txt('아직 적히지 않은 장면', M, y + 70, DIM); }) });
      if (val(it.date)) blocks.push({ hh: 40, gap: 34, draw: (y) => layer(E(1.25), () => { font(600, 32, F_SANS); ctx.fillStyle = MUTED; ctx.fillRect(M, y + 18, 36, 3); txt(ellipsize(val(it.date), maxW - 60), M + 54, y + 32, MUTED); }) });
      const bubble = (who, text, e) => {
        const c = who === 'a' ? A : B; const nm = who === 'a' ? n.pc : n.npc; const left = who === 'a';
        font(500, 36, F_SANS); const ls = lines(text, 720, 3); const tw = Math.max(...ls.map((l) => ctx.measureText(l).width));
        const bw = tw + 76; const bh = 48 + ls.length * 52;
        blocks.push({ hh: 46 + bh, gap: blocks.length && blocks[blocks.length - 1].bubble ? 22 : 46, bubble: true, draw: (y) => layer(e, () => {
          const x = left ? M : W - M - bw;
          font(800, 26, F_SANS); spaced(2, () => txt(nm, left ? M + 6 : W - M - 6, y + 28, soft(c), left ? 'left' : 'right'));
          const by = y + 46; const r = 40; const rs = 10;
          ctx.beginPath(); ctx.moveTo(x + r, by); ctx.arcTo(x + bw, by, x + bw, by + bh, r); ctx.arcTo(x + bw, by + bh, x, by + bh, left ? r : rs);
          ctx.arcTo(x, by + bh, x, by, left ? rs : r); ctx.arcTo(x, by, x + bw, by, r); ctx.closePath();
          ctx.save(); ctx.shadowColor = rgba(c, 0.5); ctx.shadowBlur = 40; ctx.fillStyle = c; ctx.fill(); ctx.restore();
          font(500, 36, F_SANS); ls.forEach((l, i) => txt(l, x + 38, by + 62 + i * 52, inkOn(c)));
        }, left ? -80 : 80, 0) });
      };
      if (val(it.pc)) bubble('a', val(it.pc), E(1.55));
      if (val(it.npc)) bubble('b', val(it.npc), E(1.9));
      if (val(it.inner)) {
        font(500, 38, F_SANS); const ls = lines(val(it.inner), maxW - 96, 3); const bh = 96 + ls.length * 56;
        blocks.push({ hh: bh + 30, gap: 70, draw: (y) => layer(E(2.35, 0.8), () => {
          const x = M; const by = y + 30;
          circle(x + 56, y + 6, 9, null, 'rgba(255,255,255,.55)', 2.5); circle(x + 88, y + 22, 13, null, 'rgba(255,255,255,.55)', 2.5);
          rrect(ctx, x, by, maxW, bh, 44); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill();
          ctx.setLineDash([10, 10]); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
          font(400, 30, F_ACC); spaced(4, () => txt('속마음', x + 44, by + 62, mix(mix(A, B, 0.5), '#ffffff', 0.45)));
          font(500, 38, F_SANS); ls.forEach((l, i) => txt(l, x + 44, by + 120 + i * 56, '#ffffff'));
        }) });
      }
      stack(blocks, 180, H - 130);
      foot();
    }

    /* ---------- 5. 올해의 페어 칭호 ---------- */
    else if (idx === CATS.length + 1) {
      sky(hash('title' + YEAR), mix(A, B, 0.3), B);
      head();
      const blocks = [];
      blocks.push({ hh: 116, gap: 0, draw: (y) => { layer(E(0.05), () => eyebrow('PAIR OF THE YEAR', M, y + 26)); layer(E(0.15), () => boxed('🏆 올해의 페어 칭호', 40, M, y + 52, A), -40, 0); } });
      const f = fit(d.title, maxW - 110, 4, [108, 96, 86, 76, 68], 400, F_ACC); const lh = f.size * 1.36 + 20;
      blocks.push({ hh: f.lines.length * lh, gap: 56, draw: (y) => f.lines.forEach((l, i) => {
        const x = M + (i % 2) * 44; layer(E(0.55 + i * 0.22, 0.55), () => boxed(l, f.size, x, y + i * lh, i % 2 ? B : A), -70, 0);
      }) });
      d.gauges.forEach((g, i) => {
        const c = i % 2 ? B : A;
        blocks.push({ hh: 112, gap: i ? 22 : 70, draw: (y) => {
          const e = E(1.4 + i * 0.16, 1.1);
          layer(E(1.3 + i * 0.16), () => {
            font(700, 34, F_SANS); txt(g.label, M, y + 62, '#ffffff');
            font(400, 84, F_ACC); txt(Math.round(g.value * e) + '%', W - M, y + 74, soft(c), 'right');
            ctx.fillStyle = LINE; rrect(ctx, M, y + 98, maxW, 10, 5); ctx.fill();
            ctx.fillStyle = hgrad(M, W - M, [A, B]); rrect(ctx, M, y + 98, Math.max(10, maxW * (g.value / 100) * e), 10, 5); ctx.fill();
          });
        } });
      });
      blocks.push({ hh: 30, gap: 40, draw: (y) => layer(E(2.2), () => { font(500, 26, F_SANS); txt('※ 기록을 바탕으로 재미로 매긴 수치예요', M, y + 26, DIM); }) });
      stack(blocks, 180, H - 130);
      foot();
    }

    /* ---------- 6. 연말 결산 보고서 ---------- */
    else if (idx === CATS.length + 2) {
      sky(hash('report' + YEAR), B, A);
      head();
      layer(E(0), () => eyebrow('ALL FOUR SCENES', M, 232));
      layer(E(0.12), () => { font(400, 92, F_ACC); txt('연말 결산 보고서', M, 336, '#ffffff'); });
      const top = 392; const rowH = 314; const px = M + 40; const pw = maxW - 80;
      layer(E(0.25, 0.7), () => {
        rrect(ctx, M, top, maxW, rowH * CATS.length, 44); ctx.fillStyle = 'rgba(10,5,24,.62)'; ctx.fill();
        ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.stroke();
      }, 0, 30);
      CATS.forEach((cat, i) => {
        const y = top + i * rowH; const it = state.items[i]; const c = i % 2 ? B : A;
        layer(E(0.45 + i * 0.18), () => {
          circle(px + 26, y + 62, 26, c); font(400, 30, F_ACC); txt(String(i + 1), px + 26, y + 73, inkOn(c), 'center');
          font(700, 27, F_SANS); txt(`${cat.emoji} ${cat.label}`, px + 70, y + 72, MUTED);
          const sm = val(it.summary); font(400, 44, F_ACC); txt(ellipsize(sm || '기록 없음', pw), px, y + 140, sm ? '#ffffff' : DIM);
          [['날짜', it.date, MUTED], [n.pc, it.pc, soft(A)], [n.npc, it.npc, soft(B)], ['속마음', it.inner, MUTED]].forEach(([k, v, kc], r) => {
            const ry = y + 196 + r * 40;
            font(800, 25, F_SANS); txt(ellipsize(k, 120), px, ry, kc);
            font(500, 28, F_SANS); const vv = (val(v) || '—').replace(/\n/g, ' ');
            txt(ellipsize(vv, pw - 150), px + 150, ry, val(v) ? 'rgba(255,255,255,.88)' : DIM);
          });
          if (i < CATS.length - 1) { ctx.fillStyle = LINE; ctx.fillRect(px, y + rowH - 1, pw, 2); }
        }, 0, 24);
      });
      foot();
    }

    /* ---------- 7. 한 줄 처방 · 최종 판정 ---------- */
    else {
      sky(hash('rx' + YEAR), A, B);
      head();
      const cx = W / 2; const cw = 900;
      const f = fit(d.rx, cw - 130, 6, [68, 60, 54, 48, 42], 800, F_SANS); const lh = f.size * 1.45;
      const ch = Math.max(640, 340 + f.lines.length * lh + 230); const y0 = Math.max(190, (H - (300 + ch)) / 2);
      layer(E(0), () => eyebrow('내년 두 사람에게', W / 2, y0 + 26, 'center'));
      layer(E(0.15), () => { font(400, 116, F_ACC); txt('한 줄 처방', W / 2, y0 + 170, '#ffffff', 'center'); });
      const cy = y0 + 280 + ch / 2;
      layer(E(0.5, 0.8), () => {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.026); ctx.translate(-cx, -cy);
        const x = cx - cw / 2; const y = cy - ch / 2;
        ctx.save(); ctx.shadowColor = rgba(mix(A, B, 0.5), 0.55); ctx.shadowBlur = 90; ctx.shadowOffsetY = 30; rrect(ctx, x, y, cw, ch, 44); ctx.fillStyle = CARD; ctx.fill(); ctx.restore();
        ctx.save(); rrect(ctx, x, y, cw, ch, 44); ctx.clip(); ctx.fillStyle = hgrad(x, x + cw, [A, B]); ctx.fillRect(x, y, cw, 22); ctx.restore();
        font(400, 62, F_ACC); txt('R', x + 64, y + 140, INK); const rw = ctx.measureText('R').width; font(400, 34, F_ACC); txt('x', x + 64 + rw - 4, y + 150, INK);
        font(400, 54, F_ACC); txt('처방전', x + 64 + rw + 40, y + 138, INK);
        font(700, 30, F_SANS); txt(`${YEAR} → ${YEAR + 1}`, x + cw - 64, y + 132, rgba(INK, 0.55), 'right');
        ctx.setLineDash([10, 12]); ctx.strokeStyle = rgba(INK, 0.25); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 64, y + 186); ctx.lineTo(x + cw - 64, y + 186); ctx.stroke(); ctx.setLineDash([]);
        font(700, 32, F_SANS); txt(`${n.pc} · ${n.npc} 님께`, x + 64, y + 258, rgba(INK, 0.6));
        font(800, f.size, F_SANS); f.lines.forEach((l, i) => txt(l, x + 64, y + 346 + i * lh, INK));
        font(600, 28, F_SANS); txt('복용법  하루 한 번, 365일', x + 64, y + ch - 64, rgba(INK, 0.5));
        ctx.restore();
      });
      pop(E(1.5, 0.5), cx + 300, cy + ch / 2 - 150, () => {
        ctx.save(); ctx.translate(cx + 300, cy + ch / 2 - 150); ctx.rotate(-0.26); ctx.globalAlpha *= 0.92;
        circle(0, 0, 116, 'rgba(224,36,94,.08)', STAMP, 7); circle(0, 0, 98, null, STAMP, 3);
        font(400, 54, F_ACC); ctx.textBaseline = 'middle'; txt('최종', 0, -28, STAMP, 'center'); txt('판정', 0, 36, STAMP, 'center'); ctx.textBaseline = 'alphabetic';
        ctx.restore();
      }, 2.6);
      foot();
    }
    ctx.restore();
  }

  /* 화면 낭독기용 각 장의 내용 */
  function pageText(i) {
    const n = names(); const d = derived();
    if (i === 0) return `${YEAR} 두 사람의 연말 페어 리캡. ${n.pc}, ${n.npc}.`;
    if (i <= CATS.length) {
      const it = state.items[i - 1]; const v = (x) => val(x) || '기록 없음';
      return `장면 ${i}, ${CATS[i - 1].label}: ${v(it.summary)}. 날짜 ${v(it.date)}. ${n.pc}: ${v(it.pc)}. ${n.npc}: ${v(it.npc)}. 속마음: ${v(it.inner)}.`;
    }
    if (i === CATS.length + 1) return `올해의 페어 칭호: ${d.title}. ` + d.gauges.map((g) => `${g.label} ${g.value}%`).join(', ');
    if (i === CATS.length + 2) return '연말 결산 보고서. ' + CATS.map((c, k) => `${c.label}: ${val(state.items[k].summary) || '기록 없음'}`).join('. ');
    return `한 줄 처방, 최종 판정: ${d.rx}`;
  }

  /* ---------- 화면: 리캡을 한 장씩 ---------- */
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
    $('#btn-page-next').firstElementChild.textContent = deck.idx === 0 ? '시작하기' : deck.idx === PAGE_COUNT - 2 ? '최종 판정 보기' : '다음';
    if (last) setTimeout(() => { if ($('#deck').classList.contains('active') && deck.idx === PAGE_COUNT - 1) confetti(); }, reduced ? 0 : 1700);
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
      /* 빈 곳을 탭하면 버튼을 숨겨 캡처하기 좋은 화면만 남깁니다 */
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
    return [n.pc, n.npc, d.title, d.rx, 'PAIRRECAPSCENEOFTHEYEARx0123456789×%/·→—…※', '두 사람의 연말 페어 리캡 싸우고 달래고 챙기고 부르는 이름이 달라지기까지 올해 로그를 네 장면으로 펼쳐볼게요 올해의 페어 칭호 연말 결산 보고서 기록 없음 날짜 속마음 아직 적히지 않은 장면 재미로 매긴 수치예요 내년 두 사람에게 한 줄 처방 처방전 님께 복용법 하루 한 번 365일 최종 판정',
      ...CATS.flatMap((c) => [c.label, c.q]), ...GAUGES.map((g) => g.label), ...state.items.flatMap((i) => Object.values(i))].join('');
  }
  async function loadFonts() {
    if (!(document.fonts && document.fonts.load)) return;
    const text = allText();
    await Promise.all([`400 40px ${F_DISP}`, `400 40px ${F_ACC}`, `400 40px ${F_SANS}`, `500 40px ${F_SANS}`, `600 40px ${F_SANS}`, `700 40px ${F_SANS}`, `800 40px ${F_SANS}`]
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
    const out = [`✦ ${YEAR} 페어 리캡 | ${n.pc} × ${n.npc}`, `올해의 칭호: ${d.title}`, ''];
    CATS.forEach((cat, i) => {
      const it = state.items[i]; const v = (x) => val(x) || '기록 없음';
      out.push(`${i + 1}. ${cat.emoji} ${cat.label} — ${v(it.summary)}`,
        `   · 날짜 느낌: ${v(it.date)}`, `   · ${n.pc} 반응: ${v(it.pc)}`, `   · ${n.npc} 반응: ${v(it.npc)}`, `   · 속마음: ${v(it.inner)}`, '');
    });
    out.push('℞ 내년 두 사람에게 한 줄 처방 (최종 판정)', d.rx);
    return out.join('\n');
  }

  /* ---------------------------------------------------------
     배경 별빛 · 컨페티
     --------------------------------------------------------- */
  function initSky() {
    const cv = $('#sky'); const ctx = cv.getContext('2d');
    let W, H, stars = [], dpr, mx = 0, my = 0;
    const resize = () => {
      dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(150, (W * H) / 9000));
      stars = Array.from({ length: count }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.5 + 0.3, p: Math.random() * 6.28, s: Math.random() * 0.9 + 0.3, v: Math.random() * 0.14 + 0.03, big: Math.random() < 0.08 }));
    };
    const frame = (t) => {
      ctx.clearRect(0, 0, W, H);
      for (const s of stars) {
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.001 * s.s + s.p));
        s.y -= s.v; if (s.y < -6) { s.y = H + 6; s.x = Math.random() * W; }
        const x = s.x + mx * s.r * 5; const y = s.y + my * s.r * 5;
        ctx.globalAlpha = tw * 0.9; ctx.fillStyle = '#fff';
        if (s.big) { const k = s.r * 3.4 * tw; ctx.beginPath(); ctx.moveTo(x, y - k); ctx.quadraticCurveTo(x, y, x + k, y); ctx.quadraticCurveTo(x, y, x, y + k); ctx.quadraticCurveTo(x, y, x - k, y); ctx.quadraticCurveTo(x, y, x, y - k); ctx.fill(); }
        else { ctx.beginPath(); ctx.arc(x, y, s.r, 0, 6.28); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      if (!reduced && !document.hidden) requestAnimationFrame(frame);
    };
    addEventListener('resize', resize);
    addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !reduced) requestAnimationFrame(frame); });
    resize(); requestAnimationFrame(frame);
  }

  let confettiRaf = 0;
  function confetti() {
    if (reduced) return;
    const cv = $('#confetti'); const ctx = cv.getContext('2d');
    const dpr = Math.min(2, devicePixelRatio || 1); const W = innerWidth; const H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = [state.pcColor, state.npcColor, '#ffffff', '#ffd166', '#c79bff'];
    const ps = Array.from({ length: 150 }, (_, i) => {
      const side = i % 2 ? 1 : -1; const ang = (-Math.PI / 2) + side * (0.25 + Math.random() * 0.75);
      const sp = 9 + Math.random() * 12;
      return { x: W / 2 - side * W * 0.42, y: H * 0.78, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, w: 6 + Math.random() * 7, hh: 4 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: cols[i % cols.length], life: 1 };
    });
    cancelAnimationFrame(confettiRaf);
    const step = () => {
      ctx.clearRect(0, 0, W, H); let alive = false;
      for (const p of ps) {
        p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 0.006;
        if (p.life <= 0 || p.y > H + 30) continue; alive = true;
        ctx.save(); ctx.globalAlpha = Math.min(1, p.life * 2); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.hh / 2, p.w, p.hh * Math.abs(Math.cos(p.rot * 2)) + 1); ctx.restore();
      }
      if (alive) confettiRaf = requestAnimationFrame(step); else ctx.clearRect(0, 0, W, H);
    };
    confettiRaf = requestAnimationFrame(step);
  }

  /* ---------------------------------------------------------
     시작
     --------------------------------------------------------- */
  function init() {
    $$('[data-year]').forEach((el) => { el.textContent = YEAR; });
    applyColors(); buildForm(); bindDeck(); initSky();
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
