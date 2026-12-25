/* Gói Bình thường, Pro, VIP. Quyền do máy chủ quyết định (goi_cua_toi). Phần mã Pro không nằm trong trang này:
   lay_ma_pro chỉ trả về khi tài khoản có Pro, hoặc khi máy chủ đang mở miễn phí (mo_thu). */
const Goi = (() => {
  const BAN = 1, GIO_TOI_DA = 5, TEN = { free: 'Bình thường', pro: 'Pro', vip: 'VIP' };
  /* viec: cho | dang | mo | khoa | loi */
  const st = { viec: 'cho', goi: 'free', het: null, thu: false, qt: false, ban: false, gia: 0, thang: 12, uid: undefined };
  let lan = 0, ma = null;
  const nap = (chu) => { window.HL_PRO = null; const e = document.createElement('script'); e.textContent = chu; document.head.append(e); e.remove(); if (!window.HL_PRO) throw new Error('ma pro'); ma = window.HL_PRO; delete window.HL_PRO; };
  async function tai() {
    const n = ++lan; Object.assign(st, { viec: 'dang', uid: Store.state.uid }); let q = null;
    try {
      q = await Store.rpc('goi_cua_toi'); if (n !== lan) return;
      Object.assign(st, { goi: q.goi, het: q.het_han ? Date.parse(q.het_han) : null, thu: q.mo_thu, qt: q.quan_tri === true, ban: q.ban === true, gia: q.gia, thang: q.thang });
      if (!q.pro) { ma = null; st.viec = 'khoa'; } else { if (!ma) { const c = await Store.rpc('lay_ma_pro', { p_ban: BAN }); if (n !== lan) return; nap(c); } st.viec = 'mo'; }
    } catch { if (n !== lan) return; ma = null; st.viec = 'loi'; if (!q) Object.assign(st, { goi: 'free', het: null, thu: false, ban: false }); }
    Store.bao(); if (q?.pro) Store.dongBoLai();
  }
  /* Gọi khi vẽ màn hình cần biết gói: tải một lần, tải lại khi đổi tài khoản hoặc gói vừa hết hạn. */
  const xet = () => {
    const S = Store.state; if (S.checking) return st.viec;
    if (st.viec === 'cho' || st.uid !== S.uid || (st.viec === 'mo' && !st.thu && st.het && Date.now() > st.het)) { if (st.uid !== S.uid) ma = null; st.viec = 'dang'; st.uid = S.uid; setTimeout(tai, 0); }
    return st.viec;
  };
  const xemGoi = () => Goi.mo(), lai = () => { tai(); Store.bao(); };
  return {
    st, TEN, GIO_TOI_DA, xemGoi, mo: () => {}, trang: xet,
    pro: () => (xet() === 'mo' ? ma : null), co: () => xet() === 'mo',
    /* Giới hạn sổ giỗ chỉ áp khi biết chắc tài khoản không có Pro. */
    hanGio: () => (xet() === 'khoa' ? GIO_TOI_DA : Infinity),
    /* Dòng hoặc thẻ báo của phần Pro: nhãn mở miễn phí, đang tải, lỗi, hay lời mời nâng cấp. */
    dong: (t = '', xs = []) => { const v = xet(); return { on: v !== 'mo' || st.thu, thu: v === 'mo' && st.thu, tai: v === 'cho' || v === 'dang', loi: v === 'loi', khoa: v === 'khoa', t, xs: xs.map((x) => ({ t: x })), goi: xemGoi, lai }; },
  };
})();
/* Bảng so sánh. Phần tử là chữ, hoặc [chữ, 1] nếu chưa làm xong. */
const BANG_GOI = [
  ['Lịch', ['Lịch ngày, tháng, lịch trăng, đổi lịch', 'Giờ hoàng đạo, trực và sao', 'Nhắc việc'], [['Xuất PDF lịch', 1]], [['Lịch in mang tên riêng', 1]]],
  ['Xem ngày', ['Ngày tốt xấu trong 30 ngày tới'], ['Chọn ngày cho 11 loại việc', 'Khoảng ngày tùy chọn, tối đa một năm', ['So sánh 5 ngày', 1]], [['Chọn ngày cho khách, xuất báo cáo', 1]]],
  ['Xem tuổi', ['Xông đất, hợp tuổi, tuổi vợ chồng', 'Vận hạn năm nay và cách hóa giải', 'Hướng xuất hành', 'Ngày giờ sinh mổ, luôn miễn phí'], ['Kết hôn, sinh con, làm ăn', 'Làm nhà, mượn tuổi', 'Hạn các năm'], [['Lưu và so nhiều người', 1]]],
  ['Tử vi', ['Lá số và tổng quan cuộc đời', 'Luận cung Mệnh và cung có Thân'], ['Luận đủ 12 cung', 'Đại vận, tiểu vận', 'Xem theo năm và tháng', 'In lá số'], [['Lưu lá số khách', 1], ['Báo cáo mang tên bạn', 1]]],
  ['Văn khấn', ['Đọc đủ 66 bài'], ['Tự điền thông tin vào bài', 'In bài khấn', ['Nghe đọc', 1]], []],
  ['Gia đình', ['Sổ giỗ tối đa 5 người'], ['Sổ giỗ không giới hạn', ['Lịch chung, phả hệ', 1]], []],
  ['Phong thủy', ['La bàn 24 sơn'], [['Bát Trạch', 1]], [['Phi Tinh, hồ sơ công trình', 1]]],
  ['Trợ lý AI', [], [['Hỏi đáp, có giới hạn lượt', 1]], [['Nhiều lượt hơn', 1]]],
];
const mucGoi = (mua) => {
  Goi.trang();
  const st = Goi.st, giaPro = tienVN(st.gia) + (st.thang === 12 ? ' mỗi năm' : ' cho ' + st.thang + ' tháng'), muc = (xs, trong) => ({ xs: xs.map((x) => (Array.isArray(x) ? { t: x[0], s: true } : { t: x, s: false })), trong: xs.length ? '' : trong });
  const the = [['free', 'Xem lịch, ngày lễ và phong tục hằng ngày.', 'Miễn phí'], ['pro', 'Cho cá nhân và gia đình muốn xem sâu hơn.', st.thu ? 'Đang mở miễn phí' : st.gia && (st.ban || st.goi === 'pro') ? giaPro : 'Chưa mở bán'], ['vip', 'Cho người hành nghề xem ngày, tử vi, phong thủy.', 'Đang chuẩn bị']];
  return {
    the: the.map(([k, d, gia]) => ({ t: Goi.TEN[k], d, gia, dung: st.goi === k, mua: k === 'pro' && st.ban ? (st.goi === 'pro' ? 'Gia hạn Pro' : st.thu ? 'Mua thử (chỉ quản trị thấy)' : 'Mua Pro') : '', bam: mua, c: 'goi-the' + (k === 'pro' ? ' pro' : '') })),
    bang: BANG_GOI.map(([t, a, b, c]) => ({ t, cot: [['Bình thường', muc(a, 'Không có')], ['Pro', muc(b, 'Như Bình thường')], ['VIP', muc(c, 'Như Pro')]].map(([n, m], i) => ({ n: i && m.xs.length ? n + ', thêm' : n, ...m })) })),
    ten: Goi.TEN[st.goi], quanTri: st.qt && (st.viec === 'mo' || st.viec === 'khoa'), loi: st.viec === 'loi', dang: st.viec === 'dang' || st.viec === 'cho', biet: st.viec === 'mo' || st.viec === 'khoa', lai: Goi.dong().lai, xem: Goi.xemGoi,
    ghi: st.goi !== 'free' ? (st.het ? 'Dùng đến ' + dmy(Math.floor((st.het + 7 * 36e5) / 864e5) + 2440588) + '.' : 'Không giới hạn thời gian.') : st.thu ? 'Các mục Pro đang mở miễn phí cho mọi người.' : st.ban ? 'Nâng cấp lên Pro, ' + giaPro + '.' : 'Pro chưa mở bán.',
  };
};
