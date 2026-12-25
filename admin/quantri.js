/* Trang quản trị. Mọi quyền do máy chủ kiểm tra trong các hàm qt_*; trang này chỉ hiển thị.
   Dữ liệu người dùng luôn chèn bằng textContent. */
(() => {
  if (top !== self) return; /* không chạy trong khung của trang khác */
  const cfg = window.HUYEN_LICH, $ = (id) => document.getElementById(id), trang = $('trang'), hop = $('hop');
  const db = window.supabase.createClient(cfg.url, cfg.key, { auth: { flowType: 'pkce' } });
  const TEN = { free: 'Bình thường', pro: 'Pro', vip: 'VIP' }, KHO = 500; /* MB, gói Free của Supabase */
  const LOC = [['tat_ca', 'Tất cả'], ['chua_xac_nhan', 'Chưa xác nhận email'], ['pro', 'Gói Pro'], ['vip', 'Gói VIP'], ['sap_het', 'Gói hết hạn trong 14 ngày'], ['khoa', 'Đang bị khóa']];
  const THANG = [['1', '1 tháng'], ['3', '3 tháng'], ['6', '6 tháng'], ['12', '12 tháng'], ['24', '24 tháng'], ['', 'Không giới hạn']];
  /* Ngân hàng SePay nối được, kèm mã BIN của NAPAS để tạo mã QR. */
  const NH = [['970436', 'Vietcombank'], ['970432', 'VPBank'], ['970416', 'ACB'], ['970403', 'Sacombank'], ['970415', 'VietinBank'], ['970422', 'MB Bank'], ['970418', 'BIDV'], ['970426', 'MSB'], ['970423', 'TPBank'], ['970452', 'KienlongBank'], ['970424', 'Shinhan Bank'], ['970448', 'OCB']];
  const st = { tab: 'tong', tim: '', loc: 'tat_ca', trang: 1, nk: 1, dtim: '', dloc: 'tat_ca', dtrang: 1 };
  let uid, lan = 0;

  /* h('p.mut', {onclick}, 'chữ', nút con…) */
  const h = (t, p, ...con) => {
    const [ten, ...lop] = t.split('.'), e = document.createElement(ten); if (lop.length) e.className = lop.join(' ');
    for (const [k, v] of Object.entries(p || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value') e.value = v; else e.setAttribute(k, v === true ? '' : v); }
    e.append(...con.flat(9).filter((x) => x != null && x !== false)); return e;
  };
  const nut = (chu, lam, lop = 'pill', p) => h('button.' + lop, { type: 'button', onclick: lam, ...p }, chu);
  const chon = (id, ds, gia) => { const s = h('select.fld', { id }, ds.map(([v, t]) => h('option', { value: v }, t))); s.value = gia; return s; };
  const o = (nhan, e) => h('label.lab', { for: e.id }, nhan, e);
  const so = (n) => Number(n).toLocaleString('vi-VN');
  const ngay = (t, gio) => (t ? new Date(t).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', ...(gio && { hour: '2-digit', minute: '2-digit' }) }) : '');
  const loi = (e) => (e?.code === '42501' ? 'Tài khoản này không được phép làm việc đó.' : e?.code === 'HL004' ? 'Không mở được gói: đơn đã xong, tài khoản đã xóa, hoặc người này đang có VIP hay Pro không giới hạn.' : e?.code === '23514' ? 'Thông tin chưa hợp lệ. Giá từ 10.000đ đến 10.000.000đ, số tài khoản chỉ gồm chữ và số.' : e?.code === 'P0002' ? 'Tài khoản này không còn nữa. Bạn tải lại danh sách nhé.' : !e?.code ? 'Không kết nối được máy chủ. Bạn thử lại nhé.' : 'Chưa làm được. Bạn thử lại sau nhé.');
  const rpc = async (ten, p) => { const { data, error } = await db.rpc(ten, p); if (error) throw error; return data; };
  const bao = () => h('p.tk-bao', { role: 'status' });
  const nhan = (e, chu, xau) => { e.textContent = chu; e.className = 'tk-bao' + (xau ? ' loi' : ''); };

  /* Đăng nhập -------------------------------------------------------------- */
  const thoat = async () => { await db.auth.signOut({ scope: 'local' }).catch(() => {}); };
  function dangNhap() {
    const mail = h('input.fld', { id: 'mail', type: 'email', autocomplete: 'username', required: true }), mk = h('input.fld', { id: 'mk', type: 'password', autocomplete: 'current-password', required: true }), b = bao();
    const gui = h('button.pill.red', { type: 'submit' }, 'Đăng nhập');
    trang.replaceChildren(h('section.card.qt-vao', null, h('h1', null, 'Đăng nhập quản trị'),
      h('form.tk-form', { onsubmit: async (e) => {
        e.preventDefault(); gui.disabled = true; nhan(b, '');
        const { error } = await db.auth.signInWithPassword({ email: mail.value.trim(), password: mk.value }).catch((error) => ({ error }));
        gui.disabled = false; if (!error) return; mk.value = '';
        nhan(b, { invalid_credentials: 'Email hoặc mật khẩu không đúng.', email_not_confirmed: 'Email này chưa được xác nhận.', user_banned: 'Tài khoản này đang bị khóa.', over_request_rate_limit: 'Bạn thử quá nhiều lần. Chờ vài phút rồi thử lại nhé.' }[error.code] || loi(error), true);
      } }, o('Email', mail), o('Mật khẩu', mk), b, gui),
      h('p.mut', null, 'Quên hoặc chưa có mật khẩu: mở ', h('a', { href: '../' }, 'trang Huyền Lịch'), ', vào Đăng nhập rồi chọn “Quên mật khẩu?”.')));
  }
  function khongQuyen(email) {
    trang.replaceChildren(h('section.card.qt-vao', null, h('h1', null, 'Không có quyền'), h('p', null, 'Tài khoản ' + email + ' không phải quản trị viên.'), h('div.qt-nut', null, nut('Đăng nhập tài khoản khác', thoat, 'pill.red'), h('a.pill', { href: '../' }, 'Về trang Huyền Lịch'))));
  }

  /* Khung và các mục -------------------------------------------------------- */
  const TAB = { tong: ['Tổng quan', tongQuan], nguoi: ['Người dùng', nguoiDung], ban: ['Bán hàng', banHang], nhatky: ['Nhật ký', nhatKy] };
  function ve() {
    const than = h('div.qt-than');
    trang.replaceChildren(h('nav.qt-tab', { 'aria-label': 'Mục quản trị' }, Object.entries(TAB).map(([k, [t]]) => nut(t, () => { st.tab = k; ve(); }, 'x', { 'aria-current': k === st.tab && 'page' }))), than);
    TAB[st.tab][1](than);
  }
  /* Tải rồi vẽ; bỏ kết quả của lần tải cũ. */
  async function tai(cho, viec, veRa) {
    const n = ++lan; if (!cho.childNodes.length) cho.append(h('p.mut', null, 'Đang tải…')); cho.setAttribute('aria-busy', 'true');
    try { const d = await viec(); if (n === lan) cho.replaceChildren(...veRa(d).flat().filter(Boolean)); }
    catch (e) { if (n === lan) cho.replaceChildren(h('section.card', null, h('p', null, loi(e)), h('div', null, nut('Tải lại', () => tai(cho, viec, veRa))))); }
    if (n === lan) cho.removeAttribute('aria-busy');
  }

  function tongQuan(than) {
    const toi = (loc) => () => { Object.assign(st, { tab: 'nguoi', loc, tim: '', trang: 1 }); ve(); };
    const the = (t, n, phu, loc) => h(loc ? 'button' : 'div', loc ? { type: 'button', onclick: toi(loc) } : null, h('span', null, t), h('b', null, so(n)), phu && h('small', null, phu));
    tai(than, () => rpc('qt_tong_quan'), (d) => {
      const max = Math.max(1, ...d.ngay.map((x) => x.n)), dm = (x) => x.d.slice(8) + '/' + x.d.slice(5, 7), mb = d.dung_luong / 1048576, cot = h('div.qt-cot', { role: 'img', 'aria-label': 'Số tài khoản mới mỗi ngày trong 30 ngày qua' });
      const chu = h('div.qt-chu', { hidden: true });
      d.ngay.forEach((x, i) => {
        const c = h('i'), k = h('div', null, x.n > 0 && c); c.style.height = Math.max(3, (x.n / max) * 82) + '%';
        k.addEventListener('pointerenter', () => { chu.textContent = dm(x) + ': ' + so(x.n) + ' tài khoản'; chu.style.left = Math.min(88, Math.max(12, ((i + .5) / 30) * 100)) + '%'; chu.hidden = false; }); cot.append(k);
      });
      cot.addEventListener('pointerleave', () => { chu.hidden = true; }); cot.append(chu);
      const tong30 = d.ngay.reduce((a, x) => a + x.n, 0);
      return [
        h('div.qt-so', null, the('Tài khoản', d.tong, '', 'tat_ca'), the('Mới trong 7 ngày', d.moi_7), the('Hoạt động 7 ngày', d.hd_7, so(d.hd_30) + ' trong 30 ngày'), the('Chưa xác nhận email', d.chua_xac_nhan, '', 'chua_xac_nhan'),
          the('Gói Pro', d.pro, '', 'pro'), the('Gói VIP', d.vip, '', 'vip'), the('Gói sắp hết hạn', d.sap_het, 'trong 14 ngày', 'sap_het'), the('Đang bị khóa', d.khoa, '', 'khoa')),
        h('section.card', null, h('div.qt-dau', null, h('h2', null, 'Tài khoản mới, 30 ngày qua'), h('span.mut', null, so(tong30) + ' tài khoản, cao nhất ' + so(Math.max(...d.ngay.map((x) => x.n))) + ' một ngày')), cot, h('div.qt-moc', null, h('span', null, dm(d.ngay[0])), h('span', null, dm(d.ngay[29]) + ' (hôm nay)')),
          h('details', null, h('summary', null, 'Xem dạng bảng'), h('table.qt-bang', null, h('thead', null, h('tr', null, h('th', null, 'Ngày'), h('th', null, 'Tài khoản mới'))), h('tbody', null, d.ngay.filter((x) => x.n).reverse().map((x) => h('tr', null, h('td', { 'data-n': 'Ngày' }, dm(x)), h('td', { 'data-n': 'Tài khoản mới' }, so(x.n)))))))),
        h('div.two.even', null, moThu(d.mo_thu), (() => { const i = h('i'); i.style.width = Math.min(100, (mb / KHO) * 100) + '%'; return h('section.card', null, h('h2', null, 'Dung lượng dữ liệu'), h('div.qt-thanh', { 'aria-hidden': 'true' }, i), h('p', null, 'Đã dùng ' + so(Math.round(mb)) + ' MB trong ' + KHO + ' MB của gói Supabase miễn phí.'), mb > KHO * .8 && h('p.tk-bao.loi', null, 'Sắp đầy. Nâng gói Supabase trước khi hết chỗ, nếu không người dùng sẽ không lưu được dữ liệu mới.')); })()),
      ];
    });
  }
  function moThu(mo) {
    const doi = () => hoi(mo ? 'Khóa các mục Pro?' : 'Mở miễn phí các mục Pro?', mo ? 'Người ở gói Bình thường sẽ không dùng được các mục Pro nữa, và sổ giỗ của họ chỉ thêm được đến 5 người. Dữ liệu đã lưu vẫn giữ nguyên.' : 'Mọi người, kể cả khách chưa đăng nhập, sẽ dùng được các mục Pro.', mo ? 'Khóa mục Pro' : 'Mở miễn phí', () => rpc('qt_mo_thu', { p_mo: !mo }));
    return h('section.card', null, h('h2', null, 'Các mục Pro'), h('p', null, mo ? 'Đang mở miễn phí cho mọi người.' : 'Đang khóa. Chỉ tài khoản có gói Pro hoặc VIP dùng được.'), h('div', null, nut(mo ? 'Khóa mục Pro' : 'Mở miễn phí', doi)));
  }

  function nguoiDung(than) {
    const tim = h('input.fld', { id: 'tim', type: 'search', placeholder: 'Email hoặc tên', autocomplete: 'off' }), loc = chon('loc', LOC, st.loc), ds = h('div.qt-than'); tim.value = st.tim;
    const nap = () => tai(ds, () => rpc('qt_nguoi_dung', { p_tim: st.tim, p_loc: st.loc, p_trang: st.trang }), (d) => {
      const nhanGoi = (u) => h('span.qt-nhan' + (u.goi === 'free' ? '' : '.pro'), null, TEN[u.goi]);
      return [h('section.card', null, d.ds.length ? h('table.qt-bang', null, h('thead', null, h('tr', null, ['Tài khoản', 'Gói', 'Tham gia', 'Hoạt động gần nhất', ''].map((t) => h('th', null, t)))), h('tbody', null, d.ds.map((u) => h('tr', null,
        h('td', null, h('b', null, u.email || 'Không có email'), u.ten && h('small', null, u.ten), u.quan_tri && h('span.qt-nhan', null, 'Quản trị'), !u.xac_nhan && h('span.qt-nhan', null, 'Chưa xác nhận email'), u.khoa && h('span.qt-nhan.xau', null, 'Đang bị khóa')),
        h('td', { 'data-n': 'Gói' }, nhanGoi(u), u.goi !== 'free' && h('small', null, u.het_han ? 'đến ' + ngay(u.het_han) : 'không giới hạn')),
        h('td.so', { 'data-n': 'Tham gia' }, ngay(u.tao)), h('td.so', { 'data-n': 'Hoạt động gần nhất' }, ngay(u.vao, true) || 'Chưa đăng nhập'),
        h('td', null, h('div.qt-nut', null, nut('Quản lý', () => chiTiet(u, nap), 'pill', { 'aria-label': 'Quản lý ' + (u.email || u.id) }), u.goi !== 'free' && nut('Thu hồi', () => thuHoi(u, nap), 'pill', { 'aria-label': 'Thu hồi gói của ' + (u.email || u.id) }))))))) : h('p', null, st.trang > 1 ? 'Trang này không còn tài khoản nào.' : st.tim || st.loc !== 'tat_ca' ? 'Không có tài khoản nào khớp.' : 'Chưa có tài khoản nào.'),
      lat(d, st.trang, 'tài khoản', (n) => { st.trang = n; nap(); }))];
    });
    than.replaceChildren(h('form.card', { onsubmit: (e) => { e.preventDefault(); st.tim = tim.value.trim(); st.trang = 1; nap(); } }, h('div.qt-loc', null, o('Tìm người dùng', tim), o('Lọc', loc), h('button.pill.red', { type: 'submit' }, 'Tìm'))), ds);
    loc.addEventListener('change', () => { st.loc = loc.value; st.tim = tim.value.trim(); st.trang = 1; nap(); }); nap();
  }
  const lat = (d, t, ten, sang) => { const cuoi = Math.max(1, Math.ceil(d.tong / 25)); return h('div.qt-trang', null, h('span.mut', null, d.ds.length ? so((t - 1) * 25 + 1) + '–' + so((t - 1) * 25 + d.ds.length) + ' trong ' + so(d.tong) + ' ' + ten : ''), (cuoi > 1 || t > 1) && h('div', null, nut('Trước', () => sang(t - 1), 'pill', { disabled: t <= 1 }), nut('Sau', () => sang(t + 1), 'pill', { disabled: t >= cuoi }))); };

  /* Hộp thoại ---------------------------------------------------------------- */
  const dong = () => hop.close();
  const moHop = (...con) => { hop.replaceChildren(...con); if (!hop.open) hop.showModal(); };
  /* Chạy một việc, khóa mọi nút trong hộp khi chờ. */
  async function chay(b, viec, xong) {
    const ds = [...hop.querySelectorAll('button,select')].filter((x) => !x.disabled); ds.forEach((x) => (x.disabled = true)); nhan(b, 'Đang lưu…');
    try { await xong(await viec()); } catch (e) { nhan(b, loi(e), true); } finally { ds.forEach((x) => (x.disabled = false)); }
  }
  function hoi(tua, chu, nutChu, viec) {
    const b = bao(); moHop(h('h2', { id: 'hop-ten' }, tua), h('p', null, chu), b, h('div.qt-nut', null, nut(nutChu, () => chay(b, viec, () => { dong(); ve(); }), 'pill.red'), nut('Hủy', dong)));
  }
  function thuHoi(u, nap) {
    const b = bao(), ten = TEN[u.goi];
    moHop(h('h2', { id: 'hop-ten' }, 'Thu hồi gói ' + ten + '?'), h('p', null, (u.email || 'Tài khoản này') + ' về gói Bình thường ngay, phần thời gian còn lại' + (u.het_han ? ' đến ' + ngay(u.het_han) : '') + ' sẽ mất. Dữ liệu đã lưu vẫn giữ nguyên.'),
      h('p.mut', null, 'Tiền đã trả không tự hoàn. Nếu cần hoàn, bạn chuyển lại trong ứng dụng ngân hàng.'), b,
      h('div.qt-nut', null, nut('Thu hồi gói ' + ten, () => chay(b, () => rpc('qt_cap_goi', { p_id: u.id, p_goi: 'free', p_thang: null }), () => { Object.assign(u, { goi: 'free', het_han: null }); nap(); chiTiet(u, nap); nhan(hop.querySelector('.tk-bao'), 'Đã thu hồi gói ' + ten + '.'); }), 'pill.red'), nut('Hủy', () => chiTiet(u, nap))));
  }
  function chiTiet(u, nap) {
    const goi = chon('dgoi', [['pro', 'Pro'], ['vip', 'VIP']], u.goi === 'free' ? 'pro' : u.goi), thang = chon('dthang', THANG, '12'), b1 = bao(), b2 = bao(), kq = h('p.mut'), luu = nut('', () => chay(b1, () => rpc('qt_cap_goi', { p_id: u.id, p_goi: goi.value, p_thang: thang.value ? +thang.value : null }), (han) => { Object.assign(u, { goi: goi.value, het_han: han }); nap(); chiTiet(u, nap); nhan(hop.querySelector('.tk-bao'), 'Đã lưu.'); }), 'pill.red');
    const tinh = () => {
      const cong = goi.value === u.goi && u.het_han; luu.textContent = cong ? 'Gia hạn' : 'Cấp gói ' + TEN[goi.value];
      kq.textContent = !thang.value ? 'Dùng không giới hạn thời gian.' : cong ? 'Cộng thêm vào hạn hiện tại, ' + ngay(u.het_han) + '.' : u.goi !== 'free' ? 'Tính từ hôm nay và thay cho gói ' + TEN[u.goi] + ' đang dùng.' : 'Tính từ hôm nay.';
    };
    goi.addEventListener('change', tinh); thang.addEventListener('change', tinh); tinh();
    const tt = [['Tên', u.ten || 'Chưa điền'], ['Tham gia', ngay(u.tao, true)], ['Email', u.xac_nhan ? 'Đã xác nhận' : 'Chưa xác nhận'], ['Hoạt động', ngay(u.vao, true) || 'Chưa đăng nhập'], ['Gói', TEN[u.goi] + (u.goi === 'free' ? '' : u.het_han ? ', đến ' + ngay(u.het_han) : ', không giới hạn')], ['Đã lưu', so(u.nhac) + ' nhắc việc, ' + so(u.gio) + ' người trong sổ giỗ']];
    let chac = false; const nk = nut(u.khoa ? 'Mở khóa tài khoản' : 'Khóa tài khoản', () => {
      if (!u.khoa && !chac) { chac = true; nk.textContent = 'Bấm lần nữa để khóa'; nk.className = 'pill red'; return; }
      chay(b2, () => rpc('qt_khoa', { p_id: u.id, p_khoa: !u.khoa }), () => { u.khoa = !u.khoa; nap(); chiTiet(u, nap); nhan(hop.querySelectorAll('.tk-bao')[1], u.khoa ? 'Đã khóa.' : 'Đã mở khóa.'); });
    });
    moHop(...[h('div.qt-dau', null, h('h2', { id: 'hop-ten' }, u.email || 'Không có email'), nut('Đóng', dong)), h('dl.qt-tt', null, tt.map(([k, v]) => [h('dt', null, k), h('dd', null, v)])),
      h('section', null, h('h3', null, u.goi === 'free' ? 'Cấp gói' : 'Gia hạn hoặc đổi gói'), h('div.qt-hai', null, o('Gói', goi), o('Thời gian', thang)), kq, b1, h('div', null, luu)),
      u.goi !== 'free' && h('section', null, h('h3', null, 'Thu hồi gói'), h('div', null, nut('Thu hồi gói ' + TEN[u.goi], () => thuHoi(u, nap)))),
      h('section', null, h('h3', null, 'Khóa tài khoản'), u.quan_tri ? h('p.mut', null, 'Không khóa được tài khoản quản trị.') : [h('p.mut', null, u.khoa ? 'Người này đang không đăng nhập được.' : 'Người này sẽ không đăng nhập được nữa. Máy đang đăng nhập bị thoát trong vòng một giờ. Dữ liệu vẫn giữ nguyên.'), b2, h('div', null, nk)])].filter(Boolean));
  }

  /* Bán hàng ----------------------------------------------------------------- */
  const tien = (n) => so(n) + 'đ';
  function banHang(than) {
    const tren = h('div.qt-than'), don = h('div.qt-than');
    /* Hai phần tải riêng: đổi bộ lọc đơn không vẽ lại ô cài đặt đang sửa dở. */
    const napTren = async () => {
      try { tren.replaceChildren(...veBan(await rpc('qt_ban_hang'), napTren).flat().filter(Boolean)); }
      catch (e) { tren.replaceChildren(h('section.card', null, h('p', null, loi(e)), h('div', null, nut('Tải lại', napTren)))); }
    };
    const napDon = () => tai(don, () => rpc('qt_don_hang', { p_tim: st.dtim, p_loc: st.dloc, p_trang: st.dtrang }), (d) => veDon(d, () => { napTren(); napDon(); }, napDon));
    tren.append(h('p.mut', null, 'Đang tải…'));
    const tim = h('input.fld', { id: 'dtim', type: 'search', placeholder: 'Mã đơn hoặc email', autocomplete: 'off' }), loc = chon('dloc', [['tat_ca', 'Tất cả'], ['cho', 'Chờ trả tiền'], ['xong', 'Đã trả tiền']], st.dloc); tim.value = st.dtim;
    const loc_ = () => { st.dtim = tim.value.trim(); st.dloc = loc.value; st.dtrang = 1; napDon(); };
    than.replaceChildren(tren, h('form.card', { onsubmit: (e) => { e.preventDefault(); loc_(); } }, h('h2', null, 'Đơn hàng'), h('div.qt-loc', null, o('Tìm đơn', tim), o('Lọc', loc), h('button.pill.red', { type: 'submit' }, 'Tìm'))), don);
    loc.addEventListener('change', loc_); napTren(); napDon();
  }
  function veBan(d, lai) {
    const the = (t, n, phu) => h('div', null, h('span', null, t), h('b', null, n), phu && h('small', null, phu)), dangBan = d.mo_ban && !d.mo_thu, coTk = !!d.so_tk, b = bao(), b2 = h('p.tk-bao', { role: 'status', id: 'bluu' });
    const gia = h('input.fld', { id: 'bgia', type: 'number', min: 10000, max: 10000000, step: 1000, required: true, value: d.gia }), nh = chon('bnh', [['', 'Chọn ngân hàng'], ...NH], d.ma_nh || ''), stk = h('input.fld', { id: 'bstk', autocomplete: 'off', required: true, pattern: '[A-Za-z0-9]{5,25}', maxlength: 25, value: d.so_tk || '' }), chu = h('input.fld', { id: 'bchu', autocomplete: 'off', required: true, maxlength: 80, value: d.chu_tk || '' });
    nh.required = true;
    const dia = cfg.url + '/functions/v1/sepay', chep = nut('Chép', async () => { try { await navigator.clipboard.writeText(dia); chep.textContent = 'Đã chép'; } catch { nhan(b2, 'Không chép được. Bạn bôi đen địa chỉ để chép.', true); } });
    const doi = () => hoi(dangBan ? 'Dừng bán Pro?' : 'Mở bán Pro?', dangBan ? 'Người dùng không mua được nữa. Ai đã mua vẫn dùng đến hết hạn. Các mục Pro vẫn khóa với người chưa mua.' : 'Người dùng sẽ thấy nút Mua Pro giá ' + tien(d.gia) + ' cho ' + d.thang + ' tháng. Các mục Pro hết mở miễn phí, ai chưa mua sẽ bị khóa.' + (d.sepay_luc ? '' : ' SePay chưa báo giao dịch nào về, bạn nên mua thử một đơn trước.'), dangBan ? 'Dừng bán' : 'Mở bán', () => rpc('qt_mo_ban', { p_mo: !dangBan }));
    const LY = { thieu: 'Chưa đủ tiền', trung: 'Đơn này đã trả trước đó', can_xem: 'Đủ tiền nhưng chưa mở được gói', khong_khop: 'Không có mã đơn' };
    return [
      h('div.qt-so', null, the('Doanh thu tháng này', tien(d.tien_thang), so(d.xong_thang) + ' đơn'), the('Tổng doanh thu', tien(d.tien), so(d.xong) + ' đơn'), the('Chờ trả tiền', so(d.cho), 'trong 7 ngày qua'), the('Cần xem', so(d.can_xem.length), 'giao dịch chưa khớp')),
      d.can_xem.length > 0 && h('section.card', null, h('h2', null, 'Giao dịch cần xem'), h('p.mut', null, 'Tiền đã về nhưng Pro chưa tự mở. Tìm đơn ở danh sách bên dưới rồi bấm “Đã nhận tiền”, hoặc hoàn tiền trong ứng dụng ngân hàng. Xong thì đánh dấu.'), b,
        h('table.qt-bang', null, h('thead', null, h('tr', null, ['Lúc', 'Số tiền', 'Nội dung', 'Lý do', ''].map((t) => h('th', null, t)))), h('tbody', null, d.can_xem.map((g) => h('tr', null, h('td.so', null, ngay(g.luc, true)), h('td.so', { 'data-n': 'Số tiền' }, tien(g.so_tien)), h('td', { 'data-n': 'Nội dung' }, g.noi_dung || '(trống)'), h('td', { 'data-n': 'Lý do' }, LY[g.trang_thai], g.ma && h('small', null, g.ma + (g.email ? ', ' + g.email : ''))), h('td', null, nut('Đã xử lý', () => chay(b, () => rpc('qt_xong_giao_dich', { p_id: g.id }), lai), 'pill', { 'aria-label': 'Đã xử lý giao dịch ' + g.id }))))))),
      h('div.two.even', null,
        h('form.card', { onsubmit: (e) => { e.preventDefault(); chay(b2, () => rpc('qt_luu_ban_hang', { p_gia: +gia.value, p_ma_nh: nh.value, p_ten_nh: nh.selectedOptions[0].textContent, p_so_tk: stk.value.trim(), p_chu_tk: chu.value.trim() }), async () => { await lai(); nhan(document.getElementById('bluu'), 'Đã lưu.'); }); } },
          h('h2', null, 'Giá và tài khoản nhận tiền'), o('Giá Pro cho ' + d.thang + ' tháng (đồng)', gia), o('Ngân hàng', nh), o('Số tài khoản', stk), o('Tên chủ tài khoản', chu), h('p.mut', null, 'Nếu SePay cấp số tài khoản ảo (VA) để nhận tiền thì điền số đó.'), b2, h('div', null, h('button.pill.red', { type: 'submit' }, 'Lưu'))),
        h('div.qt-than', null,
          h('section.card', null, h('h2', null, 'Bán Pro'), h('p', null, dangBan ? 'Đang bán, giá ' + tien(d.gia) + ' cho ' + d.thang + ' tháng.' : d.mo_ban ? 'Tạm dừng, vì các mục Pro đang mở miễn phí.' : coTk ? 'Chưa mở bán. Chỉ quản trị viên thấy nút mua để thử.' : 'Chưa mở bán. Điền tài khoản nhận tiền trước.'), h('div.qt-nut', null, nut(dangBan ? 'Dừng bán' : 'Mở bán', doi, dangBan ? 'pill' : 'pill.red', { disabled: !coTk }), coTk && h('a.pill', { href: '../?mua' }, dangBan ? 'Xem trang mua' : 'Mua thử'))),
          h('section.card', null, h('h2', null, 'Kết nối SePay'), h('p', null, d.sepay_luc ? 'Giao dịch gần nhất SePay báo về: ' + ngay(d.sepay_luc, true) + '.' : 'SePay chưa báo giao dịch nào về.'), h('p.mut', null, 'Địa chỉ webhook để dán vào SePay:'), h('p', null, h('code.qt-ma', null, dia)), h('div', null, chep)))),
    ];
  }
  function veDon(d, xong, nap) {
    return [h('section.card', null, d.ds.length ? h('table.qt-bang', null, h('thead', null, h('tr', null, ['Đơn', 'Tài khoản', 'Số tiền', 'Tạo lúc', 'Trạng thái'].map((t) => h('th', null, t)))), h('tbody', null, d.ds.map((x) => h('tr', null, h('td', null, h('b', null, x.ma)), h('td', { 'data-n': 'Tài khoản' }, x.email || 'Đã xóa'), h('td.so', { 'data-n': 'Số tiền' }, tien(x.so_tien)), h('td.so', { 'data-n': 'Tạo lúc' }, ngay(x.tao, true)),
      h('td', { 'data-n': 'Trạng thái' }, x.trang_thai === 'xong' ? [h('span.qt-nhan.pro', null, 'Đã trả'), h('small', null, ngay(x.xong, true) + (x.cach === 'tay' ? ', duyệt tay' : ''))] : [h('span.qt-nhan', null, 'Chờ trả tiền'), nut('Đã nhận tiền', () => { const b = bao(); moHop(h('h2', { id: 'hop-ten' }, 'Mở Pro cho đơn ' + x.ma + '?'), h('p', null, 'Chỉ bấm khi bạn đã thấy ' + tien(x.so_tien) + ' trong tài khoản ngân hàng. ' + (x.email || 'Tài khoản này') + ' sẽ có Pro ' + x.thang + ' tháng.'), b, h('div.qt-nut', null, nut('Đã nhận tiền, mở Pro', () => chay(b, () => rpc('qt_duyet_don', { p_id: x.id }), () => { dong(); xong(); }), 'pill.red'), nut('Hủy', dong))); }, 'pill', { 'aria-label': 'Đã nhận tiền đơn ' + x.ma })]))))) : h('p', null, st.dtim || st.dloc !== 'tat_ca' ? 'Không có đơn nào khớp.' : 'Chưa có đơn hàng nào.'),
      lat(d, st.dtrang, 'đơn', (n) => { st.dtrang = n; nap(); }))];
  }

  function nhatKy(than) {
    const CHU = { cap_goi: (c) => (c.goi === 'free' ? 'Thu hồi gói, về Bình thường' : 'Cấp gói ' + (TEN[c.goi] || c.goi) + (c.het_han ? ', dùng đến ' + ngay(c.het_han) : ', không giới hạn')), khoa: () => 'Khóa tài khoản', mo_khoa: () => 'Mở khóa tài khoản', mo_thu: (c) => (c.mo ? 'Mở miễn phí các mục Pro' : 'Khóa các mục Pro'), mua_goi: (c) => 'Mua gói ' + TEN[c.goi] + ', ' + tien(c.so_tien) + ', đơn ' + c.ma, duyet_don: (c) => 'Duyệt tay đơn ' + c.ma + ', ' + tien(c.so_tien), ban_hang: (c) => 'Đổi giá hoặc tài khoản nhận tiền: ' + tien(c.gia) + ', ' + c.ten_nh + ' ' + c.so_tk, mo_ban: (c) => (c.mo ? 'Mở bán Pro' : 'Dừng bán Pro'), xem_giao_dich: (c) => 'Đánh dấu đã xử lý giao dịch ' + c.giao_dich };
    const CHUNG = ['mo_thu', 'mo_ban', 'ban_hang', 'xem_giao_dich'];
    const nap = () => tai(than, () => rpc('qt_nhat_ky', { p_trang: st.nk }), (d) => [h('section.card', null, d.ds.length ? h('table.qt-bang', null, h('thead', null, h('tr', null, ['Lúc', 'Việc', 'Tài khoản', 'Người làm'].map((t) => h('th', null, t)))), h('tbody', null, d.ds.map((x) => h('tr', null, h('td.so', null, ngay(x.luc, true)), h('td', null, CHU[x.viec] ? CHU[x.viec](x.ct) : x.viec), h('td', { 'data-n': 'Tài khoản' }, x.ten || (CHUNG.includes(x.viec) ? 'Toàn hệ thống' : 'Đã xóa')), h('td', { 'data-n': 'Người làm' }, x.ai || (x.viec === 'mua_goi' ? 'Tự động' : 'Đã xóa')))))) : h('p', null, 'Chưa có thay đổi nào. Mỗi lần đổi gói, khóa tài khoản, bán hàng hoặc mở, khóa mục Pro sẽ được ghi ở đây.'), lat(d, st.nk, 'thay đổi', (n) => { st.nk = n; nap(); }))]);
    nap();
  }

  /* Bắt đầu ------------------------------------------------------------------ */
  async function vao(user) {
    const id = user?.id ?? null; if (id === uid) return; uid = id; lan++; if (hop.open) dong();
    $('toi').replaceChildren(...(user ? [h('span', null, user.email), nut('Đăng xuất', thoat)] : []));
    if (!user) return dangNhap();
    const mo = async () => {
      trang.replaceChildren(h('p.mut', null, 'Đang tải…'));
      try { const co = await rpc('la_quan_tri'); if (uid !== id) return; if (co) ve(); else khongQuyen(user.email); }
      catch (e) { if (uid === id) trang.replaceChildren(h('section.card.qt-vao', null, h('p', null, loi(e)), h('div', null, nut('Tải lại', mo)))); }
    };
    mo();
  }
  /* Không gọi Supabase ngay trong callback: thư viện đang giữ khóa phiên. */
  db.auth.onAuthStateChange((_, s) => setTimeout(() => vao(s?.user), 0));
})();
