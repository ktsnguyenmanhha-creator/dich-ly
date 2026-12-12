/* =====================================================================
 * ỨNG DỤNG "DỊCH LÝ & KHÍ TRƯỜNG HẰNG NGÀY" — giao diện & trạng thái
 * ===================================================================== */
(function () {
  'use strict';
  const L = window.LichPhap, D = window.DichData, A = window.Analysis;
  const { CAN, CHI, HANH } = L;
  const STORE = 'dlkt.v1', WKEY = 'dlkt.weather';
  const VN_TZ = 'Asia/Ho_Chi_Minh';
  const WEEKDAY = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const AV_COLORS = ['#4f6d7a', '#b4532a', '#2f7d4f', '#8e44ad', '#1f7a80', '#9a6b1f', '#c0392b'];

  /* ---------------- Dữ liệu mặc định ---------------- */
  const DEFAULT = {
    v: 1, theme: 'auto',
    members: [
      { id: 'm1', name: 'Chủ hộ', role: 'Chủ hộ', gender: 'M', solar: '1990-01-01', placeholder: true }
    ],
    location: { name: 'TP. Huế', lat: 16.4637, lon: 107.5909 },
    space: { houseDeg: 180, deskDeg: 270, bedroomDir: 7, bedHeadDir: 6, deskPos: 6 },
    journal: {}, checks: {}, actions: {}, casts: []
  };
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE));
      if (s && s.v) {
        return Object.assign(structuredClone(DEFAULT), s);
      }
    } catch (e) { /* bỏ qua */ }
    return structuredClone(DEFAULT);
  }
  let S = load();
  const save = () => localStorage.setItem(STORE, JSON.stringify(S));
  let W = null;
  try { W = JSON.parse(localStorage.getItem(WKEY)); } catch (e) { W = null; }

  /* ---------------- Tiện ích ---------------- */
  const pad = n => String(n).padStart(2, '0');
  function vnNow() {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: VN_TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const g = t => Number(p.find(x => x.type === t).value);
    return { y: g('year'), m: g('month'), d: g('day'), h: g('hour'), mi: g('minute') };
  }
  const todayISO = () => { const n = vnNow(); return `${n.y}-${pad(n.m)}-${pad(n.d)}`; };
  const parseISO = iso => iso.split('-').map(Number);
  const toISO = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
  function shiftISO(iso, days) { const [y, m, d] = parseISO(iso); const [dd, mm, yy] = L.jdToDate(L.jdFromDate(d, m, y) + days); return toISO(yy, mm, dd); }
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = s => { let h = 5381; for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };
  const firstName = n => n.trim().split(/\s+/).slice(-1)[0];
  const scoreClass = s => s >= 75 ? 'good' : s >= 55 ? 'info' : s >= 40 ? 'mid' : 'bad';
  const scoreColor = s => s >= 75 ? 'var(--good)' : s >= 55 ? 'var(--accent)' : s >= 40 ? 'var(--mid)' : 'var(--bad)';
  const scoreWord = s => s >= 80 ? 'Rất vượng' : s >= 68 ? 'Thuận' : s >= 55 ? 'Bình ổn' : s >= 40 ? 'Cần điều hòa' : 'Suy – nên thủ';
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast glass'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2700); }
  const rand = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };

  const ICONS = {
    today: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    family: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    cast: '<path d="M4 4h16M4 8h6.5M13.5 8H20M4 12h16M4 16h6.5M13.5 16H20M4 20h16"/>',
    fengshui: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    journal: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>',
    auto: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
    cloud: '<path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/><path d="M16 14v6M8 14v6M12 16v6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    sparkle: '<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/>',
    light: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    wind: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2"/>',
    desk: '<rect x="2" y="4" width="20" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'
  };
  const icon = (n, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${ICONS[n] || ''}</svg>`;

  /* ---------------- Trạng thái giao diện ---------------- */
  const UI = { tab: 'today', date: todayISO(), calMonth: null, castMode: 'time', question: '', numA: '', numB: '', coins: [], lastCoins: null, cast: null, northUp: false, actGroup: 'light', viewCast: null };
  let membersCache = null;
  const members = () => membersCache || (membersCache = S.members.map(A.computeMember));
  const invalidate = () => { membersCache = null; };

  /* ---------------- Thời tiết (Open-Meteo) ---------------- */
  let wxLoading = false, wxError = '';
  async function loadWeather(force) {
    const loc = S.location;
    if (!force && W && W.loc === `${loc.lat},${loc.lon}` && Date.now() - W.fetchedAt < 3600e3) return;
    if (wxLoading) return;
    wxLoading = true; wxError = '';
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}`
      + '&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,precipitation_sum,precipitation_probability_max,uv_index_max'
      + '&hourly=relative_humidity_2m&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m'
      + '&timezone=Asia%2FHo_Chi_Minh&past_days=7&forecast_days=14';
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const data = await r.json();
      W = Object.assign(data, { fetchedAt: Date.now(), loc: `${loc.lat},${loc.lon}` });
      localStorage.setItem(WKEY, JSON.stringify(W));
    } catch (e) { wxError = 'Không tải được thời tiết (ngoại tuyến?). ' + (W ? 'Đang dùng dữ liệu đã lưu.' : ''); }
    wxLoading = false;
    render();
  }

  /* ---------------- Thành phần dùng chung ---------------- */
  function gauge(score, name, sub, size = 150) {
    const r = 52, C = 2 * Math.PI * r, arc = C * 0.75, val = arc * score / 100;
    return `<div class="gauge"><svg viewBox="0 0 140 124" style="max-width:${size}px">
      <g transform="rotate(135 70 70)">
        <circle cx="70" cy="70" r="${r}" fill="none" stroke="var(--hair)" stroke-width="11" stroke-linecap="round" stroke-dasharray="${arc} ${C}"/>
        <circle cx="70" cy="70" r="${r}" fill="none" stroke="${scoreColor(score)}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${val} ${C}" style="transition:stroke-dasharray .8s"/>
      </g>
      <text x="70" y="74" text-anchor="middle" font-size="32" font-weight="750" fill="var(--text)">${score}</text>
      <text x="70" y="94" text-anchor="middle" font-size="11" fill="var(--text-3)">${scoreWord(score)}</text>
    </svg><div class="g-name">${esc(name)}</div><div class="g-sub">${sub || ''}</div></div>`;
  }
  const alertBox = (lv, html) => `<div class="alert ${lv}">${icon(lv === 'good' ? 'check' : lv === 'info' || lv === 'low' ? 'info' : 'alert')}<div>${html}</div></div>`;
  const themeIcon = () => S.theme === 'dark' ? 'moon' : S.theme === 'light' ? 'sun' : 'auto';
  const themeName = () => ({ auto: 'Tự động theo giờ', light: 'Sáng', dark: 'Tối' })[S.theme];
  function pageHead(title, right = '') {
    return `<div class="page-title"><h1>${title}</h1><div class="row">${right}<button class="btn icon" data-act="theme" title="Giao diện: ${themeName()}">${icon(themeIcon())}</button></div></div>`;
  }
  function dateNav() {
    const isToday = UI.date === todayISO();
    return `<button class="btn icon" data-act="day" data-d="-1" aria-label="Ngày trước">${icon('left')}</button>
      <input type="date" class="input" style="width:auto" value="${UI.date}" data-bind="date">
      <button class="btn icon" data-act="day" data-d="1" aria-label="Ngày sau">${icon('right')}</button>
      ${isToday ? '' : '<button class="btn sm primary" data-act="today">Hôm nay</button>'}`;
  }
  function relChip(dayChi, mem) {
    const rel = A.chiRelations(dayChi, mem.yearChi);
    if (rel.some(r => r.k === 'xung')) return '<span class="chip bad">Xung</span>';
    if (rel.some(r => r.k === 'lucHop' || r.k === 'tamHop')) return `<span class="chip good">${rel.find(r => r.k === 'lucHop' || r.k === 'tamHop').n}</span>`;
    if (rel.some(r => r.k === 'hinh' || r.k === 'hai')) return `<span class="chip mid">${rel.filter(r => r.k === 'hinh' || r.k === 'hai').map(r => r.n).join(', ')}</span>`;
    return '<span class="xs">–</span>';
  }
  function dayContext(iso) {
    const [y, m, d] = parseISO(iso);
    const isToday = iso === todayISO();
    const day = L.analyzeDay(d, m, y, isToday ? vnNow().h : 12);
    const wx = A.weatherForDate(W, iso);
    return { y, m, d, isToday, day, wx, rep: A.dailyReport(day, members(), wx) };
  }

  /* =================== TAB 1: HÔM NAY =================== */
  function renderToday() {
    const { y, m, d, isToday, day, wx, rep } = dayContext(UI.date);
    document.body.dataset.hanh = HANH[day.day.napAmHanh];
    const mem = members();
    const lu = day.lunar;
    const checks = S.checks[UI.date] || {};
    const todoItems = rep.todo.map(t => ({ id: hash(t), t }));
    const doneN = todoItems.filter(i => checks[i.id]).length;
    const hz = isToday ? vnNow().h : null;
    const curHourChi = hz != null ? L.hourChiFromHour(hz) : -1;
    const chu = rep.scored[0], vo = rep.scored[1];

    let html = pageHead('Hôm Nay', dateNav());
    if (S.members.length === 1 && S.members[0].placeholder) html += `<section class="glass card fade-in">${alertBox('info', '<b>Đang dùng hồ sơ mẫu.</b> Dữ liệu gia đình chỉ lưu trên thiết bị này, không gửi đi đâu. Hãy nhập hồ sơ: <button class="btn sm primary" data-tab="family">Nhập tay ở Gia Đạo</button> hoặc <button class="btn sm" data-tab="journal">Nhập file JSON ở Nhật Ký</button>')}</section>`;
    // Hero
    html += `<section class="glass card fade-in"><div class="hero"><div>
      <div class="muted">${WEEKDAY[day.solar.weekday]}${isToday ? ' · hôm nay' : ''}</div>
      <div class="hero-date">${pad(d)}/${pad(m)}</div>
      <div class="hero-sub">Năm ${y} · ${esc(S.location.name)}</div>
      <div class="hero-lunar">Ngày ${lu.day} tháng ${lu.month}${lu.leap ? ' nhuận' : ''} năm ${day.year.name} <span class="xs">(tháng ${lu.monthLength === 30 ? 'đủ' : 'thiếu'})</span></div>
      <div class="chips" style="margin-top:10px">
        <span class="chip info">Tiết ${day.tietKhi.name}</span>
        <span class="chip">${day.nextTerm.name}: ${pad(day.nextTerm.day)}/${pad(day.nextTerm.month)} (${pad(day.nextTerm.hour)}:${pad(day.nextTerm.minute)})</span>
        <span class="chip ${day.thanTruc.hoangDao ? 'good' : 'bad'}">${day.thanTruc.hoangDao ? 'Hoàng đạo' : 'Hắc đạo'} · ${day.thanTruc.name}</span>
        <span class="chip ${day.kien.q > 0 ? 'good' : day.kien.q < 0 ? 'bad' : ''}">Trực ${day.kien.name}</span>
      </div></div>
      <div><div class="pillars">
        <div class="pillar"><div class="lbl">Năm</div><div class="val">${day.year.name}</div><div class="na">${day.year.napAm}</div></div>
        <div class="pillar"><div class="lbl">Tháng</div><div class="val">${day.month.name}</div><div class="na">Tiết: ${day.tietMonth.name}</div></div>
        <div class="pillar"><div class="lbl">Ngày</div><div class="val">${day.day.name}</div><div class="na">${day.day.napAm}</div></div>
        <div class="pillar"><div class="lbl">Giờ</div><div class="val">${isToday ? day.hour.name : '—'}</div><div class="na">${isToday ? pad(vnNow().h) + ':' + pad(vnNow().mi) : 'chọn hôm nay'}</div></div>
      </div>
      <div class="xs" style="margin-top:8px;text-align:center">Tuổi xung ngày: <b>${day.xungTuoi.join(', ')}</b> · Hỷ Thần: <b>${day.hyThan}</b> · Tài Thần: <b>${day.taiThan}</b></div>
      </div></div>
      ${day.warnings.length || day.badStars.length ? '<div style="margin-top:14px">' + day.warnings.map(w => alertBox(w.lv, w.t)).join('') + day.badStars.map(b => alertBox('mid', `<b>${b.n}</b>: ${b.t}`)).join('') + '</div>' : ''}
    </section>`;

    // 1. Chỉ số
    html += `<section class="glass card fade-in"><h2><span class="num">1</span>Chỉ số Khí Trường & Năng Lượng Tổng Quan</h2>
      <div class="gauges">
        ${gauge(chu.score, firstName(chu.m.name), `${chu.m.canChi} · ${chu.thapThan}`)}
        ${vo ? gauge(vo.score, firstName(vo.m.name), `${vo.m.canChi} · ${vo.thapThan}`) : ''}
        ${gauge(rep.family, 'Hòa khí Gia đạo', `Lục diệu ${day.lucDieu.name}`)}
      </div>
      ${rep.scored.length > 2 ? '<div class="grid g3" style="margin-top:14px">' + rep.scored.slice(2).map(k => `<div><div class="row" style="justify-content:space-between"><span class="small"><b>${esc(firstName(k.m.name))}</b> <span class="xs">${k.m.canChi}</span></span><span class="small">${k.score}</span></div><div class="bar"><i style="width:${k.score}%;background:${scoreColor(k.score)}"></i></div></div>`).join('') + '</div>' : ''}
      <details><summary>Xem căn cứ tính điểm của ${esc(firstName(chu.m.name))}</summary>${chu.factors.map(f => `<div class="factor"><span>${esc(f.t)}</span><span class="v ${f.v >= 0 ? 'p' : 'n'}">${f.v >= 0 ? '+' : ''}${f.v}</span></div>`).join('')}<div class="xs" style="margin-top:6px">Điểm gốc 60, giới hạn 5–98. Đối chiếu độ chính xác tại tab Nhật Ký.</div></details>
    </section>`;

    // 2 & 3
    html += `<div class="grid g2">
      <section class="glass card fade-in"><h2><span class="num">2</span>Trạng Thái & Tinh Thần</h2><ul class="list">${rep.mind.map(t => `<li><span class="dot"></span><div>${t}</div></li>`).join('')}</ul>
      ${chu.weatherNotes.length ? '<div class="xs" style="margin-top:8px">' + chu.weatherNotes.map(esc).join(' ') + '</div>' : ''}</section>
      <section class="glass card fade-in"><h2><span class="num">3</span>Năng Lượng & Nhịp Sinh Học</h2>
      <div class="chips" style="margin-bottom:8px"><span class="chip ${rep.mode.k === 'sau' ? 'good' : rep.mode.k === 'thu' ? 'mid' : 'info'}">${rep.mode.t}</span></div>
      <ul class="list">${rep.energy.map(t => `<li><span class="dot"></span><div>${t}</div></li>`).join('')}</ul></section></div>`;

    // 4
    html += `<section class="glass card fade-in"><h2><span class="num">4</span>Điểm Sáng & Điểm Trũng</h2><div class="grid g2">
      <div><h3 style="margin-top:0;color:var(--good)">☀ Điểm sáng – niềm vui</h3><ul class="list bright">${rep.bright.map(t => `<li><span class="dot"></span><div>${esc(t)}</div></li>`).join('')}</ul></div>
      <div><h3 style="margin-top:0;color:var(--mid)">☁ Điểm trũng – khúc mắc cần hóa giải</h3><ul class="list dark">${rep.dark.map(t => `<li><span class="dot"></span><div>${esc(t)}</div></li>`).join('')}</ul></div>
    </div></section>`;

    // 5 & 6
    html += `<div class="grid g2">
      <section class="glass card fade-in"><h2><span class="num">5</span>Việc Nên Làm</h2>
        <div class="progress-txt" style="margin-bottom:6px">Đã hoàn thành ${doneN}/${todoItems.length}</div>
        <div class="bar" style="margin-bottom:8px"><i style="width:${todoItems.length ? doneN / todoItems.length * 100 : 0}%;background:var(--good)"></i></div>
        ${todoItems.map(i => `<div class="check ${checks[i.id] ? 'done' : ''}" data-act="check" data-id="${i.id}"><span class="box">${icon('check')}</span><span class="txt">${esc(i.t)}</span></div>`).join('')}
      </section>
      <section class="glass card fade-in"><h2><span class="num">6</span>Việc Cần Tránh</h2><ul class="list avoid">${rep.avoid.map(t => `<li><span class="dot"></span><div>${esc(t)}</div></li>`).join('')}</ul></section>
    </div>`;

    // Thời tiết
    html += weatherCard(wx, isToday);

    // Lịch pháp chi tiết + giờ
    html += `<div class="grid g2"><section class="glass card fade-in"><h2>${icon('sparkle', 'width="18"')} Lịch Pháp Chi Tiết</h2><dl class="kv">
      <dt>Âm lịch</dt><dd>${lu.day}/${lu.month}${lu.leap ? ' (nhuận)' : ''}/${lu.year} – ${day.year.name} (${day.year.conGiap})</dd>
      <dt>Tiết khí</dt><dd>${day.tietKhi.name} (KĐMT ${day.tietKhi.longitude.toFixed(1)}°) → ${day.nextTerm.name} còn ${day.nextTerm.daysLeft + 1} ngày</dd>
      <dt>Thập nhị trực</dt><dd>Trực ${day.kien.name} – <span class="muted">${day.kien.t}</span></dd>
      <dt>Nhị thập bát tú</dt><dd>Sao ${day.tu.full} <span class="chip ${day.tu.good ? 'good' : 'bad'}">${day.tu.good ? 'Cát' : 'Hung'}</span></dd>
      <dt>Thần trực nhật</dt><dd>${day.thanTruc.name} (${day.thanTruc.hoangDao ? 'Hoàng đạo' : 'Hắc đạo'})</dd>
      <dt>Khổng Minh Lục Diệu</dt><dd>${day.lucDieu.name} – <span class="muted">${day.lucDieu.t}</span></dd>
      <dt>Bành Tổ Bách Kỵ</dt><dd>${day.banhTo.join('<br>')}</dd>
      <dt>Sao xấu</dt><dd>${day.badStars.length ? day.badStars.map(b => b.n).join(', ') : 'Không phạm Tam Nương, Nguyệt Kỵ, Sát Chủ, Thọ Tử'}</dd>
      <dt>Xuất hành</dt><dd>Hỷ Thần: ${day.hyThan} · Tài Thần: ${day.taiThan}</dd>
    </dl></section>
    <section class="glass card fade-in"><h2>${icon('clock', 'width="18"')} 12 Khung Giờ Trong Ngày</h2><div class="table-wrap"><table class="t">
      <tr><th>Giờ</th><th>Can Chi</th><th>Thần</th>${mem.slice(0, 2).map(x => `<th>${esc(firstName(x.name))} (${CHI[x.yearChi]})</th>`).join('')}</tr>
      ${day.hours.map(h => `<tr class="${h.hoangDao ? 'hd' : ''} ${h.chi === curHourChi ? 'now' : ''}"><td><b>${CHI[h.chi]}</b> <span class="xs">${h.range}</span></td><td>${h.name}</td><td><span class="chip ${h.hoangDao ? 'good' : ''}">${h.star}</span></td>${mem.slice(0, 2).map(x => `<td>${relChip(h.chi, x)}</td>`).join('')}</tr>`).join('')}
    </table></div><div class="xs" style="margin-top:6px">Vạch xanh: giờ Hoàng đạo. Hàng tô màu: giờ hiện tại.</div></section></div>`;

    html += calendarCard();
    html += converterCard();
    return html;
  }

  function weatherCard(wx, isToday) {
    const cur = isToday && W && W.current ? W.current : null;
    let body;
    if (wx) {
      body = `<div class="row" style="gap:18px;margin-bottom:10px">
        ${cur ? `<div><div style="font-size:34px;font-weight:750">${Math.round(cur.temperature_2m)}°C</div><div class="xs">Hiện tại · cảm nhận ${Math.round(cur.apparent_temperature)}°C · ẩm ${cur.relative_humidity_2m}%</div></div>` : ''}
        <div class="chips"><span class="chip">${wx.desc}</span><span class="chip">${Math.round(wx.tMin)}–${Math.round(wx.tMax)}°C</span>
        ${wx.humMean != null ? `<span class="chip">Ẩm TB ${wx.humMean}%</span>` : ''}<span class="chip">Mưa ${wx.rain ?? 0} mm${wx.rainProb != null ? ` (${wx.rainProb}%)` : ''}</span>${wx.uv != null ? `<span class="chip">UV ${Math.round(wx.uv)}</span>` : ''}</div></div>
        ${wx.khi.map(k => alertBox(k.lv === 'low' ? 'good' : k.lv, `<b>${k.n}</b>: ${k.t}`)).join('')}`;
    } else {
      body = `<div class="empty">${wxLoading ? 'Đang tải dữ liệu thời tiết…' : W ? 'Ngày này nằm ngoài khoảng dữ liệu dự báo (7 ngày trước – 14 ngày tới).' : 'Chưa có dữ liệu thời tiết.'}</div>`;
    }
    return `<section class="glass card fade-in"><h2>${icon('cloud', 'width="18"')} Vi Khí Hậu ${esc(S.location.name)} <span style="margin-left:auto"></span><button class="btn sm" data-act="wx">${icon('refresh')} Cập nhật</button></h2>
      ${wxError ? alertBox('mid', esc(wxError)) : ''}${body}
      <div class="xs">Nguồn: Open-Meteo · tọa độ ${S.location.lat}, ${S.location.lon}${W ? ' · cập nhật ' + new Date(W.fetchedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : ''}</div></section>`;
  }

  function calendarCard() {
    const [sy, sm] = parseISO(UI.date);
    const cm = UI.calMonth || { y: sy, m: sm };
    const first = L.jdFromDate(1, cm.m, cm.y);
    const wdFirst = (new Date(cm.y, cm.m - 1, 1).getDay() + 6) % 7; // Thứ Hai đầu tuần
    const start = first - wdFirst;
    const chu = members()[0];
    const today = todayISO();
    let cells = '';
    for (let i = 0; i < 42; i++) {
      const [dd, mm, yy] = L.jdToDate(start + i);
      const iso = toISO(yy, mm, dd);
      const { day, score } = A.quickScore(dd, mm, yy, chu);
      cells += `<div class="c ${mm !== cm.m ? 'out' : ''} ${iso === UI.date ? 'sel' : ''} ${iso === today ? 'today' : ''}" data-act="pick" data-iso="${iso}" title="${day.day.name} · ${scoreWord(score)} (${score})">
        ${day.thanTruc.hoangDao ? '<span class="hd">●</span>' : ''}
        <div class="sd">${dd}</div><div class="ld ${day.lunar.day === 1 ? 'm1' : ''}">${day.lunar.day === 1 ? day.lunar.day + '/' + day.lunar.month + (day.lunar.leap ? 'n' : '') : day.lunar.day}<span class="sc" style="background:${scoreColor(score)}"></span></div>
        ${day.tietKhi.startsToday ? `<div class="tk">${day.tietKhi.name}</div>` : ''}</div>`;
    }
    return `<section class="glass card fade-in"><h2>Lịch Tháng ${cm.m}/${cm.y}<span style="margin-left:auto"></span>
      <button class="btn icon sm" data-act="cal" data-d="-1">${icon('left')}</button><button class="btn icon sm" data-act="cal" data-d="1">${icon('right')}</button></h2>
      <div class="cal">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(w => `<div class="wd">${w}</div>`).join('')}${cells}</div>
      <div class="xs" style="margin-top:8px">Chấm màu cạnh ngày âm: chỉ số khí trường của ${esc(firstName(chu.name))} (xanh lá = vượng, đỏ = suy). Chấm xanh góc trái: ngày Hoàng đạo. Số nhỏ: ngày âm lịch.</div></section>`;
  }

  function converterCard() {
    return `<section class="glass card fade-in"><h2>Đổi Ngày Âm → Dương</h2><div class="row">
      <input class="input" style="width:80px" type="number" min="1" max="30" placeholder="Ngày" id="cvD">
      <input class="input" style="width:80px" type="number" min="1" max="12" placeholder="Tháng" id="cvM">
      <input class="input" style="width:100px" type="number" min="1900" max="2199" placeholder="Năm" id="cvY">
      <label class="small row" style="gap:5px"><input type="checkbox" id="cvL"> Tháng nhuận</label>
      <button class="btn primary" data-act="convert">Chuyển đổi</button></div><div id="cvOut" class="small" style="margin-top:8px"></div></section>`;
  }

  /* =================== TAB 2: GIA ĐẠO =================== */
  function renderFamily() {
    const { day, wx, rep } = dayContext(UI.date);
    document.body.dataset.hanh = HANH[day.day.napAmHanh];
    const mem = members();
    let html = pageHead('Gia Đạo', dateNav());
    html += `<section class="glass card fade-in"><div class="row" style="justify-content:space-between"><div><div class="muted small">Ngày ${day.day.name} · ${day.day.napAm} · Trực ${day.kien.name}</div><div style="font-size:20px;font-weight:700">Hòa khí gia đạo: ${rep.family}/100 – ${scoreWord(rep.family)}</div></div>${gauge(rep.family, '', '', 110)}</div></section>`;
    html += '<div class="grid g2">';
    rep.scored.forEach((x, i) => {
      const m = x.m, bt = A.batTrachFor(m.cung);
      const goodDirs = D.BAT_TRACH[m.cung].slice(0, 4).map((di, k) => `${D.BAT_TRACH_SAO[k].n}: ${D.DIRS8[di]}`);
      html += `<section class="glass card fade-in"><div class="member-head"><div class="avatar" style="background:${AV_COLORS[i % AV_COLORS.length]}">${esc(firstName(m.name)[0])}</div>
        <div style="flex:1"><div style="font-weight:700">${esc(m.name)}</div><div class="xs">${esc(m.role || '')} · ${m.solar.split('-').reverse().join('/')} (ÂL ${m.lunar.day}/${m.lunar.month}/${m.lunar.year})</div></div>
        <div style="text-align:right"><div style="font-size:26px;font-weight:750;color:${scoreColor(x.score)}">${x.score}</div><div class="xs">${scoreWord(x.score)}</div></div></div>
        <div class="chips" style="margin:12px 0 8px"><span class="chip">${m.canChi}</span><span class="chip">${m.napAm}</span><span class="chip">Nhật chủ ${CAN[m.dayMaster]} (${HANH[L.CAN_HANH[m.dayMaster]]})</span><span class="chip">Cung ${m.cung} – ${m.menh}</span></div>
        ${m.cungMismatch ? alertBox('mid', `Hồ sơ ghi cung <b>${m.cung}</b>, nhưng theo công thức Lạc Thư (${m.gender === 'F' ? 'nữ' : 'nam'}, năm ÂL ${m.lunar.year}) cung phi là <b>${m.cungCalc}</b>. <button class="btn sm" data-act="fixCung" data-i="${i}">Dùng ${m.cungCalc}</button>`) : ''}
        <div class="small"><b>Hôm nay:</b> ${x.chiRel.length ? x.chiRel.map(r => `<span class="chip ${r.s > 0 ? 'good' : 'bad'}">${r.n}</span>`).join(' ') : '<span class="chip">Không xung hợp</span>'} <span class="chip info">${x.thapThan}</span></div>
        <p class="small muted" style="margin:8px 0">${A.THAP_THAN[x.thapThan].w} <i>${A.THAP_THAN[x.thapThan].r}</i></p>
        <div class="xs">Hướng tốt (Bát Trạch): ${goodDirs.join(' · ')}</div>
        <details><summary>Căn cứ tính điểm</summary>${x.factors.map(f => `<div class="factor"><span>${esc(f.t)}</span><span class="v ${f.v >= 0 ? 'p' : 'n'}">${f.v >= 0 ? '+' : ''}${f.v}</span></div>`).join('')}</details>
      </section>`;
    });
    html += '</div>';

    // Ma trận tương tác tuổi
    let matrix = '<tr><th></th>' + mem.map(m => `<th>${esc(firstName(m.name))}<br><span class="xs">${CHI[m.yearChi]}</span></th>`).join('') + '</tr>';
    const pairNotes = [];
    mem.forEach((a, i) => {
      matrix += `<tr><td><b>${esc(firstName(a.name))}</b></td>`;
      mem.forEach((b, j) => {
        if (i === j) { matrix += '<td class="xs">—</td>'; return; }
        const rel = A.chiRelations(a.yearChi, b.yearChi).filter(r => r.k !== 'trung');
        const nh = A.hanhRel(a.napAmHanh, b.napAmHanh);
        const nhTxt = { hoa: 'Tỷ hòa', sinhMinh: 'Sinh', minhSinh: 'Được sinh', minhKhac: 'Bị khắc', khacMinh: 'Khắc' }[nh];
        matrix += `<td>${rel.map(r => `<span class="chip ${r.s > 0 ? 'good' : 'bad'}">${r.n}</span>`).join(' ') || '<span class="xs">bình hòa</span>'}<div class="xs">Mệnh: ${nhTxt}</div></td>`;
        if (j > i && rel.some(r => r.s < 0)) pairNotes.push(`${firstName(a.name)} (${CHI[a.yearChi]}) – ${firstName(b.name)} (${CHI[b.yearChi]}): ${rel.map(r => r.n).join(', ')}. Đây là khác biệt tính khí bẩm sinh, không phải điềm xấu; nên tránh để hai người cùng mệt mỏi rồi tranh luận, ưu tiên hoạt động chung nhẹ nhàng.`);
        if (j > i && rel.some(r => r.s > 0)) pairNotes.push(`${firstName(a.name)} – ${firstName(b.name)}: ${rel.filter(r => r.s > 0).map(r => r.n).join(', ')} – dễ đồng điệu, nên giao các việc phối hợp chung.`);
      });
      matrix += '</tr>';
    });
    html += `<section class="glass card fade-in"><h2>Ma Trận Tương Tác Tuổi (Địa chi năm & Nạp âm)</h2><div class="table-wrap"><table class="t">${matrix}</table></div>
      <div style="margin-top:10px">${pairNotes.map(n => alertBox(n.includes('đồng điệu') ? 'good' : 'info', esc(n))).join('')}</div>
      <div class="xs">“Mệnh” đọc theo hàng → cột: Nạp âm người ở hàng tác động lên người ở cột.</div></section>`;

    html += settingsCard();
    return html;
  }

  function settingsCard() {
    const CUNGS = ['Càn', 'Khảm', 'Cấn', 'Chấn', 'Tốn', 'Ly', 'Khôn', 'Đoài'];
    const rows = S.members.map((m, i) => `<div class="glass" style="padding:12px;margin-bottom:10px;border-radius:16px"><div class="grid g3" style="gap:10px">
      <div class="field" style="margin:0"><label>Họ tên</label><input class="input" value="${esc(m.name)}" data-mf="${i}.name"></div>
      <div class="field" style="margin:0"><label>Vai trò</label><input class="input" value="${esc(m.role || '')}" data-mf="${i}.role"></div>
      <div class="field" style="margin:0"><label>Ngày sinh (Dương lịch)</label><input class="input" type="date" value="${m.solar}" data-mf="${i}.solar"></div>
      <div class="field" style="margin:0"><label>Giới tính</label><select class="input" data-mf="${i}.gender"><option value="M" ${m.gender === 'M' ? 'selected' : ''}>Nam</option><option value="F" ${m.gender === 'F' ? 'selected' : ''}>Nữ</option></select></div>
      <div class="field" style="margin:0"><label>Cung phi</label><select class="input" data-mf="${i}.cungPhi"><option value="">Tự tính (Lạc Thư)</option>${CUNGS.map(c => `<option ${m.cungPhi === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="field" style="margin:0;justify-content:flex-end">${i > 0 ? `<button class="btn sm" data-act="delMember" data-i="${i}">${icon('trash')} Xóa</button>` : '<span class="xs">Chủ hộ (dùng làm mốc chính)</span>'}</div>
    </div></div>`).join('');
    return `<section class="glass card fade-in" id="settings"><h2>Cài Đặt Hồ Sơ Gia Đình</h2>${rows}
      <button class="btn" data-act="addMember">${icon('plus')} Thêm thành viên</button>
      <h3>Khu vực sinh sống</h3><div class="grid g3" style="gap:10px">
        <div class="field"><label>Tên</label><input class="input" value="${esc(S.location.name)}" data-lf="name"></div>
        <div class="field"><label>Vĩ độ</label><input class="input" type="number" step="0.0001" value="${S.location.lat}" data-lf="lat"></div>
        <div class="field"><label>Kinh độ</label><input class="input" type="number" step="0.0001" value="${S.location.lon}" data-lf="lon"></div></div>
      <div class="xs">Thứ tự: thành viên 1 là chủ hộ, thành viên 2 là vợ/chồng; các thành viên sau được tính là con. Can Chi, Nạp âm, Nhật chủ tự tính từ ngày sinh.</div></section>`;
  }

  /* =================== TAB 3: GIEO QUẺ =================== */
  function hexLines(hex, moving = [], labels = null) {
    const ls = hex.lines.map((v, i) => `<div class="hl ${moving.includes(i + 1) ? 'mv' : ''} ${i === 3 ? 'gap' : ''}">${v ? '<i></i>' : '<i></i><i></i>'}</div>`).join('');
    return `<div class="hex-lines">${ls}</div>`;
  }
  function hexCard(title, hex, moving, c) {
    const up = D.QUAI[hex.upper], lo = D.QUAI[hex.lower];
    let tags = '';
    if (c) tags = `<div><span class="td-label ${c.theIsUpper ? 'the' : 'dung'}">Thượng ${up.name} ${up.sym} · ${c.theIsUpper ? 'Thể' : 'Dụng'}</span><br><span class="td-label ${c.theIsUpper ? 'dung' : 'the'}">Hạ ${lo.name} ${lo.sym} · ${c.theIsUpper ? 'Dụng' : 'Thể'}</span></div>`;
    else tags = `<div class="xs" style="margin-top:6px">${up.name} ${up.sym} / ${lo.name} ${lo.sym}</div>`;
    return `<div class="hex"><div class="h-title">${title}</div><div class="h-name">${hex.name}</div>${hexLines(hex, moving)}${tags}<div class="xs" style="margin-top:4px">Quẻ số ${hex.no}</div></div>`;
  }
  function castResult(c) {
    const tq = D.QUAI[c.the], dq = D.QUAI[c.dung];
    const lv = c.rel.lv >= 1 ? 'good' : c.rel.lv <= -1 ? 'high' : 'info';
    return `<section class="glass card fade-in"><h2>${icon('cast', 'width="18"')} Kết Quả Quẻ ${c.meta.question ? '– <span class="muted" style="font-weight:500">“' + esc(c.meta.question) + '”</span>' : ''}</h2>
      <div class="xs" style="margin-bottom:10px">${esc(c.meta.mode)} · ${esc(c.meta.time || '')}${c.meta.formula ? ' · ' + esc(c.meta.formula) : ''}${c.meta.coins ? ' · Hào (1→6): ' + c.meta.coins.join(', ') : ''}</div>
      <div class="hexes">${hexCard('Quẻ Chính', c.main, c.moving, c)}${hexCard('Quẻ Hổ', c.ho, [])}${hexCard('Quẻ Biến', c.bien, [])}</div>
      <div style="margin-top:14px">
        ${alertBox(lv, `<b>${c.rel.n}</b> — Thể ${tq.name} (${HANH[tq.hanh]}) · Dụng ${dq.name} (${HANH[dq.hanh]}). ${c.rel.t}`)}
        ${alertBox('info', `Quẻ Thể ${tq.name} (${HANH[tq.hanh]}) ở trạng thái <b>${c.theState}</b> theo lệnh tháng. Hổ quái: ${c.hoRel.map(r => r.n).join(' / ')}. Biến quái: <b>${c.bienRel.n}</b>.`)}
        ${alertBox(c.score >= 1.5 ? 'good' : c.score <= -1.5 ? 'mid' : 'info', `<b>Tổng luận: ${c.verdict}</b> (điểm cân nhắc ${c.score > 0 ? '+' : ''}${c.score}). Hào động: ${c.moving.length ? c.moving.join(', ') : 'không có (quẻ tĩnh)'}.`)}
      </div>
      <h3>Ý quẻ</h3><p class="small"><b>${c.main.name}:</b> ${c.main.text}</p>
      <h3>Lời khuyên hành động</h3><ul class="list">${c.advice.map(t => `<li><span class="dot"></span><div class="small">${esc(t)}</div></li>`).join('')}</ul>
      ${UI.viewCast ? '' : `<div class="row" style="margin-top:10px"><button class="btn primary" data-act="saveCast">${icon('check')} Lưu vào sổ quẻ</button></div>`}
    </section>`;
  }
  function renderCast() {
    const n = vnNow();
    const today = L.analyzeDay(n.d, n.m, n.y, n.h);
    document.body.dataset.hanh = HANH[today.day.napAmHanh];
    let html = pageHead('Gieo Quẻ Mai Hoa');
    html += `<section class="glass card fade-in"><div class="field"><label>Câu hỏi / tâm niệm (tập trung vào một việc cụ thể)</label>
      <textarea class="input" data-bind="question" placeholder="Ví dụ: Có nên triển khai kế hoạch công việc X trong tháng này?">${esc(UI.question)}</textarea></div>
      <div class="seg" style="margin-bottom:12px">${[['time', 'Theo thời khắc'], ['num', 'Theo số'], ['coin', 'Đồng xu']].map(([k, t]) => `<button class="${UI.castMode === k ? 'active' : ''}" data-act="castMode" data-m="${k}">${t}</button>`).join('')}</div>`;
    if (UI.castMode === 'time') {
      const Y = today.year.chi + 1, M = today.lunar.month, Dd = today.lunar.day, H = today.hour.chi + 1;
      html += `<p class="small muted">Giờ hiện tại: <b>${pad(n.h)}:${pad(n.mi)}</b> – giờ ${CHI[today.hour.chi]}, ngày ${Dd}/${M} năm ${today.year.name} (ÂL).<br>
        Thượng quái = (Năm ${CHI[today.year.chi]} ${Y} + Tháng ${M} + Ngày ${Dd}) mod 8 · Hạ quái = (+ Giờ ${H}) mod 8 · Hào động = tổng mod 6.</p>
        <button class="btn primary" data-act="castTime">${icon('sparkle')} Gieo quẻ ngay</button>`;
    } else if (UI.castMode === 'num') {
      html += `<p class="small muted">Nhập 2 số bất kỳ hiện lên trong tâm khi nghĩ về câu hỏi (hoặc bấm ngẫu nhiên). Số 1 → Thượng quái, số 2 → Hạ quái, (số 1 + số 2 + giờ) mod 6 → hào động.</p>
        <div class="row"><input class="input" style="width:120px" type="number" min="1" placeholder="Số thứ nhất" value="${esc(UI.numA)}" data-bind="numA">
        <input class="input" style="width:120px" type="number" min="1" placeholder="Số thứ hai" value="${esc(UI.numB)}" data-bind="numB">
        <button class="btn" data-act="randNum">Ngẫu nhiên</button><button class="btn primary" data-act="castNum">${icon('sparkle')} Gieo quẻ</button></div>`;
    } else {
      const k = UI.coins.length;
      const last = UI.lastCoins;
      html += `<p class="small muted">Tĩnh tâm, gieo 3 đồng xu 6 lần (từ hào 1 dưới cùng lên hào 6). Mặt ngửa = 3, mặt sấp = 2: tổng 6 (lão âm, động), 7 (thiếu dương), 8 (thiếu âm), 9 (lão dương, động).</p>
        <div class="coin-row">${last ? last.map(v => `<div class="coin spin ${v === 2 ? 'am' : ''}">${v === 3 ? 'Ngửa' : 'Sấp'}</div>`).join('') : '<div class="coin">?</div><div class="coin">?</div><div class="coin">?</div>'}</div>
        <div class="row" style="justify-content:center"><span class="chip">Đã gieo ${k}/6 hào${k ? ': ' + UI.coins.join(' · ') : ''}</span></div>
        <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" data-act="coin" ${k >= 6 ? 'disabled' : ''}>Gieo hào ${Math.min(k + 1, 6)}</button><button class="btn" data-act="coinAll">Gieo nhanh còn lại</button><button class="btn ghost" data-act="coinReset">Làm lại</button></div>`;
    }
    html += '</section>';
    const show = UI.viewCast || UI.cast;
    if (show) html += (UI.viewCast ? `<div class="row" style="margin-bottom:10px"><button class="btn sm" data-act="closeView">${icon('left')} Quay lại quẻ vừa gieo</button></div>` : '') + castResult(show);
    // Sổ quẻ
    html += `<section class="glass card fade-in"><h2>Sổ Quẻ Đã Lưu</h2>${S.casts.length ? `<div class="table-wrap"><table class="t"><tr><th>Thời gian</th><th>Câu hỏi</th><th>Chính → Biến</th><th>Luận</th><th></th></tr>
      ${S.casts.slice().reverse().map(c => `<tr><td class="xs">${esc(c.meta.time)}</td><td style="white-space:normal;max-width:260px">${esc(c.meta.question || '—')}</td><td>${c.main.name} → ${c.bien.name}</td><td><span class="chip ${c.score >= 1.5 ? 'good' : c.score <= -1.5 ? 'bad' : ''}">${c.verdict}</span></td><td><button class="btn sm" data-act="viewCast" data-id="${c.id}">Xem</button> <button class="btn sm ghost" data-act="delCast" data-id="${c.id}">${icon('trash')}</button></td></tr>`).join('')}</table></div>` : '<div class="empty">Chưa có quẻ nào được lưu.</div>'}
      <div class="xs" style="margin-top:8px">Mai Hoa Dịch Số là phương pháp tư duy tượng số giúp nhìn vấn đề từ nhiều góc; hãy dùng như một gợi ý để tự vấn, kết hợp dữ kiện thực tế.</div></section>`;
    return html;
  }
  function nowStamp() { const n = vnNow(); return `${pad(n.h)}:${pad(n.mi)} ${pad(n.d)}/${pad(n.m)}/${n.y}`; }
  function finishCast(c) { c.meta.question = UI.question.trim(); c.meta.time = nowStamp(); c.id = 'c' + Date.now().toString(36); UI.cast = c; UI.viewCast = null; render(); }

  /* =================== TAB 4: PHONG THỦY =================== */
  function dirOptions(sel) { return D.DIRS8.map((d, i) => `<option value="${i}" ${+sel === i ? 'selected' : ''}>${d}</option>`).join(''); }
  function degControl(key, label) {
    const v = S.space[key];
    return `<div class="field"><label>${label}: <b>${v}°</b> – ${D.DIRS8[D.degToDir8(v)]} (sơn ${D.degToSon(v)})</label>
      <input type="range" min="0" max="359" value="${v}" data-sf="${key}">
      <div class="row" style="gap:5px">${D.DIRS8.map((d, i) => `<button class="btn sm ${D.degToDir8(v) === i ? 'primary' : ''}" data-act="setDeg" data-k="${key}" data-v="${i * 45}">${d}</button>`).join('')}
      <input class="input" style="width:84px" type="number" min="0" max="359" value="${v}" data-sf="${key}"></div></div>`;
  }
  function loGrid(stars, other, fs, title) {
    const order = UI.northUp ? [7, 0, 1, 6, 'C', 2, 5, 4, 3] : [3, 4, 5, 2, 'C', 6, 1, 0, 7];
    const tags = {};
    tags[fs.facing] = (tags[fs.facing] || '') + '🚪';
    tags[S.space.bedroomDir] = (tags[S.space.bedroomDir] || '') + '🛏';
    if (S.space.deskPos != null) tags[S.space.deskPos] = (tags[S.space.deskPos] || '') + '💻';
    return `<div><div class="small" style="text-align:center;font-weight:650;margin-bottom:6px">${title}</div><div class="lo">${order.map(pos => {
      const s = stars[pos], info = D.CUU_TINH[s];
      return `<div class="p ${info.good ? 'good' : 'bad'} ${pos === fs.facing ? 'hl-door' : ''}"><span class="tag">${tags[pos] || ''}</span><div class="dn">${pos === 'C' ? 'Trung cung' : D.DIRS8[pos]}</div><div class="st" style="color:${info.good ? 'var(--good)' : 'var(--bad)'}">${s}</div><div class="sn">${info.n}</div>${other ? `<div class="mst">nguyệt: ${other[pos]}</div>` : ''}</div>`;
    }).join('')}</div></div>`;
  }
  function renderFengShui() {
    const { day, wx } = dayContext(UI.date);
    document.body.dataset.hanh = HANH[day.day.napAmHanh];
    const mem = members();
    const fs = A.fengShui(S.space, mem, day);
    const acts = A.adjustActions(fs, wx, day);
    const yName = L.canChiName(L.yearCan(day.tietYear), L.yearChi(day.tietYear));
    let html = pageHead('Phong Thủy Không Gian', dateNav());
    html += `<div class="grid g2"><section class="glass card fade-in"><h2>${icon('fengshui', 'width="18"')} Thông Số Không Gian</h2>
      ${degControl('houseDeg', 'Hướng cửa chính (mặt nhà)')}
      ${degControl('deskDeg', 'Hướng mặt bàn làm việc (hướng nhìn khi ngồi)')}
      <div class="grid g3" style="gap:10px">
        <div class="field"><label>Vị trí phòng ngủ (cung)</label><select class="input" data-sfi="bedroomDir">${dirOptions(S.space.bedroomDir)}</select></div>
        <div class="field"><label>Hướng đầu giường</label><select class="input" data-sfi="bedHeadDir">${dirOptions(S.space.bedHeadDir)}</select></div>
        <div class="field"><label>Vị trí góc làm việc (cung)</label><select class="input" data-sfi="deskPos">${dirOptions(S.space.deskPos)}</select></div>
      </div><div class="xs">Đo bằng la bàn điện thoại tại tâm nhà, nhìn thẳng ra cửa chính. Độ số tính theo Bắc từ (0° = Bắc, 90° = Đông).</div></section>
      <section class="glass card fade-in"><h2>Tổng Quan Trạch Mệnh</h2>
        <dl class="kv"><dt>Hướng nhà</dt><dd>${D.DIRS8[fs.facing]} (${S.space.houseDeg}°, sơn ${fs.son.house}) – tọa ${D.DIRS8[fs.sitting]}</dd>
        <dt>Trạch quái</dt><dd>${fs.trach} trạch – ${fs.trachTay ? 'Tây Tứ Trạch' : 'Đông Tứ Trạch'}</dd>
        <dt>Năm phi tinh</dt><dd>${yName} ${day.tietYear} – ${D.CUU_TINH[fs.annual].n} nhập trung cung</dd>
        <dt>Tháng (theo tiết)</dt><dd>${day.tietMonth.name} – ${D.CUU_TINH[fs.monthly].n} nhập trung cung</dd></dl>
        ${fs.kv.house ? alertBox('mid', 'Hướng nhà: ' + fs.kv.house) : ''}
        <div style="margin-top:10px">${fs.per.map(p => alertBox(p.match ? 'good' : 'mid', `<b>${esc(firstName(p.m.name))}</b> (cung ${p.m.cung}, ${p.m.menh}): ${p.match ? 'hợp' : 'không cùng nhóm với'} ${fs.trachTay ? 'Tây' : 'Đông'} Tứ Trạch. Cửa chính rơi vào <b>${p.door.n}</b>.`)).join('')}</div>
      </section></div>`;

    // Bát trạch table
    html += `<section class="glass card fade-in"><h2>Bát Trạch – Đối Chiếu Từng Thành Viên</h2><div class="table-wrap"><table class="t">
      <tr><th>Thành viên</th><th>Cửa chính</th><th>Bàn làm việc</th><th>Phòng ngủ</th><th>Đầu giường</th><th>4 hướng tốt</th></tr>
      ${fs.per.map(p => `<tr><td><b>${esc(firstName(p.m.name))}</b> <span class="xs">${p.m.cung}</span></td>${[p.door, p.desk, p.bedroom, p.bedHead].map(s => `<td><span class="chip ${s.good ? 'good' : 'bad'}" title="${esc(s.t)}">${s.n}</span></td>`).join('')}
      <td class="xs">${D.BAT_TRACH[p.m.cung].slice(0, 4).map(i => D.DIRS8[i]).join(', ')}</td></tr>`).join('')}</table></div>
      <div class="xs" style="margin-top:8px">${D.BAT_TRACH_SAO.map(s => `<b>${s.n}</b>: ${s.t}`).join(' · ')}</div></section>`;

    // Phi tinh
    html += `<section class="glass card fade-in"><h2>Cửu Cung Phi Tinh (Huyền Không) <span style="margin-left:auto"></span><div class="seg"><button class="${UI.northUp ? '' : 'active'}" data-act="north" data-v="0">Nam trên</button><button class="${UI.northUp ? 'active' : ''}" data-act="north" data-v="1">Bắc trên</button></div></h2>
      <div class="grid g2">${loGrid(fs.aStars, fs.mStars, fs, `Lưu niên ${yName} (${D.CUU_TINH[fs.annual].n} nhập trung)`)}${loGrid(fs.mStars, null, fs, `Lưu nguyệt ${day.tietMonth.name} (${D.CUU_TINH[fs.monthly].n} nhập trung)`)}</div>
      <div class="xs" style="margin:8px 0 12px;text-align:center">🚪 cửa chính · 🛏 phòng ngủ · 💻 góc làm việc · Vận 9 (2024–2043): Cửu Tử đương lệnh</div>
      ${fs.palaceNotes.map(p => p.notes.length ? `<h3>${p.label}</h3>` + p.notes.map(nt => alertBox(nt.lv, esc(nt.t))).join('') : '').join('')}
    </section>`;

    // Điều chỉnh thực địa
    const groups = [['light', 'Ánh sáng', 'light'], ['air', 'Thông gió & độ ẩm', 'wind'], ['desk', 'Mặt bàn làm việc', 'desk'], ['fix', 'Hóa giải sao xấu', 'shield']];
    const done = S.actions[UI.date] || {};
    const list = acts[UI.actGroup] || [];
    html += `<section class="glass card fade-in"><h2>${icon('sparkle', 'width="18"')} Điều Chỉnh Thực Địa Hôm Nay</h2>
      <div class="row" style="margin-bottom:12px">${groups.map(([k, t, ic]) => { const cnt = (acts[k] || []).filter(x => done[hash(x)]).length; return `<button class="btn ${UI.actGroup === k ? 'primary' : ''}" data-act="actGroup" data-g="${k}">${icon(ic)} ${t} <span class="xs" style="color:inherit;opacity:.8">${cnt}/${(acts[k] || []).length}</span></button>`; }).join('')}</div>
      ${wx ? `<div class="chips" style="margin-bottom:8px">${wx.khi.map(k => `<span class="chip ${k.lv === 'high' ? 'bad' : k.lv === 'mid' ? 'mid' : 'good'}">${k.n}</span>`).join('')}<span class="chip">${Math.round(wx.tMin)}–${Math.round(wx.tMax)}°C · ẩm ${wx.humMean ?? '–'}%</span></div>` : ''}
      ${list.map(t => { const id = hash(t); return `<div class="check ${done[id] ? 'done' : ''}" data-act="actCheck" data-id="${id}"><span class="box">${icon('check')}</span><span class="txt">${esc(t)}</span></div>`; }).join('')}
    </section>`;
    return html;
  }

  /* =================== TAB 5: NHẬT KÝ =================== */
  function pearson(xs, ys) {
    const n = xs.length; if (n < 3) return null;
    const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
    let sxy = 0, sx = 0, sy = 0;
    for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sx += (xs[i] - mx) ** 2; sy += (ys[i] - my) ** 2; }
    return sx && sy ? sxy / Math.sqrt(sx * sy) : null;
  }
  function starInput(field, val) {
    return `<div class="stars">${[1, 2, 3, 4, 5].map(i => `<button data-act="star" data-f="${field}" data-v="${i}" class="${i <= val ? 'on' : ''}" aria-label="${i} sao">${icon('star')}</button>`).join('')}</div>`;
  }
  function chartSVG(entries) {
    if (entries.length < 2) return '<div class="empty">Cần ít nhất 2 ngày nhật ký để vẽ biểu đồ.</div>';
    const Wd = 600, H = 200, P = 26, n = entries.length;
    const x = i => P + (Wd - 2 * P) * (n === 1 ? 0.5 : i / (n - 1));
    const y = v => H - P - (H - 2 * P) * v / 100;
    const line = (f, c, dash = '') => `<polyline fill="none" stroke="${c}" stroke-width="2.5" ${dash} stroke-linejoin="round" points="${entries.map((e, i) => `${x(i).toFixed(1)},${y(f(e)).toFixed(1)}`).join(' ')}"/>`;
    const grid = [0, 25, 50, 75, 100].map(v => `<line x1="${P}" x2="${Wd - P}" y1="${y(v)}" y2="${y(v)}" stroke="var(--hair)"/><text x="2" y="${y(v) + 4}" font-size="10" fill="var(--text-3)">${v}</text>`).join('');
    return `<svg class="chart" viewBox="0 0 ${Wd} ${H}" preserveAspectRatio="none">${grid}
      ${line(e => e.pred, 'var(--accent)')}${line(e => e.mood * 20, '#f2b01e')}${line(e => e.energy * 20, 'var(--good)', 'stroke-dasharray="5 4"')}
      ${entries.map((e, i) => `<circle cx="${x(i)}" cy="${y(e.mood * 20)}" r="3" fill="#f2b01e"/>`).join('')}</svg>
      <div class="row xs" style="justify-content:center"><span style="color:var(--accent)">━ Chỉ số dự báo</span><span style="color:#f2b01e">━ Tâm trạng thực tế ×20</span><span style="color:var(--good)">┅ Năng lượng thực tế ×20</span></div>`;
  }
  function renderJournal() {
    const { day, rep } = dayContext(UI.date);
    document.body.dataset.hanh = HANH[day.day.napAmHanh];
    const e = S.journal[UI.date] || { mood: 0, energy: 0, note: '' };
    UI.draft = UI.draft && UI.draft.iso === UI.date ? UI.draft : { iso: UI.date, mood: e.mood, energy: e.energy, note: e.note };
    const chu = rep.scored[0];
    let html = pageHead('Nhật Ký Chiêm Nghiệm', dateNav());
    html += `<section class="glass card fade-in"><h2>${icon('journal', 'width="18"')} Ghi nhanh 30 giây – ${pad(day.solar.day)}/${pad(day.solar.month)}/${day.solar.year}</h2>
      <div class="row small muted" style="margin-bottom:10px">Dự báo của ứng dụng: ${esc(firstName(chu.m.name))} <b>${chu.score}</b> · Gia đạo <b>${rep.family}</b> · ${day.day.name} · Trực ${day.kien.name} · ${chu.thapThan}</div>
      <div class="grid g2"><div class="field"><label>Tâm trạng thực tế</label>${starInput('mood', UI.draft.mood)}</div>
      <div class="field"><label>Mức năng lượng thực tế</label>${starInput('energy', UI.draft.energy)}</div></div>
      <div class="field"><label>Sự kiện nổi bật / ghi chú</label><textarea class="input" data-bind="note" placeholder="Điều gì vui, điều gì vướng mắc, có khớp với dự báo không?">${esc(UI.draft.note)}</textarea></div>
      <div class="row"><button class="btn primary" data-act="saveJournal">${icon('check')} Lưu nhật ký</button>${S.journal[UI.date] ? `<button class="btn ghost" data-act="delJournal" data-iso="${UI.date}">${icon('trash')} Xóa ngày này</button>` : ''}</div></section>`;

    const entries = Object.keys(S.journal).sort().map(k => Object.assign({ iso: k }, S.journal[k])).filter(x => x.mood && x.energy);
    const last = entries.slice(-30);
    const rM = pearson(entries.map(x => x.pred), entries.map(x => x.mood));
    const rE = pearson(entries.map(x => x.pred), entries.map(x => x.energy));
    const avg = (arr, f) => arr.length ? (arr.reduce((a, b) => a + f(b), 0) / arr.length) : 0;
    const mae = avg(entries, x => Math.abs(x.pred - x.mood * 20));
    const rTxt = r => r == null ? 'chưa đủ dữ liệu (cần ≥ 3 ngày)' : r >= 0.5 ? 'tương quan mạnh – mô hình khớp tốt với bạn' : r >= 0.25 ? 'tương quan vừa' : r > -0.25 ? 'tương quan yếu – cần thêm dữ liệu hoặc yếu tố khác chi phối' : 'tương quan nghịch – mô hình chưa phù hợp, hãy xem ghi chú';
    html += `<section class="glass card fade-in"><h2>Thống Kê & Độ Khớp Chu Kỳ</h2>
      <div class="grid g3" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">
        <div class="stat"><div class="v">${entries.length}</div><div class="l">Ngày đã ghi</div></div>
        <div class="stat"><div class="v">${avg(entries, x => x.mood).toFixed(1)}</div><div class="l">Tâm trạng TB (/5)</div></div>
        <div class="stat"><div class="v">${avg(entries, x => x.energy).toFixed(1)}</div><div class="l">Năng lượng TB (/5)</div></div>
        <div class="stat"><div class="v">${rM == null ? '–' : rM.toFixed(2)}</div><div class="l">Hệ số r (dự báo ↔ tâm trạng)</div></div>
        <div class="stat"><div class="v">${rE == null ? '–' : rE.toFixed(2)}</div><div class="l">Hệ số r (dự báo ↔ năng lượng)</div></div>
        <div class="stat"><div class="v">${entries.length ? mae.toFixed(0) : '–'}</div><div class="l">Sai số TB (điểm)</div></div>
      </div>
      <p class="small muted">Tâm trạng: ${rTxt(rM)}. Năng lượng: ${rTxt(rE)}.</p>
      ${chartSVG(last)}
      ${groupStats(entries)}
    </section>`;

    html += `<section class="glass card fade-in"><h2>Lịch Sử Nhật Ký</h2>${entries.length || Object.keys(S.journal).length ? `<div class="table-wrap"><table class="t"><tr><th>Ngày</th><th>Can Chi</th><th>Dự báo</th><th>Tâm trạng</th><th>Năng lượng</th><th>Ghi chú</th></tr>
      ${Object.keys(S.journal).sort().reverse().map(k => { const j = S.journal[k]; return `<tr data-act="pick" data-iso="${k}" style="cursor:pointer"><td>${k.split('-').reverse().join('/')}</td><td class="xs">${esc(j.dayName || '')}</td><td>${j.pred}</td><td>${'★'.repeat(j.mood)}</td><td>${'★'.repeat(j.energy)}</td><td style="white-space:normal;max-width:320px" class="small">${esc(j.note)}</td></tr>`; }).join('')}</table></div>` : '<div class="empty">Chưa có nhật ký. Hãy ghi lại cảm nhận cuối mỗi ngày để đối chiếu.</div>'}</section>`;

    html += `<section class="glass card fade-in"><h2>Đồng Bộ Dữ Liệu (Windows ⇄ iPhone)</h2>
      <p class="small muted">Dữ liệu lưu cục bộ trên trình duyệt (localStorage). Xuất file JSON rồi nhập trên thiết bị kia để đồng bộ: nhật ký, sổ quẻ, checklist được gộp theo ngày; hồ sơ gia đình & thông số không gian lấy theo file nhập.</p>
      <div class="row"><button class="btn primary" data-act="export">${icon('download')} Xuất JSON</button>
      <label class="btn">${icon('upload')} Nhập JSON<input type="file" accept="application/json,.json" id="importFile" hidden></label>
      <button class="btn ghost" data-act="reset">${icon('trash')} Xóa toàn bộ dữ liệu</button></div></section>`;
    return html;
  }
  function groupStats(entries) {
    if (entries.length < 5) return '<div class="xs" style="margin-top:8px">Khi có từ 5 ngày trở lên, ứng dụng sẽ thống kê tâm trạng trung bình theo Thập thần và Thập nhị trực để tìm quy luật riêng của bạn.</div>';
    const by = (key) => {
      const g = {};
      entries.forEach(e => { if (!e[key]) return; (g[e[key]] = g[e[key]] || []).push(e); });
      return Object.keys(g).map(k => ({ k, n: g[k].length, m: g[k].reduce((a, b) => a + b.mood, 0) / g[k].length, en: g[k].reduce((a, b) => a + b.energy, 0) / g[k].length })).sort((a, b) => b.m - a.m);
    };
    const tbl = (rows, title) => `<div><h3>${title}</h3><table class="t"><tr><th>Nhóm</th><th>Số ngày</th><th>Tâm trạng</th><th>Năng lượng</th></tr>${rows.map(r => `<tr><td>${r.k}</td><td>${r.n}</td><td>${r.m.toFixed(1)}</td><td>${r.en.toFixed(1)}</td></tr>`).join('')}</table></div>`;
    return `<div class="grid g2">${tbl(by('tt'), 'Theo Thập thần của ngày')}${tbl(by('kien'), 'Theo Thập nhị trực')}</div>`;
  }

  /* ---------------- Render chính ---------------- */
  function applyTheme() {
    let t = S.theme;
    if (t === 'auto') { const h = vnNow().h; t = h >= 6 && h < 18 ? 'light' : 'dark'; }
    document.body.dataset.theme = t;
    const meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.content = t === 'dark' ? '#10181c' : '#e9f1f3';
  }
  function render() {
    applyTheme();
    const view = document.getElementById('view');
    const map = { today: renderToday, family: renderFamily, cast: renderCast, fengshui: renderFengShui, journal: renderJournal };
    try { view.innerHTML = map[UI.tab](); }
    catch (err) { console.error(err); view.innerHTML = `<section class="glass card">${alertBox('high', 'Lỗi hiển thị: ' + esc(err.message))}</section>`; }
    document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === UI.tab));
    const imp = document.getElementById('importFile');
    if (imp) imp.addEventListener('change', importJSON);
  }
  function go(tab) {
    UI.tab = tab; const v = document.getElementById('view');
    v.classList.add('animate'); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => v.classList.remove('animate'), 400);
  }

  /* ---------------- Sự kiện ---------------- */
  document.addEventListener('click', ev => {
    const tabBtn = ev.target.closest('[data-tab]');
    if (tabBtn) { go(tabBtn.dataset.tab); return; }
    const t = ev.target.closest('[data-act]');
    if (!t) return;
    const a = t.dataset.act;
    switch (a) {
      case 'theme': S.theme = { auto: 'light', light: 'dark', dark: 'auto' }[S.theme]; save(); render(); toast('Giao diện: ' + themeName()); break;
      case 'day': UI.date = shiftISO(UI.date, +t.dataset.d); UI.calMonth = null; render(); break;
      case 'today': UI.date = todayISO(); UI.calMonth = null; render(); break;
      case 'pick': UI.date = t.dataset.iso; UI.calMonth = null; if (UI.tab === 'journal') { render(); } else render(); window.scrollTo({ top: 0, behavior: 'smooth' }); break;
      case 'cal': { const [sy, sm] = parseISO(UI.date); const cm = UI.calMonth || { y: sy, m: sm }; let m = cm.m + +t.dataset.d, y = cm.y; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } UI.calMonth = { y, m }; render(); break; }
      case 'check': { const c = S.checks[UI.date] = S.checks[UI.date] || {}; c[t.dataset.id] = !c[t.dataset.id]; save(); render(); break; }
      case 'actCheck': { const c = S.actions[UI.date] = S.actions[UI.date] || {}; c[t.dataset.id] = !c[t.dataset.id]; save(); render(); break; }
      case 'actGroup': UI.actGroup = t.dataset.g; render(); break;
      case 'wx': loadWeather(true); toast('Đang cập nhật thời tiết…'); break;
      case 'convert': {
        const d = +document.getElementById('cvD').value, m = +document.getElementById('cvM').value, y = +document.getElementById('cvY').value, lp = document.getElementById('cvL').checked ? 1 : 0;
        const out = document.getElementById('cvOut');
        if (!d || !m || !y || d > 30 || m > 12) { out.textContent = 'Vui lòng nhập ngày/tháng/năm âm lịch hợp lệ.'; break; }
        const r = L.lunar2solar(d, m, y, lp);
        if (!r) { out.textContent = `Năm ${y} không có tháng ${m} nhuận.`; break; }
        const back = L.solar2lunar(r.day, r.month, r.year);
        if (back.day !== d || back.month !== m) { out.textContent = `Tháng ${m}${lp ? ' nhuận' : ''} năm ${y} không có ngày ${d} (tháng thiếu chỉ có 29 ngày).`; break; }
        const iso = toISO(r.year, r.month, r.day);
        out.innerHTML = `Âm lịch ${d}/${m}${lp ? ' (nhuận)' : ''}/${y} = <b>Dương lịch ${pad(r.day)}/${pad(r.month)}/${r.year}</b> (${WEEKDAY[new Date(r.year, r.month - 1, r.day).getDay()]}) <button class="btn sm" data-act="pick" data-iso="${iso}">Xem ngày này</button>`;
        break;
      }
      case 'fixCung': { const i = +t.dataset.i; const m = members()[i]; S.members[i].cungPhi = m.cungCalc; save(); invalidate(); render(); toast(`Đã cập nhật cung phi: ${m.cungCalc}`); break; }
      case 'addMember': S.members.forEach(m => delete m.placeholder); S.members.push({ id: 'm' + Date.now().toString(36), name: 'Thành viên mới', role: 'Con', gender: 'M', solar: '2024-01-01' }); save(); invalidate(); render(); break;
      case 'delMember': if (confirm('Xóa thành viên này khỏi hồ sơ?')) { S.members.splice(+t.dataset.i, 1); save(); invalidate(); render(); } break;
      case 'castMode': UI.castMode = t.dataset.m; render(); break;
      case 'castTime': { const n = vnNow(); const day = L.analyzeDay(n.d, n.m, n.y, n.h); finishCast(A.castRealtime(day, day.hour.chi)); break; }
      case 'randNum': UI.numA = String(rand(998) + 1); UI.numB = String(rand(998) + 1); render(); break;
      case 'castNum': {
        const x = parseInt(UI.numA, 10), y = parseInt(UI.numB, 10);
        if (!(x > 0 && y > 0)) { toast('Hãy nhập hai số nguyên dương'); break; }
        const n = vnNow(); const day = L.analyzeDay(n.d, n.m, n.y, n.h); const H = day.hour.chi + 1;
        finishCast(A.castFromNumbers(x, y, x + y + H, { mode: 'Theo số', formula: `Thượng ${x} mod 8 · Hạ ${y} mod 8 · Động (${x}+${y}+giờ ${CHI[day.hour.chi]} ${H}) mod 6` }, day.tietMonth.chi));
        break;
      }
      case 'coin': case 'coinAll': {
        const toss = () => { const c = [0, 0, 0].map(() => rand(2) ? 3 : 2); UI.lastCoins = c; UI.coins.push(c[0] + c[1] + c[2]); };
        if (a === 'coin') { if (UI.coins.length < 6) toss(); } else while (UI.coins.length < 6) toss();
        if (UI.coins.length === 6) { const n = vnNow(); const day = L.analyzeDay(n.d, n.m, n.y, n.h); finishCast(A.castCoins(UI.coins.slice(), day.tietMonth.chi, {})); }
        else render();
        break;
      }
      case 'coinReset': UI.coins = []; UI.lastCoins = null; render(); break;
      case 'saveCast': if (UI.cast && !S.casts.some(c => c.id === UI.cast.id)) { S.casts.push(UI.cast); if (S.casts.length > 200) S.casts.shift(); save(); toast('Đã lưu quẻ vào sổ'); render(); } break;
      case 'viewCast': UI.viewCast = S.casts.find(c => c.id === t.dataset.id) || null; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); break;
      case 'closeView': UI.viewCast = null; render(); break;
      case 'delCast': if (confirm('Xóa quẻ này?')) { S.casts = S.casts.filter(c => c.id !== t.dataset.id); save(); render(); } break;
      case 'north': UI.northUp = t.dataset.v === '1'; render(); break;
      case 'setDeg': S.space[t.dataset.k] = +t.dataset.v; save(); render(); break;
      case 'star': UI.draft[t.dataset.f] = +t.dataset.v; render(); break;
      case 'saveJournal': {
        if (!UI.draft.mood || !UI.draft.energy) { toast('Hãy chọn số sao cho tâm trạng và năng lượng'); break; }
        const { day, rep } = dayContext(UI.date);
        S.journal[UI.date] = { mood: UI.draft.mood, energy: UI.draft.energy, note: UI.draft.note.trim(), pred: rep.scored[0].score, fam: rep.family, tt: rep.scored[0].thapThan, kien: day.kien.name, dayName: day.day.name, ts: Date.now() };
        save(); toast('Đã lưu nhật ký'); render(); break;
      }
      case 'delJournal': if (confirm('Xóa nhật ký ngày này?')) { delete S.journal[t.dataset.iso]; UI.draft = null; save(); render(); } break;
      case 'export': {
        const blob = new Blob([JSON.stringify(Object.assign({ exportedAt: new Date().toISOString(), app: 'dich-ly-khi-truong' }, S), null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob); const link = document.createElement('a');
        link.href = url; link.download = `dich-ly-khi-truong-${todayISO()}.json`; document.body.appendChild(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000); toast('Đã xuất file JSON'); break;
      }
      case 'reset': if (confirm('Xóa TOÀN BỘ dữ liệu (nhật ký, quẻ, cài đặt) trên thiết bị này? Nên xuất JSON sao lưu trước.')) { localStorage.removeItem(STORE); S = structuredClone(DEFAULT); invalidate(); UI.draft = null; render(); toast('Đã khôi phục mặc định'); } break;
    }
  });
  function importJSON(ev) {
    const f = ev.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const d = JSON.parse(rd.result);
        if (!d || !d.v) throw new Error('Không đúng định dạng');
        Object.keys(d.journal || {}).forEach(k => { const cur = S.journal[k]; if (!cur || (d.journal[k].ts || 0) > (cur.ts || 0)) S.journal[k] = d.journal[k]; });
        ['checks', 'actions'].forEach(key => Object.keys(d[key] || {}).forEach(k => { S[key][k] = Object.assign({}, S[key][k], d[key][k]); }));
        (d.casts || []).forEach(c => { if (!S.casts.some(x => x.id === c.id)) S.casts.push(c); });
        S.casts.sort((a, b) => a.id.localeCompare(b.id));
        if (Array.isArray(d.members) && d.members.length) S.members = d.members;
        if (d.space) S.space = Object.assign({}, S.space, d.space);
        if (d.location) S.location = d.location;
        save(); invalidate(); UI.draft = null; render(); toast('Đã nhập & gộp dữ liệu');
      } catch (e) { toast('File không hợp lệ: ' + e.message); }
    };
    rd.readAsText(f);
  }
  document.addEventListener('input', ev => {
    const t = ev.target;
    if (t.dataset.bind === 'question') UI.question = t.value;
    else if (t.dataset.bind === 'numA') UI.numA = t.value;
    else if (t.dataset.bind === 'numB') UI.numB = t.value;
    else if (t.dataset.bind === 'note' && UI.draft) UI.draft.note = t.value;
    else if (t.dataset.sf && t.type === 'range') { S.space[t.dataset.sf] = +t.value; save(); const lbl = t.previousElementSibling; if (lbl) lbl.innerHTML = `${lbl.textContent.split(':')[0]}: <b>${t.value}°</b> – ${D.DIRS8[D.degToDir8(+t.value)]} (sơn ${D.degToSon(+t.value)})`; }
  });
  document.addEventListener('change', ev => {
    const t = ev.target;
    if (t.dataset.bind === 'date' && t.value) { UI.date = t.value; UI.calMonth = null; render(); }
    else if (t.dataset.sf) { let v = Math.round(+t.value) % 360; if (v < 0) v += 360; S.space[t.dataset.sf] = v; save(); render(); }
    else if (t.dataset.sfi) { S.space[t.dataset.sfi] = +t.value; save(); render(); }
    else if (t.dataset.mf) {
      const [i, k] = t.dataset.mf.split('.');
      if (k === 'cungPhi' && !t.value) delete S.members[+i].cungPhi;
      else if (k === 'solar' && !/^\d{4}-\d{2}-\d{2}$/.test(t.value)) return;
      else S.members[+i][k] = t.value;
      delete S.members[+i].placeholder;
      save(); invalidate(); render();
    } else if (t.dataset.lf) {
      const k = t.dataset.lf; S.location[k] = k === 'name' ? t.value : +t.value; save();
      if (k !== 'name') loadWeather(true); else render();
    }
  });

  /* ---------------- Khởi động ---------------- */
  render();
  loadWeather(false);
  // tự làm mới khi qua ngày / mỗi 10 phút (cập nhật giờ hiện tại)
  let lastToday = todayISO();
  setInterval(() => {
    const t = todayISO();
    if (t !== lastToday) { if (UI.date === lastToday) UI.date = t; lastToday = t; }
    const active = document.activeElement;
    if (!active || !['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName)) render();
    loadWeather(false);
  }, 600000);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* bỏ qua */ });
  }
})();
