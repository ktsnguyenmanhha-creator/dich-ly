/* =====================================================================
 * KHO TRI THỨC: Bát quái, 64 quẻ, Bát Trạch, Cửu tinh Huyền Không
 * ===================================================================== */
(function (root) {
  'use strict';

  // Bát quái theo số Tiên thiên (1..8). lines: hào 1→3 (dưới→trên), 1 = Dương, 0 = Âm
  const QUAI = {
    1: { name: 'Càn', sym: '☰', tuong: 'Thiên', hanh: 3, lines: [1, 1, 1], dir: 'Tây Bắc', y: 'cương kiện, lãnh đạo, người cha' },
    2: { name: 'Đoài', sym: '☱', tuong: 'Trạch', hanh: 3, lines: [1, 1, 0], dir: 'Chính Tây', y: 'vui vẻ, giao tiếp, lời nói' },
    3: { name: 'Ly', sym: '☲', tuong: 'Hỏa', hanh: 1, lines: [1, 0, 1], dir: 'Chính Nam', y: 'sáng suốt, văn minh, danh tiếng' },
    4: { name: 'Chấn', sym: '☳', tuong: 'Lôi', hanh: 0, lines: [1, 0, 0], dir: 'Chính Đông', y: 'chấn động, khởi phát, hành động' },
    5: { name: 'Tốn', sym: '☴', tuong: 'Phong', hanh: 0, lines: [0, 1, 1], dir: 'Đông Nam', y: 'thâm nhập, mềm dẻo, lan tỏa' },
    6: { name: 'Khảm', sym: '☵', tuong: 'Thủy', hanh: 4, lines: [0, 1, 0], dir: 'Chính Bắc', y: 'hiểm trở, trí tuệ, chiều sâu' },
    7: { name: 'Cấn', sym: '☶', tuong: 'Sơn', hanh: 2, lines: [0, 0, 1], dir: 'Đông Bắc', y: 'dừng lại, tích lũy, vững chãi' },
    8: { name: 'Khôn', sym: '☷', tuong: 'Địa', hanh: 2, lines: [0, 0, 0], dir: 'Tây Nam', y: 'nhu thuận, bao dung, người mẹ' }
  };
  const linesToQuai = l => Number(Object.keys(QUAI).find(k => QUAI[k].lines.join('') === l.join('')));

  // 64 quẻ: [thượng][hạ] theo số Tiên thiên → [số thứ tự Văn Vương, tên, ý chính]
  const HEX = {
    '1-1': [1, 'Thuần Càn', 'Trời chuyển vận không ngừng. Sức mạnh dồi dào nhưng cần tự cường bền bỉ, tránh kiêu mãn.'],
    '1-2': [10, 'Thiên Trạch Lý', 'Đi trên đuôi hổ. Hành xử đúng lễ, cẩn trọng từng bước thì qua được chỗ nguy.'],
    '1-3': [13, 'Thiên Hỏa Đồng Nhân', 'Đồng lòng với người. Hợp tác cởi mở, công tâm thì việc lớn thành.'],
    '1-4': [25, 'Thiên Lôi Vô Vọng', 'Không càn bậy. Làm đúng bổn phận, chân thành; mưu tính quá đà sẽ hỏng.'],
    '1-5': [44, 'Thiên Phong Cấu', 'Gặp gỡ bất ngờ. Cảnh giác với yếu tố nhỏ len vào làm lệch đại cục.'],
    '1-6': [6, 'Thiên Thủy Tụng', 'Tranh tụng. Nên hòa giải giữa chừng, theo đuổi đến cùng thì bất lợi.'],
    '1-7': [33, 'Thiên Sơn Độn', 'Lui ẩn. Biết rút lui đúng lúc để bảo toàn lực lượng là khôn ngoan.'],
    '1-8': [12, 'Thiên Địa Bĩ', 'Bế tắc, trên dưới không thông. Giữ mình, tiết chế, chờ thời chuyển.'],
    '2-1': [43, 'Trạch Thiên Quải', 'Quyết đoán. Dứt khoát loại bỏ cái sai nhưng cần minh bạch, không nóng vội.'],
    '2-2': [58, 'Thuần Đoài', 'Vui vẻ, hòa duyệt. Giao tiếp chân thành đem lại thuận lợi; tránh nói quá lời.'],
    '2-3': [49, 'Trạch Hỏa Cách', 'Cải cách, đổi mới. Thời điểm chín muồi thì thay đổi, được lòng người.'],
    '2-4': [17, 'Trạch Lôi Tùy', 'Theo thời. Linh hoạt thuận theo hoàn cảnh và người đúng đắn thì hanh thông.'],
    '2-5': [28, 'Trạch Phong Đại Quá', 'Quá tải, cột kèo cong. Cần giảm bớt gánh nặng, tìm điểm tựa.'],
    '2-6': [47, 'Trạch Thủy Khốn', 'Khốn khó. Giữ vững ý chí, ít lời nhiều việc, khó khăn sẽ qua.'],
    '2-7': [31, 'Trạch Sơn Hàm', 'Cảm ứng. Rung động chân thành, khiêm tốn tiếp nhận thì quan hệ tốt đẹp.'],
    '2-8': [45, 'Trạch Địa Tụy', 'Hội tụ. Thời tập hợp nhân lực, nguồn lực; cần đề phòng bất trắc.'],
    '3-1': [14, 'Hỏa Thiên Đại Hữu', 'Có lớn, sung túc. Thịnh vượng sáng sủa; giữ khiêm cung để lâu bền.'],
    '3-2': [38, 'Hỏa Trạch Khuê', 'Chia lìa, khác biệt. Việc nhỏ vẫn được; tìm điểm chung trong bất đồng.'],
    '3-3': [30, 'Thuần Ly', 'Sáng rực, nương tựa. Bám vào điều đúng đắn, giữ tâm sáng thì cát.'],
    '3-4': [21, 'Hỏa Lôi Phệ Hạp', 'Cắn hợp, trừ chướng ngại. Xử lý dứt điểm vướng mắc, phân minh rõ ràng.'],
    '3-5': [50, 'Hỏa Phong Đỉnh', 'Cái vạc, ổn định & đổi mới. Tạo dựng nền tảng mới, trọng dụng người tài.'],
    '3-6': [64, 'Hỏa Thủy Vị Tế', 'Chưa xong. Sắp thành nhưng còn dang dở; thận trọng ở bước cuối.'],
    '3-7': [56, 'Hỏa Sơn Lữ', 'Lữ khách. Hoàn cảnh tạm bợ, khiêm nhường giữ mình, việc nhỏ được.'],
    '3-8': [35, 'Hỏa Địa Tấn', 'Tiến lên. Mặt trời mọc trên đất, được trọng dụng, thăng tiến.'],
    '4-1': [34, 'Lôi Thiên Đại Tráng', 'Mạnh mẽ lớn. Sức mạnh đang lên nhưng phải hợp lẽ phải, tránh cậy sức.'],
    '4-2': [54, 'Lôi Trạch Quy Muội', 'Gả em gái. Vị trí chưa chính, cần biết phận, tránh vội vàng.'],
    '4-3': [55, 'Lôi Hỏa Phong', 'Thịnh lớn. Đỉnh cao rực rỡ; lo xa cho lúc suy, không sầu muộn.'],
    '4-4': [51, 'Thuần Chấn', 'Sấm động. Biến cố gây giật mình nhưng là bài học; giữ bình tĩnh sẽ cười nói.'],
    '4-5': [32, 'Lôi Phong Hằng', 'Bền lâu. Kiên trì đường đúng, giữ nề nếp ổn định thì cát.'],
    '4-6': [40, 'Lôi Thủy Giải', 'Giải tỏa. Khó khăn được tháo gỡ; nên khoan dung, giải quyết sớm.'],
    '4-7': [62, 'Lôi Sơn Tiểu Quá', 'Hơi quá. Việc nhỏ được, việc lớn không; nên hạ thấp, khiêm tốn.'],
    '4-8': [16, 'Lôi Địa Dự', 'Vui vẻ, chuẩn bị. Thuận lòng người, hợp lập kế hoạch, động viên tập thể.'],
    '5-1': [9, 'Phong Thiên Tiểu Súc', 'Chứa nhỏ. Mây dày chưa mưa; tích lũy dần, chưa đến lúc làm lớn.'],
    '5-2': [61, 'Phong Trạch Trung Phu', 'Thành tín. Lòng tin chân thật cảm hóa được người, vượt được hiểm.'],
    '5-3': [37, 'Phong Hỏa Gia Nhân', 'Người nhà. Chỉnh đốn gia đạo, mỗi người đúng vai thì nhà yên.'],
    '5-4': [42, 'Phong Lôi Ích', 'Tăng ích. Bớt trên thêm dưới, thời cơ tốt để tiến hành việc có lợi.'],
    '5-5': [57, 'Thuần Tốn', 'Thuận nhập. Mềm mỏng, kiên nhẫn thấm dần; nên theo người hiểu biết.'],
    '5-6': [59, 'Phong Thủy Hoán', 'Tan rã, hóa giải. Gió thổi tan băng; xóa bỏ ngăn cách, đoàn kết lại.'],
    '5-7': [53, 'Phong Sơn Tiệm', 'Tiến dần. Từng bước vững chắc như cây trên núi, không đốt cháy giai đoạn.'],
    '5-8': [20, 'Phong Địa Quán', 'Quan sát. Đứng cao nhìn rộng, tự xét mình trước khi hành động.'],
    '6-1': [5, 'Thủy Thiên Nhu', 'Chờ đợi. Mây trên trời, mưa sẽ đến; kiên nhẫn chuẩn bị, giữ thành tín.'],
    '6-2': [60, 'Thủy Trạch Tiết', 'Tiết chế. Có chừng mực thì hanh thông; tiết chế quá khắt khe cũng hỏng.'],
    '6-3': [63, 'Thủy Hỏa Ký Tế', 'Đã xong. Việc đã thành, đầu cát cuối loạn; phải phòng ngừa từ sớm.'],
    '6-4': [3, 'Thủy Lôi Truân', 'Gian nan buổi đầu. Khởi sự khó khăn, cần người giúp, không vội cầu thành.'],
    '6-5': [48, 'Thủy Phong Tỉnh', 'Cái giếng. Nguồn lực bền vững nuôi người; chăm chút nền tảng, tu dưỡng.'],
    '6-6': [29, 'Thuần Khảm', 'Hiểm trùng trùng. Giữ lòng tin, hành động thận trọng như nước chảy qua khe.'],
    '6-7': [39, 'Thủy Sơn Kiển', 'Trở ngại. Gặp khó nên dừng lại tự xét, tìm người hiền giúp đỡ.'],
    '6-8': [8, 'Thủy Địa Tỷ', 'Gần gũi, liên kết. Thân thiện, hợp quần; ai đến muộn sẽ lỡ.'],
    '7-1': [26, 'Sơn Thiên Đại Súc', 'Tích lớn. Bồi dưỡng tài đức, học hỏi; thời cơ lớn đang được tích trữ.'],
    '7-2': [41, 'Sơn Trạch Tổn', 'Giảm bớt. Bớt cái thừa để bồi cái gốc; tổn mà có ích nếu thành tâm.'],
    '7-3': [22, 'Sơn Hỏa Bí', 'Trang sức. Hình thức đẹp có ích cho việc nhỏ; chớ để vẻ ngoài lấn bản chất.'],
    '7-4': [27, 'Sơn Lôi Di', 'Nuôi dưỡng. Cẩn trọng lời nói, tiết độ ăn uống, nuôi thân và tâm.'],
    '7-5': [18, 'Sơn Phong Cổ', 'Sửa sai đổ nát. Xử lý tồn đọng cũ; suy xét trước sau rồi mạnh tay chấn chỉnh.'],
    '7-6': [4, 'Sơn Thủy Mông', 'Non trẻ, mờ mịt. Cần học hỏi, tìm thầy; giáo dục kiên nhẫn.'],
    '7-7': [52, 'Thuần Cấn', 'Dừng lại. Biết dừng đúng chỗ, tĩnh tâm, không vọng động.'],
    '7-8': [23, 'Sơn Địa Bác', 'Bóc lột, suy tàn. Không nên tiến; củng cố nền móng, chờ thời phục hồi.'],
    '8-1': [11, 'Địa Thiên Thái', 'Thông thái, hanh thông. Trên dưới giao hòa, thời cơ thuận lợi, nên tiến hành.'],
    '8-2': [19, 'Địa Trạch Lâm', 'Tiến đến gần. Thời thịnh đang tới, nên chủ động đón nhận, lo xa.'],
    '8-3': [36, 'Địa Hỏa Minh Di', 'Ánh sáng bị che. Giữ sáng suốt bên trong, kín đáo bên ngoài, chờ thời.'],
    '8-4': [24, 'Địa Lôi Phục', 'Trở lại. Dương khí phục hồi, bắt đầu chu kỳ mới; đi từng bước nhỏ.'],
    '8-5': [46, 'Địa Phong Thăng', 'Đi lên. Thăng tiến dần như cây mọc từ đất, nên gặp người có thế.'],
    '8-6': [7, 'Địa Thủy Sư', 'Quân đội, tổ chức. Cần kỷ luật và người dẫn dắt chính trực.'],
    '8-7': [15, 'Địa Sơn Khiêm', 'Khiêm tốn. Khiêm nhường thì hanh thông và có kết quả tốt đẹp.'],
    '8-8': [2, 'Thuần Khôn', 'Đất mẹ, nhu thuận. Theo sau thì được, bao dung, bền bỉ, hậu đức tải vật.']
  };

  // Bát Trạch: Sinh Khí, Thiên Y, Diên Niên, Phục Vị, Họa Hại, Lục Sát, Ngũ Quỷ, Tuyệt Mạng
  const DIRS8 = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'];
  const BAT_TRACH_SAO = [
    { n: 'Sinh Khí', good: true, t: 'Vượng khí, công danh, tài lộc – hướng tốt nhất cho cửa chính, bàn làm việc.' },
    { n: 'Thiên Y', good: true, t: 'Sức khỏe, quý nhân – hợp phòng ngủ, bếp, phòng người lớn tuổi.' },
    { n: 'Diên Niên', good: true, t: 'Hòa thuận, bền vững các mối quan hệ – hợp phòng ngủ vợ chồng.' },
    { n: 'Phục Vị', good: true, t: 'Ổn định, tĩnh tâm, học hành – hợp bàn học, bàn thờ, thiền.' },
    { n: 'Họa Hại', good: false, t: 'Thị phi nhỏ, rắc rối – nên đặt kho, nhà vệ sinh.' },
    { n: 'Lục Sát', good: false, t: 'Bất hòa, tình cảm rối – tránh phòng ngủ, đặt bếp/WC trấn áp.' },
    { n: 'Ngũ Quỷ', good: false, t: 'Hao tài, mất ngủ, thị phi – tránh cửa chính, bàn làm việc.' },
    { n: 'Tuyệt Mạng', good: false, t: 'Hướng xấu nhất, tổn sức khỏe – tránh đầu giường, cửa chính.' }
  ];
  // thứ tự hướng (theo DIRS8 index) cho từng sao của mỗi cung phi
  const BAT_TRACH = {
    'Càn': [6, 1, 5, 7, 3, 0, 2, 4], 'Khôn': [1, 6, 7, 5, 2, 4, 3, 0],
    'Cấn': [5, 7, 6, 1, 4, 2, 0, 3], 'Đoài': [7, 5, 1, 6, 0, 3, 4, 2],
    'Khảm': [3, 2, 4, 0, 6, 7, 1, 5], 'Ly': [2, 3, 0, 4, 1, 5, 6, 7],
    'Chấn': [4, 0, 3, 2, 5, 1, 7, 6], 'Tốn': [0, 4, 2, 3, 7, 6, 5, 1]
  };
  const CUNG_HANH = { 'Càn': 'Kim', 'Đoài': 'Kim', 'Ly': 'Hỏa', 'Chấn': 'Mộc', 'Tốn': 'Mộc', 'Khảm': 'Thủy', 'Cấn': 'Thổ', 'Khôn': 'Thổ' };
  const TAY_TU = ['Càn', 'Khôn', 'Cấn', 'Đoài'];
  const KUA_TO_CUNG = { 1: 'Khảm', 2: 'Khôn', 3: 'Chấn', 4: 'Tốn', 6: 'Càn', 7: 'Đoài', 8: 'Cấn', 9: 'Ly' };
  // Cung của hướng (8 hướng) — dùng cho Trạch quái theo tọa
  const DIR_TO_CUNG = ['Khảm', 'Cấn', 'Chấn', 'Tốn', 'Ly', 'Khôn', 'Đoài', 'Càn'];

  // Cung phi theo năm sinh (năm âm lịch) & giới tính — công thức Lạc Thư
  function cungPhi(lunarYear, gender) {
    const r = lunarYear % 9;
    let k = gender === 'F' ? (r + 4) % 9 : (11 - r) % 9;
    if (k === 0) k = 9;
    if (k === 5) k = gender === 'F' ? 8 : 2;
    return KUA_TO_CUNG[k];
  }

  // 24 sơn
  const SON24 = ['Nhâm', 'Tý', 'Quý', 'Sửu', 'Cấn', 'Dần', 'Giáp', 'Mão', 'Ất', 'Thìn', 'Tốn', 'Tỵ',
    'Bính', 'Ngọ', 'Đinh', 'Mùi', 'Khôn', 'Thân', 'Canh', 'Dậu', 'Tân', 'Tuất', 'Càn', 'Hợi'];
  function degToDir8(deg) { return Math.floor(((deg % 360) + 360 + 22.5) % 360 / 45); }
  function degToSon(deg) { return SON24[Math.floor(((deg - 337.5) % 360 + 360) % 360 / 15)]; }
  function khongVong(deg) {
    const d = ((deg % 360) + 360) % 360;
    const toBig = Math.abs(((d - 22.5) % 45 + 45) % 45 - 0); // khoảng cách tới ranh giới cung 22.5+45k
    const distBig = Math.min(toBig, 45 - toBig);
    const r15 = ((d - 7.5) % 15 + 15) % 15, distSmall = Math.min(r15, 15 - r15);
    if (distBig <= 1.5) return 'Đại Không Vong (sát ranh giới hai cung) – khí hỗn tạp, nên xoay lệch 3–5°.';
    if (distSmall <= 1.5) return 'Tiểu Không Vong (sát ranh giới hai sơn) – nên chỉnh lệch 2–3°.';
    return '';
  }

  // Cửu tinh Huyền Không
  const CUU_TINH = {
    1: { n: 'Nhất Bạch', h: 'Thủy', color: '#e8eef7', good: true, t: 'Văn tinh, quý nhân, đào hoa. Vận 9 là sao sinh khí tương lai.', fix: 'Kích hoạt: bình nước sạch, cây thủy sinh, giữ thông thoáng.' },
    2: { n: 'Nhị Hắc', h: 'Thổ', color: '#3a3a3a', good: false, t: 'Bệnh phù tinh – dễ mệt mỏi, ốm vặt, tỳ vị kém.', fix: 'Hóa giải: đồ kim loại (hồ lô đồng, chuông đồng), hạn chế màu đỏ/vàng, tránh ở lâu, không động thổ.' },
    3: { n: 'Tam Bích', h: 'Mộc', color: '#2e7d32', good: false, t: 'Thị phi, tranh cãi, kiện tụng.', fix: 'Hóa giải: màu đỏ, đèn ấm (Hỏa tiết Mộc), tránh đặt cây lớn, chuông gió.' },
    4: { n: 'Tứ Lục', h: 'Mộc', color: '#66bb6a', good: true, t: 'Văn Xương – học hành, sáng tạo, thi cử, văn bản.', fix: 'Kích hoạt: cây xanh nhỏ, 4 cây bút, bàn học sạch gọn.' },
    5: { n: 'Ngũ Hoàng', h: 'Thổ', color: '#f9a825', good: false, t: 'Đại sát – tai nạn, tổn thất; kỵ động thổ, sửa chữa.', fix: 'Hóa giải: chuông gió 6 ống kim loại, hồ lô đồng; giữ yên tĩnh, tuyệt đối không khoan đục, đập phá.' },
    6: { n: 'Lục Bạch', h: 'Kim', color: '#cfd8dc', good: true, t: 'Quyền lực, quý nhân, thăng tiến, tài chính chính đáng.', fix: 'Kích hoạt: vật kim loại sáng, đồng hồ, màu trắng/kem.' },
    7: { n: 'Thất Xích', h: 'Kim', color: '#e53935', good: false, t: 'Phá quân – mất trộm, khẩu thiệt, hao tài.', fix: 'Hóa giải: nước tĩnh trong bình xanh dương, màu xanh lam/đen; tránh kim loại thêm.' },
    8: { n: 'Bát Bạch', h: 'Thổ', color: '#fff8e1', good: true, t: 'Tài tinh (Vận 9 là thoái khí nhưng vẫn cát) – tài sản, bất động sản.', fix: 'Kích hoạt: đá, gốm sứ, màu vàng đất; giữ sạch sẽ.' },
    9: { n: 'Cửu Tử', h: 'Hỏa', color: '#8e24aa', good: true, t: 'Đương lệnh Vận 9 (2024–2043) – hỷ sự, danh tiếng, vượng khí mạnh nhất.', fix: 'Kích hoạt: ánh sáng tốt, đèn ấm, màu đỏ/tím, cây xanh (Mộc sinh Hỏa).' }
  };
  // Lộ trình bay thuận (Lạc Thư): Trung → Tây Bắc → Tây → Đông Bắc → Nam → Bắc → Tây Nam → Đông → Đông Nam
  // Vị trí theo DIRS8 index, 'C' = trung cung
  const FLY_PATH = ['C', 7, 6, 1, 4, 0, 5, 2, 3];
  function flyStars(center) {
    const res = {};
    FLY_PATH.forEach((pos, i) => { res[pos] = ((center - 1 + i) % 9) + 1; });
    return res;
  }
  function annualStar(tietYear) { let s = (11 - (tietYear % 9)) % 9; return s === 0 ? 9 : s; }
  function monthlyStar(tietYear, tietMonthChi) {
    const yz = ((tietYear + 8) % 12 + 12) % 12;
    const start = [0, 3, 6, 9].includes(yz) ? 8 : [1, 4, 7, 10].includes(yz) ? 5 : 2;
    const n = ((tietMonthChi - 2) % 12 + 12) % 12;
    return ((start - 1 - n) % 9 + 9) % 9 + 1;
  }

  root.DichData = {
    QUAI, HEX, linesToQuai, DIRS8, BAT_TRACH, BAT_TRACH_SAO, CUNG_HANH, TAY_TU, DIR_TO_CUNG, cungPhi,
    SON24, degToDir8, degToSon, khongVong, CUU_TINH, flyStars, annualStar, monthlyStar
  };
})(typeof window !== 'undefined' ? window : globalThis);
