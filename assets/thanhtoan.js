/* Mua Pro bằng chuyển khoản. Máy chủ tạo đơn và mở gói (tao_don, xem_don); trang này hiện mã QR rồi hỏi lại đến khi tiền về. */
const tienVN = (n) => Number(n).toLocaleString('vi-VN') + 'đ';
/* Chuỗi VietQR theo chuẩn EMVCo của NAPAS: người mua quét là có sẵn tài khoản, số tiền và nội dung. */
const chuoiVietQR = (maNh, soTk, tien, noiDung) => {
  const o = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const s = o('00', '01') + o('01', '12') + o('38', o('00', 'A000000727') + o('01', o('00', maNh) + o('01', soTk)) + o('02', 'QRIBFTTA')) + o('53', '704') + o('54', String(tien)) + o('58', 'VN') + o('62', o('08', noiDung)) + '6304';
  let crc = 0xffff; for (const c of s) { crc ^= c.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff; }
  return s + crc.toString(16).toUpperCase().padStart(4, '0');
};
const anhQR = (chu) => {
  const q = qrcode(0, 'M'); q.addData(chu, 'Byte'); q.make();
  const n = q.getModuleCount(), o = 10, le = 4, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = (n + le * 2) * o;
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + le) * o, (y + le) * o, o, o);
  return c.toDataURL('image/png');
};
const Mua = (() => {
  const NHIP = 4000, HOI_TOI_DA = 15 * 60e3; /* hỏi máy chủ 4 giây một lần, tối đa 15 phút mỗi lượt */
  /* viec: cho | dang | tra | xong | loi */
  const st = { viec: 'cho', don: null, qr: '', msg: '', chep: '', nghi: false, hoi: false };
  let lan = 0, den = 0, hen = 0, uid;
  const bao = () => Store.bao(), dungHoi = () => { clearTimeout(hen); hen = 0; };
  const nhan = (d) => { if (d.trang_thai === 'xong') { dungHoi(); st.viec = 'xong'; Goi.dong().lai(); } st.don = d; };
  async function hoiLai(n) {
    if (n !== lan || st.viec !== 'tra') return;
    if (document.visibilityState === 'visible') {
      try { const d = await Store.rpc('xem_don', { p_ma: st.don.ma }); if (n !== lan) return; if (d) nhan(d); } catch { if (n !== lan) return; }
      bao();
    }
    if (st.viec !== 'tra') return;
    if (Date.now() > den) { st.nghi = true; return bao(); }
    hen = setTimeout(() => hoiLai(n), NHIP);
  }
  const batHoi = () => { dungHoi(); st.nghi = false; den = Date.now() + HOI_TOI_DA; hen = setTimeout(hoiLai, NHIP, lan); };
  async function tao() {
    const n = ++lan; dungHoi(); uid = Store.state.uid; Object.assign(st, { viec: 'dang', don: null, qr: '', msg: '', chep: '', nghi: false }); bao();
    try {
      const d = await Store.rpc('tao_don'); if (n !== lan) return;
      Object.assign(st, { viec: 'tra', don: d, qr: anhQR(chuoiVietQR(d.ma_nh, d.so_tk, d.so_tien, d.ma)) }); batHoi();
    } catch (e) {
      if (n !== lan) return;
      st.viec = 'loi'; st.msg = { HL002: 'Pro hiện chưa mở bán.', HL003: 'Gói bạn đang dùng đã có đủ các mục Pro, không cần mua thêm.', 42501: 'Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé.' }[e?.code] || 'Chưa tạo được đơn. Bạn kiểm tra mạng rồi thử lại nhé.';
    }
    bao();
  }
  const chep = (k, v) => async () => { try { await navigator.clipboard.writeText(v); st.chep = k; } catch { st.chep = ''; st.msg = 'Trình duyệt không cho chép. Bạn giữ vào dòng chữ để chép nhé.'; } bao(); };
  return {
    st, tao, chep, batHoi: () => { batHoi(); hoiLai(lan); },
    /* Rời màn hình thì thôi hỏi; đổi tài khoản thì bỏ đơn cũ. */
    roi: () => { if (st.viec !== 'cho') { lan++; dungHoi(); st.viec = 'cho'; } },
    xet: () => { if (st.viec === 'cho' || uid !== Store.state.uid) { st.viec = 'dang'; uid = Store.state.uid; setTimeout(tao, 0); } },
  };
})();
const mucMua = (go) => {
  Mua.xet();
  const st = Mua.st, d = st.don || {}, thieu = d.da_nhan > 0 ? d.so_tien - d.da_nhan : 0;
  const o = (k, t, v, chep) => ({ t, v, chep: Mua.chep(k, chep ?? v), nut: st.chep === k ? 'Đã chép' : 'Chép', nhan: (st.chep === k ? 'Đã chép ' : 'Chép ') + t.toLowerCase(), co: chep !== '' });
  return {
    dang: st.viec === 'dang' || st.viec === 'cho', loi: st.viec === 'loi', tra: st.viec === 'tra', xong: st.viec === 'xong', msg: st.msg,
    qr: st.qr, tep: 'huyen-lich-' + d.ma + '.png', alt: 'Mã QR chuyển ' + tienVN(d.so_tien || 0) + ' đến tài khoản ' + d.so_tk + ' ' + d.ten_nh,
    gia: tienVN(d.so_tien || 0), thang: d.thang,
    dong: [o('nh', 'Ngân hàng', d.ten_nh, ''), o('chu', 'Chủ tài khoản', d.chu_tk, ''), o('tk', 'Số tài khoản', d.so_tk), o('tien', 'Số tiền', tienVN(d.so_tien || 0), String(d.so_tien)), o('ma', 'Nội dung', d.ma)],
    thieu: thieu > 0 && !d.can_xem, thieuChu: 'Đã nhận ' + tienVN(d.da_nhan || 0) + ', còn thiếu ' + tienVN(thieu) + '. Bạn chuyển thêm phần thiếu với cùng nội dung ' + d.ma + ' nhé.',
    canXem: d.can_xem === true, cho: !st.nghi && !d.can_xem, nghi: st.nghi && !d.can_xem, hoiLai: Mua.batHoi, thuLai: Mua.tao,
    han: d.het_han ? new Date(d.het_han).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : '', veGoi: () => go('goi'), veTu: () => go('tuvi'),
  };
};
