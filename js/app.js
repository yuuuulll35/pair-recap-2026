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
    h('div', { class: 'win-bar' }, h('b', { text: FILE_NAMES[i] }), h('i', { text: '_' }), h('i', { text: '□' }), h('i', { text: '×' })),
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
  const PAGE_NAMES = ['부팅', ...CATS.map((c) => c.label), '올해의 페어 칭호', '연말 결산 보고서', '한 줄 처방'];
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

  /* 와이어프레임 지형 — 표지와 배경이 함께 씁니다 */
  function terrain(ctx, W, top, bottom, t, o = {}) {
    const color = o.color || KEY; const rows = o.rows || 22; const cols = o.cols || 30; const span = o.span || 10;
    const zN = 1; const zF = 11; const camH = 1; const f = (bottom - top) * zN / camH; const fx = o.fx || W * 0.14;
    const dz = (zF - zN) / rows; const travel = (t || 0) * (o.speed || 0.5); const off = travel % dz;
    const hgt = (x, z) => {
      const zw = z + travel; const side = Math.min(1, Math.pow(Math.abs(x) / span, 1.3) * 2.2);
      const n = 0.5 + 0.28 * Math.sin(x * 0.9 + zw * 0.55) + 0.22 * Math.cos(zw * 0.37 - x * 0.45);
      return (0.06 + side * 1.35) * n;
    };
    const P = (x, z) => [W / 2 + (x * fx) / z, top + ((camH - hgt(x, z)) * f) / z];
    const xs = []; for (let i = 0; i <= cols; i++) xs.push(-span + (2 * span * i) / cols);
    const zs = []; for (let k = 0; k <= rows; k++) { const z = zN + k * dz - off; if (z > 0.35) zs.push(z); }
    const pass = (lw, a) => {
      ctx.lineWidth = lw; ctx.lineJoin = 'round';
      zs.forEach((z) => {
        const fade = Math.pow(1 - (z - zN) / (zF - zN), 0.9);
        ctx.strokeStyle = rgba(color, a * Math.max(0.08, fade)); ctx.beginPath();
        xs.forEach((x, i) => { const [sx, sy] = P(x, z); if (i) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy); });
        ctx.stroke();
      });
      const g = ctx.createLinearGradient(0, top - (bottom - top) * 0.25, 0, bottom); g.addColorStop(0, rgba(color, 0)); g.addColorStop(0.35, rgba(color, a * 0.35)); g.addColorStop(1, rgba(color, a));
      ctx.strokeStyle = g;
      xs.forEach((x) => { ctx.beginPath(); zs.forEach((z, k) => { const [sx, sy] = P(x, z); if (k) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy); }); ctx.stroke(); });
    };
    if (o.glow !== false) pass((o.lw || 2) * 4, 0.12);
    pass(o.lw || 2, o.alpha || 0.9);
  }

  /* t: 장이 열린 뒤 흐른 시간(초). null이면 애니메이션이 끝난 완성 상태. */
  function paintPage(ctx, idx, t) {
    const n = names(); const d = derived();
    const A = state.pcColor; const B = state.npcColor;
    const W = PW; const H = PH; const M = 84; const maxW = W - M * 2;
    const T = t == null ? ANIM_END : t;
    const E = (delay, dur = 0.5) => (t == null ? 1 : easeOut(clamp01((t - delay) / dur)));
    const STEP = (delay, dur = 0.4, steps = 5) => (t == null ? 1 : Math.floor(clamp01((t - delay) / dur) * steps) / steps);
    const heartPath = new Path2D(HEART_D);

    const font = (w, s, f = F_PX) => { ctx.font = `${w} ${s}px ${f}`; };
    const txt = (str, x, y, color, align) => { ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.fillText(str, x, y); };
    const glow = (str, x, y, color, blur, align, core) => {
      ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = blur; txt(str, x, y, core || color, align); ctx.restore(); txt(str, x, y, core || color, align);
    };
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
    const circle = (x, y, r, fillC) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fillC; ctx.fill(); };
    const hgrad = (x0, x1, stops) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
    const blob = (x, y, r, color, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(color, a)); g.addColorStop(0.5, rgba(color, a * 0.3)); g.addColorStop(1, rgba(color, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
    const sparkle = (x, y, k, color, blur) => {
      ctx.save(); if (blur) { ctx.shadowColor = KEY; ctx.shadowBlur = blur; }
      ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y - k); ctx.quadraticCurveTo(x, y, x + k, y); ctx.quadraticCurveTo(x, y, x, y + k); ctx.quadraticCurveTo(x, y, x - k, y); ctx.quadraticCurveTo(x, y, x, y - k); ctx.fill(); ctx.restore();
    };
    const pxHeart = (x, y, cell, color, blur) => {
      ctx.save(); if (blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
      ctx.translate(x, y); ctx.scale(cell, cell); ctx.fillStyle = color; ctx.fill(heartPath);
      ctx.shadowColor = 'transparent'; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(1, 1, 1, 1); ctx.restore();
    };
    const eyebrow = (str, x, y, align = 'left', color = KEY_SOFT, size = 26) => { font(700, size); spaced(6, () => glow(str, x + (align === 'center' ? 3 : 0), y, color, 14, align)); };
    /* 3D로 밀어낸 네온 글자 */
    const extrude = (str, x, y, size, depth, align = 'center') => {
      font(700, size); const k = size / 52;
      for (let i = depth; i >= 1; i--) txt(str, x + i * k, y + i * k, mix(KEY, '#1a0010', (i / depth) * 0.75), align);
      ctx.save(); ctx.globalAlpha *= 0.55; txt(str, x - 5, y, '#7fe9ff', align); txt(str, x + 5, y, '#ff2e7e', align); ctx.restore();
      glow(str, x, y, KEY, 46, align, '#ffd6ec');
    };
    const glitch = (y0, hh, on) => {
      if (!on) return; const r = rng(Math.floor(T * 24));
      for (let i = 0; i < 5; i++) {
        const sy = y0 + r() * hh; const sh = 6 + r() * 26; const dx = (r() - 0.5) * 70;
        ctx.drawImage(ctx.canvas, 0, sy * ctx.getTransform().d, ctx.canvas.width, sh * ctx.getTransform().d, dx, sy, W, sh);
      }
    };

    /* 배경: 픽셀 격자, 네온 번짐, 먼지 같은 픽셀 무리, 주사선 */
    const bg = (seed, c2) => {
      const r = rng(seed);
      ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      blob(W * 0.5, -120, 1150, KEY, 0.34);
      blob(W * (0.1 + r() * 0.8), H * (0.72 + r() * 0.2), 1000, c2, 0.26);
      blob(W * (r() > 0.5 ? 0.95 : 0.05), H * 0.42, 700, '#8b3dff', 0.22);
      ctx.fillStyle = rgba(KEY, 0.075);
      for (let x = 0; x <= W; x += 60) ctx.fillRect(x, 0, 2, H);
      for (let y = 0; y <= H; y += 60) ctx.fillRect(0, y, W, 2);
      for (let c = 0; c < 6; c++) {
        const cx = r() * W; const cy = 200 + r() * (H - 400); const col = [KEY, KEY_SOFT, c2, '#8b5cff'][c % 4];
        for (let i = 0; i < 16; i++) {
          const blink = 0.5 + 0.5 * Math.sin(T * (2 + r() * 3) + r() * 6.28);
          ctx.fillStyle = rgba(col, (0.25 + r() * 0.5) * (0.4 + 0.6 * blink)); const s = 6 + Math.floor(r() * 2) * 6;
          ctx.fillRect(Math.round((cx + (r() - 0.5) * 140) / 6) * 6, Math.round((cy + (r() - 0.5) * 90) / 6) * 6, s, s);
        }
      }
      for (let i = 0; i < 12; i++) {
        const y = r() * H; const x = r() * W; const w = 40 + r() * 220;
        ctx.fillStyle = rgba(i % 3 ? KEY : '#8b5cff', 0.18 + r() * 0.3); ctx.fillRect(x, y, w, 4);
      }
      for (let i = 0; i < 40; i++) { const x = r() * W; const y = r() * H; ctx.fillStyle = `rgba(255,255,255,${(0.2 + r() * 0.5) * (0.5 + 0.5 * Math.sin(T * 3 + i))})`; ctx.fillRect(x, y, 4, 4); }
    };
    const scan = () => {
      ctx.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
      const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.45, H * 0.85); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    };
    const statusBar = () => {
      for (let i = 0; i < 3; i++) pxHeart(M + i * 46, 78, 5, KEY, 10);
      font(400, 22); spaced(5, () => txt('UNLIMITED', M + 152, 104, KEY_SOFT));
      const bx = W - M - 58; ctx.strokeStyle = KEY_SOFT; ctx.lineWidth = 3; ctx.strokeRect(bx, 80, 52, 28); ctx.fillStyle = KEY_SOFT; ctx.fillRect(bx + 52, 88, 5, 12);
      for (let i = 0; i < 3; i++) { ctx.fillStyle = KEY; ctx.fillRect(bx + 6 + i * 15, 86, 11, 16); }
      font(400, 22); spaced(4, () => txt(`PAIR.OS ${YEAR}  ·  ${String(idx + 1).padStart(2, '0')}/${String(PAGE_COUNT).padStart(2, '0')}`, bx - 24, 104, KEY_SOFT, 'right'));
    };
    const barcode = (x, y, w, hh, seed) => {
      const r = rng(seed); let cx = x; ctx.fillStyle = KEY_SOFT;
      while (cx < x + w) { const bw = 2 + Math.floor(r() * 3) * 2; if (r() > 0.35) ctx.fillRect(cx, y, bw, hh); cx += bw + 3; }
    };
    const footer = () => {
      const y = H - 100;
      pxHeart(M, y - 22, 4, A, 8); font(700, 26); let x = M + 40; txt(n.pc, x, y, '#fff'); x += ctx.measureText(n.pc).width + 14;
      font(400, 24); txt('×', x, y - 1, DIM); x += 30; pxHeart(x, y - 22, 4, B, 8); font(700, 26); txt(n.npc, x + 40, y, '#fff');
      font(400, 19, F_MONO); spaced(3, () => txt('SYSTEM STATUS: IN LOVE ♥', M, y + 40, DIM));
      barcode(W - M - 210, y - 34, 210, 44, hash(n.pc + n.npc));
      font(400, 19, F_MONO); spaced(3, () => txt('KEEP LOVING.EXE', W - M, y + 40, DIM, 'right'));
    };
    /* OS 창: 제목 막대 + 최소화·최대화·닫기 */
    const winBox = (x, y, w, hh, title, c, o = {}) => {
      ctx.fillStyle = rgba(c, 0.3); prect(ctx, x + 10, y + 10, w, hh, 6); ctx.fill();
      ctx.save(); ctx.shadowColor = rgba(c, 0.55); ctx.shadowBlur = 50; prect(ctx, x, y, w, hh, 6); ctx.fillStyle = BG; ctx.fill(); ctx.restore();
      prect(ctx, x, y, w, hh, 6); ctx.fillStyle = o.fill || PANEL; ctx.fill();
      prect(ctx, x, y, w, hh, 6); ctx.lineWidth = 3; ctx.strokeStyle = c; ctx.stroke();
      ctx.save(); prect(ctx, x, y, w, hh, 6); ctx.clip(); ctx.fillStyle = c; ctx.fillRect(x, y, w, 54); ctx.restore();
      const ink = inkOn(c); font(700, 24); spaced(2, () => txt(ellipsize(title, w - 190), x + 24, y + 36, ink));
      ['×', '□', '_'].forEach((g, i) => {
        const bx = x + w - 46 - i * 40; ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.strokeRect(bx, y + 13, 28, 28);
        font(700, 20); txt(g, bx + 14, y + 34, ink, 'center');
      });
      return y + 54;
    };
    const pxButton = (x, y, w, hh, label, c, filled) => {
      ctx.fillStyle = rgba(c, 0.4); prect(ctx, x + 7, y + 7, w, hh, 4); ctx.fill();
      prect(ctx, x, y, w, hh, 4); ctx.fillStyle = filled ? c : BG; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = c; ctx.stroke();
      font(700, hh * 0.42); ctx.textBaseline = 'middle'; txt(label, x + w / 2, y + hh / 2 + 2, filled ? inkOn(c) : '#fff', 'center'); ctx.textBaseline = 'alphabetic';
    };
    /* 하트 로딩 바 */
    const heartBar = (x, y, w, hh, ratio, c, count) => {
      rrect(ctx, x - 12, y - 12, w + 24, hh + 24, (hh + 24) / 2); ctx.strokeStyle = rgba(c, 0.35); ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = 26; rrect(ctx, x, y, w, hh, hh / 2); ctx.fillStyle = 'rgba(10,3,14,.9)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = c; ctx.stroke(); ctx.restore();
      const cell = Math.floor(Math.min((hh * 0.62) / 6, (w - hh) / count / 8.6)); const hw = cell * 7; const gap = (w - hh - hw * count) / (count - 1);
      const on = Math.round(ratio * count);
      for (let i = 0; i < count; i++) {
        const hx = x + hh / 2 + i * (hw + gap); const hy = y + (hh - cell * 6) / 2;
        if (i < on) pxHeart(hx, hy, cell, soft(c), 14); else { ctx.save(); ctx.globalAlpha *= 0.2; pxHeart(hx, hy, cell, c); ctx.restore(); }
      }
    };
    /* 홀로그램 스티커: 흰 테두리 + 오팔 그라데이션 + 망점 */
    const sticker = (pathFn, x, y, w, hh, rot, content) => {
      const cx = x + w / 2; const cy = y + hh / 2;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.translate(-cx, -cy);
      ctx.save(); ctx.translate(0, 14); pathFn(); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fill(); ctx.restore();
      ctx.save(); pathFn(); ctx.shadowColor = rgba(KEY, 0.7); ctx.shadowBlur = 44; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
      const sh = (T * 0.15) % 1; const g = ctx.createLinearGradient(x - w * sh, y, x + w * (1.4 - sh), y + hh);
      [...HOLO, HOLO[0]].forEach((c, i, arr) => g.addColorStop(i / (arr.length - 1), c));
      pathFn(); ctx.fillStyle = g; ctx.fill();
      ctx.save(); pathFn(); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,.4)';
      for (let yy = y + 4; yy < y + hh; yy += 15) for (let xx = x + ((yy / 15) % 2 ? 7 : 0); xx < x + w; xx += 15) ctx.fillRect(xx, yy, 4, 4);
      const band = ctx.createLinearGradient(x, y, x + w, y + hh); band.addColorStop(0.3, 'rgba(255,255,255,0)'); band.addColorStop(0.45, 'rgba(255,255,255,.55)'); band.addColorStop(0.6, 'rgba(255,255,255,0)');
      ctx.fillStyle = band; ctx.fillRect(x, y, w, hh); ctx.restore();
      content(); ctx.restore();
    };
    const pill = (str, size, x, y, rot, align = 'left') => {
      font(700, size); const w = ctx.measureText(str).width + size * 1.3; const hh = size * 1.9; const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      sticker(() => rrect(ctx, x0, y, w, hh, hh / 2), x0, y, w, hh, rot, () => { font(700, size); ctx.textBaseline = 'middle'; txt(str, x0 + w / 2, y + hh / 2 + 2, INK, 'center'); ctx.textBaseline = 'alphabetic'; });
      return hh;
    };
    const smoothHeart = (cx, cy, s) => {
      ctx.beginPath(); ctx.moveTo(cx, cy + s * 0.92);
      ctx.bezierCurveTo(cx - s * 1.3, cy + s * 0.05, cx - s * 0.9, cy - s * 1.05, cx, cy - s * 0.42);
      ctx.bezierCurveTo(cx + s * 0.9, cy - s * 1.05, cx + s * 1.3, cy + s * 0.05, cx, cy + s * 0.92); ctx.closePath();
    };
    const crop = (x, y, w, hh, c) => {
      ctx.strokeStyle = c; ctx.lineWidth = 3; const L = 34;
      [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + hh, 1, -1], [x + w, y + hh, -1, -1]].forEach(([px, py, sx, sy]) => {
        ctx.beginPath(); ctx.moveTo(px + sx * L, py); ctx.lineTo(px, py); ctx.lineTo(px, py + sy * L); ctx.stroke();
        ctx.fillStyle = BG; ctx.fillRect(px - 7, py - 7, 14, 14); ctx.strokeRect(px - 7, py - 7, 14, 14);
      });
    };
    const guides = () => {
      ctx.save(); ctx.strokeStyle = rgba(KEY, 0.35); ctx.lineWidth = 2; ctx.setLineDash([14, 14]);
      [44, W - 44].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); });
      [150, H - 160].forEach((y) => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); });
      ctx.restore();
      [[44, 150], [W - 44, 150], [44, H - 160], [W - 44, H - 160]].forEach(([x, y]) => { font(700, 40); glow('*', x, y + 14, '#ffffff', 18, 'center'); });
    };
    /* 블록을 먼저 재고 세로 가운데에 놓습니다. 넘치면 통째로 줄입니다. */
    const stack = (blocks, top, bottom) => {
      const total = blocks.reduce((s, b, i) => s + b.hh + (i ? b.gap : 0), 0); const avail = bottom - top;
      const k = total > avail ? avail / total : 1;
      ctx.save(); if (k < 1) { ctx.translate(W / 2, top); ctx.scale(k, k); ctx.translate(-W / 2, -top); }
      let y = top + Math.max(0, (avail - total) / 2);
      blocks.forEach((b, i) => { if (i) y += b.gap; b.draw(y); y += b.hh; });
      ctx.restore();
    };

    ctx.save();
    ctx.clearRect(0, 0, W, H); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.globalAlpha = 1;
    rrect(ctx, 0, 0, W, H, 0); ctx.clip();

    /* ---------- 0. 부팅 화면 ---------- */
    if (idx === 0) {
      bg(hash('cover' + YEAR), B);
      blob(W / 2, 1240, 700, KEY, 0.4);
      layer(E(0, 1.2), () => terrain(ctx, W, 1240, H + 60, T, { lw: 3, fx: W * 0.16, speed: 0.55 }), 0, 120);
      statusBar();
      layer(STEP(0.1), () => eyebrow('※ HELLO AND WELCOME ※', W / 2, 330, 'center', KEY_SOFT, 30), 0, 0);
      layer(STEP(0.3, 0.5, 6), () => {
        let s = 330; font(700, s); while (ctx.measureText(String(YEAR)).width > W - 150 && s > 160) { s -= 10; font(700, s); }
        extrude(String(YEAR), W / 2 - 8, 650, s, 16);
      }, 0, 0);
      glitch(380, 300, t != null && ((T > 0.55 && T < 0.8) || (T > 2.6 && T < 2.7)));
      layer(STEP(0.6), () => { font(700, 104); spaced(12, () => glow('PAIR RECAP', W / 2 + 6, 820, KEY, 34, 'center', '#ffffff')); }, 0, 0);
      layer(STEP(0.8), () => { font(700, 50); glow('두 사람의 연말 페어 리캡', W / 2, 910, KEY, 18, 'center', KEY_SOFT); }, 0, 0);
      [[W / 2 - 120, 22], [W / 2, 38], [W / 2 + 120, 22]].forEach(([x, k], i) => pop(E(1.0 + i * 0.1), x, 1000, () => sparkle(x, 1000, k * (0.75 + 0.25 * Math.sin(T * 3 + i * 2)), '#ffd6ec', 22)));
      layer(E(1.2), () => {
        font(700, 40); const pw = Math.max(240, ctx.measureText(n.pc).width + 120); const nw = Math.max(240, ctx.measureText(n.npc).width + 120);
        const gap = 70; const x0 = W / 2 - (pw + nw + gap) / 2;
        pxButton(x0, 1068, pw, 92, '♥ ' + n.pc, A, false); pxButton(x0 + pw + gap, 1068, nw, 92, n.npc + ' ♥', B, false);
        font(700, 40); glow('×', W / 2 + (pw - nw) / 2, 1128, KEY, 16, 'center', '#fff');
      });
      const ld = E(1.5, 1.6);
      layer(E(1.4), () => {
        font(700, 34); spaced(8, () => glow('LOVE LOADING', W / 2 - 60, 1478, KEY, 22, 'center', KEY_SOFT));
        font(700, 34); glow(Math.round(ld * 100) + '%', W / 2 + 210, 1478, KEY, 22, 'left', '#ffffff');
        heartBar(W / 2 - 330, 1512, 660, 96, ld, KEY, 10);
      });
      const st = [[M - 6, 1214, -0.09, 'left'], [W - M + 6, 1262, 0.08, 'right'], [M + 10, 1692, 0.06, 'left'], [W - M - 10, 1716, -0.07, 'right']];
      CATS.forEach((c, k) => { const [x, y, rot, al] = st[k]; pop(E(1.9 + k * 0.12), x, y + 26, () => pill(c.emoji + ' ' + c.label, 26, x, y, rot, al)); });
      footer();
    }

    /* ---------- 1~4. 네 장면 ---------- */
    else if (idx <= CATS.length) {
      const ci = idx - 1; const cat = CATS[ci]; const it = state.items[ci];
      const c1 = ci % 2 === 0 ? A : B; const c2 = ci % 2 === 0 ? B : A;
      bg(hash(cat.key + YEAR), c2);
      guides();
      layer(E(0, 0.8), () => { font(700, 560); ctx.save(); ctx.shadowColor = KEY; ctx.shadowBlur = 30; ctx.lineWidth = 4; ctx.strokeStyle = rgba(KEY, 0.4); ctx.textAlign = 'right'; ctx.strokeText('0' + (ci + 1), W + 60, 760); ctx.restore(); }, 0, 0);
      statusBar();
      const r = rng(hash(cat.key + n.pc + n.npc));
      const coord = `X: ${(r() * 999).toFixed(1).padStart(5, '0')}   Y: ${(r() * 999).toFixed(1).padStart(5, '0')}`;
      const blocks = [];
      blocks.push({ hh: 140, gap: 0, draw: (y) => {
        layer(STEP(0.05), () => { eyebrow(`FILE 0${ci + 1} / 04`, M, y + 26); font(400, 22, F_MONO); txt(coord, W - M, y + 24, DIM, 'right'); }, 0, 0);
        pop(E(0.2), M + 200, y + 100, () => pill(`${cat.emoji} ${cat.label}`, 38, M + 4, y + 62, -0.03));
      } });
      font(400, 32); const qs = lines(cat.q, maxW, 2);
      blocks.push({ hh: qs.length * 48, gap: 34, draw: (y) => layer(E(0.35), () => { font(400, 32); qs.forEach((l, i) => txt(l, M, y + 34 + i * 48, MUTED)); }) });
      const sm = val(it.summary); const dt = val(it.date);
      const f = sm ? fit(sm, maxW - 96, 3, [84, 76, 68, 60, 54], 700) : null; const lh = f ? Math.round(f.size * 1.34) : 0;
      const sumH = 54 + 44 + (f ? f.lines.length * lh : 80) + (dt ? 78 : 26);
      blocks.push({ hh: sumH, gap: 40, draw: (y) => {
        layer(STEP(0.5, 0.35, 4), () => {
          const top = winBox(M, y, maxW, sumH, 'summary.txt', c1);
          if (f) { font(700, f.size); f.lines.forEach((l, i) => layer(STEP(0.75 + i * 0.18, 0.3, 3), () => { font(700, f.size); glow(l, M + 48, top + 30 + (i + 0.82) * lh, c1, 26, 'left', '#ffffff'); }, 0, 0)); }
          else { font(700, 50); txt('NO DATA — 아직 적히지 않은 장면', M + 48, top + 96, DIM); }
          if (dt) {
            const yy = y + sumH - 40; ctx.fillStyle = rgba(c1, 0.35); ctx.fillRect(M + 48, yy - 44, maxW - 96, 2);
            font(400, 26, F_MONO); txt('TIMESTAMP ▸', M + 48, yy, soft(c1)); const kw = ctx.measureText('TIMESTAMP ▸ ').width;
            font(400, 28); txt(ellipsize(dt, maxW - 110 - kw), M + 48 + kw + 6, yy, MUTED);
          }
        }, 0, 0);
      } });
      const bubble = (who, text, e) => {
        const c = who === 'a' ? A : B; const nm = who === 'a' ? n.pc : n.npc; const left = who === 'a';
        font(400, 34); const ls = lines(text, 680, 3); const tw = Math.max(...ls.map((l) => ctx.measureText(l).width));
        const bw = Math.max(200, tw + 72); const bh = 42 + ls.length * 50;
        const prev = blocks[blocks.length - 1];
        blocks.push({ hh: 44 + bh + 22, gap: prev && prev.bubble ? 14 : 42, bubble: true, draw: (y) => layer(e, () => {
          const x = left ? M : W - M - bw;
          pxHeart(left ? M + 4 : W - M - 32, y + 4, 4, c, 8);
          font(700, 24); spaced(2, () => txt(nm, left ? M + 42 : W - M - 42, y + 26, soft(c), left ? 'left' : 'right'));
          const by = y + 44;
          ctx.save(); ctx.shadowColor = rgba(c, 0.6); ctx.shadowBlur = 36; prect(ctx, x, by, bw, bh, 9); ctx.fillStyle = c; ctx.fill(); ctx.restore();
          const tx = left ? x + 36 : x + bw - 66; [[0, 30], [10, 20], [20, 10]].forEach(([dy, w]) => { ctx.fillStyle = c; ctx.fillRect(left ? tx : tx + 30 - w, by + bh + dy - 1, w, 11); });
          font(400, 34); ls.forEach((l, i) => txt(l, x + 36, by + 58 + i * 50, inkOn(c)));
        }, left ? -60 : 60, 0) });
      };
      if (val(it.pc)) bubble('a', val(it.pc), STEP(1.5, 0.3, 3));
      if (val(it.npc)) bubble('b', val(it.npc), STEP(1.85, 0.3, 3));
      if (val(it.inner)) {
        font(400, 34); const ls = lines(val(it.inner), maxW - 220, 3); const ih = 54 + 36 + 40 + ls.length * 50 + 104;
        blocks.push({ hh: ih, gap: 46, draw: (y) => pop(E(2.3, 0.45), W / 2, y + ih / 2, () => {
          const top = winBox(M, y, maxW, ih, '속마음.log', KEY_SOFT);
          const ix = M + 48; const iy = top + 34;
          ctx.save(); ctx.shadowColor = KEY; ctx.shadowBlur = 16; ctx.strokeStyle = KEY_SOFT; ctx.lineWidth = 6; ctx.lineJoin = 'round';
          ctx.beginPath(); ctx.moveTo(ix + 40, iy); ctx.lineTo(ix + 82, iy + 74); ctx.lineTo(ix - 2, iy + 74); ctx.closePath(); ctx.stroke(); ctx.restore();
          font(700, 44); txt('!', ix + 40, iy + 64, KEY_SOFT, 'center');
          font(700, 24); spaced(3, () => txt('말로는 못 한 것', ix + 124, iy + 22, KEY_SOFT));
          font(400, 34); ls.forEach((l, i) => txt(l, ix + 124, iy + 78 + i * 50, '#ffffff'));
          pxButton(M + maxW - 48 - 150, y + ih - 34 - 58, 150, 58, 'OK', KEY, true);
        }, 0.6) });
      }
      stack(blocks, 186, H - 196);
      footer();
    }

    /* ---------- 5. 올해의 페어 칭호 ---------- */
    else if (idx === CATS.length + 1) {
      bg(hash('title' + YEAR), mix(A, B, 0.5));
      statusBar();
      const blocks = [];
      blocks.push({ hh: 40, gap: 0, draw: (y) => layer(STEP(0.05), () => { eyebrow('★ ACHIEVEMENT UNLOCKED ★', W / 2, y + 30, 'center', KEY_SOFT, 30); }, 0, 0) });
      const sw = maxW - 20; const f = fit(d.title, sw - 150, 4, [92, 84, 76, 68, 60], 700); const lh = Math.round(f.size * 1.3);
      const sh = 70 + 60 + f.lines.length * lh + 70;
      blocks.push({ hh: sh, gap: 70, draw: (y) => {
        const x = M + 10;
        pop(E(0.3, 0.55), W / 2, y + sh / 2, () => sticker(() => rrect(ctx, x, y, sw, sh, 70), x, y, sw, sh, -0.025, () => {
          font(700, 28); spaced(6, () => txt(`PAIR OF THE YEAR ${YEAR}`, W / 2 + 3, y + 92, rgba(INK, 0.72), 'center'));
          font(700, 28); const tw = ctx.measureText(`PAIR OF THE YEAR ${YEAR}`).width + 6 * 18;
          pxHeart(W / 2 - tw / 2 - 52, y + 66, 4, KEY); pxHeart(W / 2 + tw / 2 + 24, y + 66, 4, KEY);
          font(700, f.size); f.lines.forEach((l, i) => txt(l, W / 2, y + 130 + (i + 0.8) * lh, INK, 'center'));
        }), 0.2);
        [[x - 4, y + 10, 34], [x + sw + 6, y + sh - 30, 40], [x + sw - 40, y - 22, 24], [x + 60, y + sh + 14, 22]].forEach(([sx, sy, k], i) => pop(E(0.8 + i * 0.1), sx, sy, () => sparkle(sx, sy, k * (0.75 + 0.25 * Math.sin(T * 3 + i)), '#ffffff', 20)));
      } });
      const gh = 54 + 30 + d.gauges.length * 150 + 10;
      blocks.push({ hh: gh, gap: 64, draw: (y) => layer(STEP(1.1, 0.35, 4), () => {
        const top = winBox(M, y, maxW, gh, 'status.exe', KEY);
        d.gauges.forEach((g, i) => {
          const c = i % 2 ? B : A; const gy = top + 30 + i * 150; const e = E(1.4 + i * 0.18, 1.0);
          pxHeart(M + 44, gy + 18, 4, c, 8);
          font(700, 30); txt(g.label, M + 88, gy + 44, '#ffffff');
          font(700, 46); glow(Math.round(g.value * e) + '%', W - M - 44, gy + 48, c, 18, 'right', soft(c));
          heartBar(M + 56, gy + 76, maxW - 112, 48, (g.value / 100) * e, c, 12);
        });
      }, 0, 0) });
      blocks.push({ hh: 28, gap: 40, draw: (y) => layer(E(2.2), () => { font(400, 22); txt('※ 기록을 바탕으로 재미로 매긴 수치예요', W / 2, y + 22, DIM, 'center'); }) });
      stack(blocks, 186, H - 196);
      footer();
    }

    /* ---------- 6. 연말 결산 보고서 ---------- */
    else if (idx === CATS.length + 2) {
      bg(hash('report' + YEAR), B);
      statusBar();
      layer(STEP(0.05), () => {
        font(700, 96); ctx.save(); ctx.globalAlpha *= 0.6; txt('SYSTEM REPORT', M - 5, 290, '#7fe9ff'); txt('SYSTEM REPORT', M + 5, 290, '#ff2e7e'); ctx.restore();
        glow('SYSTEM REPORT', M, 290, KEY, 34, 'left', '#ffd6ec');
      }, 0, 0);
      layer(STEP(0.2), () => { font(700, 32); txt('연말 결산 보고서', M, 352, KEY_SOFT); font(400, 24, F_MONO); txt('SCAN COMPLETE ▸ 100%', W - M, 350, DIM, 'right'); }, 0, 0);
      const top = 396; const bot = H - 200; const wh = bot - top;
      const rowH = (wh - 54 - 24) / CATS.length; const px = M + 40; const pw = maxW - 80;
      layer(STEP(0.3, 0.35, 4), () => winBox(M, top, maxW, wh, `PAIR_REPORT_${YEAR}.txt`, KEY), 0, 0);
      CATS.forEach((cat, i) => {
        const y = top + 54 + 12 + i * rowH; const it = state.items[i]; const c = i % 2 ? B : A;
        layer(STEP(0.6 + i * 0.18, 0.3, 3), () => {
          prect(ctx, px, y + 26, 54, 54, 4); ctx.fillStyle = c; ctx.fill();
          font(700, 30); txt(String(i + 1), px + 27, y + 64, inkOn(c), 'center');
          font(700, 26); txt(`${cat.emoji} ${cat.label}`, px + 78, y + 62, soft(c));
          const sm = val(it.summary); font(700, 42); const s2 = ellipsize(sm || '기록 없음', pw);
          if (sm) glow(s2, px, y + 136, c, 16, 'left', '#ffffff'); else txt(s2, px, y + 136, DIM);
          [['날짜', it.date, MUTED], [n.pc, it.pc, soft(A)], [n.npc, it.npc, soft(B)], ['속마음', it.inner, MUTED]].forEach(([k, v, kc], rr) => {
            const ry = y + 186 + rr * 38;
            font(700, 23); txt(ellipsize(k, 120), px, ry, kc);
            font(400, 25); const vv = (val(v) || '—').replace(/\n/g, ' ');
            txt(ellipsize(vv, pw - 150), px + 150, ry, val(v) ? 'rgba(255,240,248,.9)' : DIM);
          });
          if (i < CATS.length - 1) { ctx.save(); ctx.setLineDash([8, 10]); ctx.strokeStyle = rgba(KEY, 0.4); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, y + rowH - 6); ctx.lineTo(px + pw, y + rowH - 6); ctx.stroke(); ctx.restore(); }
        }, 0, 0);
      });
      footer();
    }

    /* ---------- 7. 한 줄 처방 · 최종 판정 ---------- */
    else {
      bg(hash('rx' + YEAR), B);
      statusBar();
      const dw = maxW; const f = fit(d.rx, dw - 120, 5, [60, 54, 50, 46, 42], 700); const lh = Math.round(f.size * 1.42);
      const dh = 54 + 46 + 56 + 40 + 56 + f.lines.length * lh + 30 + 50 + 120;
      const lhBox = 190; const total = 50 + 190 + 60 + dh + 56 + lhBox + 330;
      const fitK = Math.min(1, (H - 196 - 186) / total); const y0 = 186 + Math.max(0, (H - 196 - 186 - total) / 2);
      ctx.save(); if (fitK < 1) { ctx.translate(W / 2, 186); ctx.scale(fitK, fitK); ctx.translate(-W / 2, -186); }
      layer(STEP(0.05), () => eyebrow('※ UPDATE AVAILABLE ※', W / 2, y0 + 30, 'center', KEY_SOFT, 28), 0, 0);
      layer(STEP(0.2, 0.4, 6), () => extrude('한 줄 처방', W / 2 - 6, y0 + 186, 128, 12), 0, 0);
      layer(STEP(0.35), () => { font(400, 30); txt(`내년 두 사람에게  ·  ${YEAR} → ${YEAR + 1}`, W / 2, y0 + 250, MUTED, 'center'); }, 0, 0);
      const dy = y0 + 300;
      layer(STEP(0.6, 0.35, 4), () => {
        const top = winBox(M, dy, dw, dh, 'prescription.exe', KEY);
        const x = M + 56; let y = top + 46;
        font(700, 52); glow('Rx', x, y + 44, KEY, 20, 'left', '#ffffff'); const rw = ctx.measureText('Rx').width;
        font(700, 44); txt('처방전', x + rw + 24, y + 42, '#ffffff');
        font(400, 24, F_MONO); txt(`NO.${String(hash(n.pc + n.npc) % 9000 + 1000)}`, M + dw - 56, y + 38, DIM, 'right');
        y += 56 + 20; ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = rgba(KEY, 0.5); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(M + dw - 56, y); ctx.stroke(); ctx.restore();
        y += 20 + 44; font(700, 30); txt(`${n.pc} · ${n.npc} 님께`, x, y, KEY_SOFT);
        y += 12; font(700, f.size); f.lines.forEach((l, i) => glow(l, x, y + (i + 0.9) * lh, KEY, 20, 'left', '#ffffff'));
        y += f.lines.length * lh + 30 + 34; font(400, 26, F_MONO); txt('복용법 ▸ 하루 한 번, 365일', x, y, MUTED);
        const by = dy + dh - 40 - 66;
        pxButton(M + dw - 56 - 230, by, 230, 66, '업데이트 ♥', KEY, true);
        pxButton(M + dw - 56 - 230 - 30 - 190, by, 190, 66, '나중에', KEY, false);
      }, 0, 0);
      const ly = dy + dh + 56; const ld = E(1.3, 1.4);
      layer(STEP(1.1, 0.3, 3), () => {
        font(700, 28); spaced(6, () => glow(ld < 1 ? 'INSTALLING LOVE…' : 'INSTALL COMPLETE', M + 10, ly + 30, KEY, 16, 'left', KEY_SOFT));
        font(700, 28); txt(Math.round(ld * 100) + '%', W - M - 10, ly + 30, '#ffffff', 'right');
        heartBar(M + 24, ly + 70, maxW - 48, 84, ld, KEY, 12);
      }, 0, 0);
      const hx = W / 2; const hy = ly + lhBox + 175;
      pop(E(2.2, 0.5), hx, hy, () => sticker(() => smoothHeart(hx, hy, 150), hx - 200, hy - 160, 400, 310, -0.08, () => {
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(0); font(700, 22); spaced(4, () => txt('FINAL ♥', 2, -28, rgba(INK, 0.7), 'center'));
        font(700, 50); txt('최종 판정', 0, 34, INK, 'center'); ctx.restore();
      }), 2.4);
      ctx.restore();
      footer();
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
  function initSky() {
    const cv = $('#sky'); const ctx = cv.getContext('2d');
    let W, H, dots = [], dpr;
    const resize = () => {
      dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = Array.from({ length: Math.round(Math.min(90, (W * H) / 14000)) }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.62, s: Math.random() < 0.15 ? 3 : 2, p: Math.random() * 6.28, v: 0.6 + Math.random() * 1.6 }));
    };
    const frame = (now) => {
      const t = now / 1000; ctx.clearRect(0, 0, W, H);
      for (const d of dots) { ctx.globalAlpha = 0.25 + 0.65 * Math.abs(Math.sin(t * d.v + d.p)); ctx.fillStyle = d.s > 2 ? '#ff8cc6' : '#fff'; ctx.fillRect(Math.round(d.x), Math.round(d.y), d.s, d.s); }
      ctx.globalAlpha = 1;
      const top = H * (W < 640 ? 0.7 : 0.62);
      const g = ctx.createRadialGradient(W / 2, top, 0, W / 2, top, W * 0.6); g.addColorStop(0, 'rgba(255,61,154,.28)'); g.addColorStop(1, 'rgba(255,61,154,0)');
      ctx.fillStyle = g; ctx.fillRect(0, top - W * 0.6, W, W * 1.2);
      terrain(ctx, W, top, H + 30, reduced ? 0 : t * 0.6, { lw: 1.3, fx: Math.max(W, 700) * 0.12, rows: 18, cols: 28, alpha: 0.6 });
      if (!reduced && !document.hidden) requestAnimationFrame(frame);
    };
    addEventListener('resize', () => { resize(); if (reduced) requestAnimationFrame(frame); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !reduced) requestAnimationFrame(frame); });
    resize(); requestAnimationFrame(frame);
  }

  function loveLoading() {
    const bar = $('#ll-bar'); const pct = $('#ll-pct'); const N = 10;
    bar.textContent = ''; for (let i = 0; i < N; i++) bar.append(h('i', { class: 'px-heart' }));
    const hearts = [...bar.children]; let k = 0;
    const tick = () => { k++; hearts.forEach((el, i) => el.classList.toggle('on', i < k)); pct.textContent = k * 10 + '%'; if (k < N) setTimeout(tick, 150); };
    if (reduced) { k = N - 1; tick(); } else setTimeout(tick, 1300);
  }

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
    applyColors(); buildForm(); bindDeck(); initSky(); loveLoading();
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
