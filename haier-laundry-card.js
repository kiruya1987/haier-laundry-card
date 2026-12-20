/*
 * Haier Laundry Card
 * A washer / tumble-dryer card for the Haier (haier) Home Assistant integration.
 * Original code. Layout idea (machine front, display, progress ring round the door)
 * inspired by spikey1965/ha-hon-appliance-card; no code or artwork taken from it.
 */
(() => {
  const CARD_VERSION = '0.3.0';

  // ---------- presets for the two machines ----------
  const PRESETS = {
    washer: {
      name: '洗衣机',
      accent: '#4fb3ff',
      entities: {
        stage: 'sensor.{p}_xi_di_jie_duan',
        power: 'switch.{p}_kai_guan_ji_zhuang_tai',
        run: 'select.{p}_yun_xing_zhuang_tai',
        tip: 'sensor.{p}_ti_shi_xin_xi',
        program: 'select.{p}_tong_yi_cheng_xu_she_ding',
        remain_h: 'sensor.{p}_dang_qian_sheng_yu_yu_yue_shi_jian_xiao_shi',
        remain_m: 'sensor.{p}_dang_qian_sheng_yu_yu_yue_shi_jian_fen_zhong',
        door: 'binary_sensor.{p}_tong_men_zhuang_tai',
        lock: 'binary_sensor.{p}_men_suo_zhuang_tai',
        remote: 'binary_sensor.{p}_yuan_cheng_kong_zhi_you_wu',
        child_lock: 'switch.{p}_tong_suo_zhuang_tai',
        temp: 'number.{p}_xi_di_shui_wen',
        spin: 'number.{p}_tuo_shui_zhuan_su',
        water: 'sensor.{p}_ben_ci_yong_shui_liang',
        energy: 'sensor.{p}_ben_ci_yong_dian_liang',
        cycles: 'sensor.{p}_lei_ji_xi_di_zhou_qi',
        weight: 'sensor.{p}_shi_ce_yi_wu_zhong_liang',
      },
      // weight is reported after weighing; during these stages it is a placeholder
      weighStages: ['检测中', '称重', '重量提示'],
      weightFormat: (v) => `约 ${v} kg`,
      idle: ['待机/未启动'],
      pre: ['预约运行中'],
      done: ['结束', '洗衣程序运行完烘干结束', '洗衣程序运行完抖散结束'],
      after: [],
      doneTips: ['衣服已洗完', '衣服已洗干'],
      noTips: ['无'],
      emptyPrograms: ['空', '空流程', '未知', '无'],
      // washer: "finished" stays until the door is opened (max hours below)
      doneHoldMinutes: 720,
      doneHoldUntilDoor: true,
      doneHint: '记得取出衣服',
      labels: {
        '洗衣程序运行完抖散中': '抖散',
        '洗衣程序运行完烘干中': '烘干',
        '洗衣程序运行完烘干结束': '已完成',
        '洗衣程序运行完抖散结束': '已完成',
        '结束': '已完成',
        '脏污度检查': '脏污检测',
      },
      motion: {
        '称重': 'slow', '重量提示': 'slow', '检测中': 'slow', '脏污度检查': 'slow',
        '洗涤进水': 'fill', '漂洗进水': 'fill', '预洗进水': 'fill',
        '洗涤加热': 'wash', '洗涤': 'wash', '漂洗': 'wash', '预洗': 'wash', '预洗加热': 'wash',
        '浸泡': 'soak',
        '洗涤排水': 'drain', '漂洗排水': 'drain', '预洗排水': 'drain',
        '中间脱水': 'spin', '最终脱水': 'spin',
        '烘干': 'dry', '筒干燥': 'dry', '洗衣程序运行完烘干中': 'dry',
        '风干': 'cool', '冷却': 'cool',
        '护理中': 'slow', '洗衣程序运行完抖散中': 'slow', '解锁': 'none',
      },
    },
    dryer: {
      name: '干衣机',
      accent: '#ff9f43',
      entities: {
        stage: 'sensor.{p}_cheng_xu_yun_xing_jie_dian',
        power: 'switch.{p}_kai_guan_ji_zhuang_tai',
        run: 'select.{p}_yun_xing_zhuang_tai',
        tip: 'sensor.{p}_ti_shi_xin_xi',
        program: 'select.{p}_tong_yi_cheng_xu_she_ding',
        remain: 'sensor.{p}_sheng_yu_ding_shi_shi_jian',
        reserve: 'sensor.{p}_sheng_yu_yu_yue_shi_jian',
        anti_crease: 'sensor.{p}_sheng_yu_fang_zhou_shi_jian',
        lock: 'binary_sensor.{p}_men_suo_zhuang_tai',
        remote: 'binary_sensor.{p}_yuan_cheng_kong_zhi_you_wu',
        child_lock: 'switch.{p}_tong_suo_zhuang_tai',
        temp_level: 'select.{p}_wen_du_deng_ji',
        dry_level: 'select.{p}_gan_zao_cheng_du',
        mode: 'select.{p}_hong_gan_mo_shi',
        weight: 'sensor.{p}_yi_wu_zhong_liang',
      },
      // dryer reports a load level, not kilograms
      weighStages: [],
      weightFormat: (v) => `${v} 档`,
      idle: ['待机状态'],
      pre: ['预约运行'],
      done: ['程序结束'],
      after: ['防皱'],
      doneTips: ['衣服已烘干'],
      noTips: ['无提示信息', '预留提示1', '预留提示2'],
      emptyPrograms: ['空', '未知', '无'],
      // dryer has no usable door sensor: keep "finished" for a while
      doneHoldMinutes: 120,
      doneHoldUntilDoor: false,
      doneHint: '衣服已烘干',
      labels: {
        '冷风1': '冷风', '冷风2': '冷风', '加热1': '加热', '加热2': '加热',
        '自动判断负载中': '判断负载', '预烘中': '预烘', '保养中': '保养', '护理中': '护理',
        '程序结束': '已完成', '防皱': '防皱中',
      },
      motion: {
        '冷风1': 'cool', '冷风2': 'cool', '加热1': 'dry', '加热2': 'dry',
        '自动判断负载中': 'dry', '预烘中': 'dry', '护理中': 'slow', '保养中': 'slow',
        '防皱': 'slow',
      },
    },
  };

  const OFFLINE = ['unavailable', 'unknown'];
  const DONE_COLOR = '#4cd97b';
  const COOL_COLOR = '#8fd3ff';
  const RING_R = 228;
  const RING_C = 2 * Math.PI * RING_R;

  // ---------- small helpers ----------
  const pad2 = (n) => String(n).padStart(2, '0');
  const fmtHMS = (sec) => {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return `${h}:${pad2(m)}:${pad2(sec % 60)}`;
  };
  const fmtClock = (ms) => {
    const d = new Date(ms);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  };
  const fmtDur = (min) => {
    min = Math.max(0, Math.round(min));
    const h = Math.floor(min / 60);
    return h ? `${h}小时${min % 60}分` : `${min}分钟`;
  };
  const num = (v) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : null;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Smooth closed path through points (Catmull-Rom -> cubic Bezier).
  const blobPath = (pts) => {
    const n = pts.length;
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + 'Z';
  };

  // Deterministic "laundry" shapes inside the drum.
  const LAUNDRY = (() => {
    const colours = ['#6f9475', '#c9a3b2', '#8a9bbb', '#ddd3c2', '#b0605f', '#cdb66a', '#5d7290', '#9c86b8'];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const out = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + rnd() * 0.5;
      const dist = 55 + rnd() * 70;
      const cx = 300 + Math.cos(a) * dist, cy = 400 + Math.sin(a) * dist;
      const size = 34 + rnd() * 26;
      const pts = [];
      const k = 6;
      for (let j = 0; j < k; j++) {
        const b = (j / k) * Math.PI * 2;
        const r = size * (0.65 + rnd() * 0.5);
        pts.push([cx + Math.cos(b) * r, cy + Math.sin(b) * r * 0.8]);
      }
      out.push(`<path d="${blobPath(pts)}" fill="${colours[i]}"/>`);
    }
    return out.join('');
  })();

  // Simple icons, drawn on a 24x24 grid centred on 0,0.
  const ICON = {
    play: '<path d="M-5,-8 L9,0 L-5,8 Z" fill="currentColor"/>',
    pause: '<rect x="-7" y="-8" width="5" height="16" rx="1" fill="currentColor"/><rect x="2" y="-8" width="5" height="16" rx="1" fill="currentColor"/>',
    power: '<path d="M-6.4,-5.6 A9,9 0 1 0 6.4,-5.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M0,-10 V-1" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  };
  const btnIcon = (name) => `<svg viewBox="-12 -12 24 24" aria-hidden="true">${ICON[name]}</svg>`;

  const STYLE = `
    :host { display: block; }
    ha-card { overflow: hidden; }
    .root { container-type: inline-size; padding: 14px 14px 16px; }
    .head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .name { font-size: clamp(15px, 6.2cqw, 22px); font-weight: 600; color: var(--primary-text-color);
            white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .chip { flex: none; font-size: clamp(11px, 3.9cqw, 14px); font-weight: 600; padding: 3px 11px;
            border-radius: 999px; color: var(--chip-fg); background: var(--chip-bg); white-space: nowrap; }
    .btns { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .btns:empty { display: none; }
    button { font: inherit; cursor: pointer; border: none; }
    .btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 999px;
           font-size: clamp(12px, 4.1cqw, 15px); color: var(--primary-text-color);
           background: var(--hlc-btn-bg, rgba(127,127,127,.16)); }
    .btn:hover { background: rgba(127,127,127,.26); }
    .btn svg { width: 1.05em; height: 1.05em; }
    .btn.primary { background: var(--accent); color: #0d1620; font-weight: 600; }
    .confirm { margin-top: 10px; padding: 10px 12px; border: 1.5px solid var(--accent); border-radius: 14px;
               display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
               font-size: clamp(12px, 4cqw, 15px); color: var(--primary-text-color); }
    .confirm[hidden] { display: none; }
    .confirm .q { flex: 1 1 140px; }
    .confirm .err { color: var(--error-color, #ff6b6b); }
    .machine { position: relative; margin-top: 12px; border-radius: 5cqw; cursor: pointer; overflow: hidden;
               background: var(--body-bg); box-shadow: inset 0 0 0 1px rgba(0,0,0,.05), 0 2px 10px rgba(0,0,0,.18); }
    svg.front { display: block; width: 100%; height: auto; }
    .info { margin: -1cqw 7cqw 0; padding: 2.4cqw 3.8cqw; border-radius: 3.2cqw; background: #2a2d32; color: #eceef1;
            display: grid; grid-template-columns: auto 1fr; column-gap: 10px; row-gap: .5cqw;
            font-size: clamp(11px, 3.8cqw, 15px); line-height: 1.45; position: relative; top: 0; }
    .info:empty { display: none; }
    .info .k { color: #9ea3aa; white-space: nowrap; }
    .info .v { text-align: right; overflow-wrap: anywhere; }
    .info .v.warn { color: #ffc260; }
    .info .v.good { color: ${DONE_COLOR}; }
    .pad { height: 6cqw; }

    /* svg parts */
    .disp-main { font: 600 40px/1 "SFMono-Regular", Menlo, Consolas, "Roboto Mono", monospace; fill: var(--disp-fg); letter-spacing: 1px; }
    .disp-sub { font: 600 19px/1 system-ui, sans-serif; fill: #a6acb3; }
    .disp.off .disp-main, .disp.off .disp-sub { opacity: 0; }
    .disp.blink .disp-main { animation: blink 1.2s steps(2, start) infinite; }
    @keyframes blink { to { visibility: hidden; } }
    .ring-prog { fill: none; stroke: var(--ring); stroke-width: 15; stroke-linecap: round;
                 transition: stroke-dashoffset 1s linear, stroke .4s; filter: drop-shadow(0 0 6px var(--ring)); }
    .ring-prog.hide { opacity: 0; }
    .laundry { transform-box: view-box; transform-origin: 300px 400px; opacity: 0; transition: opacity .6s; }
    .laundry.show { opacity: .9; }
    .water { transform-box: view-box; transition: transform 2.5s ease-in-out, opacity 1.5s; opacity: 0; transform: translateY(160px); }
    .water.show { opacity: .55; }
    .water.high { transform: translateY(70px); }
    .water.low { transform: translateY(140px); }
    .wave { animation: wave 3.2s linear infinite; }
    @keyframes wave { from { transform: translateX(0); } to { transform: translateX(-300px); } }
    .glow { opacity: 0; transition: opacity 1.2s; }
    .glow.warm { opacity: 1; fill: url(#hlc-warm); animation: pulse 3.5s ease-in-out infinite; }
    .glow.cool { opacity: .85; fill: url(#hlc-cool); }
    @keyframes pulse { 50% { opacity: .55; } }
    .m-wash  { animation: tumble 5s ease-in-out infinite; }
    .m-fill  { animation: tumble 6s ease-in-out infinite; }
    .m-soak  { animation: tumble 14s ease-in-out infinite; }
    .m-drain { animation: tumble 7s ease-in-out infinite; }
    .m-slow  { animation: turn 14s linear infinite; }
    .m-dry   { animation: tumble 6s ease-in-out infinite; }
    .m-cool  { animation: tumble 6s ease-in-out infinite; }
    .m-spin  { animation: turn .55s linear infinite; }
    .paused .laundry, .paused .wave, .paused .glow { animation-play-state: paused !important; }
    @keyframes tumble { 0% { transform: rotate(0); } 40% { transform: rotate(230deg); } 55% { transform: rotate(200deg); } 100% { transform: rotate(360deg); } }
    @keyframes turn { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) {
      .calm .laundry, .calm .wave, .calm .glow { animation: none !important; }
    }
    .pill-bg { fill: rgba(16,18,22,.82); }
    .pill-tx { font: 600 27px/1 system-ui, sans-serif; fill: var(--ring); }
    .pill.hide { opacity: 0; }
    .ico-bg { fill: rgba(42,45,50,.88); }
    .ico { color: #e9ecef; }
    .ico.on { color: var(--accent); }
    .ico.hide { display: none; }
  `;

  class HaierLaundryCard extends HTMLElement {
    static getStubConfig() { return { appliance: 'washer' }; }

    setConfig(config) {
      if (!config || !PRESETS[config.appliance]) {
        throw new Error('appliance 必须是 washer 或 dryer');
      }
      const preset = PRESETS[config.appliance];
      this._cfg = {
        ...config,
        name: config.name || preset.name,
        accent: config.accent || preset.accent,
        controls: config.controls !== false,
        doneHold: config.done_hold ?? preset.doneHoldMinutes,
        rows: config.rows || ['program', 'weight', 'settings', 'time', 'usage', 'tip'],
      };
      this._p = preset;
      this._e = null;
      this._hist = null;
      this._histKey = '';
      this._maxRem = 0;
      this._confirm = null;
      this._built = false;
      if (this._hass) this._update();
    }

    set hass(hass) {
      this._hass = hass;
      if (!this._cfg) return;
      if (!this._resolve(hass)) { this._showError(); return; }
      if (!this._built) this._build();
      this._maybeFetchHistory();
      this._update();
    }

    // Find the entity prefix from the stage sensor unless `prefix` is given.
    _resolve(hass) {
      if (this._e) return true;
      const cfg = this._cfg, p = this._p;
      let prefix = cfg.prefix;
      if (!prefix) {
        const [dom, suf] = p.entities.stage.split('.{p}');
        const ids = Object.keys(hass.states).filter((id) => id.startsWith(dom + '.') && id.endsWith(suf)).sort();
        if (ids.length) prefix = ids[0].slice(dom.length + 1, ids[0].length - suf.length);
      }
      if (!prefix && !(cfg.entities && cfg.entities.stage)) return false;
      const ents = {};
      for (const [k, v] of Object.entries(p.entities)) ents[k] = prefix ? v.replace('{p}', prefix) : null;
      Object.assign(ents, cfg.entities || {});
      this._e = ents;
      return true;
    }

    _showError() {
      const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
      const [, suf] = this._p.entities.stage.split('.{p}');
      root.innerHTML = `<ha-card><div style="padding:16px;color:var(--primary-text-color)">
        没找到${esc(this._cfg.name)}的阶段传感器（<code>sensor.*${esc(suf)}</code>）。
        请在卡片配置里填 <code>prefix</code>，或用 <code>entities.stage</code> 指定实体。</div></ha-card>`;
      this._built = false;
    }

    getCardSize() { return 9; }
    getGridOptions() { return { columns: 6, min_columns: 3 }; }

    connectedCallback() {
      if (!this._timer) this._timer = setInterval(() => this._built && this._update(), 1000);
    }
    disconnectedCallback() {
      clearInterval(this._timer);
      this._timer = null;
    }

    // ---------- state access ----------
    _st(key) {
      const id = this._e[key];
      return id && this._hass ? this._hass.states[id] : undefined;
    }
    _v(key) {
      const s = this._st(key);
      return s ? s.state : undefined;
    }
    _now() { return this._hass && this._hass.__now ? this._hass.__now : Date.now(); }

    // ---------- history: run start, last finish, door opened after finish ----------
    _maybeFetchHistory() {
      const stage = this._st('stage');
      const door = this._st('door');
      const key = `${stage ? stage.last_changed : ''}|${door ? door.last_changed : ''}`;
      const now = this._now();
      if (key === this._histKey && this._histAt && now - this._histAt < 10 * 60 * 1000) return;
      if (this._histBusy) return;
      this._histKey = key;
      this._histAt = now;
      this._histBusy = true;
      const since = new Date(now - 14 * 3600 * 1000).toISOString();
      const ids = [this._e.stage, this._p.doneHoldUntilDoor ? this._e.door : null, this._st('weight') ? this._e.weight : null]
        .filter(Boolean).join(',');
      this._hass
        .callApi('GET', `history/period/${encodeURIComponent(since)}?filter_entity_id=${ids}&minimal_response&no_attributes`)
        .then((res) => { this._hist = this._parseHistory(res || []); })
        .catch(() => { this._hist = this._hist || {}; })
        .finally(() => { this._histBusy = false; this._update(); });
    }

    _parseHistory(res) {
      const p = this._p;
      const out = { runStart: null, lastDone: null, doorOpenAfterDone: false, doneWeight: null };
      const series = {};
      for (const s of res) if (s.length) series[s[0].entity_id] = s;
      const st = series[this._e.stage] || [];
      let prevActive = null;
      let prevDone = false;
      for (const pt of st) {
        if (OFFLINE.includes(pt.state)) continue;
        const t = Date.parse(pt.last_changed);
        const isDone = p.done.includes(pt.state) || p.after.includes(pt.state);
        const active = !p.idle.includes(pt.state) && !p.pre.includes(pt.state) && !isDone;
        if (active && prevActive !== true) out.runStart = t;
        if (isDone && !prevDone) out.lastDone = t;
        prevActive = active;
        prevDone = isDone;
      }
      if (prevActive !== true) out.runStart = null;
      const door = series[this._e.door];
      if (door && out.lastDone) {
        out.doorOpenAfterDone = door.some((pt) => pt.state === 'on' && Date.parse(pt.last_changed) > out.lastDone);
      }
      // weight as it was when the last cycle finished (it resets when the machine powers off)
      const wt = series[this._e.weight];
      if (wt && out.lastDone) {
        for (const pt of wt) {
          if (Date.parse(pt.last_changed) > out.lastDone + 1000) break;
          if (!OFFLINE.includes(pt.state)) out.doneWeight = num(pt.state);
        }
      }
      return out;
    }

    // ---------- compute what to show ----------
    _model() {
      const p = this._p, cfg = this._cfg, now = this._now();
      const stage = this._v('stage');
      const avail = stage !== undefined && !OFFLINE.includes(stage);
      const powerOn = this._v('power') === 'on';
      const isPre = p.pre.includes(stage);
      const isDoneStage = p.done.includes(stage);
      const isAfter = p.after.includes(stage);
      const isIdle = p.idle.includes(stage);
      const running = avail && !isIdle && !isPre && !isDoneStage && !isAfter;
      const paused = running && this._v('run') === '暂停';
      const tip = this._v('tip');
      const h = this._hist || {};

      let holdDone = false;
      if (avail && !running && !isPre && h.lastDone && now - h.lastDone < cfg.doneHold * 60000) {
        holdDone = p.doneHoldUntilDoor ? !h.doorOpenAfterDone : true;
      }
      const done = avail && !running && !isPre && (isDoneStage || isAfter || p.doneTips.includes(tip) || holdDone);
      const phase = !avail ? 'offline' : running ? (paused ? 'paused' : 'run') : isPre ? 'pre' : done ? 'done' : powerOn ? 'idle' : 'off';

      // remaining minutes and when that value was last updated
      let mins = 0, lc = now;
      if (this._e.remain_h || this._e.remain_m) {
        const hs = this._st('remain_h'), ms = this._st('remain_m');
        mins = (num(hs && hs.state) || 0) * 60 + (num(ms && ms.state) || 0);
        lc = Math.max(hs ? Date.parse(hs.last_changed) : 0, ms ? Date.parse(ms.last_changed) : 0) || now;
      } else {
        const key = isPre ? 'reserve' : isAfter ? 'anti_crease' : 'remain';
        const s = this._st(key);
        mins = num(s && s.state) || 0;
        lc = s ? Date.parse(s.last_changed) : now;
      }
      let remSec = mins * 60;
      if ((phase === 'run' || phase === 'pre' || isAfter) && mins > 0) {
        remSec = Math.max(mins * 60 - Math.floor((now - lc) / 1000), mins * 60 - 59);
      }

      if (running) this._maxRem = Math.max(this._maxRem, mins * 60);
      else this._maxRem = 0;
      let progress = 0;
      if (running) {
        if (h.runStart) {
          const el = Math.max(0, (now - h.runStart) / 1000);
          progress = el + remSec > 0 ? el / (el + remSec) : 0;
        } else if (this._maxRem) {
          progress = 1 - remSec / this._maxRem;
        }
      } else if (done) progress = 1;
      progress = Math.min(1, Math.max(0, progress));

      const motion = running ? (p.motion[stage] || 'wash') : 'none';
      const label = p.labels[stage] || stage;
      let prog = this._v('program');
      if (!prog || OFFLINE.includes(prog) || p.emptyPrograms.includes(prog)) prog = null;
      const doneAt = isDoneStage || isAfter ? Date.parse(this._st('stage').last_changed) : h.lastDone;

      return { stage, phase, running, paused, done, isAfter, mins, remSec, progress, motion, label, prog, tip, doneAt, holdDone, now };
    }

    // ---------- DOM ----------
    _build() {
      const root = this.attachShadow ? (this.shadowRoot || this.attachShadow({ mode: 'open' })) : this;
      const finish = this._cfg.finish === 'graphite'
        ? 'linear-gradient(180deg,#4a4e55,#33363b)'
        : 'linear-gradient(180deg,#fbfcfd,#e9ecef)';
      const panel = this._cfg.finish === 'graphite' ? '#3d4046' : '#f4f6f8';
      root.innerHTML = `
        <style>${STYLE}</style>
        <ha-card>
          <div class="root" style="--accent:${this._cfg.accent};--body-bg:${finish}">
            <div class="head"><div class="name"></div><div class="chip"></div></div>
            <div class="btns"></div>
            <div class="confirm" hidden><span class="q"></span>
              <button class="btn" data-act="cancel">取消</button>
              <button class="btn primary" data-act="ok">确定</button></div>
            <div class="machine">
              <svg class="front" viewBox="0 0 600 690" aria-hidden="true">
                <defs>
                  <radialGradient id="hlc-glass" cx="50%" cy="45%" r="60%">
                    <stop offset="0" stop-color="#5b6470"/><stop offset=".7" stop-color="#2b3038"/><stop offset="1" stop-color="#14171b"/>
                  </radialGradient>
                  <linearGradient id="hlc-bezel" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd4da"/>
                  </linearGradient>
                  <linearGradient id="hlc-inner" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stop-color="#d9dee4"/><stop offset=".5" stop-color="#9aa2ab"/><stop offset="1" stop-color="#e3e7eb"/>
                  </linearGradient>
                  <radialGradient id="hlc-warm" cx="50%" cy="50%" r="50%">
                    <stop offset=".35" stop-color="#ff9f43" stop-opacity="0"/><stop offset="1" stop-color="#ff8a1f" stop-opacity=".55"/>
                  </radialGradient>
                  <radialGradient id="hlc-cool" cx="50%" cy="50%" r="50%">
                    <stop offset=".35" stop-color="#8fd3ff" stop-opacity="0"/><stop offset="1" stop-color="#8fd3ff" stop-opacity=".45"/>
                  </radialGradient>
                  <pattern id="hlc-holes" width="18" height="18" patternUnits="userSpaceOnUse">
                    <circle cx="9" cy="9" r="2" fill="#0d0f12" opacity=".55"/>
                  </pattern>
                  <clipPath id="hlc-clip"><circle cx="300" cy="400" r="172"/></clipPath>
                </defs>
                <!-- top panel -->
                <rect x="0" y="0" width="600" height="112" fill="${panel}" opacity=".6"/>
                <line x1="0" y1="112" x2="600" y2="112" stroke="rgba(0,0,0,.08)" stroke-width="2"/>
                <circle cx="62" cy="56" r="17" fill="none" stroke="#9aa1a9" stroke-width="2.5"/>
                <g transform="translate(232 58)">
                  ${Array.from({ length: 11 }, (_, i) => {
                    const a = (-150 + i * 30) * Math.PI / 180;
                    return `<line x1="${(Math.cos(a) * 36).toFixed(1)}" y1="${(Math.sin(a) * 36).toFixed(1)}" x2="${(Math.cos(a) * 44).toFixed(1)}" y2="${(Math.sin(a) * 44).toFixed(1)}" stroke="#a8afb6" stroke-width="2.5" stroke-linecap="round"/>`;
                  }).join('')}
                  <circle r="28" fill="url(#hlc-bezel)" stroke="#bcc3ca" stroke-width="2"/>
                  <line x1="0" y1="-20" x2="0" y2="-9" stroke="#6b737c" stroke-width="4" stroke-linecap="round"/>
                </g>
                <g class="disp">
                  <rect x="345" y="20" width="228" height="74" rx="10" fill="#0b0d10"/>
                  <text class="disp-main" x="459" y="58" text-anchor="middle"></text>
                  <text class="disp-sub" x="459" y="84" text-anchor="middle"></text>
                </g>
                <!-- door -->
                <circle cx="300" cy="400" r="252" fill="url(#hlc-bezel)" stroke="#c3c9cf" stroke-width="2"/>
                <circle cx="300" cy="400" r="${RING_R}" fill="none" stroke="rgba(120,130,140,.18)" stroke-width="15"/>
                <circle class="ring-prog" cx="300" cy="400" r="${RING_R}" transform="rotate(-90 300 400)"
                        stroke-dasharray="${RING_C.toFixed(1)}" stroke-dashoffset="${RING_C.toFixed(1)}"/>
                <circle cx="300" cy="400" r="200" fill="url(#hlc-inner)"/>
                <circle cx="300" cy="400" r="180" fill="#2a2f36"/>
                <g clip-path="url(#hlc-clip)" class="drum">
                  <circle cx="300" cy="400" r="172" fill="url(#hlc-glass)"/>
                  <circle cx="300" cy="400" r="172" fill="url(#hlc-holes)"/>
                  <g class="laundry">${LAUNDRY}</g>
                  <g class="water"><path class="wave" fill="#4a90d9"
                     d="M0,400 q75,-16 150,0 t150,0 t150,0 t150,0 t150,0 t150,0 V700 H0 Z"/></g>
                  <circle class="glow" cx="300" cy="400" r="172"/>
                  <path d="M178,330 A140,140 0 0 1 300,258" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="12" stroke-linecap="round"/>
                </g>
                <g class="pill hide">
                  <rect class="pill-bg" x="240" y="512" width="120" height="44" rx="22"/>
                  <text class="pill-tx" x="300" y="543" text-anchor="middle"></text>
                </g>
                <!-- icons -->
                <g class="ico remote hide" transform="translate(52 150)">
                  <circle class="ico-bg" r="25"/>
                  <g fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round">
                    <path d="M-12.7,0.3 A18,18 0 0 1 12.7,0.3"/><path d="M-7,5.6 A10,10 0 0 1 7,5.6"/>
                  </g><circle cy="10" r="3" fill="currentColor"/>
                </g>
                <g class="ico lock hide" transform="translate(52 650)">
                  <circle class="ico-bg" r="25"/>
                  <rect x="-10" y="-3" width="20" height="16" rx="3" fill="currentColor"/>
                  <path class="shackle" d="M-6,-3 V-8 A6,6 0 0 1 6,-8 V-3" fill="none" stroke="currentColor" stroke-width="3.2"/>
                </g>
                <g class="ico child hide" transform="translate(548 650)">
                  <circle class="ico-bg" r="25"/>
                  <circle cy="-7" r="5" fill="currentColor"/>
                  <path d="M-9,12 Q-9,0 0,0 Q9,0 9,12 Z" fill="currentColor"/>
                </g>
              </svg>
              <div class="info"></div>
              <div class="pad"></div>
            </div>
          </div>
        </ha-card>`;
      this._r = root;
      const $ = (s) => root.querySelector(s);
      this._el = {
        root: $('.root'), name: $('.name'), chip: $('.chip'), btns: $('.btns'), confirm: $('.confirm'),
        q: $('.confirm .q'), svg: $('svg.front'), disp: $('.disp'), dmain: $('.disp-main'), dsub: $('.disp-sub'),
        ring: $('.ring-prog'), laundry: $('.laundry'), water: $('.water'), glow: $('.glow'),
        pill: $('.pill'), pillBg: $('.pill-bg'), pillTx: $('.pill-tx'),
        remote: $('.ico.remote'), lock: $('.ico.lock'), shackle: $('.shackle'), child: $('.ico.child'),
        info: $('.info'), machine: $('.machine'),
      };
      this._el.btns.addEventListener('click', (ev) => {
        const b = ev.target.closest('button[data-act]');
        if (b) this._onAction(b.dataset.act);
      });
      this._el.confirm.addEventListener('click', (ev) => {
        const b = ev.target.closest('button[data-act]');
        if (!b) return;
        if (b.dataset.act === 'ok' && this._confirm) this._run(this._confirm.act);
        this._confirm = null;
        this._update();
      });
      this._el.machine.addEventListener('click', () => this._tap());
      this._built = true;
    }

    _set(el, prop, val) {
      if (el.__c === undefined) el.__c = {};
      if (el.__c[prop] === val) return;
      el.__c[prop] = val;
      if (prop === 'text') el.textContent = val;
      else if (prop === 'html') el.innerHTML = val;
      else if (prop === 'class') el.setAttribute('class', val);
      else if (prop.startsWith('--')) el.style.setProperty(prop, val);
      else el.setAttribute(prop, val);
    }

    _update() {
      if (!this._built || !this._hass) return;
      const m = this._model();
      const E = this._el, cfg = this._cfg, p = this._p;
      const accent = cfg.accent;
      const ring = m.done ? DONE_COLOR : m.motion === 'cool' ? COOL_COLOR : accent;

      // header + chip
      this._set(E.name, 'text', cfg.name);
      const chip = {
        offline: ['离线', '#9aa0a6', 'rgba(154,160,166,.16)'],
        off: ['关机', '#9aa0a6', 'rgba(154,160,166,.16)'],
        idle: ['待机', '#c6cad0', 'rgba(154,160,166,.2)'],
        pre: ['预约中', '#b79cff', 'rgba(183,156,255,.16)'],
        run: [m.label, ring, `color-mix(in srgb, ${ring} 18%, transparent)`],
        paused: ['已暂停', '#ffc260', 'rgba(255,194,96,.16)'],
        done: [m.isAfter ? '防皱中' : '已完成', DONE_COLOR, 'rgba(76,217,123,.16)'],
      }[m.phase];
      this._set(E.chip, 'text', chip[0]);
      this._set(E.chip, '--chip-fg', chip[1]);
      this._set(E.chip, '--chip-bg', chip[2]);
      this._set(E.root, '--ring', ring);

      // display
      let main = '', sub = '', dcls = 'disp', dfg = '#ffb340';
      switch (m.phase) {
        case 'offline': main = '--:--'; sub = '离线'; dfg = '#59606a'; break;
        case 'off': dcls += ' off'; break;
        case 'idle': main = m.mins ? fmtHMS(m.mins * 60) : '--:--'; sub = '就绪'; dfg = '#7e858e'; break;
        case 'pre': main = fmtHMS(m.remSec); sub = '预约'; dfg = '#b79cff'; break;
        case 'run': main = fmtHMS(m.remSec); sub = `${Math.round(m.progress * 100)}%`; break;
        case 'paused': main = fmtHMS(m.remSec); sub = '已暂停'; dcls += ' blink'; break;
        case 'done':
          if (m.isAfter && m.mins) { main = fmtHMS(m.remSec); sub = '防皱'; dfg = DONE_COLOR; }
          else { main = 'End'; sub = m.doneAt ? `${fmtClock(m.doneAt)} 完成` : ''; dfg = DONE_COLOR; }
          break;
      }
      this._set(E.disp, 'class', dcls);
      this._set(E.dmain, 'text', main);
      this._set(E.dsub, 'text', sub);
      this._set(E.root, '--disp-fg', dfg);

      // ring
      const showRing = m.running || m.done;
      this._set(E.ring, 'class', 'ring-prog' + (showRing ? '' : ' hide'));
      this._set(E.ring, 'stroke-dashoffset', (RING_C * (1 - (showRing ? Math.max(m.progress, 0.004) : 0))).toFixed(1));

      // drum
      const mo = m.motion;
      this._set(E.svg, 'class', 'front' + (m.paused ? ' paused' : '') + (cfg.always_animate ? '' : ' calm'));
      const clothes = m.running || (m.done && (m.holdDone || m.isAfter || p.done.includes(m.stage)));
      this._set(E.laundry, 'class', 'laundry' + (clothes ? ' show' : '') + (m.running && mo !== 'none' ? ` m-${mo}` : ''));
      const water = cfg.appliance === 'washer' && m.running && ['fill', 'wash', 'soak', 'drain'].includes(mo);
      this._set(E.water, 'class', 'water' + (water ? ' show ' + (mo === 'drain' ? 'low' : 'high') : ''));
      this._set(E.glow, 'class', 'glow' + (m.running && mo === 'dry' ? ' warm' : m.running && mo === 'cool' ? ' cool' : ''));

      // phase pill on the glass
      let pill = '';
      if (m.phase === 'run') pill = m.label;
      else if (m.phase === 'paused') pill = '已暂停';
      else if (m.phase === 'pre') pill = '预约中';
      else if (m.phase === 'done') pill = m.isAfter ? '防皱中' : '已完成';
      this._set(E.pill, 'class', 'pill' + (pill ? '' : ' hide'));
      this._set(E.pillTx, 'text', pill);
      const w = Math.max(110, [...pill].length * 28 + 44);
      this._set(E.pillBg, 'x', String(300 - w / 2));
      this._set(E.pillBg, 'width', String(w));

      // icons
      const remote = this._v('remote');
      this._set(E.remote, 'class', 'ico remote' + (remote === 'on' ? ' on' : remote === 'off' ? '' : ' hide'));
      const lock = this._v('lock');
      this._set(E.lock, 'class', 'ico lock' + (lock === 'on' ? ' on' : lock === 'off' ? '' : ' hide'));
      this._set(E.shackle, 'd', lock === 'on' ? 'M-6,-3 V-8 A6,6 0 0 1 6,-8 V-3' : 'M-6,-3 V-11 A6,6 0 0 1 6,-11 V-8');
      this._set(E.child, 'class', 'ico child on' + (this._v('child_lock') === 'on' ? '' : ' hide'));

      // info rows
      this._set(E.info, 'html', this._rows(m));

      // buttons + confirm bar
      this._set(E.btns, 'html', cfg.controls ? this._buttons(m) : '');
      const c = this._confirm;
      E.confirm.hidden = !c;
      if (c) this._set(E.q, 'html', c.err ? `<span class="err">${esc(c.err)}</span>` : esc(c.text));
    }

    _rows(m) {
      const washer = this._cfg.appliance === 'washer';
      const rows = [];
      for (const r of this._cfg.rows) {
        if (r === 'program' && m.prog) rows.push(['程序', m.prog]);
        if (r === 'weight') {
          const fmt = this._cfg.weight_unit ? (v) => `${v} ${this._cfg.weight_unit}` : this._p.weightFormat;
          let w = null;
          if (m.running && this._p.weighStages.includes(m.stage)) rows.push(['衣物重量', '称重中']);
          else {
            if (m.running || this._p.done.includes(m.stage) || m.isAfter) w = num(this._v('weight'));
            else if (m.done) w = (this._hist || {}).doneWeight;
            if (w) rows.push(['衣物重量', fmt(w)]);
          }
        }
        if (r === 'settings') {
          if (washer) {
            const t = num(this._v('temp')), s = num(this._v('spin'));
            const parts = [];
            if (t !== null) parts.push(t ? `${t} °C` : '常温');
            if (s !== null) parts.push(s ? `${s} 转` : '不脱水');
            if (parts.length) rows.push(['水温 · 转速', parts.join(' · ')]);
          } else {
            const parts = [this._v('temp_level'), this._v('dry_level')]
              .filter((x) => x && !OFFLINE.includes(x) && !x.startsWith('不支持'))
              .map((x) => x.replace(/[（(].*?[）)]/g, ''));
            if (parts.length) rows.push(['温度 · 干燥', parts.join(' · ')]);
          }
        }
        if (r === 'time') {
          if (m.phase === 'run' || m.phase === 'paused') rows.push(['预计完成', m.remSec ? fmtClock(m.now + m.remSec * 1000) : '--:--']);
          else if (m.phase === 'pre') rows.push(['预约剩余', fmtDur(m.remSec / 60)]);
          else if (m.phase === 'done' && m.isAfter) rows.push(['防皱剩余', fmtDur(m.remSec / 60)]);
          else if (m.phase === 'done' && m.doneAt) rows.push(['完成时间', fmtClock(m.doneAt)]);
          else if (washer) {
            const c = num(this._v('cycles'));
            if (c !== null) rows.push(['累计洗涤', `${c} 次`]);
          } else {
            const md = this._v('mode');
            if (md && !OFFLINE.includes(md)) rows.push(['烘干模式', md]);
          }
        }
        if (r === 'usage' && washer && (m.running || m.done)) {
          const w = num(this._v('water')), e = num(this._v('energy'));
          if (w || e) rows.push(['本次用量', `${w ?? 0} L · ${e ?? 0} kWh`]);
        }
        if (r === 'tip') {
          const tip = m.tip;
          if (m.done) rows.push(['提示', this._p.doneHint, 'good']);
          else if (tip && !OFFLINE.includes(tip) && !this._p.noTips.includes(tip) && !this._p.doneTips.includes(tip)) rows.push(['提示', tip, 'warn']);
        }
      }
      return rows.map(([k, v, cls]) => `<div class="k">${esc(k)}</div><div class="v${cls ? ' ' + cls : ''}">${esc(v)}</div>`).join('');
    }

    _buttons(m) {
      const need = { power_on: 'power', power_off: 'power', power_off_run: 'power', start: 'run', pause: 'run', resume: 'run' };
      const b = (act, icon, text) => !this._e[need[act]] || !this._st(need[act]) ? '' : `<button class="btn" data-act="${act}">${btnIcon(icon)}<span>${text}</span></button>`;
      switch (m.phase) {
        case 'offline': return '';
        case 'off': return b('power_on', 'power', '开机');
        case 'idle': case 'done': return b('start', 'play', '启动') + b('power_off', 'power', '关机');
        case 'run': return b('pause', 'pause', '暂停') + b('power_off_run', 'power', '关机');
        case 'paused': return b('resume', 'play', '继续') + b('power_off_run', 'power', '关机');
        case 'pre': return b('power_off_run', 'power', '取消预约');
      }
      return '';
    }

    _onAction(act) {
      const m = this._model();
      const name = this._cfg.name;
      if (act === 'start') {
        this._confirm = { act, text: m.prog ? `用「${m.prog}」启动${name}？` : `启动${name}？` };
      } else if (act === 'power_off_run') {
        this._confirm = { act: 'power_off', text: m.phase === 'pre' ? `取消${name}的预约并关机？` : `关机会取消${name}当前的程序，确定吗？` };
      } else {
        this._run(act);
        return;
      }
      this._update();
    }

    _run(act) {
      const e = this._e;
      const call = {
        start: ['select', 'select_option', { entity_id: e.run, option: '启动' }],
        resume: ['select', 'select_option', { entity_id: e.run, option: '启动' }],
        pause: ['select', 'select_option', { entity_id: e.run, option: '暂停' }],
        power_on: ['switch', 'turn_on', { entity_id: e.power }],
        power_off: ['switch', 'turn_off', { entity_id: e.power }],
      }[act];
      if (!call) return;
      Promise.resolve(this._hass.callService(...call)).catch((err) => {
        this._confirm = { act: null, err: `操作失败：${(err && err.message) || err}` };
        this._update();
        setTimeout(() => { if (this._confirm && this._confirm.err) { this._confirm = null; this._update(); } }, 6000);
      });
    }

    _tap() {
      const cfg = this._cfg;
      if (cfg.device_id) {
        history.pushState(null, '', `/config/devices/device/${cfg.device_id}`);
        window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
        return;
      }
      this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: this._e.stage } }));
    }
  }

  if (!customElements.get('haier-laundry-card')) {
    customElements.define('haier-laundry-card', HaierLaundryCard);
  }
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === 'haier-laundry-card')) {
    window.customCards.push({
      type: 'haier-laundry-card',
      name: 'Haier 洗衣机 / 干衣机卡片',
      description: '显示 Haier 洗衣机、干衣机的运行阶段、剩余时间和进度，可暂停、启动、开关机。',
      preview: false,
    });
  }
  console.info(`%c HAIER-LAUNDRY-CARD %c ${CARD_VERSION} `, 'background:#4fb3ff;color:#000;font-weight:600', 'background:#333;color:#fff');
})();
