/* Quy tắc xem tuổi, vận hạn, phiên bản 1.1.0. Hàm thuần: không đọc đồng hồ, không gọi mạng.
   Năm sinh và năm xem là năm âm lịch (đổi năm ở mùng Một Tết). Chưa có chuyên gia thẩm định.
   Nguồn:
   - HK: Hiệp Kỷ Biện Phương Thư, https://github.com/kanripo/KR3g0051 (quyển 1, 3, 6, 7, 33).
   - NH: Ngọc Hạp Ký, bản thông hành trên Wikisource, chưa hiệu đính.
   - PT: Phạm Thiên Hỏa La Cửu Diệu, Đại Chính tạng số 1311 (CBETA).
   - NL: Nghi lễ, phần 8, Thích Hoàn Thông, Thư viện Quảng Đức.
   - DG: tục dân gian Việt Nam, chưa tìm được sách gốc. */
window.XemTuoi = (() => {
  const m = (a, b) => ((a % b) + b) % b;
  const canNam = (y) => m(y + 6, 10), chiNam = (y) => m(y + 8, 12), tuoi = (sinh, nam) => nam - sinh + 1;
  const HUONG = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'];
  const huongChi = (c) => [0, 1, 1, 2, 3, 3, 4, 5, 5, 6, 7, 7][c];

  /* Nạp âm (HK quyển 1): can Giáp Ất 1 … Nhâm Quý 5, chi Tý Sửu Ngọ Mùi 1, Dần Mão Thân Dậu 2, còn lại 3; tổng quá 5 thì trừ 5. */
  const HANH = ['Mộc', 'Kim', 'Thủy', 'Hỏa', 'Thổ'], SINH = { Mộc: 'Hỏa', Hỏa: 'Thổ', Thổ: 'Kim', Kim: 'Thủy', Thủy: 'Mộc' }, KHAC = { Mộc: 'Thổ', Thổ: 'Thủy', Thủy: 'Hỏa', Hỏa: 'Kim', Kim: 'Mộc' };
  const napAm = (can, chi) => HANH[m((can >> 1) + 1 + ((chi % 6) >> 1) + 1 - 1, 5)];

  /* Quan hệ giữa hai tuổi. d: 1 hợp, 0 bình thường, -1 kém. */
  const LUC_HOP = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2], HAI = [7, 6, 5, 4, 3, 2, 1, 0, 11, 10, 9, 8];
  const chiVoi = (a, b) => (m(a - b, 12) === 6 ? { d: -1, xung: true, t: 'lục xung' } : LUC_HOP[a] === b ? { d: 1, t: 'lục hợp' } : a !== b && (a - b) % 4 === 0 ? { d: 1, t: 'tam hợp' } : HAI[a] === b ? { d: -1, t: 'lục hại' } : a === b ? { d: 0, t: 'cùng chi' } : { d: 0, t: 'bình thường' });
  const canVoi = (a, b) => (m(a - b, 10) === 5 ? { d: 1, t: 'ngũ hợp' } : m(a - b, 10) === 4 || m(b - a, 10) === 4 ? { d: -1, t: 'tương khắc' } : { d: 0, t: 'bình thường' });
  const hanhVoi = (a, b) => (SINH[a] === b || SINH[b] === a ? { d: 1, t: 'tương sinh' } : KHAC[a] === b || KHAC[b] === a ? { d: -1, t: 'tương khắc' } : { d: 0, t: 'cùng hành' });
  const menh = (y) => napAm(canNam(y), chiNam(y));
  const soTuoi = (a, b) => { const x = [['Chi', chiVoi(chiNam(a), chiNam(b))], ['Can', canVoi(canNam(a), canNam(b))], ['Mệnh', hanhVoi(menh(a), menh(b))]]; return { muc: x, diem: x.reduce((s, r) => s + r[1].d, 0), xung: !!x[0][1].xung }; };

  /* Xông nhà (DG): so người xông với gia chủ và với năm mới. Bỏ tuổi lục xung với một trong hai. */
  const xongNha = (khach, chu, nam) => { const a = soTuoi(khach, chu), b = soTuoi(khach, nam); return { chu: a, nam: b, diem: a.diem + b.diem, xung: a.xung || b.xung }; };
  const goiYXongNha = (chu, nam) => { const r = []; for (let y = nam - 17; y >= nam - 79; y--) { if (y === chu) continue; const x = xongNha(y, chu, nam); if (!x.xung && x.diem > 0) r.push({ y, ...x }); } return r.sort((a, b) => b.diem - a.diem || b.chu.diem - a.chu.diem || b.y - a.y); };

  /* Hướng theo can ngày: Hỷ thần (HK quyển 7, tờ 21b–22a; NH), Tài thần (NH, Tài thần phương vị ca). */
  const hyThan = (canNgay) => HUONG[[1, 7, 5, 4, 3][canNgay % 5]], taiThan = (canNgay) => HUONG[[1, 5, 0, 2, 4][canNgay >> 1]];
  /* Hạc thần (HK quyển 3, tờ 67b–68b; NH): kiêng xuất hành về hướng thần ở. 0 = Giáp Tý. null = ở trên trời. */
  const hacThan = (n) => (n >= 29 && n <= 44 ? null : HUONG[n >= 56 || n <= 1 ? 3 : n <= 6 ? 4 : n <= 12 ? 5 : n <= 17 ? 6 : n <= 23 ? 7 : n <= 28 ? 0 : n <= 50 ? 1 : 2]);
  /* Thái Tuế, Tuế Phá, Tam Sát của năm (HK quyển 3). */
  const huongNam = (y) => { const c = chiNam(y), p = m(c + 6, 12); return { thaiTue: c, tuePha: p, huongTue: HUONG[huongChi(c)], huongPha: HUONG[huongChi(p)], tamSat: HUONG[[4, 2, 0, 6][c % 4]] }; };

  /* Cửu diệu: nam theo PT và NH, nữ theo NH. Số dư của tuổi mụ chia 9. */
  const NAM = ['mocDuc', 'laHau', 'thoTu', 'thuyDieu', 'thaiBach', 'thaiDuong', 'vanHon', 'keDo', 'thaiAm'], NU = ['thuyDieu', 'keDo', 'vanHon', 'mocDuc', 'thaiAm', 'thoTu', 'laHau', 'thaiDuong', 'thaiBach'];
  /* d: 1 tốt, 0 lẫn, -1 xấu. le: [ngày âm, số đèn, màu bài vị, hướng, tên bài vị]. */
  const SAO = {
    thaiDuong: { ten: 'Thái Dương', d: { nam: 1, nu: 0 }, y: 'Sách ghi đi xa có tài, nhà thêm người, mọi việc hòa hợp. Với nữ thì sách coi là kém hơn.', le: [27, 12, 'vàng', 'Tây', 'Nhật cung Thái Dương Đế tử Tinh quân'] },
    thaiAm: { ten: 'Thái Âm', d: { nam: 1, nu: 0 }, y: 'Sách ghi cầu danh, cầu lợi đều được, hợp đi xa. Nữ cần giữ gìn sức khỏe, thai sản.', le: [26, 7, 'vàng', 'Tây', 'Nguyệt cung Thái Âm Hoàng hậu Tinh quân'] },
    mocDuc: { ten: 'Mộc Đức', d: { nam: 1, nu: 0 }, y: 'Sách ghi hôn nhân hòa hợp, nhà cửa bình an. Có thể gặp bệnh nhẹ, nam chú ý mắt.', le: [25, 20, 'xanh', 'Tây', 'Đông phương Giáp Ất Mộc Đức Tinh quân'] },
    thuyDieu: { ten: 'Thủy Diệu', d: { nam: 1, nu: 0 }, y: 'Sách ghi có tài lộc, đi xa có của, nhà thêm người. Nữ dễ gặp lời qua tiếng lại, tránh sông nước.', le: [21, 7, 'đen', 'Tây', 'Bắc phương Nhâm Quý Thủy Đức Tinh quân'] },
    vanHon: { ten: 'Vân Hớn (Hỏa tinh)', d: { nam: -1, nu: -1 }, y: 'Sách khuyên giữ nếp cũ, cẩn thận kiện tụng, bệnh ngoài da. Nữ giữ gìn khi thai sản.', le: [29, 15, 'đỏ', 'Tây', 'Nam phương Bính Đinh Hỏa Đức Tinh quân'] },
    thoTu: { ten: 'Thổ Tú', d: { nam: -1, nu: -1 }, y: 'Sách ghi đi lại nhiều trắc trở, trong nhà kém yên, đề phòng tiểu nhân.', le: [19, 5, 'vàng', 'Tây', 'Trung ương Mậu Kỷ Thổ Đức Tinh quân'] },
    laHau: { ten: 'La Hầu', d: { nam: -1, nu: -1 }, y: 'Sách gọi là sao khẩu thiệt: đề phòng tranh cãi, kiện tụng, bệnh mắt. Nữ giữ gìn khi thai sản.', le: [8, 9, 'vàng', 'Bắc', 'Thiên cung Thần thủ La Hầu Tinh quân'] },
    keDo: { ten: 'Kế Đô', d: { nam: -1, nu: -1 }, y: 'Sách ghi nữ đề phòng thị phi. Đi xa lại có tài, ở nhà dễ có việc không rõ ràng.', le: [18, 20, 'vàng', 'Tây', 'Thiên vĩ cung Phân Kế Đô Tinh quân'] },
    thaiBach: { ten: 'Thái Bạch (Kim tinh)', d: { nam: -1, nu: -1 }, y: 'Sách Phạm Thiên Hỏa La Cửu Diệu xếp vào loại xấu ít, dặn đề phòng buồn phiền, tranh chấp.', le: [15, 8, 'trắng', 'Tây', ''], khac: true },
  };
  /* Bát hạn (NL): đi thuận với nam, nữ theo thứ tự riêng, mỗi lần sang hàng chục thì lùi một bậc. */
  const HAN_NAM = ['Huỳnh Tuyền', 'Tam Kheo', 'Ngũ Mộ', 'Thiên Tinh', 'Toán Tận', 'Thiên La', 'Địa Võng', 'Diêm Vương'], HAN_NU = ['Toán Tận', 'Thiên Tinh', 'Ngũ Mộ', 'Tam Kheo', 'Huỳnh Tuyền', 'Diêm Vương', 'Địa Võng', 'Thiên La'];
  const HAN_Y = { 'Huỳnh Tuyền': 'Đề phòng đau đầu, chóng mặt; tránh việc sông nước, không bảo lãnh nợ.', 'Tam Kheo': 'Đề phòng đau xương khớp, chân tay; tránh chỗ đông người, biết nhường nhịn.', 'Ngũ Mộ': 'Đề phòng hao của; không mua hàng thiếu giấy tờ, không cho người lạ ngủ nhờ.', 'Thiên Tinh': 'Cẩn thận ăn uống; phụ nữ mang thai đề phòng té ngã.', 'Toán Tận': 'Đề phòng mất tiền; tránh mang nhiều tiền, đồ quý khi đi đường.', 'Thiên La': 'Vợ chồng tránh ghen tuông, cãi vã.', 'Địa Võng': 'Tránh đi đêm, không cho người lạ ngủ nhờ.', 'Diêm Vương': 'Người đang có bệnh cần chú ý chữa trị; làm ăn, tiền bạc lại thuận.' };
  const saoHan = (t, gioi) => { if (!(t >= 10 && t <= 99)) return null; const nu = gioi === 'nu', s = SAO[(nu ? NU : NAM)[t % 9]], h = (nu ? HAN_NU : HAN_NAM)[(Math.floor(t / 10) + (t % 10) - 1) % 8]; return { sao: s, d: s.d[nu ? 'nu' : 'nam'], han: h, hanY: HAN_Y[h] }; };

  /* Tam tai (DG): ba năm liền kết thúc ở chi cuối của nhóm tam hợp. Trả về năm thứ 1, 2, 3 hoặc 0. */
  const tamTai = (sinh, nam) => { const dau = [2, 11, 8, 5][chiNam(sinh) % 4], k = m(chiNam(nam) - dau, 12); return k < 3 ? k + 1 : 0; };
  /* Kim lâu (DG): tuổi mụ chia 9 dư 1, 3, 6, 8. */
  const kimLau = (t) => ({ 1: 'Kim lâu thân (bản thân)', 3: 'Kim lâu thê (vợ hoặc chồng)', 6: 'Kim lâu tử (con cái)', 8: 'Kim lâu lục súc (vật nuôi, tài sản)' })[t % 9] || '';
  /* Hoang ốc (DG): 10 tuổi ở Nhất Cát, 20 ở Nhì Nghi…, tuổi lẻ đếm tiếp. */
  const OC = [['Nhất Cát', 1], ['Nhì Nghi', 1], ['Tam Địa Sát', 0], ['Tứ Tấn Tài', 1], ['Ngũ Thọ Tử', 0], ['Lục Hoang Ốc', 0]];
  const hoangOc = (t) => { const [ten, tot] = OC[(Math.floor(t / 10) + (t % 10) - 1) % 6]; return { ten, tot: !!tot }; };
  const lamNha = (sinh, nam) => { const t = tuoi(sinh, nam), kl = kimLau(t), oc = hoangOc(t), tt = tamTai(sinh, nam); return { t, kl, oc, tt, pham: [kl && 'Kim lâu', !oc.tot && 'Hoang ốc', tt && 'Tam tai'].filter(Boolean) }; };
  /* Mượn tuổi (DG): người không phạm ba hạn, không lục xung với gia chủ và với năm. */
  const muonTuoi = (chu, nam) => { const r = []; for (let y = nam - 19; y >= nam - 74; y--) { if (y === chu || lamNha(y, nam).pham.length) continue; const a = soTuoi(y, chu); if (a.xung || soTuoi(y, nam).xung) continue; r.push({ y, chu: a }); } return r.sort((a, b) => b.chu.diem - a.chu.diem || b.y - a.y); };

  /* Cung phi (Bát trạch): nam đếm lùi, nữ đếm tiến theo cửu cung; cung 5 thì nam về Khôn, nữ về Cấn (NH). */
  const CUNG = { 1: ['Khảm', 0b010], 2: ['Khôn', 0b000], 3: ['Chấn', 0b001], 4: ['Tốn', 0b110], 6: ['Càn', 0b111], 7: ['Đoài', 0b011], 8: ['Cấn', 0b100], 9: ['Ly', 0b101] };
  const cungPhi = (y, gioi) => { const n = gioi === 'nu' ? m(y + 3, 9) + 1 : m(1 - y, 9) + 1, s = n === 5 ? (gioi === 'nu' ? 8 : 2) : n; return { so: s, ten: CUNG[s][0], dong: [1, 3, 4, 9].includes(s) }; };
  /* Hai cung phối nhau: so ba hào, bit 1 là hào dưới (đại du niên, HK quyển 2). */
  const DU_NIEN = { 0: ['Phục Vị', 1], 0b100: ['Sinh Khí', 1], 0b011: ['Thiên Y', 1], 0b111: ['Diên Niên', 1], 0b001: ['Họa Hại', -1], 0b101: ['Lục Sát', -1], 0b110: ['Ngũ Quỷ', -1], 0b010: ['Tuyệt Mệnh', -1] };
  const cungVoi = (a, b) => { const [t, d] = DU_NIEN[CUNG[a.so][1] ^ CUNG[b.so][1]]; return { t, d }; };
  const voChong = (nam, nu) => { const x = soTuoi(nam, nu), a = cungPhi(nam, 'nam'), b = cungPhi(nu, 'nu'), c = cungVoi(a, b); return { muc: [...x.muc, ['Cung phi', c]], diem: x.diem + c.d, xung: x.xung, cungNam: a, cungNu: b }; };
  /* Năm cưới: Kim lâu tính theo tuổi nữ (DG); nam kiêng năm có Thái Tuế cách năm chi, nữ kiêng năm đếm lùi từ Mão (NH). */
  const namCuoi = (nam, nu, y) => { const c = chiNam(y), t = nu ? tuoi(nu, y) : 0, kl = nu ? kimLau(t) : ''; return { t, kl, pham: [kl && 'Kim lâu (tuổi nữ)', nam && chiNam(nam) === m(c + 5, 12) && 'năm cấm cưới của nam', nu && chiNam(nu) === m(3 - c, 12) && 'năm cấm gả của nữ'].filter(Boolean) }; };
  /* Tháng đại lợi để cưới, tính theo chi tuổi nữ (NH). */
  const thangCuoi = (nu) => { const a = [6, 5, 2, 1, 4, 3][chiNam(nu) % 6]; return [a, a + 6]; };
  const xepHang = (tu, den, tinh) => { const r = []; for (let y = tu; y <= den; y++) r.push({ y, ...tinh(y) }); return r.sort((a, b) => b.diem - a.diem || b.y - a.y); };

  return { cungPhi, cungVoi, voChong, namCuoi, thangCuoi, xepHang, phienBan: '1.1.0', HUONG, tuoi, canNam, chiNam, napAm, menh, chiVoi, canVoi, hanhVoi, soTuoi, xongNha, goiYXongNha, hyThan, taiThan, hacThan, huongNam, saoHan, tamTai, kimLau, hoangOc, lamNha, muonTuoi };
})();
