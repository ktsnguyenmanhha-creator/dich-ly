/* =====================================================================
 * MODULE A — LỊCH PHÁP & CAN CHI (Core Engine)
 * Âm lịch Việt Nam theo thuật toán thiên văn của Hồ Ngọc Đức
 * (tính trăng mới & kinh độ mặt trời, múi giờ UTC+7), không dùng bảng tra.
 * ===================================================================== */
(function (root) {
  'use strict';
  const PI = Math.PI;
  const INT = Math.floor;
  const TZ = 7;

  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const CON_GIAP = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];
  // Ngũ hành theo vòng tương sinh: Mộc→Hỏa→Thổ→Kim→Thủy→Mộc
  const HANH = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];
  const CAN_HANH = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  const CHI_HANH = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

  const NAP_AM = ['Hải Trung Kim', 'Lư Trung Hỏa', 'Đại Lâm Mộc', 'Lộ Bàng Thổ', 'Kiếm Phong Kim',
    'Sơn Đầu Hỏa', 'Giản Hạ Thủy', 'Thành Đầu Thổ', 'Bạch Lạp Kim', 'Dương Liễu Mộc',
    'Tuyền Trung Thủy', 'Ốc Thượng Thổ', 'Tích Lịch Hỏa', 'Tùng Bách Mộc', 'Trường Lưu Thủy',
    'Sa Trung Kim', 'Sơn Hạ Hỏa', 'Bình Địa Mộc', 'Bích Thượng Thổ', 'Kim Bạch Kim',
    'Phú Đăng Hỏa', 'Thiên Hà Thủy', 'Đại Trạch Thổ', 'Thoa Xuyến Kim', 'Tang Đố Mộc',
    'Đại Khê Thủy', 'Sa Trung Thổ', 'Thiên Thượng Hỏa', 'Thạch Lựu Mộc', 'Đại Hải Thủy'];

  // 24 tiết khí, chỉ số 0 = Xuân phân (kinh độ mặt trời 0°), mỗi tiết 15°
  const TIET_KHI = ['Xuân phân', 'Thanh minh', 'Cốc vũ', 'Lập hạ', 'Tiểu mãn', 'Mang chủng',
    'Hạ chí', 'Tiểu thử', 'Đại thử', 'Lập thu', 'Xử thử', 'Bạch lộ',
    'Thu phân', 'Hàn lộ', 'Sương giáng', 'Lập đông', 'Tiểu tuyết', 'Đại tuyết',
    'Đông chí', 'Tiểu hàn', 'Đại hàn', 'Lập xuân', 'Vũ thủy', 'Kinh trập'];

  const KIEN_TRU = ['Kiến', 'Trừ', 'Mãn', 'Bình', 'Định', 'Chấp', 'Phá', 'Nguy', 'Thành', 'Thu', 'Khai', 'Bế'];
  const KIEN_TRU_INFO = {
    'Kiến': { q: 0, t: 'Khởi đầu, dựng việc; hợp xuất hành, nhậm chức. Kỵ động thổ, đào giếng.' },
    'Trừ': { q: 1, t: 'Trừ bỏ cái cũ; hợp dọn dẹp, chữa bệnh, cắt bỏ thói quen xấu. Kỵ cưới hỏi, đi xa.' },
    'Mãn': { q: 0, t: 'Đầy đủ; hợp cầu tài, khai trương nhỏ, mua sắm. Kỵ kiện tụng, nhậm chức.' },
    'Bình': { q: 0, t: 'Bình ổn; hợp sửa sang, làm việc thường nhật. Kỵ việc lớn cần đột phá.' },
    'Định': { q: 1, t: 'Ổn định; hợp ký kết, cưới hỏi, nhận người, lập kế hoạch dài hạn. Kỵ kiện tụng, đi xa.' },
    'Chấp': { q: 1, t: 'Nắm giữ; hợp tu tạo, trồng trọt, thu hồi nợ, củng cố. Kỵ dời nhà, xuất vốn lớn.' },
    'Phá': { q: -1, t: 'Phá vỡ (Nguyệt phá); chỉ hợp phá dỡ, chữa bệnh. Kỵ khởi sự, ký kết, cưới hỏi.' },
    'Nguy': { q: 1, t: 'Thận trọng thì yên; hợp cúng lễ, việc nhỏ. Kỵ leo cao, mạo hiểm, đi thuyền.' },
    'Thành': { q: 1, t: 'Thành tựu; hợp khai trương, ký kết, nhập học, cưới hỏi. Kỵ kiện tụng.' },
    'Thu': { q: 0, t: 'Thu hoạch; hợp thu nợ, nhập kho, tổng kết. Kỵ an táng, khởi công mới.' },
    'Khai': { q: 1, t: 'Khai thông; hợp khai trương, làm nhà, nhập học, cầu tài. Kỵ an táng, động thổ huyệt.' },
    'Bế': { q: -1, t: 'Bế tắc; hợp đắp đê, lấp hố, nghỉ ngơi. Kỵ khai trương, chữa mắt, việc cần thông suốt.' }
  };

  // Nhị thập bát tú
  const NHI_THAP_BAT_TU = [
    ['Giác', 'Mộc Giao', 1], ['Cang', 'Kim Long', -1], ['Đê', 'Thổ Lạc', -1], ['Phòng', 'Nhật Thố', 1],
    ['Tâm', 'Nguyệt Hồ', -1], ['Vĩ', 'Hỏa Hổ', 1], ['Cơ', 'Thủy Báo', 1], ['Đẩu', 'Mộc Giải', 1],
    ['Ngưu', 'Kim Ngưu', -1], ['Nữ', 'Thổ Bức', -1], ['Hư', 'Nhật Thử', -1], ['Nguy', 'Nguyệt Yến', -1],
    ['Thất', 'Hỏa Trư', 1], ['Bích', 'Thủy Du', 1], ['Khuê', 'Mộc Lang', -1], ['Lâu', 'Kim Cẩu', 1],
    ['Vị', 'Thổ Trĩ', 1], ['Mão', 'Nhật Kê', -1], ['Tất', 'Nguyệt Ô', 1], ['Chủy', 'Hỏa Hầu', -1],
    ['Sâm', 'Thủy Viên', 1], ['Tỉnh', 'Mộc Hãn', 1], ['Quỷ', 'Kim Dương', -1], ['Liễu', 'Thổ Chướng', -1],
    ['Tinh', 'Nhật Mã', -1], ['Trương', 'Nguyệt Lộc', 1], ['Dực', 'Hỏa Xà', -1], ['Chẩn', 'Thủy Dẫn', 1]
  ];

  // 12 thần trực nhật (Hoàng đạo/Hắc đạo)
  const THAN_TRUC = [
    ['Thanh Long', true], ['Minh Đường', true], ['Thiên Hình', false], ['Chu Tước', false],
    ['Kim Quỹ', true], ['Kim Đường (Bảo Quang)', true], ['Bạch Hổ', false], ['Ngọc Đường', true],
    ['Thiên Lao', false], ['Huyền Vũ', false], ['Tư Mệnh', true], ['Câu Trận', false]
  ];
  // Vị trí khởi Thanh Long theo chi tháng (hoặc chi ngày khi tính giờ)
  // Dần/Thân→Tý, Mão/Dậu→Dần, Thìn/Tuất→Thìn, Tỵ/Hợi→Ngọ, Ngọ/Tý→Thân, Mùi/Sửu→Tuất
  function thanhLongStart(chi) { return [8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6][chi]; }

  const LUC_DIEU = [
    ['Đại An', 1, 'Mọi việc yên ổn, cầu tài, xuất hành thuận.'],
    ['Lưu Niên', -1, 'Việc dễ dây dưa, chậm trễ; nên kiên nhẫn, tránh hứa hẹn gấp.'],
    ['Tốc Hỷ', 1, 'Tin vui đến nhanh, nên làm sớm trong ngày.'],
    ['Xích Khẩu', -1, 'Dễ khẩu thiệt, hiểu lầm; giữ lời nói mềm mỏng.'],
    ['Tiểu Cát', 1, 'Có quý nhân, việc nhỏ thuận lợi.'],
    ['Không Vong', -1, 'Dễ hụt hẫng, mất mát; tránh quyết định tài chính lớn.']
  ];

  const BANH_TO_CAN = ['Giáp bất khai thương – không nên mở kho, xuất tiền lớn',
    'Ất bất tài thực – không nên gieo trồng', 'Bính bất tu táo – không nên sửa bếp',
    'Đinh bất thế đầu – không nên cắt tóc', 'Mậu bất thụ điền – không nên nhận đất ruộng',
    'Kỷ bất phá khoán – không nên hủy giao kèo', 'Canh bất kinh lạc – không nên dệt cửi, quay tơ',
    'Tân bất hợp tương – không nên trộn tương, ủ đồ', 'Nhâm bất ương thủy – không nên tháo nước',
    'Quý bất từ tụng – không nên kiện tụng'];
  const BANH_TO_CHI = ['Tý bất vấn bốc – không nên xem bói', 'Sửu bất quan đái – không nên nhậm chức, đội mũ',
    'Dần bất tế tự – không nên cúng tế', 'Mão bất xuyên tỉnh – không nên đào giếng',
    'Thìn bất khốc khấp – tránh khóc lóc, việc tang', 'Tỵ bất viễn hành – không nên đi xa',
    'Ngọ bất thiêm cái – không nên lợp mái', 'Mùi bất phục dược – hạn chế uống thuốc mới',
    'Thân bất an sàng – không nên kê giường', 'Dậu bất hội khách – hạn chế tiếp khách',
    'Tuất bất cật khuyển – không ăn thịt chó', 'Hợi bất giá thú – không nên cưới hỏi'];

  // Hỷ Thần & Tài Thần theo can ngày (bản lịch vạn niên Việt Nam phổ biến)
  const HY_THAN = ['Đông Bắc', 'Tây Bắc', 'Tây Nam', 'Chính Nam', 'Đông Nam', 'Đông Bắc', 'Tây Bắc', 'Tây Nam', 'Chính Nam', 'Đông Nam'];
  const TAI_THAN = ['Đông Nam', 'Đông Nam', 'Chính Đông', 'Chính Đông', 'Chính Bắc', 'Chính Nam', 'Tây Nam', 'Tây Nam', 'Chính Tây', 'Tây Bắc'];

  const GIO_KHUNG = ['23h–1h', '1h–3h', '3h–5h', '5h–7h', '7h–9h', '9h–11h', '11h–13h', '13h–15h', '15h–17h', '17h–19h', '19h–21h', '21h–23h'];

  /* ---------------- Thiên văn (Hồ Ngọc Đức) ---------------- */
  function jdFromDate(dd, mm, yy) {
    const a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return jd;
  }
  function jdToDate(jd) {
    let a, b, c;
    if (jd > 2299160) { a = jd + 32044; b = INT((4 * a + 3) / 146097); c = a - INT((b * 146097) / 4); }
    else { b = 0; c = jd + 32082; }
    const d = INT((4 * c + 3) / 1461), e = c - INT((1461 * d) / 4), m = INT((5 * e + 2) / 153);
    return [e - INT((153 * m + 2) / 5) + 1, m + 3 - 12 * INT(m / 10), b * 100 + d - 4800 + INT(m / 10)];
  }
  function newMoon(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    const deltat = T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - deltat;
  }
  // Kinh độ mặt trời (radian) tại thời điểm jdn (ngày Julius, giờ UT)
  function sunLongitudeRad(jdn) {
    const T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    L = L - PI * 2 * INT(L / (PI * 2));
    return L;
  }
  function sunLongitudeDeg(jdn) { return sunLongitudeRad(jdn) * 180 / PI; }
  function getSunLongitudeSector(dayNumber, tz) { return INT(sunLongitudeRad(dayNumber - 0.5 - tz / 24) / PI * 6); }
  function getNewMoonDay(k, tz) { return INT(newMoon(k) + 0.5 + tz / 24); }
  function getLunarMonth11(yy, tz) {
    const off = jdFromDate(31, 12, yy) - 2415021;
    const k = INT(off / 29.530588853);
    let nm = getNewMoonDay(k, tz);
    if (getSunLongitudeSector(nm, tz) >= 9) nm = getNewMoonDay(k - 1, tz);
    return nm;
  }
  function getLeapMonthOffset(a11, tz) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last, i = 1, arc = getSunLongitudeSector(getNewMoonDay(k + i, tz), tz);
    do { last = arc; i++; arc = getSunLongitudeSector(getNewMoonDay(k + i, tz), tz); } while (arc !== last && i < 14);
    return i - 1;
  }
  function solar2lunar(dd, mm, yy, tz = TZ) {
    const dayNumber = jdFromDate(dd, mm, yy);
    const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
    let monthStart = getNewMoonDay(k + 1, tz);
    if (monthStart > dayNumber) monthStart = getNewMoonDay(k, tz);
    let a11 = getLunarMonth11(yy, tz), b11 = a11, lunarYear;
    if (a11 >= monthStart) { lunarYear = yy; a11 = getLunarMonth11(yy - 1, tz); }
    else { lunarYear = yy + 1; b11 = getLunarMonth11(yy + 1, tz); }
    const lunarDay = dayNumber - monthStart + 1;
    const diff = INT((monthStart - a11) / 29);
    let lunarLeap = 0, lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      const leapMonthDiff = getLeapMonthOffset(a11, tz);
      if (diff >= leapMonthDiff) { lunarMonth = diff + 10; if (diff === leapMonthDiff) lunarLeap = 1; }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
    // độ dài tháng âm
    const nextStart = getNewMoonDay(INT((monthStart - 2415021.076998695) / 29.530588853 + 0.5) + 1, tz);
    return { day: lunarDay, month: lunarMonth, year: lunarYear, leap: lunarLeap, monthLength: nextStart - monthStart };
  }
  function lunar2solar(lunarDay, lunarMonth, lunarYear, lunarLeap, tz = TZ) {
    let a11, b11;
    if (lunarMonth < 11) { a11 = getLunarMonth11(lunarYear - 1, tz); b11 = getLunarMonth11(lunarYear, tz); }
    else { a11 = getLunarMonth11(lunarYear, tz); b11 = getLunarMonth11(lunarYear + 1, tz); }
    const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
    let off = lunarMonth - 11;
    if (off < 0) off += 12;
    if (b11 - a11 > 365) {
      const leapOff = getLeapMonthOffset(a11, tz);
      let leapMonth = leapOff - 2;
      if (leapMonth < 0) leapMonth += 12;
      if (lunarLeap && lunarMonth !== leapMonth) return null;
      else if (lunarLeap || off >= leapOff) off += 1;
    }
    const monthStart = getNewMoonDay(k + off, tz);
    const [d, m, y] = jdToDate(monthStart + lunarDay - 1);
    return { day: d, month: m, year: y };
  }

  /* ---------------- Can Chi ---------------- */
  const mod = (n, m) => ((n % m) + m) % m;
  const canChiName = (c, z) => CAN[c] + ' ' + CHI[z];
  // Chỉ số trong vòng 60 Giáp Tý
  const sexagenary = (c, z) => mod(6 * c - 5 * z, 60);
  const napAm = (c, z) => NAP_AM[INT(sexagenary(c, z) / 2)];
  const napAmHanh = (c, z) => {
    const n = napAm(c, z); return HANH.findIndex(h => n.endsWith(h));
  };
  const yearCan = y => mod(y + 6, 10);
  const yearChi = y => mod(y + 8, 12);
  const dayCan = jd => mod(jd + 9, 10);
  const dayChi = jd => mod(jd + 1, 12);
  const hourChiFromHour = h => INT((h + 1) / 2) % 12;
  const hourCan = (dCan, hChi) => mod((dCan % 5) * 2 + hChi, 10);

  /* ---------------- Tiết khí ---------------- */
  // Kinh độ mặt trời tại đầu ngày & cuối ngày (giờ địa phương)
  function dayStartJD(jd, tz = TZ) { return jd - 0.5 - tz / 24; }
  function tietKhiOfDay(jd, tz = TZ) {
    const l0 = sunLongitudeDeg(dayStartJD(jd, tz));
    const l1 = sunLongitudeDeg(dayStartJD(jd + 1, tz));
    const i0 = INT(l0 / 15), i1 = INT(mod(l1, 360) / 15);
    return { current: i1, startsToday: i0 !== i1, longitude: l1 };
  }
  // Thời điểm chính xác (giờ địa phương) bắt đầu tiết thứ idx gần ngày jd
  function findTermMoment(targetDeg, jdApprox, tz = TZ) {
    let lo = jdApprox - 20, hi = jdApprox + 20;
    const f = t => mod(sunLongitudeDeg(t) - targetDeg + 180, 360) - 180;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (f(mid) < 0) lo = mid; else hi = mid; }
    const t = (lo + hi) / 2 + tz / 24 + 0.5; // về JD địa phương
    const jdDay = INT(t);
    const frac = t - jdDay;
    const [d, m, y] = jdToDate(jdDay);
    const mins = Math.round(frac * 1440);
    return { day: d, month: m, year: y, hour: INT(mins / 60) % 24, minute: mins % 60, jd: jdDay };
  }
  function nextTerm(jd, tz = TZ) {
    const l = sunLongitudeDeg(dayStartJD(jd, tz));
    const idx = mod(INT(l / 15) + 1, 24);
    const delta = mod(idx * 15 - l, 360);
    const m = findTermMoment(idx * 15, jd + delta / 0.9856, tz);
    return Object.assign({ index: idx, name: TIET_KHI[idx], daysLeft: m.jd - jd }, m);
  }
  function prevTerm(jd, tz = TZ) {
    const l = sunLongitudeDeg(dayStartJD(jd + 1, tz));
    const idx = INT(mod(l, 360) / 15);
    const delta = mod(l - idx * 15, 360);
    const m = findTermMoment(idx * 15, jd + 1 - delta / 0.9856, tz);
    return Object.assign({ index: idx, name: TIET_KHI[idx] }, m);
  }
  // Chi tháng theo tiết (tháng Dần bắt đầu từ Lập xuân 315°) — dùng cho Kiến Trừ, Bát tự, Phi tinh
  function tietMonthChi(jd, tz = TZ) {
    const l = sunLongitudeDeg(dayStartJD(jd + 1, tz));
    return mod(INT(mod(l - 315, 360) / 30) + 2, 12);
  }
  // Năm theo tiết (đổi năm tại Lập xuân)
  function tietYear(dd, mm, yy, tz = TZ) {
    const jd = jdFromDate(dd, mm, yy);
    const l = sunLongitudeDeg(dayStartJD(jd + 1, tz));
    if (mm <= 2 && l >= 270 && l < 315) return yy - 1;
    return yy;
  }

  /* ---------------- Sao tốt xấu theo ngày ---------------- */
  // Sát chủ (theo tháng âm, chi ngày) & Thọ tử (bản phổ biến, theo chi ngày)
  const SAT_CHU = [5, 0, 7, 3, 8, 10, 11, 1, 6, 9, 2, 4];
  const THO_TU = [10, 4, 11, 5, 0, 6, 1, 7, 2, 8, 3, 9];

  function analyzeDay(dd, mm, yy, hour = 12) {
    const jd = jdFromDate(dd, mm, yy);
    const lunar = solar2lunar(dd, mm, yy);
    const dC = dayCan(jd), dZ = dayChi(jd);
    const yC = yearCan(lunar.year), yZ = yearChi(lunar.year);
    const mC = mod(lunar.year * 12 + lunar.month + 3, 10), mZ = mod(lunar.month + 1, 12);
    const tMZ = tietMonthChi(jd);
    const tY = tietYear(dd, mm, yy);
    // Can tháng theo tiết (ngũ hổ độn): năm Giáp/Kỷ → tháng Dần là Bính Dần
    const tMC = mod((yearCan(tY) % 5) * 2 + 2 + mod(tMZ - 2, 12), 10);
    const hZ = hourChiFromHour(hour), hC = hourCan(dC, hZ);

    const kienIdx = mod(dZ - tMZ, 12);
    const kien = KIEN_TRU[kienIdx];
    const tu = NHI_THAP_BAT_TU[mod(jd + 11, 28)];
    const thanDay = THAN_TRUC[mod(dZ - thanhLongStart(mZ), 12)];
    const lucDieu = LUC_DIEU[mod(lunar.month + lunar.day - 2, 6)];
    const tk = tietKhiOfDay(jd);
    const tkTomorrow = tietKhiOfDay(jd + 1);

    const warnings = [];
    const badStars = [];
    if ([3, 7, 13, 18, 22, 27].includes(lunar.day)) badStars.push({ n: 'Tam Nương', t: 'Kỵ khởi sự lớn, cưới hỏi, xuất hành xa.' });
    if ([5, 14, 23].includes(lunar.day)) badStars.push({ n: 'Nguyệt Kỵ', t: 'Kỵ đi xa, khởi công việc mới.' });
    if (SAT_CHU[lunar.month - 1] === dZ) badStars.push({ n: 'Sát Chủ', t: 'Kỵ làm nhà, ký kết quan trọng, nhận chức.' });
    if (THO_TU[lunar.month - 1] === dZ) badStars.push({ n: 'Thọ Tử', t: 'Trăm việc nên thận trọng, tránh mạo hiểm.' });
    if (lunar.day === 1 || lunar.day === 15) warnings.push({ lv: 'info', t: lunar.day === 1 ? 'Mùng 1 – ngày Sóc, hợp tĩnh tâm, lên kế hoạch tháng.' : 'Rằm – ngày Vọng, khí Âm thịnh, cảm xúc dễ dâng cao.' });

    // Giao tiết / Tứ lập / Tứ tuyệt / Tứ ly
    const TU_LAP = [21, 3, 9, 15], TU_PHAN_CHI = [0, 6, 12, 18];
    if (tk.startsToday) {
      const name = TIET_KHI[tk.current];
      const tm = prevTerm(jd);
      const timeStr = `${String(tm.hour).padStart(2, '0')}:${String(tm.minute).padStart(2, '0')}`;
      if (TU_LAP.includes(tk.current)) warnings.push({ lv: 'high', t: `Ngày Giao tiết TỨ LẬP – ${name} (lúc ${timeStr}). Trường khí chuyển mùa mạnh, nên giữ nhịp nhẹ nhàng, tránh quyết định lớn quanh giờ giao tiết.` });
      else warnings.push({ lv: 'mid', t: `Ngày Giao tiết – ${name} (lúc ${timeStr}). Khí hậu và nhịp sinh học thay đổi, chú ý ngủ đủ, giữ ấm/giải nhiệt hợp lý.` });
    }
    if (tkTomorrow.startsToday) {
      if (TU_LAP.includes(tkTomorrow.current)) warnings.push({ lv: 'high', t: `Ngày TỨ TUYỆT (trước ${TIET_KHI[tkTomorrow.current]}). Khí cũ đã cạn, khí mới chưa sinh – kỵ khởi sự, ký kết, xuất hành xa.` });
      if (TU_PHAN_CHI.includes(tkTomorrow.current)) warnings.push({ lv: 'high', t: `Ngày TỨ LY (trước ${TIET_KHI[tkTomorrow.current]}). Âm Dương phân ly – kỵ khởi sự lớn, nên tĩnh dưỡng.` });
    }

    // Giờ trong ngày
    const startHour = thanhLongStart(dZ);
    const hours = [];
    for (let z = 0; z < 12; z++) {
      const st = THAN_TRUC[mod(z - startHour, 12)];
      hours.push({ chi: z, can: hourCan(dC, z), name: canChiName(hourCan(dC, z), z), range: GIO_KHUNG[z], star: st[0], hoangDao: st[1] });
    }

    const [wd] = [new Date(yy, mm - 1, dd).getDay()];
    return {
      jd, solar: { day: dd, month: mm, year: yy, weekday: wd },
      lunar,
      year: { can: yC, chi: yZ, name: canChiName(yC, yZ), napAm: napAm(yC, yZ), conGiap: CON_GIAP[yZ] },
      month: { can: mC, chi: mZ, name: canChiName(mC, mZ) + (lunar.leap ? ' (nhuận)' : '') },
      tietMonth: { can: tMC, chi: tMZ, name: canChiName(tMC, tMZ) },
      tietYear: tY,
      day: { can: dC, chi: dZ, name: canChiName(dC, dZ), napAm: napAm(dC, dZ), napAmHanh: napAmHanh(dC, dZ), canHanh: CAN_HANH[dC], chiHanh: CHI_HANH[dZ] },
      hour: { can: hC, chi: hZ, name: canChiName(hC, hZ) },
      kien: { name: kien, ...KIEN_TRU_INFO[kien] },
      tu: { name: tu[0], full: tu[0] + ' ' + tu[1], good: tu[2] > 0 },
      thanTruc: { name: thanDay[0], hoangDao: thanDay[1] },
      lucDieu: { name: lucDieu[0], good: lucDieu[1] > 0, t: lucDieu[2] },
      banhTo: [BANH_TO_CAN[dC], BANH_TO_CHI[dZ]],
      hyThan: HY_THAN[dC], taiThan: TAI_THAN[dC],
      tietKhi: { name: TIET_KHI[tk.current], index: tk.current, startsToday: tk.startsToday, longitude: tk.longitude },
      nextTerm: nextTerm(jd + 1),
      badStars, warnings, hours,
      xungTuoi: [CHI[mod(dZ + 6, 12)]],
    };
  }

  root.LichPhap = {
    TZ, CAN, CHI, CON_GIAP, HANH, CAN_HANH, CHI_HANH, NAP_AM, TIET_KHI, KIEN_TRU, KIEN_TRU_INFO, THAN_TRUC, GIO_KHUNG,
    mod, jdFromDate, jdToDate, solar2lunar, lunar2solar, sunLongitudeDeg, dayStartJD,
    canChiName, sexagenary, napAm, napAmHanh, yearCan, yearChi, dayCan, dayChi, hourCan, hourChiFromHour,
    tietMonthChi, tietYear, tietKhiOfDay, nextTerm, prevTerm, analyzeDay
  };
})(typeof window !== 'undefined' ? window : globalThis);
