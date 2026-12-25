/* Trang đăng nhập và trang tài khoản: đổi trạng thái của store.js thành nội dung cho mẫu trong index.html.
   s là trạng thái giao diện, dat là setState, go(v) mở một màn hình. Dùng hàm lịch của app.js. */
const TK_NHAN = { vao: ['Đăng nhập', 'Đăng nhập', 'Đang đăng nhập…'], moi: ['Tạo tài khoản', 'Tạo tài khoản', 'Đang tạo…'], quen: ['Quên mật khẩu', 'Gửi thư đặt lại mật khẩu', 'Đang gửi…'], thu: ['Đăng nhập qua thư', 'Gửi liên kết đăng nhập', 'Đang gửi…'], dat: ['Đặt mật khẩu mới', 'Lưu mật khẩu mới', 'Đang lưu…'] };
const mucTaiKhoan = (s, dat, go) => {
  const S = Store.state, che = S.recovery ? 'dat' : s.tk || 'vao', co = !!S.user, ok = S.canSignIn && !S.checking;
  const chu = (k) => (e) => dat({ [k]: e.target.value }), sang = (tk) => () => dat({ tk, msg: '', mk: '', mk2: '' });
  /* Chạy một việc với máy chủ, khóa nút trong lúc chờ rồi hiện lời nhắn. */
  const lam = async (nut, viec, khi) => { if (s.busy) return; dat({ busy: nut, msg: '', loi: false, noi_: nut }); const k = await viec(); dat({ busy: '', msg: k.msg, loi: !k.ok, ...(k.ok && khi ? khi : {}) }); };
  const mail = (s.mail || '').trim(), mk = s.mk || '', mk2 = s.mk2 || '', canMk = ['vao', 'moi', 'dat'].includes(che), canLai = che === 'moi' || che === 'dat';
  const mkSai = () => (mk.length < 8 ? 'Mật khẩu cần ít nhất 8 ký tự.' : mk !== mk2 ? 'Hai ô mật khẩu chưa giống nhau.' : '');
  const gui = (e) => {
    e.preventDefault();
    const sai = canLai ? mkSai() : ''; if (sai) return dat({ msg: sai, loi: true });
    const xoa = { mk: '', mk2: '' };
    if (che === 'vao') lam('dn', () => Store.signInPassword(mail, mk), xoa);
    else if (che === 'moi') lam('dn', () => Store.signUp(mail, mk, (s.tkTen || '').trim()), xoa);
    else if (che === 'quen') lam('dn', () => Store.forgot(mail));
    else if (che === 'thu') lam('dn', () => Store.signIn(mail));
    else lam('dn', () => Store.setPassword(mk), xoa);
  };
  const P = S.profile || { ten: '', ngay: '', gio: '', gioi: '', noi: '' }, F = { ...P, ...s.hs }, doi = Object.keys(P).some((k) => P[k] !== F[k]), o = (k) => (e) => dat({ hs: { ...s.hs, [k]: e.target.value } });
  const j = unIso(F.ngay), bl = j ? lunar(j) : null, tenHien = P.ten || (S.user?.email || '').split('@')[0];
  const ngayVN = (t) => { const d = new Date(new Date(t).getTime() + 7 * 36e5); return d.getUTCDate() + '/' + (d.getUTCMonth() + 1) + '/' + d.getUTCFullYear(); };
  return {
    on: co, off: !co, khach: !co && ok, wait: S.checking, http: !S.secure, down: S.secure && !S.canSignIn,
    /* Trang đăng nhập */
    form: ok, tieu: TK_NHAN[che][0], nut: TK_NHAN[che][s.busy === 'dn' ? 2 : 1], busy: !!s.busy, gui, the: che === 'vao' || che === 'moi',
    tabVao: che === 'vao' ? 'on' : '', tabMoi: che === 'moi' ? 'on' : '', ariaVao: che === 'vao' ? 'true' : 'false', ariaMoi: che === 'moi' ? 'true' : 'false',
    coMail: che !== 'dat', coTen: che === 'moi', coMk: canMk, coLai: canLai, laVao: che === 'vao', lui: che === 'quen' || che === 'thu', laDat: che === 'dat',
    moTa: { moi: 'Dùng tài khoản để xem nhắc việc và sổ giỗ trên nhiều thiết bị.', quen: 'Nhập email của tài khoản. Bạn sẽ nhận một liên kết để đặt mật khẩu mới.', thu: 'Bạn nhận một liên kết trong thư và đăng nhập mà không cần mật khẩu.', dat: 'Chọn mật khẩu mới cho tài khoản ' + (S.user?.email || '') + '.' }[che] || 'Xem lịch không cần tài khoản.',
    nhanMk: che === 'vao' ? 'Mật khẩu' : 'Mật khẩu, ít nhất 8 ký tự', acMk: che === 'vao' ? 'current-password' : 'new-password', kieu: s.hien ? 'text' : 'password', hien: !!s.hien, doiHien: () => dat({ hien: !s.hien }),
    mail: s.mail || '', setMail: chu('mail'), ten: s.tkTen || '', setTen: chu('tkTen'), mk, setMk: chu('mk'), mk2, setMk2: chu('mk2'),
    toVao: sang('vao'), toMoi: sang('moi'), toQuen: sang('quen'), toThu: sang('thu'), boQua: () => { Store.skipRecovery(); dat({ msg: '', mk: '', mk2: '' }); },
    moVao: () => { dat({ tk: 'vao', msg: '' }); go('dn'); }, moMoi: () => { dat({ tk: 'moi', msg: '' }); go('dn'); },
    msg: s.msg || (S.codeFailed ? 'Chưa đăng nhập được từ liên kết này. Nếu bạn vừa xác nhận tài khoản, hãy đăng nhập bằng mật khẩu. Liên kết đăng nhập và đặt lại mật khẩu phải mở bằng đúng trình duyệt đã gửi yêu cầu.' : ''), msgC: s.loi ? 'tk-bao loi' : 'tk-bao',
    /* Trang tài khoản */
    chuCai: co ? (tenHien[0] || '?').toUpperCase() : '', tenHien, email: S.user?.email, tu: S.user?.created ? ngayVN(S.user.created) : '',
    hsDang: S.profileStatus === 'loading', hsLoi: S.profileStatus === 'error', hsCo: S.profileStatus === 'ready', taiLai: () => Store.reloadProfile(),
    F, setF: { ten: o('ten'), ngay: o('ngay'), gio: o('gio'), gioi: o('gioi'), noi: o('noi') }, amSinh: bl ? 'Âm lịch ' + bl.d + '/' + bl.m + (bl.leap ? ' nhuận' : '') + ' năm ' + ccY(bl.y) + ', tuổi ' + CON[md(bl.y + 8, 12)] + (F.gio ? ', giờ ' + gioChi(F.gio) : '') : '',
    hsKhach: !co, hsCu: co && S.guestProfile && S.profileStatus === 'ready', chepHs: () => lam('hs', () => Store.adoptProfile(), { hs: undefined }),
    hsNut: s.busy === 'hs' ? 'Đang lưu…' : 'Lưu hồ sơ', hsKhoa: !doi || !!s.busy,
    luu: (e) => { e.preventDefault(); if (F.ngay && (!j || F.ngay < '1900-01-01' || j > nowVN())) return dat({ msg: 'Ngày sinh từ năm 1900 đến hôm nay.', loi: true, noi_: 'hs' }); lam('hs', () => Store.saveProfile(F), { hs: undefined }); },
    /* Lời nhắn hiện ngay trong thẻ vừa bấm */
    m: { khach: s.noi_ === 'hs' ? '' : s.msg || '', hs: s.noi_ === 'hs' ? s.msg : '', mk: s.noi_ === 'mk' ? s.msg : '', ra: s.noi_ === 'ra' ? s.msg : '', xoa: s.noi_ === 'xoa' ? s.msg : '' },
    mkMo: !!s.mkMo, mkDong: !s.mkMo, moMk: () => dat({ mkMo: true, mk: '', mk2: '', msg: '' }), dongMk: () => dat({ mkMo: false, mk: '', mk2: '', msg: '' }), mkNut: s.busy === 'mk' ? 'Đang lưu…' : 'Lưu mật khẩu',
    luuMk: (e) => { e.preventDefault(); const sai = mkSai(); if (sai) return dat({ msg: sai, loi: true, noi_: 'mk' }); lam('mk', () => Store.setPassword(mk), { mk: '', mk2: '', mkMo: false }); },
    sync: S.ketGio ? 'Sổ giỗ đã đủ ' + Goi.GIO_TOI_DA + ' người, ' + S.ketGio + ' mục mới chỉ lưu trên thiết bị này' : { guest: 'Chỉ lưu trên thiết bị này', syncing: 'Đang đồng bộ', synced: 'Đã đồng bộ', waiting: 'Chờ mạng để đồng bộ' }[S.status], nNhac: S.items.filter((e) => e.kind === 'nhac').length, nGio: S.items.filter((e) => e.kind === 'gio').length,
    has: co && S.guest > 0, guest: S.guest, adopt: () => { if (S.items.filter((e) => e.kind === 'gio').length + Store.guestGio() > Goi.hanGio()) return dat({ msg: 'Gói Bình thường lưu tối đa ' + Goi.GIO_TOI_DA + ' người trong sổ giỗ. Bạn xóa bớt rồi chuyển lại nhé.', loi: true, noi_: 'ra' }); const ok = Store.adoptGuest(); dat({ msg: ok ? 'Đã chuyển vào tài khoản.' : 'Không lưu được: bộ nhớ trình duyệt bị chặn hoặc đã đầy.', loi: !ok, noi_: 'ra' }); },
    out: () => lam('ra', () => Store.signOut(), { hs: undefined, tk: 'vao' }), outAll: () => lam('ra', () => Store.signOutAll(), { hs: undefined, tk: 'vao' }),
    xoaMo: !!s.xoaMo, xoaDong: !s.xoaMo, moXoa: () => dat({ xoaMo: true, xoaChu: '', msg: '' }), dongXoa: () => dat({ xoaMo: false, msg: '' }), xoaChu: s.xoaChu || '', setXoa: chu('xoaChu'), xoaKhoa: (s.xoaChu || '').trim().toUpperCase() !== 'XÓA' || !!s.busy, xoaNut: s.busy === 'xoa' ? 'Đang xóa…' : 'Xóa vĩnh viễn',
    xoa: (e) => { e.preventDefault(); lam('xoa', () => Store.deleteAccount(), { xoaMo: false, xoaChu: '', hs: undefined, tk: 'vao' }); },
  };
};
const gioChi = (t) => CHI[md(fl((+t.split(':')[0] + 1) / 2), 12)];
/* Hồ sơ điền sẵn vào Tử vi, Xem tuổi và Văn khấn. Chỉ điền ô người dùng chưa sửa; hồ sơ đổi thì đổi theo.
   Năm sinh của vợ chồng, bố mẹ: điền vào phía của người dùng, theo giới tính. */
const dienSan = (p) => {
  const j = unIso(p?.ngay), nam = j ? String(lunar(j).y) : ''; if (!p) return {};
  return { ...(p.ten && { ten: p.ten }), ...(p.noi && { noi: p.noi }), ...(j && { bIso: p.ngay, xtSinh: nam, ...(p.gioi && { [p.gioi === 'nam' ? 'xtChong' : 'xtVo']: nam }) }), ...(p.gio && { bTime: p.gio }), ...(p.gioi && { xtGioi: p.gioi }) };
};
/* Dòng hồ sơ ở đầu Tử vi và từng công cụ Xem tuổi. `o` là các ô màn hình đó đang dùng, `san` là giá trị từ hồ sơ. */
const dongHoSo = (s, san, o, dat, go) => {
  const p = Store.state.profile, j = unIso(p?.ngay), khac = o.filter((k) => k in san && s[k] !== san[k]);
  return { co: !!j, chua: !j && Store.state.profileStatus === 'ready', khac: !!j && khac.length > 0, dung: j ? (khac.length ? 'Bạn đang xem thông tin khác với hồ sơ' : 'Đang dùng hồ sơ' + (p.ten ? ' của ' + p.ten : ' của bạn')) + ': sinh ' + dmy(j) + (p.gio ? ', ' + p.gio : '') + '.' : '',
    lai: () => dat(Object.fromEntries(khac.map((k) => [k, san[k]]))), sua: () => { dat({ msg: '' }); go('toi'); setTimeout(() => document.getElementById('hngay')?.focus(), 60); } };
};
