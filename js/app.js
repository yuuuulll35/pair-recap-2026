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

  const names = () => ({ pc: 'PC', npc: 'NPC' });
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
    return { title, gauges, rx: state.rx.trim() || rxAuto, rxAuto };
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
    if (id !== 'deck') stopDeck();
    window.scrollTo(0, 0);
  }

  /* ---------------------------------------------------------
     입력 폼
     --------------------------------------------------------- */
  const STEP_ICONS = ['✦', ...CATS.map((c) => c.emoji), '℞'];
  const STEP_NAMES = ['시작하기 전에', ...CATS.map((c) => c.label), '한 줄 처방'];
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
    stage.append(h('div', { class: 'step' }, h('div', { class: 'card' },
      h('p', { class: 'card-no', text: 'STEP 0' }),
      h('h2', { class: 'card-title', text: '시작하기 전에' }),
      h('p', { class: 'card-desc', text: '채팅에서 OOC로 올해의 기록을 뽑아 오고, 두 사람의 이미지 컬러를 골라 주세요.' }),
      ooc,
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
    const rxInput = h('textarea', { rows: '3', maxlength: '120', placeholder: '비워 두면 두 사람에게 어울리는 처방을 자동으로 내려 드려요', oninput: (e) => { state.rx = e.target.value; save(); } });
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
    const n = names();
    $$('[data-tpl]').forEach((el) => { el.textContent = fill(el.dataset.tpl); });
    $$('[data-name]').forEach((el) => { el.textContent = n[el.dataset.name]; });
  }

  function markDone() {
    $$('.step-dot').forEach((d, i) => {
      const done = i === 0 ? true
        : i <= CATS.length ? Object.values(state.items[i - 1]).some((v) => v.trim()) : !!state.rx.trim();
      d.classList.toggle('done', done);
    });
  }

  function goStep(i, silent) {
    const total = STEP_ICONS.length;
    const back = i < step;
    step = Math.max(0, Math.min(total - 1, i));
    $$('.step').forEach((s, idx) => { s.classList.toggle('on', idx === step); s.classList.toggle('back', back); });
    $$('.step-dot').forEach((d, idx) => { d.classList.toggle('on', idx === step); d.setAttribute('aria-selected', idx === step); });
    $('#step-count').textContent = `${step + 1} / ${total}`;
    $('#btn-prev').disabled = step === 0;
    $('#btn-next').firstElementChild.textContent = step === total - 1 ? '리캡 보기 ✦' : '다음';
    markDone();
    if (!silent) window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  /* ---------------------------------------------------------
     리캡 덱 — 모든 장은 1080×1920 캔버스에 직접 그립니다.
     화면에 보이는 것과 저장되는 이미지가 완전히 같습니다.
     --------------------------------------------------------- */
  const PW = 1080; const PH = 1920;
  const F_SANS = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  const F_DISP = '"LotteriaChab", ' + F_SANS;
  const F_ACC = '"Tenada", ' + F_SANS;
  const F_EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  const INK = '#170b28'; const PAPER = '#fff6ea'; const NIGHT = '#0b0716';
  const PAGE_COUNT = CATS.length + 4;
  const PAGE_NAMES = ['시작', ...CATS.map((c) => c.label), '올해의 페어 칭호', '연말 결산 보고서', '한 줄 처방'];

  const val = (v) => (v && v.trim() ? v.trim() : '');
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const backOut = (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
  const rgb = (hex) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); const v = m ? parseInt(m[1], 16) : 0x888888; return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
  const rgba = (hex, a) => { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; };
  const mix = (h1, h2, r) => { const a = rgb(h1); const b = rgb(h2); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * r).toString(16).padStart(2, '0')).join(''); };
  const lum = (hex) => { const [r, g, b] = rgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const inkOn = (bg) => (lum(bg) > 0.36 ? INK : '#ffffff');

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
    const W = PW; const H = PH; const M = 76;
    const E = (delay, dur = 0.65) => (t == null ? 1 : easeOut(clamp01((t - delay) / dur)));

    const font = (w, s, f) => { ctx.font = `${w} ${s}px ${f}`; };
    const txt = (str, x, y, color, align) => { ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.fillText(str, x, y); };
    const layer = (e, fn, dx = 0, dy = 46) => { if (e <= 0.002) return; ctx.save(); ctx.globalAlpha = e; ctx.translate((1 - e) * dx, (1 - e) * dy); fn(); ctx.restore(); };
    const pop = (e, cx, cy, fn, from = 0.3) => { if (e <= 0.002) return; const s = from + (1 - from) * backOut(e); ctx.save(); ctx.globalAlpha = Math.min(1, e * 1.6); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); fn(); ctx.restore(); };
    const ellipsize = (line, maxW) => { let s = line; while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1); return s.trimEnd() + '…'; };
    const lines = (str, maxW, maxLines) => { const ls = wrapLines(ctx, str, maxW); if (ls.length <= maxLines) return ls; const cut = ls.slice(0, maxLines); cut[maxLines - 1] = ellipsize(cut[maxLines - 1], maxW); return cut; };
    const fit = (str, maxW, maxLines, sizes, w, f) => {
      for (const s of sizes) { font(w, s, f); const ls = wrapLines(ctx, str, maxW); if (ls.length <= maxLines) return { size: s, lines: ls }; }
      const s = sizes[sizes.length - 1]; font(w, s, f); return { size: s, lines: lines(str, maxW, maxLines) };
    };
    const pill = (x, y, w, hh, fill, stroke, lw) => { rrect(ctx, x, y, w, hh, hh / 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); } };
    const emoji = (str, size, cx, cy, rot) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot || 0); ctx.font = `${size}px ${F_EMOJI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(str, 0, 0); ctx.restore(); };
    const circle = (x, y, r, fill, stroke, lw) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); } };
    const blob = (x, y, r, color, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(color, a)); g.addColorStop(1, rgba(color, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
    const hgrad = (x0, x1, stops) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
    const stars = (seed, color) => { const r = rng(seed); for (let i = 0; i < 90; i++) { const x = r() * W; const y = r() * H; const s = 1 + r() * 2.6; circle(x, y, s, rgba(color, 0.18 + r() * 0.5)); } };
    const sparkle = (x, y, k, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y - k); ctx.quadraticCurveTo(x, y, x + k, y); ctx.quadraticCurveTo(x, y, x, y + k); ctx.quadraticCurveTo(x, y, x - k, y); ctx.quadraticCurveTo(x, y, x, y - k); ctx.fill(); };
    const footer = (color) => {
      font(700, 30, F_SANS); const a = rgba(color === '#ffffff' ? '#ffffff' : color, 0.6);
      txt(`${n.pc} × ${n.npc}`, M, H - 64, a); txt(`${YEAR} PAIR RECAP`, W - M, H - 64, a, 'right');
      txt(`${idx + 1} / ${PAGE_COUNT}`, W / 2, H - 64, rgba(color, 0.35), 'center');
    };
    const darkBg = (seed) => {
      ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, W, H);
      blob(120, 260, 950, A, 0.5); blob(W - 60, H * 0.62, 1000, B, 0.46); blob(W * 0.3, H + 80, 800, '#8b5cff', 0.4);
      stars(seed, '#ffffff');
    };
    const MUTED = 'rgba(255,255,255,.62)'; const GLASS = 'rgba(255,255,255,.08)'; const LINE = 'rgba(255,255,255,.2)';
    const spaced = (px, fn) => { const ok = 'letterSpacing' in ctx; if (ok) ctx.letterSpacing = px + 'px'; fn(); if (ok) ctx.letterSpacing = '0px'; };
    const eyebrow = (str, y) => { font(700, 26, F_SANS); spaced(9, () => txt(str, W / 2 + 4, y, MUTED, 'center')); };
    const ghost = (str, cy, maxW) => {
      let s = 900; font(400, s, F_DISP); while (ctx.measureText(str).width > maxW && s > 200) { s -= 20; font(400, s, F_DISP); }
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.09)'; ctx.lineWidth = 3; ctx.strokeText(str, W / 2, cy); ctx.restore();
    };
    const foot = () => { font(700, 24, F_SANS); spaced(6, () => txt(`${YEAR} PAIR RECAP`, W / 2 + 3, H - 70, 'rgba(255,255,255,.4)', 'center')); };
    const center = (ls, y, lh, color) => ls.forEach((l, i) => txt(l, W / 2, y + i * lh, color, 'center'));

    ctx.save();
    ctx.clearRect(0, 0, W, H); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.globalAlpha = 1;
    rrect(ctx, 0, 0, W, H, 0); ctx.clip();

    /* ---------- 0. 표지 — 인트로와 같은 구성 ---------- */
    if (idx === 0) {
      darkBg(hash('cover' + YEAR));
      layer(E(0, 1.2), () => ghost(String(YEAR), H / 2, W * 1.5), 0, 0);
      const chips = [[70, 330, -0.14], [W - 70, 470, 0.12], [90, 1500, 0.09], [W - 80, 1620, -0.1]];
      CATS.forEach((c, k) => {
        const [x, y, rot] = chips[k]; const label = c.emoji + ' ' + c.label;
        pop(E(0.9 + k * 0.15), x, y, () => {
          font(600, 30, F_SANS); const w = ctx.measureText(label).width + 60; const left = k % 2 === 0; const x0 = left ? x : x - w;
          ctx.save(); ctx.translate(x0 + w / 2, y); ctx.rotate(rot); pill(-w / 2, -36, w, 72, GLASS, LINE, 2);
          ctx.textBaseline = 'middle'; txt(label, 0, 2, '#ffffff', 'center'); ctx.restore(); ctx.textBaseline = 'alphabetic';
        });
      });
      layer(E(0.1), () => eyebrow(`${YEAR} PAIR RECAP`, 800));
      layer(E(0.25), () => { font(400, 136, F_DISP); txt('두 사람의', W / 2, 960, '#ffffff', 'center'); });
      layer(E(0.45), () => {
        let s = 136; font(400, s, F_DISP); while (ctx.measureText('연말 페어 리캡').width > W - 120 && s > 70) { s -= 4; font(400, s, F_DISP); }
        const w = ctx.measureText('연말 페어 리캡').width; txt('연말 페어 리캡', W / 2, 1120, hgrad(W / 2 - w / 2, W / 2 + w / 2, [A, '#ffffff', B]), 'center');
      });
      layer(E(0.7), () => { font(400, 36, F_SANS); center(['싸우고, 달래고, 챙기고, 부르는 이름이 달라지기까지.', '올해 두 사람의 로그를 네 장면으로 펼쳐볼게요.'], 1220, 56, MUTED); });
      foot();
    }

    /* ---------- 1~4. 네 장면 ---------- */
    else if (idx <= CATS.length) {
      const ci = idx - 1; const cat = CATS[ci]; const it = state.items[ci];
      darkBg(hash(cat.key));
      layer(E(0, 1.2), () => ghost('0' + (ci + 1), H / 2, W - 160), 0, 0);
      const maxW = W - M * 2;
      const flow = (draw, y0) => {
        let y = y0;
        if (draw) { const yy = y; layer(E(0.1), () => eyebrow(`SCENE 0${ci + 1} · ${cat.label}`, yy + 26)); }
        y += 76;
        font(400, 36, F_SANS); const qs = lines(cat.q, maxW, 2);
        if (draw) { const yy = y; layer(E(0.35), () => { font(400, 36, F_SANS); center(qs, yy + 36, 52, MUTED); }); }
        y += qs.length * 52 + 40;
        const sm = val(it.summary) || '아직 적히지 않은 장면';
        const f = fit(sm, maxW, 3, [104, 92, 80, 70, 60], 400, F_ACC); const lh = f.size * 1.28;
        if (draw) { const yy = y; layer(E(0.8), () => { font(400, f.size, F_ACC); center(f.lines, yy + f.size, lh, '#ffffff'); }); }
        y += f.lines.length * lh + 30;
        if (val(it.date)) {
          font(500, 32, F_SANS); const ds = ctx.measureText(val(it.date)).width > maxW ? ellipsize(val(it.date), maxW) : val(it.date);
          if (draw) { const yy = y; layer(E(1.1), () => { font(500, 32, F_SANS); txt(ds, W / 2, yy + 32, MUTED, 'center'); }); }
          y += 88;
        } else y += 20;
        const bubble = (who, name, text, e) => {
          font(500, 36, F_SANS); const ls = lines(text, 700, 2); const tw = Math.max(...ls.map((l) => ctx.measureText(l).width));
          font(800, 24, F_SANS); const w = Math.max(tw, ctx.measureText(name).width + 20) + 72; const hh = 50 + ls.length * 52 + 26; const yy = y;
          const left = who === 'a'; const x = left ? M : W - M - w;
          if (draw) layer(e, () => {
            rrect(ctx, x, yy, w, hh, 28); ctx.fillStyle = GLASS; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.stroke();
            font(800, 24, F_SANS); spaced(3, () => txt(name, x + 36, yy + 46, left ? A : B));
            font(500, 36, F_SANS); ls.forEach((l, i) => txt(l, x + 36, yy + 98 + i * 52, '#ffffff'));
          }, left ? -90 : 90, 0);
          y += hh + 22;
        };
        if (val(it.pc)) bubble('a', n.pc, val(it.pc), E(1.45));
        if (val(it.npc)) bubble('b', n.npc, val(it.npc), E(1.8));
        if (val(it.inner)) {
          y += 24; const yy = y;
          font(500, 38, F_SANS); const ls = lines(val(it.inner), maxW - 60, 3);
          if (draw) layer(E(2.2, 0.9), () => {
            ctx.setLineDash([8, 10]); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(M + 60, yy); ctx.lineTo(W - M - 60, yy); ctx.stroke(); ctx.setLineDash([]);
            font(400, 28, F_ACC); spaced(5, () => txt('속마음', W / 2 + 2, yy + 64, MUTED, 'center'));
            font(500, 38, F_SANS); center(ls, yy + 128, 56, '#ffffff');
          });
          y += 128 + (ls.length - 1) * 56 + 14;
        }
        return y;
      };
      const end = flow(false, 0);
      flow(true, Math.max(170, (H - end) / 2 - 20));
      foot();
    }

    /* ---------- 5. 올해의 페어 칭호 ---------- */
    else if (idx === CATS.length + 1) {
      darkBg(hash('title'));
      const f = fit(d.title, W - M * 2, 3, [100, 90, 80, 68], 400, F_ACC); const lh = f.size * 1.36;
      const total = 80 + f.lines.length * lh + 90 + d.gauges.length * 116 + 60; const y0 = (H - total) / 2;
      layer(E(0.05), () => eyebrow('올해의 페어 칭호', y0 + 26));
      layer(E(0.5), () => { font(400, f.size, F_ACC); center(f.lines, y0 + 80 + f.size, lh, '#ffffff'); });
      const gy = y0 + 80 + f.lines.length * lh + 110; const gx = M + 60; const gw = W - (M + 60) * 2;
      d.gauges.forEach((g, i) => {
        const y = gy + i * 116; const e = E(1.2 + i * 0.16, 1.1);
        layer(E(1.1 + i * 0.16), () => {
          font(600, 34, F_SANS); txt(g.label, gx, y, '#ffffff'); txt(Math.round(g.value * e) + '%', gx + gw, y, '#ffffff', 'right');
          ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(gx, y + 24, gw, 5);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(gx, y + 24, gw * (g.value / 100) * e, 5);
        });
      });
      layer(E(2), () => { font(500, 26, F_SANS); txt('※ 기록을 바탕으로 재미로 매긴 수치예요', W / 2, gy + d.gauges.length * 116 + 10, 'rgba(255,255,255,.45)', 'center'); });
      foot();
    }

    /* ---------- 6. 연말 결산 보고서 (표) ---------- */
    else if (idx === CATS.length + 2) {
      darkBg(hash('report'));
      const pcC = mix(A, '#ffffff', 0.4); const npcC = mix(B, '#ffffff', 0.4);
      layer(E(0), () => eyebrow(`${YEAR} PAIR RECAP`, 190));
      layer(E(0.15), () => { font(400, 92, F_ACC); txt('연말 결산 보고서', W / 2, 310, '#ffffff', 'center'); });
      const top = 390; const rowH = 340; const cx0 = M + 44; const cw = W - (M + 44) * 2;
      layer(E(0.3), () => { rrect(ctx, M, top, W - M * 2, rowH * 4, 36); ctx.fillStyle = 'rgba(8,4,20,.5)'; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.stroke(); });
      CATS.forEach((cat, i) => {
        const y = top + i * rowH; const it = state.items[i];
        layer(E(0.45 + i * 0.2), () => {
          font(700, 26, F_SANS); txt(`${cat.emoji} ${cat.label}`, cx0, y + 60, MUTED);
          font(400, 42, F_ACC); const sm = lines(val(it.summary) || '기록 없음', cw, 1);
          txt(sm[0], cx0, y + 118, val(it.summary) ? '#ffffff' : 'rgba(255,255,255,.35)');
          let ry = y + 174;
          [['날짜', it.date, MUTED], [n.pc, it.pc, pcC], [n.npc, it.npc, npcC], ['속마음', it.inner, MUTED]].forEach(([k, v, c]) => {
            font(800, 25, F_SANS); txt(k, cx0, ry, c);
            font(500, 30, F_SANS); const vv = (val(v) || '—').replace(/\n/g, ' '); const mw = cw - 120;
            txt(ctx.measureText(vv).width > mw ? ellipsize(vv, mw) : vv, cx0 + 120, ry, val(v) ? '#ffffff' : 'rgba(255,255,255,.3)');
            ry += 42;
          });
          if (i < CATS.length - 1) { ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(M + 2, y + rowH - 1, W - M * 2 - 4, 2); }
        });
      });
      foot();
    }

    /* ---------- 7. 한 줄 처방 · 최종 판정 ---------- */
    else {
      darkBg(hash('rx'));
      const cx = W / 2; const cw = 900;
      const f = fit(d.rx, cw - 120, 6, [66, 58, 52, 46, 42], 800, F_SANS); const lh = f.size * 1.45;
      const ch = Math.max(600, 320 + f.lines.length * lh + 240); const y0 = Math.max(170, (H - (300 + ch)) / 2);
      layer(E(0), () => eyebrow('내년 두 사람에게', y0 + 26));
      layer(E(0.15), () => { font(400, 112, F_ACC); txt('한 줄 처방', W / 2, y0 + 170, '#ffffff', 'center'); });
      const cy = y0 + 270 + ch / 2;
      layer(E(0.5, 0.8), () => {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.026); ctx.translate(-cx, -cy);
        const x = cx - cw / 2; const y = cy - ch / 2;
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 36; rrect(ctx, x, y, cw, ch, 40); ctx.fillStyle = '#fffdf8'; ctx.fill(); ctx.restore();
        ctx.save(); rrect(ctx, x, y, cw, ch, 40); ctx.clip(); ctx.fillStyle = hgrad(x, x + cw, [A, B]); ctx.fillRect(x, y, cw, 18); ctx.restore();
        font(400, 54, F_ACC); txt('℞ 처방전', x + 60, y + 130, INK);
        font(700, 30, F_SANS); txt(`${YEAR} → ${YEAR + 1}`, x + cw - 60, y + 124, rgba(INK, 0.55), 'right');
        ctx.setLineDash([10, 10]); ctx.strokeStyle = rgba(INK, 0.28); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 60, y + 172); ctx.lineTo(x + cw - 60, y + 172); ctx.stroke(); ctx.setLineDash([]);
        font(700, 32, F_SANS); txt('두 사람에게', x + 60, y + 242, rgba(INK, 0.6));
        font(800, f.size, F_SANS); f.lines.forEach((l, i) => txt(l, x + 60, y + 330 + i * lh, INK));
        ctx.restore();
      });
      pop(E(1.5, 0.5), cx + 290, cy + ch / 2 - 130, () => {
        ctx.save(); ctx.translate(cx + 290, cy + ch / 2 - 130); ctx.rotate(-0.26);
        circle(0, 0, 112, 'rgba(224,36,94,.08)', '#e0245e', 7); circle(0, 0, 96, null, '#e0245e', 3);
        font(400, 52, F_ACC); ctx.textBaseline = 'middle'; txt('최종', 0, -28, '#e0245e', 'center'); txt('판정', 0, 34, '#e0245e', 'center'); ctx.textBaseline = 'alphabetic';
        ctx.restore();
      }, 2.6);
      foot();
    }
    ctx.restore();
  }

  /* ---------- 화면: 전체 화면 페이지를 한 장씩 ---------- */
  const deck = { idx: 0, hinted: false };
  const TINTS = [
    { x1: '12%', y1: '12%', x2: '90%', y2: '85%' },
    { t1: 'a', t2: 'a', x1: '18%', y1: '20%', x2: '85%', y2: '90%' },
    { t1: 'b', t2: 'b', x1: '85%', y1: '14%', x2: '12%', y2: '88%' },
    { t1: 'a', t2: 'b', x1: '50%', y1: '0%', x2: '50%', y2: '104%' },
    { t1: 'b', t2: 'a', x1: '8%', y1: '55%', x2: '94%', y2: '40%' },
    { x1: '50%', y1: '8%', x2: '50%', y2: '100%' },
    { x1: '0%', y1: '0%', x2: '100%', y2: '100%' },
    { x1: '85%', y1: '10%', x2: '14%', y2: '92%' },
  ];

  function allText() {
    const n = names(); const d = derived();
    return [n.pc, n.npc, d.title, d.rx, 'PAIRRECAP0123456789×%/·→℞—…※', '두 사람의 연말 결산 보고서 올해의 페어 칭호 한 줄 처방전 최종 판정 내년 속마음 날짜 기록 없음 아직 적히지 않은 장면 싸우고 달래고 챙기고 이름이 달라지기까지 재미로 매긴 수치예요',
      ...CATS.flatMap((c) => [c.label, c.q]), ...GAUGES.map((g) => g.label), ...state.items.flatMap((i) => Object.values(i))].join('');
  }
  async function loadFonts() {
    if (!(document.fonts && document.fonts.load)) return;
    const text = allText();
    await Promise.all([`400 40px ${F_DISP}`, `400 40px ${F_ACC}`, `500 40px ${F_SANS}`, `700 40px ${F_SANS}`, `800 40px ${F_SANS}`]
      .map((f) => document.fonts.load(f, text).catch(() => null)));
  }

  function runGauges(root) {
    $$('.gauge', root).forEach((g, i) => {
      const target = +g.dataset.v; const num = $('.g-num', g); const bar = $('.g-bar i', g);
      bar.style.transition = 'none'; bar.style.width = '0'; num.textContent = '0%';
      setTimeout(() => {
        bar.style.transition = ''; bar.style.width = target + '%';
        const t0 = performance.now(); const dur = reduced ? 1 : 1400;
        const tick = (t) => { const p = Math.min(1, (t - t0) / dur); num.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + '%'; if (p < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      }, 900 + i * 160);
    });
  }

  function buildPages() {
    const n = names(); const d = derived();
    const root = $('#pages'); root.textContent = '';
    const D = (s) => `--d:${s}s`;
    const page = (i, ghost, ghostEmoji, inner, wide) => {
      const t = TINTS[i]; const col = (k) => (k === 'a' ? 'var(--a)' : k === 'b' ? 'var(--b)' : null);
      const style = [['--x1', t.x1], ['--y1', t.y1], ['--x2', t.x2], ['--y2', t.y2], ['--t1', col(t.t1)], ['--t2', col(t.t2)]].filter((p) => p[1]).map((p) => p.join(':')).join(';');
      root.append(h('article', { class: 'page', style, 'aria-label': `${i + 1}번째 장, ${PAGE_NAMES[i]}`, 'aria-hidden': 'true' },
        h('div', { class: 'page-bg' }),
        ghost ? h('div', { class: 'page-ghost' + (ghostEmoji ? ' em' : ''), 'aria-hidden': 'true', text: ghost }) : null,
        h('div', { class: 'page-in' + (wide ? ' wide' : '') }, inner)));
    };
    const pair = () => [h('span', { class: 'pa', text: n.pc }), h('span', { class: 'x', text: '×' }), h('span', { class: 'pb', text: n.npc })];

    /* 0. 시작 */
    page(0, null, false, [
      h('p', { class: 'eyebrow', text: YEAR + ' PAIR RECAP' }),
      h('h2', { class: 'hero-title cover-title' },
        h('span', { class: 'line' }, h('span', { class: 'word', text: '두 사람의' })),
        h('span', { class: 'line' }, h('span', { class: 'word grad', text: '연말 페어 리캡' }))),
      h('p', { class: 'hero-sub', text: '싸우고, 달래고, 챙기고, 부르는 이름이 달라지기까지. 올해 두 사람의 로그를 네 장면으로 펼쳐볼게요.' }),
    ]);
    root.firstElementChild.classList.add('cover');
    root.firstElementChild.prepend(
      h('div', { class: 'intro-year', 'aria-hidden': 'true' }, h('span', { text: String(YEAR) })),
      h('div', { class: 'float-chips', 'aria-hidden': 'true' }, CATS.map((c, k) => h('span', { class: 'chip c' + (k + 1), text: c.emoji + ' ' + c.label }))));

    /* 1~4. 네 장면 */
    CATS.forEach((cat, i) => {
      const it = state.items[i];
      page(i + 1, '0' + (i + 1), false, [
        h('p', { class: 'p-kicker rv', style: D(0.15), text: `SCENE 0${i + 1} · ${cat.label}` }),
        h('p', { class: 'p-q rv', style: D(0.45), text: cat.q }),
        h('h2', { class: 'p-answer rv', style: D(1.2) }, h('mark', { text: val(it.summary) || '아직 적히지 않은 장면' })),
        val(it.date) ? h('p', { class: 'p-date rv', style: D(1.6) }, h('span', { text: val(it.date) })) : null,
        (val(it.pc) || val(it.npc)) ? h('div', { class: 'p-bubbles' },
          val(it.pc) ? h('div', { class: 'bubble a fl', style: D(2.0) }, h('b', { text: n.pc }), h('span', { text: val(it.pc) })) : null,
          val(it.npc) ? h('div', { class: 'bubble b fr', style: D(2.5) }, h('b', { text: n.npc }), h('span', { text: val(it.npc) })) : null) : null,
        val(it.inner) ? h('div', { class: 'p-inner ub', style: D(3.2) }, h('b', { text: '속마음' }), h('span', { text: val(it.inner) })) : null,
      ]);
    });

    /* 5. 칭호 */
    page(5, null, false, [
      h('p', { class: 'p-kicker rv', style: D(0.1), text: '올해의 페어 칭호' }),
      h('h2', { class: 'p-title rv', style: D(0.7) }, h('mark', { text: d.title })),
      h('div', { class: 'gauges rv', style: D(1.1) }, d.gauges.map((g) => h('div', { class: 'gauge', 'data-v': g.value },
        h('div', { class: 'g-top' }, h('span', { text: g.label }), h('span', { class: 'g-num', text: '0%' })),
        h('div', { class: 'g-bar' }, h('i'))))),
      h('p', { class: 'g-note rv', style: D(1.6), text: '※ 기록을 바탕으로 재미로 매긴 수치예요' }),
    ]);

    /* 6. 결산 보고서 표 */
    const cell = (cls, label, text) => h('td', { class: cls + (val(text) ? '' : ' empty'), 'data-label': label }, h('span', { text: val(text) || '기록 없음' }));
    page(6, null, false, [
      h('p', { class: 'p-kicker rv', style: D(0.1), text: YEAR + ' PAIR RECAP' }),
      h('h2', { class: 'p-h rv', style: D(0.25), text: '연말 결산 보고서' }),
      h('table', { class: 'r-table rv', style: D(0.6), 'aria-label': '연말 결산 보고서' },
        h('thead', {}, h('tr', {}, ['항목', '날짜 느낌', `${n.pc} 반응`, `${n.npc} 반응`, '속마음'].map((t) => h('th', { scope: 'col', text: t })))),
        h('tbody', {}, CATS.map((cat, i) => {
          const it = state.items[i];
          return h('tr', {},
            h('td', { class: 't-cat' }, h('span', { class: 'lb', text: `${cat.emoji} ${cat.label}` }), h('span', { class: 'sm' + (val(it.summary) ? '' : ' empty'), text: val(it.summary) || '기록 없음' })),
            cell('t-date', '날짜', it.date), cell('t-pc', n.pc, it.pc), cell('t-npc', n.npc, it.npc), cell('t-inner', '속마음', it.inner));
        }))),
    ], true);

    /* 7. 한 줄 처방 */
    page(7, null, false, [
      h('p', { class: 'p-kicker rv', style: D(0.1), text: '내년 두 사람에게' }),
      h('h2', { class: 'p-h rv', style: D(0.25), text: '한 줄 처방' }),
      h('div', { class: 'rx rv', style: D(0.6) },
        h('div', { class: 'rx-head' }, h('strong', { text: '℞ 처방전' }), h('span', { text: `${YEAR} → ${YEAR + 1}` })),
        h('p', { class: 'rx-to', text: '두 사람에게' }),
        h('p', { class: 'rx-text', id: 'rx-text', text: d.rx }),
        h('div', { class: 'stamp', style: D(1.5), 'aria-label': '최종 판정' }, h('span', {}, '최종', h('br'), '판정'))),
      h('div', { class: 'p-actions rv', style: D(2.0) },
        h('button', { type: 'button', class: 'btn primary', onclick: () => savePages(PAGE_NAMES.map((_, k) => k)) }, h('span', { text: '전체 이미지 저장' })),
        h('button', { type: 'button', class: 'btn ghost', text: '결과 복사', onclick: async () => toast((await copyText(reportText())) ? '결과를 복사했어요' : '복사에 실패했어요') }),
        h('button', { type: 'button', class: 'btn ghost', text: '다시 하기', onclick: resetAll })),
      h('div', { class: 'p-links rv', style: D(2.2) },
        state.rx.trim() ? null : h('button', { type: 'button', class: 'link-btn', text: '다른 처방 받기 ↻', onclick: () => { state.rxSeed = (state.rxSeed || 0) + 1; save(); $('#rx-text').textContent = derived().rx; } }),
        h('button', { type: 'button', class: 'link-btn', text: '기록 수정하기', onclick: () => { show('form'); goStep(0); } })),
    ]);

    const segs = $('#segs'); segs.textContent = '';
    PAGE_NAMES.forEach((nm, k) => segs.append(h('li', {}, h('button', { type: 'button', class: 'seg', 'aria-label': (k + 1) + '번째 장: ' + nm, title: nm, onclick: () => goPage(k) }))));
    $('#deck-total').textContent = '/ ' + String(PAGE_NAMES.length).padStart(2, '0');
  }

  function goPage(i) {
    const pages = $$('#pages .page'); if (!pages.length) return;
    const next = Math.max(0, Math.min(pages.length - 1, i));
    if (next === deck.idx && pages[next].classList.contains('active')) return;
    deck.idx = next;
    pages.forEach((p, k) => { p.classList.toggle('active', k === next); p.classList.toggle('past', k < next); p.setAttribute('aria-hidden', k === next ? 'false' : 'true'); });
    $$('#segs li').forEach((li, k) => {
      li.classList.toggle('done', k < next); li.classList.toggle('now', k === next);
      if (k === next) li.firstElementChild.setAttribute('aria-current', 'step'); else li.firstElementChild.removeAttribute('aria-current');
    });
    $('#deck-now').textContent = String(next + 1).padStart(2, '0');
    $('#deck-name').textContent = PAGE_NAMES[next];
    $('#btn-page-prev').disabled = next === 0;
    const last = next === pages.length - 1;
    $('#btn-page-next').hidden = last;
    $('#btn-page-next').firstElementChild.textContent = next === 0 ? '시작하기' : next === pages.length - 2 ? '최종 판정 보기' : '다음';
    $('.page-in', pages[next]).scrollTop = 0;
    if ($('.gauge', pages[next])) runGauges(pages[next]);
    if (last) setTimeout(() => { if ($('#deck').classList.contains('active') && deck.idx === pages.length - 1) confetti(); }, reduced ? 0 : 1700);
  }
  function openDeck() {
    buildPages(); $('#deck').classList.remove('clean'); show('deck');
    deck.idx = -1; requestAnimationFrame(() => goPage(0));
    loadFonts();
  }
  function stopDeck() { /* 화면을 떠날 때 정리할 타이머가 없습니다 */ }

  function bindDeck() {
    const el = $('#deck'); let down = null;
    el.addEventListener('pointerdown', (e) => { down = e.target.closest('button, a, table') ? null : { x: e.clientX, y: e.clientY }; });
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
    document.addEventListener('keydown', (e) => {
      if (!el.classList.contains('active') || e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { if (e.target.closest('button')) return; e.preventDefault(); goPage(deck.idx + 1); }
      else if (e.key === 'ArrowLeft') goPage(deck.idx - 1);
    });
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
      if (step === STEP_ICONS.length - 1) openDeck(); else goStep(step + 1);
    });
  }

  init();
})();
