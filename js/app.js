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

  const PALETTE = ['#ff4fa8', '#ff8ad8', '#c48bff', '#8b9bff', '#7fd8ff', '#8cffc9', '#fff07a', '#ff7a7a'];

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
    pc: '서하', npc: '이든', pcColor: '#ff4fa8', npcColor: '#7fd8ff', rx: '',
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

  const STEP_ICONS = ['✦', ...CATS.map((c) => c.emoji), '💊'];
  const FILE_NAMES = ['setup.exe', 'fight.log', 'soothe.log', 'care.log', 'name.log', 'rx.exe'];
  const win = (i, no, ...kids) => h('div', { class: 'card' },
    h('div', { class: 'win-bar' }, h('b', { text: FILE_NAMES[i] })),
    h('div', { class: 'card-body' }, h('p', { class: 'card-no' }, h('span', { text: no }), h('span', { text: `${String(i + 1).padStart(2, '0')} / ${String(STEP_COUNT).padStart(2, '0')}` })), ...kids));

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
    stage.append(h('div', { class: 'step' }, win(0, 'SETUP',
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
      stage.append(h('div', { class: 'step' }, win(ci + 1, `FILE 0${ci + 1}`,
        h('span', { class: 'card-emoji', text: cat.emoji, 'aria-hidden': 'true' }),
        h('h2', { class: 'card-title', text: cat.label }),
        h('p', { class: 'card-desc', text: cat.desc }),
        fields[0], fields[1], h('div', { class: 'grid2' }, fields[2], fields[3]), fields[4])));
    });

    /* 5. 처방 */
    const rxInput = h('textarea', { rows: '3', maxlength: '120', placeholder: '비워 두면 두 사람에게 어울리는 처방을 자동으로 내려 드려요', oninput: (e) => { state.rx = e.target.value; save(); markDone(); } });
    rxInput.value = state.rx;
    stage.append(h('div', { class: 'step' }, win(STEP_COUNT - 1, 'FINAL',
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
  const F_PX = '"Galmuri11", ' + F_SANS;
  const F_MONO = '"GalmuriMono11", "Galmuri11", ' + F_SANS;
  const BG = '#0b0410'; const KEY = '#ff3d9a'; const KEY_SOFT = '#ff8cc6'; const PANEL = 'rgba(15,5,21,.93)'; const INK = '#22072f';
  const MUTED = 'rgba(255,220,240,.74)'; const DIM = 'rgba(255,180,220,.45)';
  const HOLO = ['#ffc8ec', '#dcc6ff', '#b4ecff', '#cbffe4', '#fff3b4'];
  const HEART_D = 'M1 0h2v1h1V0h2v1h1v2h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-2h1z';
  const PAGE_COUNT = CATS.length + 4;
  const PAGE_NAMES = ['표지', ...CATS.map((c) => c.label), '올해의 페어 칭호', '연말 결산 보고서', '한 줄 처방'];
  const ANIM_END = 3.6;

  const val = (v) => (v && v.trim() ? v.trim() : '');
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const backOut = (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
  const rgb = (hex) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); const v = m ? parseInt(m[1], 16) : 0x888888; return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
  const rgba = (hex, a) => { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; };
  const mix = (h1, h2, r) => { const a = rgb(h1); const b = rgb(h2); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * r).toString(16).padStart(2, '0')).join(''); };
  const lum = (hex) => { const [r, g, b] = rgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const inkOn = (bg) => (lum(bg) > 0.3 ? INK : '#ffffff');
  const soft = (c) => mix(c, '#ffffff', 0.35);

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
  /* 모서리를 두 계단으로 깎은 픽셀 사각형 */
  function prect(ctx, x, y, w, hh, s) {
    const p = [[2, 0], [-2, 0], [-2, 1], [-1, 1], [-1, 2], [0, 2], [0, -2], [-1, -2], [-1, -1], [-2, -1], [-2, 0], [2, 0], [2, -1], [1, -1], [1, -2], [0, -2], [0, 2], [1, 2], [1, 1], [2, 1]];
    const right = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; const bottom = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
    ctx.beginPath();
    p.forEach(([dx, dy], i) => {
      const px = right.includes(i) ? x + w + dx * s : x + dx * s;
      const py = bottom.includes(i) ? y + hh + dy * s : y + dy * s;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    });
    ctx.closePath();
  }

  /* t: 장이 열린 뒤 흐른 시간(초). null이면 애니메이션이 끝난 완성 상태. */
  function paintPage(ctx, idx, t) {
    const n = names(); const d = derived();
    const A = state.pcColor; const B = state.npcColor;
    const W = PW; const H = PH; const M = 96; const maxW = W - M * 2;
    const T = t == null ? ANIM_END : t;
    const E = (delay, dur = 0.5) => (t == null ? 1 : easeOut(clamp01((t - delay) / dur)));

    const font = (w, s, f = F_PX) => { ctx.font = `${w} ${s}px ${f}`; };
    const txt = (str, x, y, color, align) => { ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.fillText(str, x, y); };
    const layer = (e, fn, dx = 0, dy = 30) => { if (e <= 0.002) return; ctx.save(); ctx.globalAlpha *= e; ctx.translate((1 - e) * dx, (1 - e) * dy); fn(); ctx.restore(); };
    const pop = (e, cx, cy, fn, from = 0.3) => { if (e <= 0.002) return; const s = from + (1 - from) * backOut(e); ctx.save(); ctx.globalAlpha *= Math.min(1, e * 1.6); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
    const ellipsize = (line, mw) => { if (ctx.measureText(line).width <= mw) return line; let s = line; while (s.length > 1 && ctx.measureText(s + '…').width > mw) s = s.slice(0, -1); return s.trimEnd() + '…'; };
    const lines = (str, mw, maxLines) => { const ls = wrapLines(ctx, str, mw); if (ls.length <= maxLines) return ls; const cut = ls.slice(0, maxLines); cut[maxLines - 1] = ellipsize(cut[maxLines - 1] + '…', mw); return cut; };
    const fit = (str, mw, maxLines, sizes, w, f = F_PX) => {
      /* 마지막 줄에 한두 글자만 남지 않는 크기를 먼저 고릅니다 */
      const ok = (ls) => ls.length === 1 || ls[ls.length - 1].replace(/\s/g, '').length >= 3;
      for (const s of sizes) { font(w, s, f); const ls = wrapLines(ctx, str, mw); if (ls.length <= maxLines && ok(ls)) return { size: s, lines: ls }; }
      for (const s of sizes) { font(w, s, f); const ls = wrapLines(ctx, str, mw); if (ls.length <= maxLines) return { size: s, lines: ls }; }
      const s = sizes[sizes.length - 1]; font(w, s, f); return { size: s, lines: lines(str, mw, maxLines) };
    };
    const spaced = (px, fn) => { const ok = 'letterSpacing' in ctx; if (ok) ctx.letterSpacing = px + 'px'; fn(); if (ok) ctx.letterSpacing = '0px'; };
    const blob = (x, y, r, color, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(color, a)); g.addColorStop(0.5, rgba(color, a * 0.3)); g.addColorStop(1, rgba(color, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
    const eyebrow = (str, x, y, align = 'left', color = KEY, size = 22) => { font(400, size, F_MONO); spaced(4, () => txt(str, x + (align === 'center' ? 2 : 0), y, color, align)); };
    /* 두 겹 글자: 두 사람의 색이 살짝 어긋나 겹칩니다 */
    const duo = (str, x, y, size, align = 'center', gap = size / 40, e = 1) => {
      font(700, size); const g = gap * (1 + (1 - e) * 4);
      txt(str, x - g, y - g, A, align); txt(str, x + g, y + g, B, align); txt(str, x, y, '#fff6fb', align);
    };
    const dot = (x, y, c, s = 14) => { ctx.fillStyle = c; ctx.fillRect(x, y - s, s, s); };
    const rule = (x, y, w, a = 0.14) => { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(x, y, w, 2); };

    /* 배경: 검정 위 은은한 빛 한 줄기와 픽셀 격자 */
    const bg = (seed, c2) => {
      ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      blob(W * 0.5, -260, 1300, KEY, 0.22);
      blob(W * 0.5, H + 200, 1100, c2, 0.1);
      ctx.fillStyle = 'rgba(255,255,255,.035)';
      for (let x = 0; x <= W; x += 60) ctx.fillRect(x, 0, 1, H);
      for (let y = 0; y <= H; y += 60) ctx.fillRect(0, y, W, 1);
    };
    const scan = () => {
      const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.45, H * 0.9); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.4)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    };
    const topline = () => {
      eyebrow(`PAIR RECAP ${YEAR}`, M, 128, 'left', MUTED);
      eyebrow(`${String(idx + 1).padStart(2, '0')} / ${String(PAGE_COUNT).padStart(2, '0')}`, W - M, 128, 'right', DIM);
    };
    const bottomline = () => {
      const y = H - 104; font(700, 24); let x = M;
      dot(x, y - 4, A); x += 26; txt(ellipsize(n.pc, 300), x, y, MUTED); x += Math.min(300, ctx.measureText(n.pc).width) + 18;
      font(400, 22); txt('×', x, y - 1, DIM); x += 34;
      dot(x, y - 4, B); x += 26; font(700, 24); txt(ellipsize(n.npc, 300), x, y, MUTED);
    };
    /* 상자: 얇은 선, 왼쪽 위에 파일 이름 */
    const box = (x, y, w, hh, label, c, o = {}) => {
      prect(ctx, x, y, w, hh, 4); ctx.fillStyle = 'rgba(255,255,255,.035)'; ctx.fill();
      ctx.save(); if (o.dashed) ctx.setLineDash([10, 8]); ctx.lineWidth = 2; ctx.strokeStyle = c; prect(ctx, x, y, w, hh, 4); ctx.stroke(); ctx.restore();
      if (label) eyebrow(label, x + 40, y + 52, 'left', c, 20);
    };
    /* 칸 막대: PC 색에서 NPC 색으로 */
    const segBar = (x, y, w, hh, ratio, count, c1 = A, c2 = B) => {
      const gap = 5; const bw = (w - gap * (count - 1)) / count; const on = Math.round(ratio * count);
      for (let i = 0; i < count; i++) { const c = mix(c1, c2, count > 1 ? i / (count - 1) : 0); ctx.fillStyle = i < on ? c : 'rgba(255,255,255,.08)'; ctx.fillRect(x + i * (bw + gap), y, bw, hh); }
    };
    /* 홀로그램 카드: 칭호 한 곳에만 씁니다 */
    const holo = (x, y, w, hh, rot, content) => {
      const cx = x + w / 2; const cy = y + hh / 2;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.translate(-cx, -cy);
      ctx.save(); ctx.shadowColor = rgba(KEY, 0.45); ctx.shadowBlur = 70; prect(ctx, x, y, w, hh, 8); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
      const sh = (T * 0.12) % 1; const g = ctx.createLinearGradient(x - w * sh, y, x + w * (1.4 - sh), y + hh);
      [...HOLO, HOLO[0]].forEach((c, i, arr) => g.addColorStop(i / (arr.length - 1), c));
      prect(ctx, x + 6, y + 6, w - 12, hh - 12, 6); ctx.fillStyle = g; ctx.fill();
      content(); ctx.restore();
    };
    /* 블록을 먼저 재고 세로 가운데에 놓습니다. 넘치면 통째로 줄입니다. */
    const stack = (blocks, top, bottom, center = true) => {
      const total = blocks.reduce((s, b, i) => s + b.hh + (i ? b.gap : 0), 0); const avail = bottom - top;
      const k = total > avail ? avail / total : 1;
      ctx.save(); if (k < 1) { ctx.translate(W / 2, top); ctx.scale(k, k); ctx.translate(-W / 2, -top); }
      let y = top + (center ? Math.max(0, (avail - total) / 2) : 0);
      blocks.forEach((b, i) => { if (i) y += b.gap; b.draw(y); y += b.hh; });
      ctx.restore();
    };

    ctx.save();
    ctx.clearRect(0, 0, W, H); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.globalAlpha = 1;
    rrect(ctx, 0, 0, W, H, 0); ctx.clip();

    /* ---------- 0. 표지 ---------- */
    if (idx === 0) {
      bg(hash('cover' + YEAR), B);
      topline();
      layer(E(0.1, 0.9), () => {
        let s = 320; font(700, s); while (ctx.measureText(String(YEAR)).width > W - M * 2 && s > 160) { s -= 10; font(700, s); }
        duo(String(YEAR), M - 6, 640, s, 'left', s / 40, E(0.1, 1.2));
      }, 0, 20);
      layer(E(0.35), () => { font(700, 92); spaced(6, () => txt('PAIR RECAP', M, 770, '#ffffff')); }, 0, 20);
      layer(E(0.5), () => { font(400, 38); txt('두 사람의 연말 페어 리캡', M, 850, MUTED); }, 0, 20);
      layer(E(0.65), () => {
        font(700, 44); let x = M; dot(x, 980, A, 20); x += 36; txt(n.pc, x, 980, '#ffffff'); x += ctx.measureText(n.pc).width + 26;
        font(400, 38); txt('×', x, 978, DIM); x += 50; dot(x, 980, B, 20); x += 36; font(700, 44); txt(n.npc, x, 980, '#ffffff');
      }, 0, 20);
      const list = [...CATS.map((c) => c.label), '올해의 페어 칭호', '연말 결산 보고서', '한 줄 처방'];
      const ly = 1230; const rh = 64;
      layer(E(0.9), () => { eyebrow('CONTENTS', M, ly - 40, 'left', KEY); rule(M, ly - 16, maxW, 0.22); }, 0, 0);
      list.forEach((l, i) => layer(E(1.0 + i * 0.07), () => {
        const y = ly + 40 + i * rh; font(400, 24, F_MONO); txt(String(i + 2).padStart(2, '0'), M, y, KEY);
        font(400, 32); txt(l, M + 80, y + 2, i < CATS.length ? '#ffffff' : MUTED); rule(M, y + 22, maxW, 0.08);
      }, 0, 10));
      bottomline();
    }

    /* ---------- 1~4. 네 장면 ---------- */
    else if (idx <= CATS.length) {
      const ci = idx - 1; const cat = CATS[ci]; const it = state.items[ci];
      const c1 = ci % 2 === 0 ? A : B;
      bg(hash(cat.key + YEAR), c1);
      topline();
      const blocks = [];
      blocks.push({ hh: 200, gap: 0, draw: (y) => {
        layer(E(0.05), () => { font(700, 190); txt('0' + (ci + 1), M - 8, y + 168, KEY); }, 0, 20);
        layer(E(0.2), () => { eyebrow(`SCENE 0${ci + 1} / 04`, M + 290, y + 80, 'left', DIM); font(700, 46); txt(cat.label, M + 290, y + 146, '#ffffff'); }, 0, 20);
      } });
      font(400, 30); const qs = lines(cat.q, maxW, 2);
      blocks.push({ hh: qs.length * 46, gap: 40, draw: (y) => layer(E(0.35), () => { font(400, 30); qs.forEach((l, i) => txt(l, M, y + 32 + i * 46, MUTED)); }) });
      const sm = val(it.summary); const dt = val(it.date);
      const f = sm ? fit(sm, maxW, 3, [84, 76, 68, 60, 54], 700) : null; const lh = f ? Math.round(f.size * 1.3) : 0;
      blocks.push({ hh: (f ? f.lines.length * lh : 70) + (dt ? 64 : 0), gap: 56, draw: (y) => {
        if (f) f.lines.forEach((l, i) => layer(E(0.6 + i * 0.15), () => { font(700, f.size); txt(l, M, y + (i + 0.82) * lh, '#ffffff'); }, 0, 20));
        else layer(E(0.6), () => { font(700, 50); txt('아직 적히지 않은 장면', M, y + 52, DIM); });
        if (dt) layer(E(1.0), () => { const yy = y + (f ? f.lines.length * lh : 70) + 48; eyebrow('DATE', M, yy, 'left', c1, 20); font(400, 28); txt(ellipsize(dt, maxW - 110), M + 100, yy, MUTED); });
      } });
      blocks.push({ hh: 2, gap: 56, draw: (y) => layer(E(1.1), () => rule(M, y, maxW, 0.14)) });
      const bubble = (who, text, e) => {
        const c = who === 'a' ? A : B; const nm = who === 'a' ? n.pc : n.npc; const left = who === 'a';
        font(400, 32); const ls = lines(text, 660, 3); const tw = Math.max(...ls.map((l) => ctx.measureText(l).width));
        const bw = Math.max(180, tw + 64); const bh = 36 + ls.length * 48;
        const prev = blocks[blocks.length - 1];
        blocks.push({ hh: 40 + bh, gap: prev && prev.bubble ? 26 : 56, bubble: true, draw: (y) => layer(e, () => {
          const x = left ? M : W - M - bw;
          font(700, 22); txt(nm, left ? M : W - M, y + 24, soft(c), left ? 'left' : 'right');
          prect(ctx, x, y + 40, bw, bh, 5); ctx.fillStyle = c; ctx.fill();
          font(400, 32); ls.forEach((l, i) => txt(l, x + 32, y + 40 + 52 + i * 48, inkOn(c)));
        }, 0, 20) });
      };
      if (val(it.pc)) bubble('a', val(it.pc), E(1.3));
      if (val(it.npc)) bubble('b', val(it.npc), E(1.6));
      if (val(it.inner)) {
        font(400, 32); const ls = lines(val(it.inner), maxW - 80, 3); const ih = 84 + ls.length * 48 + 30;
        blocks.push({ hh: ih, gap: 56, draw: (y) => layer(E(2.0), () => {
          box(M, y, maxW, ih, '속마음 · 말로는 못 한 것', KEY_SOFT, { dashed: true });
          font(400, 32); ls.forEach((l, i) => txt(l, M + 40, y + 108 + i * 48, '#ffffff'));
        }, 0, 20) });
      }
      stack(blocks, 200, H - 170);
      bottomline();
    }

    /* ---------- 5. 올해의 페어 칭호 ---------- */
    else if (idx === CATS.length + 1) {
      bg(hash('title' + YEAR), mix(A, B, 0.5));
      topline();
      const blocks = [];
      blocks.push({ hh: 110, gap: 0, draw: (y) => layer(E(0.05), () => { eyebrow('PAIR OF THE YEAR', M, y + 26, 'left', KEY); font(700, 64); txt('올해의 페어 칭호', M, y + 104, '#ffffff'); }, 0, 20) });
      const f = fit(d.title, maxW - 140, 4, [84, 76, 68, 60], 700); const lh = Math.round(f.size * 1.3);
      const hh = 120 + f.lines.length * lh;
      blocks.push({ hh, gap: 64, draw: (y) => pop(E(0.4, 0.55), W / 2, y + hh / 2, () => holo(M, y, maxW, hh, -0.015, () => {
        font(700, f.size); f.lines.forEach((l, i) => txt(l, W / 2, y + 60 + (i + 0.8) * lh, INK, 'center'));
      }), 0.85) });
      d.gauges.forEach((g, i) => {
        const c = i % 2 ? B : A;
        blocks.push({ hh: 100, gap: i ? 36 : 80, draw: (y) => {
          const e = E(1.2 + i * 0.15, 1.0);
          layer(E(1.1 + i * 0.15), () => {
            font(400, 30); txt(g.label, M, y + 40, '#ffffff');
            font(700, 44); txt(Math.round(g.value * e) + '%', W - M, y + 44, soft(c), 'right');
            segBar(M, y + 70, maxW, 24, (g.value / 100) * e, 20, mix(c, '#ffffff', 0.1), soft(c));
          }, 0, 10);
        } });
      });
      blocks.push({ hh: 24, gap: 48, draw: (y) => layer(E(2.0), () => { font(400, 22); txt('※ 기록을 바탕으로 재미로 매긴 수치예요', M, y + 20, DIM); }) });
      stack(blocks, 200, H - 170);
      bottomline();
    }

    /* ---------- 6. 연말 결산 보고서 ---------- */
    else if (idx === CATS.length + 2) {
      bg(hash('report' + YEAR), B);
      topline();
      layer(E(0.05), () => { eyebrow('YEAR-END REPORT', M, 236, 'left', KEY); font(700, 64); txt('연말 결산 보고서', M, 316, '#ffffff'); }, 0, 20);
      const top = 380; const rowH = (H - 190 - top) / CATS.length;
      CATS.forEach((cat, i) => {
        const y = top + i * rowH; const it = state.items[i]; const c = i % 2 ? B : A;
        layer(E(0.3 + i * 0.15), () => {
          rule(M, y, maxW, 0.16);
          font(400, 22, F_MONO); txt('0' + (i + 1), M, y + 58, KEY);
          font(700, 26); txt(cat.label, M + 64, y + 58, soft(c));
          const sm = val(it.summary); font(700, 40); txt(ellipsize(sm || '기록 없음', maxW), M, y + 122, sm ? '#ffffff' : DIM);
          [['날짜', it.date], [n.pc, it.pc], [n.npc, it.npc], ['속마음', it.inner]].forEach(([k, v], rr) => {
            const ry = y + 176 + rr * 40;
            font(700, 22); txt(ellipsize(k, 120), M, ry, rr === 1 ? soft(A) : rr === 2 ? soft(B) : DIM);
            font(400, 25); const vv = (val(v) || '—').replace(/\n/g, ' ');
            txt(ellipsize(vv, maxW - 150), M + 150, ry, val(v) ? 'rgba(255,240,248,.86)' : DIM);
          });
        }, 0, 16);
      });
      bottomline();
    }

    /* ---------- 7. 한 줄 처방 · 최종 판정 ---------- */
    else {
      bg(hash('rx' + YEAR), B);
      topline();
      const f = fit(d.rx, maxW - 80, 5, [58, 52, 48, 44, 40], 700); const lh = Math.round(f.size * 1.4);
      const bh = 40 + 64 + 60 + f.lines.length * lh + 90;
      const total = 110 + 50 + 60 + bh;
      const fitK = Math.min(1, (H - 170 - 200) / total); const y0 = 200 + Math.max(0, (H - 170 - 200 - total) / 2);
      ctx.save(); if (fitK < 1) { ctx.translate(W / 2, 200); ctx.scale(fitK, fitK); ctx.translate(-W / 2, -200); }
      layer(E(0.05), () => { eyebrow(`${YEAR + 1} PATCH NOTE`, M, y0 + 26, 'left', KEY); font(700, 64); txt('한 줄 처방', M, y0 + 104, '#ffffff'); }, 0, 20);
      layer(E(0.2), () => { font(400, 30); txt(`내년 두 사람에게  ·  ${YEAR} → ${YEAR + 1}`, M, y0 + 164, MUTED); }, 0, 20);
      const by = y0 + 220;
      layer(E(0.45), () => {
        box(M, by, maxW, bh, `Rx · v${YEAR + 1}.0`, KEY);
        const x = M + 40; let y = by + 52 + 60;
        font(700, 28); txt(`${n.pc} · ${n.npc} 님께`, x, y, KEY_SOFT);
        y += 24; font(700, f.size); f.lines.forEach((l, i) => txt(l, x, y + (i + 0.85) * lh, '#ffffff'));
        y += f.lines.length * lh + 60; eyebrow('하루 한 번, 365일', x, y, 'left', DIM, 22);
      }, 0, 20);
      pop(E(1.3, 0.45), W - M - 170, by + bh, () => {
        ctx.save(); ctx.translate(W - M - 170, by + bh); ctx.rotate(-0.06);
        prect(ctx, -150, -48, 300, 96, 6); ctx.fillStyle = KEY; ctx.fill();
        font(700, 40); ctx.textBaseline = 'middle'; txt('최종 판정', 0, 3, '#1b0614', 'center'); ctx.textBaseline = 'alphabetic'; ctx.restore();
      }, 1.6);
      ctx.restore();
      bottomline();
    }
    scan();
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
    return [n.pc, n.npc, d.title, d.rx, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789×%/·→—…※★♥▸⚠!?:.,_□-', '두 사람의 연말 페어 리캡 올해의 칭호 결산 보고서 기록 없음 날짜 속마음 아직 적히지 않은 장면 재미로 매긴 수치예요 내년 두 사람에게 한 줄 처방 처방전 님께 복용법 하루 한 번 일 최종 판정 말로는 못 한 것 업데이트 나중에',
      ...CATS.flatMap((c) => [c.label, c.q]), ...GAUGES.map((g) => g.label), ...state.items.flatMap((i) => Object.values(i))].join('');
  }
  async function loadFonts() {
    if (!(document.fonts && document.fonts.load)) return;
    const text = allText();
    await Promise.all([`400 40px ${F_PX}`, `700 40px ${F_PX}`, `400 40px ${F_MONO}`]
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
     배경 와이어프레임 · 하트 컨페티
     --------------------------------------------------------- */
  let confettiRaf = 0;
  function confetti() {
    if (reduced) return;
    const cv = $('#confetti'); const ctx = cv.getContext('2d');
    const dpr = Math.min(2, devicePixelRatio || 1); const W = innerWidth; const H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = [state.pcColor, state.npcColor, '#ff3d9a', '#ffffff', '#ffc8ec', '#b4ecff', '#fff3b4'];
    const heart = new Path2D(HEART_D);
    const ps = Array.from({ length: 140 }, (_, i) => {
      const side = i % 2 ? 1 : -1; const ang = (-Math.PI / 2) + side * (0.2 + Math.random() * 0.7);
      const sp = 9 + Math.random() * 12;
      return { x: W / 2 - side * W * 0.42, y: H * 0.8, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, k: 2 + Math.random() * 2.5, shape: i % 3, rot: (Math.random() - 0.5) * 0.6, c: cols[i % cols.length], life: 1 };
    });
    cancelAnimationFrame(confettiRaf);
    const step = () => {
      ctx.clearRect(0, 0, W, H); let alive = false;
      for (const p of ps) {
        p.vy += 0.3; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.life -= 0.006;
        if (p.life <= 0 || p.y > H + 30) continue; alive = true;
        ctx.save(); ctx.globalAlpha = Math.min(1, p.life * 2); ctx.translate(Math.round(p.x), Math.round(p.y)); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        if (p.shape === 0) { ctx.scale(p.k, p.k); ctx.translate(-3.5, -3); ctx.fill(heart); }
        else if (p.shape === 1) ctx.fillRect(-p.k * 1.5, -p.k * 1.5, p.k * 3, p.k * 3);
        else { const k = p.k * 3; ctx.beginPath(); ctx.moveTo(0, -k); ctx.quadraticCurveTo(0, 0, k, 0); ctx.quadraticCurveTo(0, 0, 0, k); ctx.quadraticCurveTo(0, 0, -k, 0); ctx.quadraticCurveTo(0, 0, 0, -k); ctx.fill(); }
        ctx.restore();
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
