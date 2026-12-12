/* =====================================================================
 * MODULE B / C / D — PHÂN TÍCH KHÍ TRƯỜNG, MAI HOA DỊCH SỐ, PHONG THỦY
 * Mọi suy luận là quy tắc minh bạch (rule-based), có thể kiểm chứng
 * qua Nhật ký (Module E). Không dùng dữ liệu giả cho lịch.
 * ===================================================================== */
(function (root) {
  'use strict';
  const L = root.LichPhap, D = root.DichData;
  const { CAN, CHI, HANH, CAN_HANH, CHI_HANH, mod } = L;

  /* ---------------- Quan hệ cơ bản ---------------- */
  const sinh = (a, b) => mod(a + 1, 5) === b;   // a sinh b
  const khac = (a, b) => mod(a + 2, 5) === b;   // a khắc b
  function hanhRel(from, to) { // quan hệ của "from" (ngày) tác động lên "to" (người)
    if (from === to) return 'hoa';
    if (sinh(from, to)) return 'sinhMinh';
    if (sinh(to, from)) return 'minhSinh';
    if (khac(to, from)) return 'minhKhac';
    return 'khacMinh';
  }
  const canHop = (a, b) => mod(a - b, 10) === 5;
  const canXung = (a, b) => Math.abs(a - b) === 6; // Giáp–Canh, Ất–Tân, Bính–Nhâm, Đinh–Quý
  const chiLucHop = (a, b) => mod(a + b, 12) === 1;
  const chiTamHop = (a, b) => a !== b && a % 4 === b % 4;
  const chiXung = (a, b) => mod(a - b, 12) === 6;
  const chiHai = (a, b) => mod(a + b, 12) === 7;
  const chiPha = (a, b) => [[0, 9], [6, 3], [8, 5], [2, 11], [4, 1], [10, 7]].some(([x, y]) => (a === x && b === y) || (a === y && b === x));
  const HINH_GROUPS = [[2, 5, 8], [1, 10, 7]];
  function chiHinh(a, b) {
    if (a === b) return [4, 6, 9, 11].includes(a); // tự hình
    if ((a === 0 && b === 3) || (a === 3 && b === 0)) return true; // Tý–Mão vô lễ
    return HINH_GROUPS.some(g => g.includes(a) && g.includes(b));
  }
  function chiRelations(dayZ, z) {
    const r = [];
    if (chiLucHop(dayZ, z)) r.push({ k: 'lucHop', n: 'Lục hợp', s: 12 });
    if (chiTamHop(dayZ, z)) r.push({ k: 'tamHop', n: 'Tam hợp', s: 9 });
    if (chiXung(dayZ, z)) r.push({ k: 'xung', n: 'Lục xung', s: -15 });
    if (chiHinh(dayZ, z)) r.push({ k: 'hinh', n: dayZ === z ? 'Tự hình' : 'Tương hình', s: -7 });
    if (chiHai(dayZ, z)) r.push({ k: 'hai', n: 'Lục hại', s: -8 });
    if (chiPha(dayZ, z)) r.push({ k: 'pha', n: 'Lục phá', s: -4 });
    if (dayZ === z && !chiHinh(dayZ, z)) r.push({ k: 'trung', n: 'Trùng tuổi (bản mệnh)', s: 2 });
    return r;
  }

  /* ---------------- Thập thần ---------------- */
  const THAP_THAN = {
    'Tỷ Kiên': { s: 1, w: 'Tự chủ, tinh thần độc lập cao; hợp làm việc độc lập hoặc với đồng nghiệp ngang hàng.', r: 'Dễ cố chấp, khó nhường nhịn.' },
    'Kiếp Tài': { s: -3, w: 'Ý chí cạnh tranh mạnh, hợp tranh luận học thuật có kiểm soát.', r: 'Dễ hao tài, nóng vội; tránh cho vay, góp vốn, mua sắm bốc đồng.' },
    'Thực Thần': { s: 4, w: 'Tâm thái thư thái, sáng tạo; hợp viết lách, soạn thảo, nấu ăn, chơi cùng con.', r: 'Dễ ham hưởng thụ, trì hoãn việc khó.' },
    'Thương Quan': { s: -3, w: 'Tài năng bộc lộ, tư duy sắc bén; hợp phản biện, rà soát lỗi.', r: 'Lời nói dễ thẳng quá mức, va chạm cấp trên; cẩn trọng phát ngôn.' },
    'Thiên Tài': { s: 3, w: 'Nhạy bén cơ hội, giao tiếp rộng; hợp gặp gỡ, đàm phán.', r: 'Dễ tham nhanh, chi tiêu ngoài kế hoạch.' },
    'Chính Tài': { s: 4, w: 'Thực tế, chăm chỉ được đền đáp; hợp sắp xếp tài chính gia đình, hoàn tất hồ sơ.', r: 'Dễ quá chú tâm vật chất, cứng nhắc.' },
    'Thất Sát': { s: -5, w: 'Áp lực cao nhưng rèn bản lĩnh; hợp xử lý việc khó cần quyết đoán.', r: 'Dễ căng thẳng, đối đầu; giữ kỷ luật, tránh hành động bộc phát.' },
    'Chính Quan': { s: 3, w: 'Nề nếp, trách nhiệm, được cấp trên ghi nhận; hợp xử lý văn bản, quy trình, báo cáo.', r: 'Dễ tự gây áp lực về khuôn phép.' },
    'Thiên Ấn': { s: 2, w: 'Trực giác, khả năng nghiên cứu chuyên sâu; hợp đọc tài liệu, tra cứu quy định.', r: 'Dễ suy nghĩ nhiều, thu mình, đa nghi.' },
    'Chính Ấn': { s: 5, w: 'Được hỗ trợ, tâm an; hợp học hỏi, xin ý kiến, nghỉ ngơi phục hồi.', r: 'Dễ ỷ lại, chậm hành động.' }
  };
  function thapThan(dayMaster, otherCan) {
    const e1 = CAN_HANH[dayMaster], e2 = CAN_HANH[otherCan];
    const same = (dayMaster % 2) === (otherCan % 2);
    if (e1 === e2) return same ? 'Tỷ Kiên' : 'Kiếp Tài';
    if (sinh(e1, e2)) return same ? 'Thực Thần' : 'Thương Quan';
    if (khac(e1, e2)) return same ? 'Thiên Tài' : 'Chính Tài';
    if (khac(e2, e1)) return same ? 'Thất Sát' : 'Chính Quan';
    return same ? 'Thiên Ấn' : 'Chính Ấn';
  }

  /* ---------------- Hồ sơ thành viên ---------------- */
  function computeMember(m) {
    const [y, mo, d] = m.solar.split('-').map(Number);
    const lunar = L.solar2lunar(d, mo, y);
    const jd = L.jdFromDate(d, mo, y);
    const yc = L.yearCan(lunar.year), yz = L.yearChi(lunar.year);
    const cungCalc = D.cungPhi(lunar.year, m.gender);
    const cung = m.cungPhi || cungCalc;
    const napAmName = L.napAm(yc, yz);
    return Object.assign({}, m, {
      lunar, yearCan: yc, yearChi: yz, canChi: L.canChiName(yc, yz), napAm: napAmName,
      napAmHanh: L.napAmHanh(yc, yz), dayMaster: L.dayCan(jd), dayMasterChi: L.dayChi(jd),
      cung, cungCalc, cungMismatch: !!m.cungPhi && m.cungPhi !== cungCalc,
      menh: D.TAY_TU.includes(cung) ? 'Tây Tứ Mệnh' : 'Đông Tứ Mệnh', cungHanh: D.CUNG_HANH[cung]
    });
  }

  /* ---------------- Thời tiết → khí ---------------- */
  const WMO = { 0: 'Trời quang', 1: 'Ít mây', 2: 'Mây rải rác', 3: 'Nhiều mây', 45: 'Sương mù', 48: 'Sương mù đóng băng',
    51: 'Mưa phùn nhẹ', 53: 'Mưa phùn', 55: 'Mưa phùn dày', 61: 'Mưa nhẹ', 63: 'Mưa vừa', 65: 'Mưa to',
    80: 'Mưa rào nhẹ', 81: 'Mưa rào', 82: 'Mưa rào rất to', 95: 'Dông', 96: 'Dông kèm mưa đá', 99: 'Dông mạnh' };
  function weatherForDate(w, iso) {
    if (!w || !w.daily) return null;
    const i = w.daily.time.indexOf(iso);
    if (i < 0) return null;
    const hum = (w.hourly && w.hourly.relative_humidity_2m) ? w.hourly.relative_humidity_2m.slice(i * 24, i * 24 + 24) : [];
    const humMean = hum.length ? Math.round(hum.reduce((a, b) => a + b, 0) / hum.length) : null;
    // chuỗi ngày mưa liên tiếp tính đến ngày i
    let rainStreak = 0;
    for (let j = i; j >= 0 && (w.daily.precipitation_sum[j] || 0) >= 2; j--) rainStreak++;
    const r = {
      iso, code: w.daily.weather_code[i], desc: WMO[w.daily.weather_code[i]] || 'Không rõ',
      tMax: w.daily.temperature_2m_max[i], tMin: w.daily.temperature_2m_min[i],
      feels: w.daily.apparent_temperature_max ? w.daily.apparent_temperature_max[i] : null,
      rain: w.daily.precipitation_sum[i], rainProb: w.daily.precipitation_probability_max ? w.daily.precipitation_probability_max[i] : null,
      uv: w.daily.uv_index_max ? w.daily.uv_index_max[i] : null, humMean, rainStreak
    };
    r.khi = classifyWeather(r);
    return r;
  }
  function classifyWeather(r) {
    const k = [];
    const feels = r.feels != null ? r.feels : r.tMax;
    if (feels >= 38 || (r.tMax >= 33 && (r.humMean || 0) >= 70)) k.push({ k: 'hoa', n: 'Hỏa khí – nóng oi', lv: 'high', t: `Nhiệt cảm nhận ~${Math.round(feels)}°C. Hỏa khí vượng, dễ bức bối, mất nước, giảm tập trung buổi trưa.` });
    else if (r.tMax >= 32) k.push({ k: 'hoa', n: 'Hỏa khí', lv: 'mid', t: `Nhiệt độ cao ${Math.round(r.tMax)}°C, nên tránh nắng 11h–15h.` });
    if ((r.humMean || 0) >= 88 || r.rain >= 10) k.push({ k: 'thap', n: 'Thấp khí – ẩm nặng', lv: 'high', t: `Độ ẩm TB ${r.humMean ?? '–'}%, mưa ${r.rain ?? 0} mm. Thấp khí nặng: người dễ uể oải, nặng đầu, đồ đạc dễ ẩm mốc.` });
    else if ((r.humMean || 0) >= 80 || r.rain >= 3) k.push({ k: 'thap', n: 'Thấp khí', lv: 'mid', t: `Không khí ẩm (${r.humMean ?? '–'}%), nên hút ẩm, thông gió giờ khô ráo.` });
    if (r.tMin <= 18) k.push({ k: 'han', n: 'Hàn khí', lv: r.tMin <= 15 ? 'high' : 'mid', t: `Nhiệt độ thấp nhất ${Math.round(r.tMin)}°C, giữ ấm cổ – bụng – chân, nhất là các con.` });
    if (r.rainStreak >= 3 && r.tMax <= 25) k.push({ k: 'mualanh', n: 'Mưa lạnh kéo dài', lv: 'high', t: `Đã ${r.rainStreak} ngày mưa liên tiếp. Âm khí tích tụ, tâm trạng dễ trầm; tăng ánh sáng ấm, vận động trong nhà.` });
    if ((r.humMean || 100) < 55) k.push({ k: 'tao', n: 'Táo khí – hanh khô', lv: 'mid', t: 'Không khí khô, uống đủ nước, dùng máy tạo ẩm nhẹ.' });
    if (!k.length) k.push({ k: 'hoa_binh', n: 'Khí hậu ôn hòa', lv: 'low', t: 'Thời tiết dễ chịu, thuận lợi cho vận động ngoài trời và mở cửa đón khí.' });
    return k;
  }
  // tác động thời tiết lên một hành (mệnh)
  function weatherImpact(wx, hanh) {
    if (!wx) return { s: 0, notes: [] };
    let s = 0; const notes = [];
    for (const k of wx.khi) {
      if (k.k === 'hoa') { s -= k.lv === 'high' ? 4 : 2; if (hanh === 3) { s -= 2; notes.push('Hỏa khí khắc Kim mệnh – dễ mệt, khô họng.'); } if (hanh === 1) { s -= 2; notes.push('Hỏa khí làm Hỏa mệnh thêm vượng – dễ nóng nảy.'); } if (hanh === 2) s += 1; }
      if (k.k === 'thap') { s -= k.lv === 'high' ? 3 : 1; if (hanh === 1) { s -= 2; notes.push('Thấp khí làm Hỏa mệnh suy – dễ uể oải, thiếu hứng khởi.'); } if (hanh === 0) s += 1; }
      if (k.k === 'han' || k.k === 'mualanh') { s -= k.lv === 'high' ? 4 : 2; if (hanh === 1 || hanh === 0) { s -= 1; notes.push('Hàn thấp làm giảm dương khí – cần vận động và ánh sáng ấm.'); } }
      if (k.k === 'hoa_binh') s += 2;
    }
    return { s, notes };
  }

  /* ---------------- Chấm điểm thành viên ---------------- */
  function scoreMember(day, mem, wx) {
    let s = 60; const factors = [];
    const add = (v, t) => { s += v; factors.push({ v, t }); };
    for (const r of chiRelations(day.day.chi, mem.yearChi)) add(r.s, `Ngày ${CHI[day.day.chi]} – tuổi ${CHI[mem.yearChi]}: ${r.n}`);
    if (canHop(day.day.can, mem.yearCan)) add(5, `Can ngày ${CAN[day.day.can]} hợp can tuổi ${CAN[mem.yearCan]}`);
    if (canXung(day.day.can, mem.yearCan)) add(-5, `Can ngày ${CAN[day.day.can]} xung can tuổi ${CAN[mem.yearCan]}`);
    const rel = hanhRel(day.day.napAmHanh, mem.napAmHanh);
    const relMap = { sinhMinh: [8, 'sinh'], hoa: [4, 'tỷ hòa với'], minhSinh: [-3, 'được mệnh sinh (hao khí)'], minhKhac: [1, 'bị mệnh khắc (tốn sức)'], khacMinh: [-8, 'khắc'] };
    add(relMap[rel][0], `Nạp âm ngày ${day.day.napAm} ${relMap[rel][1]} mệnh ${mem.napAm}`);
    const tt = thapThan(mem.dayMaster, day.day.can);
    add(THAP_THAN[tt].s, `Thập thần của ngày với Nhật chủ ${CAN[mem.dayMaster]}: ${tt}`);
    if (chiXung(day.tietMonth.chi, mem.yearChi)) add(-3, `Tháng ${CHI[day.tietMonth.chi]} xung tuổi`);
    if (chiXung(day.year.chi, mem.yearChi)) add(-2, `Năm ${CHI[day.year.chi]} xung tuổi (Tuế phá)`);
    add(day.thanTruc.hoangDao ? 4 : -3, `${day.thanTruc.hoangDao ? 'Hoàng đạo' : 'Hắc đạo'} – ${day.thanTruc.name}`);
    add(day.kien.q * 4, `Trực ${day.kien.name}`);
    if (day.badStars.length) add(-2 * day.badStars.length, 'Sao xấu: ' + day.badStars.map(b => b.n).join(', '));
    if (day.warnings.some(w => w.lv === 'high')) add(-4, 'Ngày giao tiết mạnh / Tứ tuyệt / Tứ ly');
    const wi = weatherImpact(wx, mem.napAmHanh);
    if (wi.s) add(wi.s, 'Vi khí hậu ngoài trời');
    return { score: Math.max(5, Math.min(98, Math.round(s))), factors, thapThan: tt, rel, weatherNotes: wi.notes, chiRel: chiRelations(day.day.chi, mem.yearChi) };
  }

  /* ---------------- Báo cáo ngày ---------------- */
  function pick(arr, seed) { return arr[mod(seed, arr.length)]; }
  function dailyReport(day, members, wx) {
    const scored = members.map(m => Object.assign({ m }, scoreMember(day, m, wx)));
    const chu = scored[0], vo = scored[1] || scored[0];
    const kids = scored.slice(2);
    // Hòa khí gia đạo
    let fam = (chu.score * 1.5 + vo.score * 1.5 + kids.reduce((a, k) => a + k.score, 0)) / (3 + kids.length);
    const ld = day.lucDieu.name;
    fam += { 'Xích Khẩu': -6, 'Không Vong': -3, 'Lưu Niên': -2, 'Tốc Hỷ': 4, 'Đại An': 4, 'Tiểu Cát': 3 }[ld] || 0;
    const xungList = scored.filter(x => x.chiRel.some(r => r.k === 'xung'));
    fam -= xungList.length * 2;
    if (['Định', 'Thành', 'Khai'].includes(day.kien.name)) fam += 3;
    fam = Math.max(5, Math.min(98, Math.round(fam)));

    const seed = day.jd;
    const dh = HANH[day.day.napAmHanh];
    const has = (x, k) => x.chiRel.some(r => r.k === k);
    const firstName = m => m.name.split(' ').slice(-1)[0];
    const wxHigh = wx ? wx.khi.filter(k => k.lv === 'high') : [];

    // 2. Trạng thái & tinh thần
    const mind = [];
    const moodOf = (x, who) => {
      const tt = THAP_THAN[x.thapThan];
      let base;
      if (x.score >= 75) base = 'tinh thần sáng suốt, ổn định, dễ đưa ra phán đoán chính xác';
      else if (x.score >= 60) base = 'tâm lý tương đối cân bằng, làm việc có nhịp độ';
      else if (x.score >= 45) base = 'dễ phân tán, đôi lúc bồn chồn, cần nghỉ giữa giờ';
      else base = 'dễ quá tải, nóng nảy hoặc trầm xuống; nên giảm khối lượng xử lý thông tin';
      let extra = '';
      if (has(x, 'xung')) extra = ' Ngày xung tuổi: cảm giác bị thúc ép, phản ứng nhanh hơn bình thường – hãy chậm lại nửa nhịp trước khi trả lời.';
      else if (has(x, 'hinh') || has(x, 'hai')) extra = ' Có hình/hại: dễ để ý tiểu tiết, tự ái nhỏ.';
      else if (has(x, 'lucHop') || has(x, 'tamHop')) extra = ' Ngày hợp tuổi: dễ đồng cảm, được người xung quanh ủng hộ.';
      return `<b>${who}</b> (${x.thapThan}): ${base}. ${tt.w}${extra}`;
    };
    mind.push(moodOf(chu, firstName(chu.m)));
    if (scored[1]) mind.push(moodOf(vo, firstName(vo.m)));
    if (wxHigh.length) mind.push(`<b>Khí ngoài trời:</b> ${wxHigh.map(k => k.n).join(', ')} – ảnh hưởng trực tiếp đến độ tỉnh táo; điều chỉnh môi trường trong nhà (xem tab Phong Thủy).`);

    // 3. Năng lượng & nhịp sinh học
    const energy = [];
    const hourGood = day.hours.filter(h => h.hoangDao && !chiXung(h.chi, chu.m.yearChi)).map(h => `${CHI[h.chi]} (${h.range})`);
    let mode;
    if (day.kien.q < 0 || chu.score < 45) mode = { k: 'thu', t: 'THỦ THẾ – RÀ SOÁT', d: 'Ưu tiên việc kiểm tra, đối chiếu, hoàn thiện hồ sơ dang dở; không mở việc lớn mới. Đi bộ nhẹ 20–30 phút để xả khí trệ.' };
    else if (chu.score >= 72 && [0, 1].includes(day.day.napAmHanh)) mode = { k: 'sau', t: 'TẬP TRUNG LÀM SÂU', d: 'Dương khí đang lên: dành khối thời gian 90 phút liền mạch buổi sáng cho việc đòi hỏi tư duy cao nhất.' };
    else if (chu.score >= 65) mode = { k: 'deu', t: 'TIẾN ĐỀU – CÂN BẰNG', d: 'Phân bổ đều: sáng xử lý việc chính, chiều giao tiếp – phối hợp, tối dành cho gia đình.' };
    else mode = { k: 'vandong', t: 'VẬN ĐỘNG XẢ KHÍ TRỆ', d: 'Năng lượng dễ ứ: xen kẽ 50 phút làm – 10 phút đứng dậy vươn vai; buổi chiều nên vận động thể chất.' };
    energy.push(`<b>Chế độ đề xuất:</b> ${mode.t}. ${mode.d}`);
    energy.push(`<b>Ngũ hành ngày ${dh}:</b> ` + ({
      'Mộc': 'khí sinh trưởng, hợp khởi động kế hoạch, học điều mới, giãn cơ buổi sáng.',
      'Hỏa': 'khí bốc lên, năng lượng cao nhưng dễ hao; uống đủ nước, tránh làm quá sức buổi trưa.',
      'Thổ': 'khí ổn định, hợp sắp xếp, tổng hợp, hoàn thiện; ăn uống điều độ, bảo vệ tỳ vị.',
      'Kim': 'khí thu liễm, hợp quyết định dứt khoát, cắt bỏ việc thừa; chú ý hô hấp.',
      'Thủy': 'khí trầm tàng, hợp suy ngẫm, nghiên cứu, lắng nghe; ngủ sớm để phục hồi.'
    })[dh]);
    if (hourGood.length) energy.push(`<b>Khung giờ vượng cho chủ hộ:</b> ${hourGood.slice(0, 4).join(', ')}.`);

    // 4. Điểm sáng & Điểm trũng
    const bright = [], dark = [];
    if (day.lucDieu.good) bright.push(`Lục diệu ${ld}: ${day.lucDieu.t}`);
    else dark.push(`Lục diệu ${ld}: ${day.lucDieu.t}`);
    scored.forEach((x, i) => {
      const n = firstName(x.m);
      if (has(x, 'lucHop')) bright.push(`${n}: ngày Lục hợp – dễ có niềm vui bất ngờ, được giúp đỡ${i >= 2 ? ', học hành/chơi đùa hào hứng' : ''}.`);
      else if (has(x, 'tamHop')) bright.push(`${n}: Tam hợp – thuận hòa, dễ gắn kết${i >= 2 ? ', hợp khen ngợi, động viên con' : ''}.`);
      if (has(x, 'xung')) dark.push(`${n}: ngày xung tuổi – ${i >= 2 ? 'con dễ cáu kỉnh, mè nheo hoặc mệt; cha mẹ nên kiên nhẫn, cho con nghỉ ngơi đủ' : 'dễ va chạm, quyết định vội; tránh tranh luận gay gắt'}.`);
      else if (has(x, 'hai') || has(x, 'hinh')) dark.push(`${n}: có ${x.chiRel.filter(r => ['hai', 'hinh'].includes(r.k)).map(r => r.n).join(', ')} – ${i >= 2 ? 'con dễ tủi thân vì chuyện nhỏ, nên lắng nghe' : 'dễ hiểu lầm, chạnh lòng vì lời nói vô ý'}.`);
    });
    if (['Thực Thần', 'Chính Tài', 'Chính Ấn'].includes(chu.thapThan)) bright.push(`Chủ hộ gặp ${chu.thapThan}: ${chu.thapThan === 'Thực Thần' ? 'bữa ăn gia đình, sở thích cá nhân mang lại thư thái' : chu.thapThan === 'Chính Tài' ? 'công sức bỏ ra được ghi nhận, tài chính rõ ràng' : 'nhận được lời khuyên giá trị hoặc sự hỗ trợ đúng lúc'}.`);
    if (['Thất Sát', 'Thương Quan', 'Kiếp Tài'].includes(chu.thapThan)) dark.push(`Chủ hộ gặp ${chu.thapThan}: ${THAP_THAN[chu.thapThan].r}`);
    if (scored[1] && ['Thất Sát', 'Thương Quan', 'Kiếp Tài'].includes(vo.thapThan)) dark.push(`${firstName(vo.m)} gặp ${vo.thapThan}: ${THAP_THAN[vo.thapThan].r} Chồng nên chủ động chia sẻ việc nhà.`);
    if (day.tu.good) bright.push(`Sao ${day.tu.full} (cát tú) – thuận cho việc xây dựng, gặp gỡ.`);
    if (!bright.length) bright.push('Niềm vui đến từ việc nhỏ hoàn thành trọn vẹn và bữa cơm đủ mặt.');
    if (!dark.length) dark.push('Không có xung khắc lớn; chỉ cần giữ nhịp sinh hoạt đều.');

    // 5. Việc nên làm
    const todo = [];
    const T = t => todo.push(t);
    const kienDo = {
      'Kiến': 'Khởi động một đầu việc mới đã chuẩn bị kỹ', 'Trừ': 'Dọn dẹp bàn làm việc, xóa file/email thừa, bỏ một thói quen xấu',
      'Mãn': 'Hoàn tất mua sắm cần thiết, tổng hợp số liệu', 'Bình': 'Xử lý việc thường quy, cập nhật sổ sách',
      'Định': 'Chốt kế hoạch, ký kết văn bản đã thống nhất', 'Chấp': 'Củng cố hồ sơ, đôn đốc các việc đã giao',
      'Phá': 'Rà soát, loại bỏ việc không hiệu quả; chỉ làm việc nhỏ', 'Nguy': 'Kiểm tra kỹ các khâu rủi ro trước khi trình',
      'Thành': 'Trình duyệt, hoàn thành và báo cáo kết quả công việc', 'Thu': 'Tổng kết, thu hồi tài liệu, lưu trữ hồ sơ',
      'Khai': 'Mở đầu dự án, liên hệ đối tác, khai thông việc tồn đọng', 'Bế': 'Hoàn thiện, đóng hồ sơ cũ; nghỉ ngơi sớm'
    };
    T(kienDo[day.kien.name] + ` (trực ${day.kien.name}).`);
    T(`Làm việc quan trọng nhất trong giờ Hoàng đạo: ${day.hours.filter(h => h.hoangDao).slice(0, 3).map(h => `${CHI[h.chi]} ${h.range}`).join(', ')}.`);
    if (chu.thapThan === 'Chính Quan' || chu.thapThan === 'Thiên Ấn') T('Rà soát văn bản, đối chiếu quy định – ngày thuận tư duy pháp lý, quy trình.');
    if (chu.thapThan === 'Thực Thần' || chu.thapThan === 'Thương Quan') T('Viết, soạn thảo hoặc lên ý tưởng – trí sáng tạo đang tốt.');
    if (chu.thapThan === 'Chính Tài' || chu.thapThan === 'Thiên Tài') T('Rà soát thu chi gia đình, cập nhật kế hoạch tài chính tháng.');
    T(`Xuất hành/gặp gỡ quan trọng nên đi về hướng Hỷ Thần ${day.hyThan} hoặc Tài Thần ${day.taiThan}.`);
    T(fam >= 65 ? 'Tổ chức bữa tối cả nhà, mỗi người kể một chuyện vui trong ngày.' : 'Dành 15 phút trò chuyện riêng với vợ, lắng nghe nhiều hơn nói.');
    kids.forEach(k => {
      const n = firstName(k.m);
      if (has(k, 'xung')) T(`Con ${n}: giảm yêu cầu, cho con ngủ sớm, quan sát sức khỏe.`);
      else if (k.score >= 70) T(`Con ${n}: ngày tốt để khen ngợi, giao một nhiệm vụ nhỏ có trách nhiệm.`);
    });
    if (kids.length && !kids.some(k => has(k, 'xung'))) T('Đọc sách hoặc chơi cùng các con 20 phút trước giờ ngủ.');
    if (wx && wx.khi.some(k => k.k === 'thap')) T('Bật hút ẩm/thông gió phòng ngủ và tủ quần áo vào giờ khô ráo nhất.');
    if (wx && wx.khi.some(k => k.k === 'hoa')) T('Uống đủ 2 lít nước; kéo rèm hướng Tây buổi chiều.');
    if (wx && wx.khi.some(k => k.k === 'han' || k.k === 'mualanh')) T('Giữ ấm cho các con, bật đèn ánh sáng vàng ấm buổi tối.');
    T(['Mộc', 'Hỏa'].includes(dh) ? 'Vận động nhẹ buổi sáng sớm (giờ Mão) để đón dương khí.' : 'Đi bộ 20 phút sau bữa tối để điều hòa khí huyết.');

    // 6. Việc cần tránh
    const avoid = [];
    if (day.kien.q < 0) avoid.push(`Trực ${day.kien.name}: ${day.kien.t.split('.').slice(1).join('.').trim() || 'kỵ khởi sự lớn.'}`);
    day.badStars.forEach(b => avoid.push(`${b.n}: ${b.t}`));
    day.warnings.filter(w => w.lv === 'high').forEach(w => avoid.push(w.t));
    if (has(chu, 'xung')) avoid.push(`Chủ hộ tuổi ${CHI[chu.m.yearChi]} xung ngày ${CHI[day.day.chi]}: không ký kết quan trọng, không tranh luận căng thẳng.`);
    if (scored[1] && has(vo, 'xung')) avoid.push(`Vợ tuổi ${CHI[vo.m.yearChi]} xung ngày: tránh góp ý nặng lời, tránh bàn chuyện tiền bạc lớn.`);
    if (ld === 'Xích Khẩu') avoid.push('Xích Khẩu: tránh tranh cãi, bình luận trên mạng xã hội, nói chuyện điện thoại khi đang bực.');
    if (ld === 'Không Vong') avoid.push('Không Vong: tránh chuyển tiền lớn, đầu tư, cho vay.');
    const badHours = day.hours.filter(h => !h.hoangDao && (chiXung(h.chi, chu.m.yearChi) || (scored[1] && chiXung(h.chi, vo.m.yearChi))));
    if (badHours.length) avoid.push(`Giờ xấu xung tuổi vợ chồng: ${badHours.map(h => `${CHI[h.chi]} (${h.range})`).join(', ')} – không khởi sự việc quan trọng.`);
    avoid.push(`Bành Tổ: ${day.banhTo[0]}; ${day.banhTo[1]}.`);
    if (wx) wx.khi.filter(k => k.lv === 'high').forEach(k => avoid.push(`${k.n}: ${k.t}`));

    return { scored, family: fam, mind, energy, mode, bright, dark, todo, avoid };
  }

  // Điểm nhanh cho lịch tháng (không thời tiết)
  function quickScore(dd, mm, yy, mem) {
    const day = L.analyzeDay(dd, mm, yy);
    return { day, score: scoreMember(day, mem, null).score };
  }

  /* ---------------- MODULE C: MAI HOA DỊCH SỐ ---------------- */
  const n8 = n => { const r = mod(n, 8); return r === 0 ? 8 : r; };
  const n6 = n => { const r = mod(n, 6); return r === 0 ? 6 : r; };
  function hexFromLines(lines) {
    const lower = D.linesToQuai(lines.slice(0, 3)), upper = D.linesToQuai(lines.slice(3, 6));
    const h = D.HEX[upper + '-' + lower];
    return { upper, lower, lines: lines.slice(), no: h[0], name: h[1], text: h[2] };
  }
  const ST_STATE = ['Vượng', 'Tướng', 'Hưu', 'Tù', 'Tử'];
  function seasonState(hanh, monthChi) {
    const mh = CHI_HANH[monthChi];
    if (mh === hanh) return 'Vượng';
    if (sinh(mh, hanh)) return 'Tướng';
    if (sinh(hanh, mh)) return 'Hưu';
    if (khac(hanh, mh)) return 'Tù';
    return 'Tử';
  }
  function theDungRel(the, dung) {
    const a = D.QUAI[the].hanh, b = D.QUAI[dung].hanh;
    if (a === b) return { k: 'hoa', n: 'Thể – Dụng tỷ hòa', lv: 1, t: 'Hai bên đồng khí, việc thuận lợi, dễ được hỗ trợ ngang hàng.' };
    if (sinh(b, a)) return { k: 'dungSinhThe', n: 'Dụng sinh Thể', lv: 2, t: 'Ngoại cảnh hỗ trợ bản thân – đại cát, có lợi, việc dễ thành.' };
    if (khac(a, b)) return { k: 'theKhacDung', n: 'Thể khắc Dụng', lv: 1, t: 'Mình chế ngự được hoàn cảnh – cát, nhưng phải chủ động bỏ công sức.' };
    if (sinh(a, b)) return { k: 'theSinhDung', n: 'Thể sinh Dụng', lv: -1, t: 'Mình phải hao tâm sức cho việc – có tiêu hao, cần cân nhắc chi phí – lợi ích.' };
    return { k: 'dungKhacThe', n: 'Dụng khắc Thể', lv: -2, t: 'Hoàn cảnh gây áp lực lên mình – bất lợi, nên hoãn, phòng thủ hoặc tìm cách khác.' };
  }
  function buildCast(lines, moving, meta, monthChi) {
    const main = hexFromLines(lines);
    const ho = hexFromLines([lines[1], lines[2], lines[3], lines[2], lines[3], lines[4]]);
    const changed = lines.map((v, i) => moving.includes(i + 1) ? 1 - v : v);
    const bien = hexFromLines(changed);
    // Thể/Dụng: quẻ đơn chứa hào động là Dụng
    const lowMov = moving.filter(m => m <= 3).length, upMov = moving.filter(m => m > 3).length;
    let theIsUpper;
    if (lowMov && !upMov) theIsUpper = true;
    else if (upMov && !lowMov) theIsUpper = false;
    else theIsUpper = upMov > lowMov ? false : true; // không động hoặc cả hai: lấy quẻ ít động làm Thể
    const the = theIsUpper ? main.upper : main.lower;
    const dung = theIsUpper ? main.lower : main.upper;
    const rel = theDungRel(the, dung);
    const hoRel = [ho.upper, ho.lower].map(q => theDungRel(the, q));
    const bienDung = theIsUpper ? bien.lower : bien.upper;
    const bienRel = theDungRel(the, bienDung);
    const theState = seasonState(D.QUAI[the].hanh, monthChi);
    let score = rel.lv * 2 + bienRel.lv * 1.5 + hoRel.reduce((a, r) => a + r.lv * 0.5, 0) + ({ 'Vượng': 2, 'Tướng': 1, 'Hưu': 0, 'Tù': -1, 'Tử': -2 })[theState];
    const verdict = score >= 4 ? 'Thuận lợi rõ rệt' : score >= 1.5 ? 'Khá thuận, cần chủ động' : score > -1.5 ? 'Trung bình, tùy cách hành xử' : score > -4 ? 'Nhiều trở ngại, nên thận trọng' : 'Bất lợi, nên tạm hoãn';
    const advice = [];
    if (rel.k === 'dungSinhThe') advice.push('Tận dụng sự hỗ trợ đang có: chủ động đề xuất, kết nối người liên quan.');
    if (rel.k === 'theKhacDung') advice.push('Bạn nắm thế chủ động, nhưng kết quả tỷ lệ thuận với công sức – lập kế hoạch cụ thể từng bước.');
    if (rel.k === 'hoa') advice.push('Tìm đồng minh cùng chí hướng; phối hợp ngang hàng sẽ hiệu quả hơn làm một mình.');
    if (rel.k === 'theSinhDung') advice.push('Đặt giới hạn nguồn lực (thời gian, tiền bạc) trước khi dấn thân; tránh cho đi quá mức.');
    if (rel.k === 'dungKhacThe') advice.push('Chưa nên đối đầu trực diện; thu thập thêm thông tin, chọn thời điểm khác hoặc thay đổi cách tiếp cận.');
    if (['Tù', 'Tử'].includes(theState)) advice.push(`Quẻ Thể (${D.QUAI[the].name} – ${HANH[D.QUAI[the].hanh]}) đang ${theState} theo mùa: nội lực chưa đủ mạnh, nên bồi dưỡng chuẩn bị thêm.`);
    if (['Vượng', 'Tướng'].includes(theState)) advice.push(`Quẻ Thể đang ${theState} theo mùa: thời điểm nội lực tốt để hành động.`);
    advice.push(`Diễn tiến (Hổ quái ${ho.name}): ${ho.text}`);
    advice.push(`Kết cục (Biến quái ${bien.name}): ${bien.text}`);
    advice.push('Quẻ là công cụ soi chiếu đa chiều để tự vấn; quyết định cuối cùng nên dựa trên dữ kiện thực tế và lý trí.');
    return { meta, main, ho, bien, moving, the, dung, theIsUpper, rel, hoRel, bienRel, theState, score: Math.round(score * 10) / 10, verdict, advice };
  }
  function castFromNumbers(up, low, mov, meta, monthChi) {
    const u = n8(up), l = n8(low), m = n6(mov);
    const lines = [...D.QUAI[l].lines, ...D.QUAI[u].lines];
    return buildCast(lines, [m], Object.assign({ up, low, mov, upQ: u, lowQ: l, movLine: m }, meta), monthChi);
  }
  function castRealtime(day, hourChi) {
    const Y = day.year.chi + 1, M = day.lunar.month, Dd = day.lunar.day, H = hourChi + 1;
    const meta = { mode: 'Thời khắc', formula: `Năm ${CHI[day.year.chi]}(${Y}) + Tháng ${M} + Ngày ${Dd} = ${Y + M + Dd} → Thượng quái; + Giờ ${CHI[hourChi]}(${H}) = ${Y + M + Dd + H} → Hạ quái & hào động` };
    return castFromNumbers(Y + M + Dd, Y + M + Dd + H, Y + M + Dd + H, meta, day.tietMonth.chi);
  }
  // coins: mảng 6 giá trị 6/7/8/9 (hào 1→6)
  function castCoins(vals, monthChi, meta) {
    const lines = vals.map(v => (v === 7 || v === 9) ? 1 : 0);
    const moving = vals.map((v, i) => (v === 6 || v === 9) ? i + 1 : 0).filter(Boolean);
    return buildCast(lines, moving, Object.assign({ mode: 'Đồng xu', coins: vals }, meta), monthChi);
  }

  /* ---------------- MODULE D: PHONG THỦY ---------------- */
  function batTrachFor(cung) {
    const map = {}; D.BAT_TRACH[cung].forEach((dirIdx, i) => { map[dirIdx] = D.BAT_TRACH_SAO[i]; });
    return map; // dirIdx → sao
  }
  function fengShui(space, members, day) {
    const facing = D.degToDir8(space.houseDeg), sitting = (facing + 4) % 8;
    const trach = D.DIR_TO_CUNG[sitting];
    const trachTay = D.TAY_TU.includes(trach);
    const desk = D.degToDir8(space.deskDeg);
    const annual = D.annualStar(day.tietYear), monthly = D.monthlyStar(day.tietYear, day.tietMonth.chi);
    const aStars = D.flyStars(annual), mStars = D.flyStars(monthly);
    const per = members.map(m => {
      const bt = batTrachFor(m.cung);
      return { m, bt, door: bt[facing], desk: bt[desk], bedroom: bt[space.bedroomDir], bedHead: bt[space.bedHeadDir], match: D.TAY_TU.includes(m.cung) === trachTay };
    });
    const palaceNotes = [];
    const describe = (pos, label) => {
      const a = aStars[pos], mo = mStars[pos];
      const notes = [];
      if (a === 5 || mo === 5) notes.push({ lv: 'high', t: `Ngũ Hoàng ${a === 5 ? 'lưu niên' : 'lưu nguyệt'} tại ${label}: không động thổ, khoan đục; đặt chuông gió kim loại 6 ống hoặc hồ lô đồng.` });
      if (a === 2 || mo === 2) notes.push({ lv: a === 2 && mo === 2 ? 'high' : 'mid', t: `Nhị Hắc ${a === 2 ? 'lưu niên' : 'lưu nguyệt'} tại ${label}: chú ý sức khỏe, đặt vật đồng; hạn chế nến/đèn đỏ.` });
      if ((a === 2 && mo === 5) || (a === 5 && mo === 2)) notes.push({ lv: 'high', t: `Nhị – Ngũ giao hội tại ${label}: tháng này đặc biệt cần yên tĩnh, giảm thời gian lưu lại.` });
      if (a === 3 || mo === 3) notes.push({ lv: 'mid', t: `Tam Bích tại ${label}: dễ thị phi; dùng điểm nhấn màu đỏ/đèn ấm, tránh tranh luận tại đây.` });
      if (a === 7 || mo === 7) notes.push({ lv: 'mid', t: `Thất Xích tại ${label}: giữ cửa nẻo cẩn thận, đặt bình nước tĩnh màu lam.` });
      if ([1, 4, 6, 8, 9].includes(a)) notes.push({ lv: 'good', t: `${D.CUU_TINH[a].n} lưu niên tại ${label} (cát): ${D.CUU_TINH[a].fix}` });
      return notes;
    };
    palaceNotes.push({ label: `Cửa chính (cung ${D.DIRS8[facing]})`, pos: facing, notes: describe(facing, 'cửa chính') });
    palaceNotes.push({ label: `Phòng ngủ (cung ${D.DIRS8[space.bedroomDir]})`, pos: space.bedroomDir, notes: describe(space.bedroomDir, 'phòng ngủ') });
    if (space.deskPos != null) palaceNotes.push({ label: `Góc làm việc (cung ${D.DIRS8[space.deskPos]})`, pos: space.deskPos, notes: describe(space.deskPos, 'góc làm việc') });
    palaceNotes.push({ label: 'Trung cung', pos: 'C', notes: describe('C', 'trung cung') });
    return {
      facing, sitting, trach, trachTay, desk, annual, monthly, aStars, mStars, per, palaceNotes,
      son: { house: D.degToSon(space.houseDeg), desk: D.degToSon(space.deskDeg) },
      kv: { house: D.khongVong(space.houseDeg), desk: D.khongVong(space.deskDeg) }
    };
  }
  function adjustActions(fs, wx, day) {
    const A = { light: [], air: [], desk: [], fix: [] };
    // Ánh sáng
    A.light.push('Mở rèm đón ánh sáng tự nhiên buổi sáng, đặc biệt các cung Đông – Đông Nam (Mộc khí sinh trưởng).');
    if (fs.aStars[4] === 9 || fs.aStars[4] === 5) A.light.push(`Chính Nam năm nay có ${D.CUU_TINH[fs.aStars[4]].n}: ${fs.aStars[4] === 5 ? 'không bật đèn đỏ quá sáng, giảm Hỏa sinh Thổ cho Ngũ Hoàng' : 'giữ sáng sủa để kích hoạt vượng khí'}.`);
    const nine = Object.keys(fs.aStars).find(k => fs.aStars[k] === 9);
    A.light.push(`Cửu Tử (vượng khí Vận 9) năm nay ở ${nine === 'C' ? 'trung cung' : D.DIRS8[nine]}: tăng ánh sáng ấm, đèn vàng tại khu vực này.`);
    if (wx && wx.khi.some(k => k.k === 'mualanh' || k.k === 'han')) A.light.push('Trời âm u kéo dài: bật đèn 3000K ấm ở phòng khách và bàn ăn vào chiều tối để bổ dương khí.');
    if (wx && wx.khi.some(k => k.k === 'hoa')) A.light.push('Nắng gắt: kéo rèm phía Tây từ 13h, dùng ánh sáng trung tính 4000K khi làm việc.');
    // Thông gió & độ ẩm
    if (wx) {
      if (wx.khi.some(k => k.k === 'thap')) A.air.push(`Độ ẩm ${wx.humMean ?? '–'}%: đóng cửa khi mưa, bật máy hút ẩm về mức 55–60%; mở cửa đối lưu 15 phút khi tạnh.`);
      if (wx.khi.some(k => k.k === 'hoa')) A.air.push('Nóng oi: thông gió chéo sáng sớm (5–7h) và tối muộn; đặt chậu cây xanh lá to giảm nhiệt bức xạ.');
      if (wx.khi.some(k => k.k === 'han' || k.k === 'mualanh')) A.air.push('Lạnh ẩm: hạn chế mở cửa hướng Bắc; thông gió ngắn vào giữa trưa khi ấm nhất.');
      if (wx.khi.some(k => k.k === 'hoa_binh')) A.air.push('Khí hậu dễ chịu: mở toàn bộ cửa 30 phút buổi sáng để thay khí mới (nạp khí).');
    } else A.air.push('Chưa có dữ liệu thời tiết – mở cửa thông gió 15–30 phút mỗi sáng.');
    A.air.push('Giữ lối vào cửa chính thông thoáng, không chất giày dép, đồ cồng kềnh (khí khẩu).');
    // Bàn làm việc
    const chu = fs.per[0];
    A.desk.push(`Bàn của chủ hộ đang nhìn hướng ${D.DIRS8[fs.desk]} (${fs.son.desk}) – ${chu.desk.n}: ${chu.desk.good ? 'hướng tốt, giữ nguyên.' : 'nên xoay về ' + D.BAT_TRACH[chu.m.cung].slice(0, 2).map(i => D.DIRS8[i]).join(' hoặc ') + '.'}`);
    if (fs.kv.desk) A.desk.push('Hướng bàn: ' + fs.kv.desk);
    A.desk.push('Lưng tựa tường vững (Huyền Vũ), không ngồi quay lưng ra cửa; tầm nhìn phía trước thoáng (Minh Đường).');
    A.desk.push('Bên trái (Thanh Long) đặt đồ cao hơn – đèn, kệ sách; bên phải (Bạch Hổ) để thấp, gọn.');
    A.desk.push(`Ngày hành ${HANH[day.day.napAmHanh]}: ` + ({ 'Mộc': 'đặt một chậu cây nhỏ, dọn giấy tờ tồn đọng.', 'Hỏa': 'giảm vật màu đỏ, thêm cốc nước để điều hòa.', 'Thổ': 'sắp xếp hồ sơ theo nhóm, để trống 1/3 mặt bàn.', 'Kim': 'lau sạch màn hình, bỏ bớt vật kim loại thừa.', 'Thủy': 'thêm ánh sáng đèn bàn ấm, tránh để bàn tối.' })[HANH[day.day.napAmHanh]]);
    // Hóa giải sao
    Object.keys(fs.aStars).forEach(pos => {
      const s = fs.aStars[pos];
      if ([2, 3, 5, 7].includes(s)) A.fix.push(`${pos === 'C' ? 'Trung cung' : D.DIRS8[pos]} – ${D.CUU_TINH[s].n} (lưu niên): ${D.CUU_TINH[s].fix}`);
    });
    const m5 = Object.keys(fs.mStars).find(k => fs.mStars[k] === 5);
    A.fix.push(`Tháng này Ngũ Hoàng lưu nguyệt bay tới ${m5 === 'C' ? 'trung cung' : D.DIRS8[m5]} – hạn chế sửa chữa, khoan đục ở đó.`);
    return A;
  }

  root.Analysis = {
    sinh, khac, hanhRel, chiRelations, chiXung, chiLucHop, chiTamHop, thapThan, THAP_THAN, computeMember,
    weatherForDate, classifyWeather, scoreMember, dailyReport, quickScore,
    castFromNumbers, castRealtime, castCoins, seasonState, batTrachFor, fengShui, adjustActions, WMO
  };
})(typeof window !== 'undefined' ? window : globalThis);
