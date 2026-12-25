/* An sao Tử Vi. Cung đánh số 0–11 theo địa chi Tý…Hợi. Dùng riêng được, không cần app.js.
   Bảng an sao: Tử Vi Lập Thành tr. 6–23. Hỏa, Linh, Thiên Quý, Đào Hoa, Hoa Cái: Bài giảng Tử Vi. Độ sáng: Đẩu Số Toàn Thư.
   Lưu Hà, Thiên Trù: Bài giảng Tử Vi. Các sao trong khối "sao bổ sung" và lưu niên đại hạn, nguyệt hạn: quy tắc thông hành, bộ sách nguồn không chép cách an. */
const TuVi = (() => {
  const CAN = ['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'], CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
  const CUNG = ['Mệnh','Phụ mẫu','Phúc đức','Điền trạch','Quan lộc','Nô bộc','Thiên di','Tật ách','Tài bạch','Tử tức','Phu thê','Huynh đệ'];
  const NAP = 'Hải Trung Kim,Lư Trung Hỏa,Đại Lâm Mộc,Lộ Bàng Thổ,Kiếm Phong Kim,Sơn Đầu Hỏa,Giản Hạ Thủy,Thành Đầu Thổ,Bạch Lạp Kim,Dương Liễu Mộc,Tuyền Trung Thủy,Ốc Thượng Thổ,Tích Lịch Hỏa,Tùng Bách Mộc,Trường Lưu Thủy,Sa Trung Kim,Sơn Hạ Hỏa,Bình Địa Mộc,Bích Thượng Thổ,Kim Bạch Kim,Phú Đăng Hỏa,Thiên Hà Thủy,Đại Trạch Thổ,Thoa Xuyến Kim,Tang Đố Mộc,Đại Khê Thủy,Sa Trung Thổ,Thiên Thượng Hỏa,Thạch Lựu Mộc,Đại Hải Thủy'.split(',');
  const CUC = { Thủy: ['Thủy nhị cục', 2, 8], Mộc: ['Mộc tam cục', 3, 11], Kim: ['Kim tứ cục', 4, 5], Thổ: ['Thổ ngũ cục', 5, 8], Hỏa: ['Hỏa lục cục', 6, 2] };
  const m = (n) => ((n % 12) + 12) % 12, hoaGiap = (c, h) => { let i = c; while (i % 12 !== h) i += 10; return i; };
  const tuViO = (ngay, cuc) => { const q = Math.ceil(ngay / cuc), x = q * cuc - ngay; return m(2 + q - 1 + (x % 2 ? -x : x)); };
  const CHINH = (z) => { const p = m(4 - z); return { 'Tử Vi': z, 'Thiên Cơ': m(z - 1), 'Thái Dương': m(z - 3), 'Vũ Khúc': m(z - 4), 'Thiên Đồng': m(z - 5), 'Liêm Trinh': m(z + 4), 'Thiên Phủ': p, 'Thái Âm': m(p + 1), 'Tham Lang': m(p + 2), 'Cự Môn': m(p + 3), 'Thiên Tướng': m(p + 4), 'Thiên Lương': m(p + 5), 'Thất Sát': m(p + 6), 'Phá Quân': m(p + 10) }; };
  /* theo can năm: Lộc Tồn, Khôi, Việt, Thiên Quan, Thiên Phúc, Triệt (cung đầu) */
  const THEO_CAN = [[2,1,7,7,9,8],[3,0,8,4,8,6],[5,11,9,5,0,4],[6,11,9,2,11,2],[5,1,7,3,3,0],[6,0,8,9,2,8],[8,1,7,11,6,6],[9,6,2,9,5,4],[11,3,5,10,6,2],[0,3,5,6,5,0]];
  /* theo can năm: Lưu Hà, Thiên Trù (theo sách Tử vi; sách Thần Sát an Thiên Trù khác) */
  const HA_TRU = [[9,5],[10,6],[7,0],[8,5],[5,6],[6,8],[3,2],[4,6],[11,9],[2,10]];
  const HOA = ['Liêm Trinh,Phá Quân,Vũ Khúc,Thái Dương','Thiên Cơ,Thiên Lương,Tử Vi,Thái Âm','Thiên Đồng,Thiên Cơ,Văn Xương,Liêm Trinh','Thái Âm,Thiên Đồng,Thiên Cơ,Cự Môn','Tham Lang,Thái Âm,Hữu Bật,Thiên Cơ','Vũ Khúc,Tham Lang,Thiên Lương,Văn Khúc','Thái Dương,Vũ Khúc,Thiên Đồng,Thái Âm','Cự Môn,Thái Dương,Văn Khúc,Văn Xương','Thiên Lương,Tử Vi,Thiên Phủ,Vũ Khúc','Phá Quân,Cự Môn,Thái Âm,Tham Lang'].map((x) => x.split(','));
  /* Độ sáng theo cung Tý…Hợi: M miếu, V vượng, B bình, H hãm, '-' là sách không ghi. Thiên Cơ và Thiên Tướng sách không có bảng. */
  const SANG = { 'Tử Vi': 'VVMBVVMVVB-V', 'Thái Dương': 'H-VMVVM---HH', 'Vũ Khúc': 'VM---BVM--MB', 'Thiên Đồng': 'VH---MHHVH-M', 'Liêm Trinh': 'BBMHBHBBMHBH', 'Thiên Phủ': 'MMMVVBVMBBVB', 'Thái Âm': 'VVHHHHH--MMM', 'Tham Lang': 'VM-HMHVM-HMH', 'Cự Môn': 'VHMMHHVHMMHV', 'Thiên Lương': 'VVVVMHMVVHMH', 'Thất Sát': 'MBMB-BMBMB-B', 'Phá Quân': 'MVHHVHMVHHVH' };
  const doSang = (t, c) => ({ M: 'miếu', V: 'vượng', B: 'bình', H: 'hãm' }[(SANG[t] || '')[c]] || '');
  const vong = (ten, dau, chieu) => ten.split(',').map((t, i) => [t, m(dau + i * chieu)]);
  /* thang, ngay: âm lịch; gio 0–11 (Tý = 0); nam: true nếu là nam */
  function lap({ can, chi, thang, ngay, gio, nam }) {
    const duong = can % 2 === 0, thuan = duong === nam ? 1 : -1;
    const menh = m(2 + thang - 1 - gio), than = m(2 + thang - 1 + gio);
    const canDan = ((can % 5) * 2 + 2) % 10, canMenh = (canDan + m(menh - 2)) % 10;
    const hanh = NAP[hoaGiap(canMenh, menh) >> 1].split(' ').pop(), [tenCuc, so, sinh] = CUC[hanh];
    const S = Object.entries(CHINH(tuViO(ngay, so))).map(([t, c]) => [t, c, 'chinh']), them = (t, c, l = 'phu') => S.push([t, m(c), l]);
    const [loc, khoi, viet, quan, phuc, triet] = THEO_CAN[can], ta = m(4 + thang - 1), huu = m(10 - thang + 1), xuong = m(10 - gio), khuc = m(4 + gio);
    them('Lộc Tồn', loc, 'tot'); them('Kình Dương', loc + 1, 'sat'); them('Đà La', loc - 1, 'sat');
    them('Tả Phù', ta, 'tot'); them('Hữu Bật', huu, 'tot'); them('Văn Xương', xuong, 'tot'); them('Văn Khúc', khuc, 'tot'); them('Thiên Khôi', khoi, 'tot'); them('Thiên Việt', viet, 'tot');
    them('Địa Không', 11 - gio, 'sat'); them('Địa Kiếp', 11 + gio, 'sat');
    const nh = chi % 4; /* tam hợp tuổi: 0 Thân Tý Thìn, 1 Tỵ Dậu Sửu, 2 Dần Ngọ Tuất, 3 Hợi Mão Mùi */
    them('Hỏa Tinh', [2, 3, 1, 9][nh] + thuan * gio, 'sat'); them('Linh Tinh', [10, 10, 3, 10][nh] - thuan * gio, 'sat');
    them('Thiên Hình', 9 + thang - 1); them('Thiên Riêu', 1 + thang - 1); them('Thiên Y', 1 + thang - 1);
    them('Thai Phụ', 6 + gio); them('Phong Cáo', 2 + gio); them('Tam Thai', ta + ngay - 1); them('Bát Tọa', huu - ngay + 1); them('Ân Quang', xuong + ngay - 2); them('Thiên Quý', khuc - ngay + 2);
    them('Thiên Quan', quan); them('Thiên Phúc', phuc); them('Quốc Ấn', loc + 8); them('Đường Phù', loc - 7);
    them('Thiên Mã', [2, 11, 8, 5][nh], 'tot'); them('Đào Hoa', [9, 6, 3, 0][nh]); them('Hoa Cái', [4, 1, 10, 7][nh]); them('Kiếp Sát', [5, 2, 11, 8][nh]);
    them('Hồng Loan', 3 - chi); them('Thiên Hỉ', 9 - chi); them('Long Trì', 4 + chi); them('Phượng Các', 10 - chi); them('Giải Thần', 10 - chi); them('Thiên Khốc', 6 - chi); them('Thiên Hư', 6 + chi); them('Phá Toái', [5, 1, 9][chi % 3]); them('Thiên Không', chi + 1);
    const q3 = Math.floor(m(chi + 1) / 3); them('Cô Thần', [2, 5, 8, 11][q3]); them('Quả Tú', [10, 1, 4, 7][q3]); them('Đẩu Quân', chi - thang + 1 + gio);
    /* sao bổ sung. Thiên Giải có sách đếm cách một cung mỗi tháng, ở đây đếm liền từng cung. */
    them('Thiên Đức', 9 + chi); them('Nguyệt Đức', 5 + chi); them('Thiên Giải', 8 + thang - 1); them('Địa Giải', 7 + thang - 1); them('Thiên Tài', menh + chi); them('Thiên Thọ', than + chi); them('LN Văn Tinh', loc + 3);
    them('Lưu Hà', HA_TRU[can][0]); them('Thiên Trù', HA_TRU[can][1]); them('Thiên La', 4); them('Địa Võng', 10); them('Thiên Thương', menh + 5); them('Thiên Sứ', menh + 7);
    vong('Thái Tuế,Thiếu Dương,Tang Môn,Thiếu Âm,Quan Phù,Tử Phù,Tuế Phá,Long Đức,Bạch Hổ,Phúc Đức,Điếu Khách,Trực Phù', chi, 1).forEach(([t, c]) => them(t, c));
    vong('Bác Sĩ,Lực Sĩ,Thanh Long,Tiểu Hao,Tướng Quân,Tấu Thư,Phi Liêm,Hỉ Thần,Bệnh Phù,Đại Hao,Phục Binh,Quan Phủ', loc, thuan).forEach(([t, c]) => them(t, c));
    const ts = Object.fromEntries(vong('Tràng Sinh,Mộc Dục,Quan Đới,Lâm Quan,Đế Vượng,Suy,Bệnh,Tử,Mộ,Tuyệt,Thai,Dưỡng', sinh, thuan).map(([t, c]) => [c, t]));
    const hoaCua = Object.fromEntries(HOA[can].map((t, i) => [t, ['Lộc', 'Quyền', 'Khoa', 'Kị'][i]]));
    const tuan = m(chi - can - 2), hanGoc = [10, 7, 4, 1][nh];
    const cung = CHI.map((c, i) => { const v = m(i - menh), sao = S.filter((x) => x[1] === i).map(([t, , l]) => ({ t, l, hoa: hoaCua[t], sang: doSang(t, i) }));
      const buoc = thuan > 0 ? m(i - menh) : m(menh - i), nh2 = m(chi + (nam ? 1 : -1) * (i - hanGoc));
      return { chi: c, i, ten: CUNG[v], v, than: i === than, chinh: sao.filter((x) => x.l === 'chinh'), phu: sao.filter((x) => x.l !== 'chinh'), ts: ts[i], tuan: i === tuan || i === m(tuan + 1), triet: i === triet || i === triet + 1, tu: so + buoc * 10, tieuHan: CHI[nh2] }; });
    return { cung, menh, than, cuc: tenCuc, thuan, amDuong: (duong ? 'Dương' : 'Âm') + (nam ? ' nam' : ' nữ'), namSinh: CAN[can] + ' ' + CHI[chi], banMenh: NAP[hoaGiap(can, chi) >> 1], sao: Object.fromEntries(S.map(([t, c]) => [t, c])) };
  }
  /* Chín sao lưu của một năm, an như sao gốc nhưng theo can chi của năm xem. */
  const saoLuu = (can, chi) => { const loc = THEO_CAN[can][0]; return Object.fromEntries([['Thái Tuế', chi], ['Tang Môn', chi + 2], ['Bạch Hổ', chi + 8], ['Thiên Khốc', 6 - chi], ['Thiên Hư', 6 + chi], ['Lộc Tồn', loc], ['Kình Dương', loc + 1], ['Đà La', loc - 1], ['Thiên Mã', [2, 11, 8, 5][chi % 4]]].map(([t, c]) => [t, m(c)])); };
  /* Lưu niên đại hạn: năm đầu ở cung đại vận, năm hai sang cung đối, năm ba bước một cung theo chiều vận, năm tư về cung đối, rồi mỗi năm một cung theo chiều đó. Dương nam, âm nữ lùi trước tiến sau; âm nam, dương nữ ngược lại. */
  const luuDaiHan = (cungDai, nam, thuan) => (nam === 0 ? cungDai : m(cungDai + 6 + (nam === 2 ? -thuan : thuan * Math.max(0, nam - 3))));
  /* Cung của tháng giêng: từ cung tiểu vận đếm ngược đến tháng sinh, rồi đếm xuôi đến giờ sinh. */
  const thangGieng = (tieuHan, thang, gio) => m(tieuHan - thang + 1 + gio);
  return { saoLuu, luuDaiHan, thangGieng, lap, CHI, CAN, CUNG, CHINH, tuViO, SANG };
})();
if (typeof module !== 'undefined') module.exports = TuVi;
