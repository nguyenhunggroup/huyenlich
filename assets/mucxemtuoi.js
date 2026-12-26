/* Các công cụ xem tuổi, vận hạn: đổi kết quả của xemtuoi.js thành nội dung để mẫu trong index.html hiển thị.
   Dùng các hàm lịch khai báo trong app.js, nên chỉ gọi khi giao diện đã chạy. */
/* [mã, tên, mô tả, nhóm]. Hình: Material Design Icons. */
const MUC_XT = [['xong', 'Xem tuổi xông đất', 'Chọn tuổi xông nhà đầu năm hợp gia chủ', 0],
  ['vochong', 'Xem tuổi vợ chồng', 'Xem tuổi vợ chồng và cách hóa giải xung khắc', 0],
  ['kethon', 'Xem tuổi kết hôn', 'Tuổi của bạn kết hôn với tuổi nào thì hợp', 0],
  ['tuoinha', 'Xem tuổi làm nhà', 'Chọn năm làm nhà hợp tuổi', 0],
  ['sinhcon', 'Xem tuổi sinh con', 'Chọn năm sinh con hợp tuổi bố mẹ', 0],
  ['lamanh', 'Xem tuổi làm ăn', 'Tìm tuổi hợp để hùn vốn, làm ăn', 0],
  ['hop', 'Xem tuổi hợp nhau', 'Tuổi của bạn hợp với những tuổi nào', 0],
  ['han', 'Vận hạn', 'Sao, hạn, Tam tai của một người trong năm', 1],
  ['nam', 'Hạn theo năm', 'Xem trước hạn trong 12 năm liền', 1],
  ['giai', 'Cách hóa giải hạn', 'Các cách dân gian vẫn làm', 1],
  ['nha', 'Làm nhà', 'Ngày động thổ, cất nóc, nhập trạch và hướng kiêng', 1],
  ['muon', 'Mượn tuổi làm nhà', 'Tuổi có thể nhờ và các bước làm lễ', 1],
  ['sinh', 'Chọn ngày giờ sinh mổ', 'Trong khoảng ngày bác sĩ cho phép', 1],
  ['huong', 'Hướng xuất hành', 'Tính hướng tới nơi bạn đến, hướng tốt theo ngày', 1]];
/* Công cụ thuộc gói Pro. Mã không có trong danh sách là miễn phí. */
const PRO_XT = ['kethon', 'tuoinha', 'sinhcon', 'lamanh', 'nam', 'nha', 'muon'];
const HINH_XT = {"xong": "M12 3c-1.11 0-2 .89-2 2H3v14H2v2h20v-2h-1V5c0-1.11-.89-2-2-2zm0 2h7v14h-7zm-7 6h2v2H5z", "vochong": "M15 14c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4m0-2a4 4 0 0 0 4-4a4 4 0 0 0-4-4a4 4 0 0 0-4 4a4 4 0 0 0 4 4M5 15l-.6-.5C2.4 12.6 1 11.4 1 9.9c0-1.2 1-2.2 2.2-2.2c.7 0 1.4.3 1.8.8c.4-.5 1.1-.8 1.8-.8C8 7.7 9 8.6 9 9.9c0 1.5-1.4 2.7-3.4 4.6z", "kethon": "M12 10L8 4.4L9.6 2h4.8L16 4.4zm3.5-3.2l-1.2 1.7c2.2.9 3.7 3 3.7 5.5a6 6 0 0 1-6 6a6 6 0 0 1-6-6c0-2.5 1.5-4.6 3.7-5.5L8.5 6.8C5.8 8.1 4 10.8 4 14a8 8 0 0 0 8 8a8 8 0 0 0 8-8c0-3.2-1.8-5.9-4.5-7.2", "tuoinha": "m12 3l8 6v12h-5v-7H9v7H4V9z", "sinhcon": "M13 2v8h8a8 8 0 0 0-8-8m6.32 13.89A7.95 7.95 0 0 0 21 11H6.44L5.5 9H2v2h2.22s1.89 4.07 2.12 4.42C5.24 16 4.5 17.17 4.5 18.5A3.5 3.5 0 0 0 8 22c1.76 0 3.22-1.3 3.46-3h2.08c.24 1.7 1.7 3 3.46 3a3.5 3.5 0 0 0 3.5-3.5c0-1.04-.46-1.97-1.18-2.61M8 20a1.5 1.5 0 0 1-1.5-1.5A1.5 1.5 0 0 1 8 17a1.5 1.5 0 0 1 1.5 1.5A1.5 1.5 0 0 1 8 20m9 0a1.5 1.5 0 0 1-1.5-1.5A1.5 1.5 0 0 1 17 17a1.5 1.5 0 0 1 1.5 1.5A1.5 1.5 0 0 1 17 20", "lamanh": "M11 6h3l3.29-3.3a1 1 0 0 1 1.42 0l2.58 2.59a1 1 0 0 1 0 1.41L19 9h-8v2a1 1 0 0 1-1 1a1 1 0 0 1-1-1V8a2 2 0 0 1 2-2m-6 5v4l-2.29 2.29a1 1 0 0 0 0 1.41l2.58 2.59a1 1 0 0 0 1.42 0L11 17h4a1 1 0 0 0 1-1v-1h1a1 1 0 0 0 1-1v-1h1a1 1 0 0 0 1-1v-1h-7v1a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9Z", "hop": "M16 17v2H2v-2s0-4 7-4s7 4 7 4m-3.5-9.5A3.5 3.5 0 1 0 9 11a3.5 3.5 0 0 0 3.5-3.5m3.44 5.5A5.32 5.32 0 0 1 18 17v2h4v-2s0-3.63-6.06-4M15 4a3.4 3.4 0 0 0-1.93.59a5 5 0 0 1 0 5.82A3.4 3.4 0 0 0 15 11a3.5 3.5 0 0 0 0-7", "han": "M16.23 18L12 15.45L7.77 18l1.12-4.81l-3.73-3.23l4.92-.42L12 5l1.92 4.53l4.92.42l-3.73 3.23zM12 2C6.47 2 2 6.5 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10A10 10 0 0 0 12 2", "nam": "M9 10H7v2h2zm4 0h-2v2h2zm4 0h-2v2h2zm2-7h-1V1h-2v2H8V1H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2m0 16H5V8h14z", "giai": "M12.5 2c-1.66 0-3 3.34-3 5a3 3 0 0 0 3 3a3 3 0 0 0 3-3c0-1.66-1.34-5-3-5m0 4.5a1 1 0 0 1 1 1a1 1 0 0 1-1 1a1 1 0 0 1-1-1a1 1 0 0 1 1-1M10 11a1 1 0 0 0-1 1v8H7a1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1a1 1 0 0 0-1 1v1a3 3 0 0 0 3 3h12a1 1 0 0 0 1-1a1 1 0 0 0-1-1h-3v-8a1 1 0 0 0-1-1z", "nha": "M2 19.63L13.43 8.2l-.71-.7l1.42-1.43L12 3.89c1.2-1.19 3.09-1.19 4.27 0l3.6 3.61l-1.42 1.41h2.84l.71.71l-3.55 3.59l-.71-.71V9.62l-1.47 1.42l-.71-.71L4.13 21.76z", "muon": "M16 9c6 0 6 4 6 4v2h-6v-2s0-1.69-1.15-3.2c-.17-.23-.38-.45-.6-.66C14.77 9.06 15.34 9 16 9M2 13s0-4 6-4s6 4 6 4v2H2zm7 4v2h6v-2l3 3l-3 3v-2H9v2l-3-3zM8 1C6.34 1 5 2.34 5 4s1.34 3 3 3s3-1.34 3-3s-1.34-3-3-3m8 0c-1.66 0-3 1.34-3 3s1.34 3 3 3s3-1.34 3-3s-1.34-3-3-3", "sinh": "M2 22V7a1 1 0 0 1 1-1h4V2h10v4h4a1 1 0 0 1 1 1v15h-8v-5h-4v5zM9 4v6h2V8h2v2h2V4h-2v2h-2V4zM4 20h4v-3H4zm0-5h4v-3H4zm12 5h4v-3h-4zm0-5h4v-3h-4zm-6 0h4v-3h-4z", "huong": "M14.19 14.19L6 18l3.81-8.19L18 6m-6-4A10 10 0 0 0 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10A10 10 0 0 0 12 2m0 8.9a1.1 1.1 0 0 0-1.1 1.1a1.1 1.1 0 0 0 1.1 1.1a1.1 1.1 0 0 0 1.1-1.1a1.1 1.1 0 0 0-1.1-1.1"};
const NGUON_XT = {
  nh: 'Ngọc Hạp Ký, bản thông hành, chưa hiệu đính.', hk: 'Hiệp Kỷ Biện Phương Thư.', pt: 'Phạm Thiên Hỏa La Cửu Diệu, Đại Chính tạng số 1311.', nl: 'Nghi lễ, phần 8, Thích Hoàn Thông, Thư viện Quảng Đức.',
  dg: 'Tục dân gian Việt Nam, đối chiếu qua báo chí. Chưa tìm được sách gốc.',
};
/* Gắn ô tìm kiếm của Google vào khung trong trang. Một hàm duy nhất để React không gọi lại mỗi lần vẽ. */
let ggDat = null;
const ggGan = (khung) => { if (khung) DiaDiem.oTim((p) => ggDat({ xtDen: p.t, xtNoi: { ...p, o: p.t }, xtGg: false, xtBao: 'Đã lấy nơi đến từ Google Maps.' }), () => ggDat({ xtGg: false, xtGgLoi: true, xtBao: 'Google Maps trong trang đang không dùng được. Bấm lại để mở Google Maps ở thẻ mới, hoặc nhập nơi đến.' })).then((o) => { if (o && khung.isConnected && o.parentNode !== khung) { khung.replaceChildren(o); o.focus?.(); } }); };
const GG_REF = (dat) => { ggDat = dat; return ggGan; };
const tetNam = (y) => { let j = toJd(20, 1, y); while (lunar(j).d !== 1 || lunar(j).m !== 1) j++; return j; };
const mucXemTuoi = (s, now, set, dat, moNgay, moChon) => {
  const X = XemTuoi, k = MUC_XT.some((x) => x[0] === s.mod) ? s.mod : 'han', namToi = lunar(now + 60).y;
  const TOT = 'background:#DCEFD6;color:#1C5420', XAU = 'background:#F9D9D0;color:#8F1010', mau = (d) => (d > 0 ? TOT : d < 0 ? XAU : '');
  const dong = (t, sub, v, d, go) => ({ t, s: sub || '', co: !!sub, v: v || '', cv: !!v, st: mau(d || 0), go, cg: !!go, cl: go ? 'row xt-row' : 'row' });
  const ten = (y) => y + ' ' + ccY(y), doc = (v) => (/^\d{4}$/.test(String(v).trim()) ? +v : NaN);
  const sinh = doc(s.xtSinh ?? 1985), nam = doc(s.xtNam ?? namToi), gioi = s.xtGioi ?? 'nam', khach = String(s.xtKhach ?? '').trim();
  const o = { form: [], loi: '', kq: '', kqSt: '', nhom: [], ghi: [], nguon: [], la: null };
  const oSo = (id, t, v, key) => o.form.push({ id: 'xt-' + id, t, v, so: true, set: set(key) }), oNgay = (id, t, v, key) => o.form.push({ id: 'xt-' + id, t, v, ngay: true, set: set(key) }), oNoi = (id, t, v, key, goi) => o.form.push({ id: 'xt-' + id, t, v, noi: true, goi, set: set(key) });
  const hoiSinh = (t) => oSo('sinh', t, s.xtSinh ?? 1985, 'xtSinh'), hoiNam = (t) => oSo('nam', t, s.xtNam ?? namToi, 'xtNam'), hoiGioi = () => o.form.push({ id: 'xt-gioi', t: 'Giới tính', v: gioi, gioi: true, set: set('xtGioi') });
  const coNam = () => { if (!(nam >= 1950 && nam <= 2150)) o.loi = 'Nhập năm cần xem từ 1950 đến 2150.'; return !o.loi; };
  const coSinh = (min) => { if (coNam() && !(sinh >= 1900 && sinh <= nam)) o.loi = 'Nhập năm sinh từ 1900 đến ' + nam + '.'; if (!o.loi && X.tuoi(sinh, nam) < min) o.loi = 'Mục này tính từ ' + min + ' tuổi mụ.'; if (!o.loi && X.tuoi(sinh, nam) > 99) o.loi = 'Bảng tra chỉ có đến 99 tuổi mụ.'; return !o.loi; };
  const nhom = (t, rows, n) => o.nhom.push({ t, rows, n: n || '', cn: !!n }), ghi = (t, ...xs) => o.ghi.push({ t, xs }), ketQua = (t, d) => { o.kq = t; o.kqSt = mau(d); };
  const NHAC_AM = 'Năm sinh là năm âm lịch. Người sinh tháng 1 hoặc tháng 2 trước Tết thì nhập năm trước đó.';
  const TT = ['', 'Năm đầu', 'Năm giữa', 'Năm cuối'];
  const ngayRow = (j, sub, v, d) => dong(THU[md(j, 7)] + ', ' + dmy(j), 'Âm ' + lunar(j).d + '/' + lunar(j).m + ', ngày ' + ccD(j) + (sub ? '. ' + sub : ''), v, d, () => moNgay(j));

  if (k === 'han') {
    o.d = 'Xem các hạn dân gian của một người trong một năm.'; hoiSinh('Năm sinh âm lịch'); hoiGioi(); hoiNam('Năm cần xem');
    if (coSinh(10)) { const t = X.tuoi(sinh, nam), h = X.saoHan(t, gioi), tt = X.tamTai(sinh, nam), c = X.chiVoi(X.chiNam(sinh), X.chiNam(nam));
      ketQua('Tuổi ' + ccY(sinh) + ', năm ' + ten(nam) + ': ' + t + ' tuổi mụ, sao ' + h.sao.ten + ', hạn ' + h.han + '.');
      nhom('Kết quả', [dong('Sao ' + h.sao.ten, h.sao.y, h.d > 0 ? 'Tốt' : h.d < 0 ? 'Xấu' : 'Tốt xấu lẫn', h.d), dong('Hạn ' + h.han, h.hanY), dong('Tam tai', tt ? 'Tam tai kéo dài ba năm liền, 12 năm gặp một lần.' : '', tt ? TT[tt] : 'Không gặp', tt ? -1 : 1), dong('Tuổi so với năm', 'Tuổi ' + CHI[X.chiNam(sinh)] + ' gặp năm ' + CHI[X.chiNam(nam)], sinh !== nam && c.t === 'cùng chi' ? 'Năm tuổi' : c.t[0].toUpperCase() + c.t.slice(1), c.d)]); }
    ghi('Cách tính', NHAC_AM, 'Tuổi mụ bằng năm xem trừ năm sinh, cộng 1. Chín sao lần lượt thay nhau, nam và nữ theo hai thứ tự khác nhau. Tám hạn cũng xoay vòng theo tuổi mụ.', 'Lời của sao và hạn được tóm lại từ sách, không phải dự báo về một người cụ thể.');
    o.nguon = ['Sao: ' + NGUON_XT.nh + ' Vòng sao của nam và phần Thái Bạch: ' + NGUON_XT.pt, 'Hạn: ' + NGUON_XT.nl, 'Tam tai: ' + NGUON_XT.dg];
  }
  if (k === 'giai') {
    o.d = 'Các cách dân gian vẫn làm khi gặp năm hạn.'; hoiSinh('Năm sinh âm lịch'); hoiGioi(); hoiNam('Năm cần xem');
    if (coSinh(10)) { const t = X.tuoi(sinh, nam), h = X.saoHan(t, gioi), [d, den, giay, huong, vi] = h.sao.le, L = X.lamNha(sinh, nam), tu = Math.max(now, tetNam(nam)), ds = []; for (let j = tu; j < tetNam(nam + 1) && ds.length < 3; j++) if (lunar(j).d === d) ds.push(dmy(j));
      nhom('Lễ cúng sao ' + h.sao.ten, [dong('Ngày cúng', ds.length ? 'Gần nhất: ' + ds.join('; ') : '', 'Ngày ' + d + ' âm lịch'), dong('Số đèn, nến', '', den + ' ngọn'), dong('Giấy bài vị', vi ? 'Ghi: ' + vi : '', 'Màu ' + giay), dong('Hướng lạy', '', huong)], h.sao.khac ? 'Bản Ngọc Hạp Ký dùng ở đây thiếu mục Thái Bạch, nên phần này lấy theo sách Nghi lễ.' : 'Các tài liệu có thể ghi khác nhau về số đèn, màu giấy và hướng lạy. Đây là theo Ngọc Hạp Ký.');
      nhom('Việc nên để ý trong năm', [dong('Hạn ' + h.han, h.hanY), dong('Kim lâu, Hoang ốc', L.kl || !L.oc.tot ? 'Nếu định làm nhà: chọn năm khác, hoặc mượn tuổi.' : 'Năm này không phạm hai hạn này.'), dong('Tam tai', L.tt ? 'Dân gian khuyên tránh khởi sự việc lớn như làm nhà. Nghi thức cúng Tam tai chưa có nguồn đủ rõ nên chưa ghi ở đây.' : 'Năm này không gặp Tam tai.')]); }
    ghi('Trước khi làm lễ', 'Công văn 033/CV-HĐTS ngày 20/2/2019 của Giáo hội Phật giáo Việt Nam nêu: dâng sao giải hạn không phải là nghi lễ của Phật giáo. Giáo hội yêu cầu lễ cầu an phải trang nghiêm, tiết kiệm, không trục lợi.', 'Lễ cúng là phong tục, không có bằng chứng làm đổi được vận hạn. Không cần mua lễ đắt tiền hay trả tiền “giải hạn”.', 'Khi có bệnh, tranh chấp hoặc nợ nần, hãy tìm bác sĩ, luật sư hoặc người có chuyên môn.');
    o.nguon = ['Nghi thức: ' + NGUON_XT.nh + ' Thái Bạch và tám hạn: ' + NGUON_XT.nl, 'Công văn của Giáo hội: theo Báo Giáo dục Việt Nam.'];
  }
  if (k === 'sinh') {
    o.d = 'Chỉ chọn trong những ngày bác sĩ đã cho phép mổ.'; oNgay('tu', 'Bác sĩ cho phép từ ngày', s.xtTu ?? '', 'xtTu'); oNgay('den', 'Đến ngày', s.xtDen ?? '', 'xtDen'); oSo('bo', 'Năm sinh bố (nếu muốn so tuổi)', s.xtBo ?? '', 'xtBo'); oSo('me', 'Năm sinh mẹ (nếu muốn so tuổi)', s.xtMe ?? '', 'xtMe');
    o.hoi = { t: 'Bác sĩ theo dõi thai đã xác nhận mẹ cần mổ và khoảng ngày này an toàn', v: !!s.xtBs, set: () => dat({ xtBs: !s.xtBs }) };
    o.canh = 'Có dấu hiệu chuyển dạ, ra máu, vỡ ối hoặc thai máy ít: đến bệnh viện ngay, không chờ ngày giờ.';
    const a = unIso(s.xtTu), b = unIso(s.xtDen), cha = [['bố', s.xtBo], ['mẹ', s.xtMe]].map(([t, v]) => [t, doc(v ?? '')]).filter(([, y]) => y >= 1920 && y <= 2100);
    if (!s.xtBs || !a || !b) o.loi = 'Nhập khoảng ngày bác sĩ cho phép và đánh dấu xác nhận ở trên để xem kết quả.'; else if (b < a) o.loi = 'Ngày cuối phải sau ngày đầu.'; else if (a < now) o.loi = 'Ngày đầu đã qua. Chọn từ hôm nay trở đi.'; else if (b - a > 13) o.loi = 'Khoảng bác sĩ cho phép thường ngắn. Nhập tối đa 14 ngày.';
    else { const r = []; for (let j = a; j <= b; j++) { const n = HoangDao.ngay(HoangDao.thang(sunLong(j + 1)), md(j + 1, 12)), xg = cha.filter(([, y]) => X.chiVoi(md(j + 1, 12), X.chiNam(y)).xung).map(([t]) => t), g = HoangDao.gio(md(j + 1, 12)).filter((x) => x.tot && x.chi >= 3 && x.chi <= 9).map((x) => CHI[x.chi] + ' ' + x.tu + 'h–' + x.den + 'h').join(', '); r.push(ngayRow(j, (xg.length ? 'Ngày xung tuổi ' + xg.join(' và ') + '. ' : '') + 'Giờ hoàng đạo ban ngày: ' + g + '.', n.tot ? 'Hoàng đạo' : 'Hắc đạo', n.tot && !xg.length ? 1 : 0)); }
      nhom('Ngày trong khoảng cho phép', r, 'Ngày nào trong khoảng này cũng dùng được nếu bác sĩ đồng ý. Giờ mổ do bệnh viện quyết định theo tình trạng của mẹ và bé.'); }
    ghi('An toàn trước', 'Bác sĩ Phạm Thanh Hải, Bệnh viện Từ Dũ: chỉ mổ lấy thai khi có chỉ định y khoa, vì mổ không cần thiết làm tăng nguy cơ biến chứng.', 'Bác sĩ Bạch Văn Cam, Bệnh viện Nhi đồng 1: sinh trước 39 tuần làm tăng nguy cơ suy hô hấp ở trẻ.', 'Không xin mổ sớm hoặc hoãn mổ để chờ ngày đẹp.');
    ghi('Cách tính', 'Xem ngày hoàng đạo, giờ hoàng đạo và ngày có lục xung với tuổi bố mẹ hay không. Đây không phải là dự đoán tính cách hay tương lai của bé.', 'Sách dùng ở đây không có quy tắc riêng cho sinh mổ.');
    o.nguon = ['Ngày, giờ: ' + NGUON_XT.hk, 'Ý kiến bác sĩ: theo Báo Sài Gòn Giải Phóng.'];
  }
  if (k === 'xong') {
    o.d = 'Tìm tuổi hợp với gia chủ để mời xông nhà sáng mùng Một.'; hoiSinh('Năm sinh âm lịch của gia chủ'); hoiNam('Tết năm'); oSo('khach', 'Năm sinh người định mời (nếu có)', khach, 'xtKhach');
    if (coSinh(1)) { const t = tetNam(nam), y = doc(khach), DAU = (d) => (d > 0 ? 'Hợp' : d < 0 ? 'Kém' : 'Bình thường');
      ketQua('Mùng Một Tết ' + ccY(nam) + ' là ' + THU[md(t, 7)] + ', ' + dmy(t) + ', ngày ' + ccD(t) + '.', 0);
      if (khach) { if (!(y >= 1900 && y <= nam)) o.loi = 'Năm sinh người định mời gồm bốn chữ số, không sau năm ' + nam + '.'; else { const x = X.xongNha(y, sinh, nam); nhom('Người tuổi ' + ten(y) + ', mệnh ' + X.menh(y), [['gia chủ', x.chu], ['năm mới', x.nam]].flatMap(([n, q]) => q.muc.map(([a, v]) => dong(a + ' so với ' + n, v.t[0].toUpperCase() + v.t.slice(1), DAU(v.d), v.d))), x.xung ? 'Tuổi này lục xung nên dân gian thường tránh mời.' : 'Điểm cộng trừ: ' + x.diem + ' (cao nhất là 6).'); } }
      const r = X.goiYXongNha(sinh, nam); nhom('Các tuổi gợi ý', r.slice(0, 10).map((x) => dong(ten(x.y) + ', mệnh ' + X.menh(x.y), 'Với gia chủ: ' + x.chu.muc.map((q) => q[0].toLowerCase() + ' ' + q[1].t).join(', ') + '. Với năm mới: ' + x.nam.muc.map((q) => q[0].toLowerCase() + ' ' + q[1].t).join(', ') + '.', x.diem + ' điểm', 1)), r.length ? 'Xếp theo điểm, từ 18 đến 80 tuổi mụ.' : 'Không có tuổi nào đạt điểm dương.'); }
    ghi('Cách chọn', NHAC_AM, 'So chi, can và mệnh nạp âm của người xông với gia chủ và với năm mới. Hợp được 1 điểm, kém bị trừ 1 điểm, bỏ tuổi lục xung. Cách cho điểm này do ứng dụng đặt để xếp thứ tự, không có trong sách.', 'Dân gian còn chọn người vui vẻ, làm ăn thuận, gia đình hòa thuận; người đang có tang thường tự tránh. Nhiều nhà chỉ cần người dễ vía, không xem tuổi.');
    o.nguon = ['Hợp, xung, nạp âm: ' + NGUON_XT.hk, 'Tục xông nhà: ' + NGUON_XT.dg];
  }
  /* Năm công cụ so tuổi */
  const hoa = (t) => t[0].toUpperCase() + t.slice(1), muc3 = (q) => q.muc.map((x) => x[0].toLowerCase() + ' ' + x[1].t.replace(/^[A-Z]/, (c) => (x[0] === 'Cung phi' ? c : c.toLowerCase()))).join(', ');
  const NHAN = (d) => (d > 0 ? 'Hợp' : d < 0 ? 'Kém' : 'Bình thường'), diemT = (d) => (d > 0 ? '+' : '') + d + ' điểm', namOk = (y) => y >= 1900 && y <= 2100;
  const soRow = (q) => q.muc.map(([a, v]) => dong(a, hoa(v.t), NHAN(v.d), v.d)), menhT = (y) => 'mệnh ' + X.menh(y);
  const tong = (q, max) => (q.diem >= 2 ? 'hợp' : q.diem >= 0 ? 'bình thường' : 'kém hợp') + ' (' + diemT(q.diem) + ', cao nhất là ' + max + ')';
  const cachDiem = (cung) => ghi('Cách tính', NHAC_AM, 'So chi (tam hợp, lục hợp, lục xung, lục hại), can (ngũ hợp, tương khắc) và mệnh nạp âm (tương sinh, tương khắc)' + (cung ? ', thêm cung phi Bát trạch' : '') + '. Hợp được 1 điểm, kém bị trừ 1 điểm.', 'Cách cho điểm do ứng dụng đặt để dễ so sánh, không có trong sách.');
  const NG3 = 'Hợp, xung, nạp âm: ' + NGUON_XT.hk, NGC = 'Quan hệ giữa hai cung: ' + NGUON_XT.hk + ' Số cung theo năm sinh: đối chiếu qua báo chí, chưa tìm được sách gốc.';
  if (k === 'vochong') {
    const c = doc(s.xtChong ?? 1990), v = doc(s.xtVo ?? 1992); o.d = 'So tuổi hai vợ chồng và gợi ý khi có điểm xung khắc.'; oSo('chong', 'Năm sinh âm lịch của chồng', s.xtChong ?? 1990, 'xtChong'); oSo('vo', 'Năm sinh âm lịch của vợ', s.xtVo ?? 1992, 'xtVo');
    if (!namOk(c) || !namOk(v)) o.loi = 'Nhập đủ hai năm sinh, mỗi năm bốn chữ số.'; else { const q = X.voChong(c, v);
      ketQua('Chồng ' + ccY(c) + ', vợ ' + ccY(v) + ': ' + tong(q, 4) + '.', q.diem >= 2 ? 1 : q.diem < 0 ? -1 : 0);
      nhom('So từng mặt', [...soRow({ muc: q.muc.slice(0, 3) }), dong('Cung phi', 'Chồng cung ' + q.cungNam.ten + ', vợ cung ' + q.cungNu.ten + ': ' + q.muc[3][1].t, NHAN(q.muc[3][1].d), q.muc[3][1].d)], 'Mệnh: chồng ' + X.menh(c) + ', vợ ' + X.menh(v) + '.');
      const y0 = lunar(now).y, con = X.xepHang(y0, y0 + 11, (y) => { const a = X.soTuoi(y, c), b = X.soTuoi(y, v); return { a, b, diem: a.diem + b.diem, xung: a.xung || b.xung }; }).filter((x) => !x.xung && x.diem > 0).slice(0, 3), xau = q.muc.filter((x) => x[1].d < 0).map((x) => x[0]);
      nhom('Cách hóa giải trong dân gian', [dong('Điểm cần để ý', xau.length ? xau.map((x) => ({ Chi: 'Chi xung hoặc hại: dân gian khuyên nhường nhịn, bàn bạc trước việc lớn.', Can: 'Can khắc: hay khác ý, nên chia rõ việc ai quyết.', Mệnh: 'Mệnh khắc: thường chọn con có mệnh nối giữa hai mệnh.', 'Cung phi': 'Cung phi kém: thường chọn hướng nhà, hướng giường hợp với cả hai.' })[x]).join(' ') : 'Không có mặt nào kém.'), ...con.map((x) => dong('Năm sinh con hợp cả hai: ' + ten(x.y), 'Với bố: ' + muc3(x.a) + '. Với mẹ: ' + muc3(x.b) + '.', diemT(x.diem), 1))]); }
    cachDiem(true); ghi('Cần lưu ý', 'Kết quả không nói lên tình cảm hay cách sống của hai người. Đừng vì tuổi mà bỏ một mối quan hệ tốt.', 'Nếu trong nhà có bạo lực, hãy gọi 111 (trẻ em) hoặc 113, không trông vào hóa giải.'); o.nguon = [NG3, NGC, 'Cách hóa giải: ' + NGUON_XT.dg];
  }
  if (k === 'lamanh' || k === 'hop') {
    const lam = k === 'lamanh', y = doc(khach), t0 = lunar(now).y; o.d = lam ? 'Tìm tuổi hợp để hùn vốn, làm ăn chung.' : 'Xem tuổi của bạn hợp với những tuổi nào.'; hoiSinh('Năm sinh âm lịch của bạn'); oSo('khach', lam ? 'Năm sinh người làm cùng (nếu có)' : 'Năm sinh người kia (nếu có)', khach, 'xtKhach');
    if (!(sinh >= 1900 && sinh <= t0)) o.loi = 'Nhập năm sinh từ 1900 đến ' + t0 + '.'; else { ketQua('Bạn tuổi ' + ccY(sinh) + ', ' + menhT(sinh) + '.', 0);
      if (khach) { if (!(y >= 1900 && y <= t0)) o.loi = 'Năm sinh người kia gồm bốn chữ số, từ 1900 đến ' + t0 + '.'; else { const q = X.soTuoi(sinh, y); nhom('Với tuổi ' + ten(y) + ': ' + tong(q, 3), soRow(q)); } }
      const r = X.xepHang(lam ? t0 - 69 : Math.max(1930, sinh - 30), lam ? t0 - 18 : Math.min(t0, sinh + 30), (z) => X.soTuoi(sinh, z)), dg = (x) => dong(ten(x.y) + ', ' + menhT(x.y), hoa(muc3(x)) + '.', diemT(x.diem), x.diem);
      nhom('Các tuổi hợp', r.filter((x) => !x.xung && x.diem >= 2).slice(0, 12).map(dg), lam ? 'Xét người từ 18 đến 69 tuổi.' : 'Xét người hơn hoặc kém tối đa 30 tuổi.'); nhom('Các tuổi nên cân nhắc', r.filter((x) => x.diem <= -2).slice(-8).reverse().map(dg)); }
    cachDiem(false); ghi('Cần lưu ý', ...(lam ? ['Tuổi hợp không thay được việc tìm hiểu năng lực, uy tín và tiền bạc của người cùng làm.', 'Dù hợp tuổi vẫn nên có hợp đồng ghi rõ vốn góp, cách chia lãi, chia lỗ và cách rút vốn.'] : ['Đây là quan niệm dân gian, không nói lên tính cách của ai. Đừng dùng để đánh giá hay loại bỏ một người.'])); o.nguon = [NG3, 'Dùng để xem ' + (lam ? 'làm ăn' : 'hợp tuổi') + ': ' + NGUON_XT.dg];
  }
  if (k === 'huong') {
    const tet = tetNam(namToi), j = unIso(s.xtNgay) ?? (tet - now <= 60 && tet >= now ? tet : now), n = md(j + 49, 60), y = lunar(j).y, H = X.huongNam(y), hy = X.hyThan(n % 10), tai = X.taiThan(n % 10), hac = X.hacThan(n), viec = xetViec(j, 'Xuất hành');
    o.d = 'Xem hướng đi theo ngày, dùng cho đầu năm hoặc trước chuyến đi.'; oNgay('ngay', 'Ngày xuất hành', iso(j), 'xtNgay'); oNoi('di', 'Nơi xuất phát', s.xtDi ?? '', 'xtDi', 'Ví dụ: Hà Nội'); oNoi('den', 'Nơi đến', s.xtDen ?? '', 'xtDen', 'Ví dụ: Hạ Long'); o.mo = [{ t: 'Mùng Một Tết ' + ccY(namToi), go: () => dat({ xtNgay: iso(tet) }) }, { t: 'Hôm nay', go: () => dat({ xtNgay: iso(now) }) }];
    /* GPS cho nơi xuất phát; Google Maps cho nơi đến: có khóa thì tìm ngay trong trang, chưa có thì mở Google Maps để chép tọa độ. */
    const TIM = 'Tìm nơi đến trên Google Maps';
    o.mo.push({ t: s.xtCho ? 'Đang lấy vị trí…' : 'Lấy vị trí GPS của tôi', go: () => { if (s.xtCho) return; dat({ xtCho: true, xtBao: '' }); DiaDiem.gps((p) => dat({ xtCho: false, xtDi: 'Vị trí của tôi', xtGps: { ...p, o: 'Vị trí của tôi' }, xtBao: 'Đã lấy vị trí của bạn, sai số khoảng ' + (p.sai < 1000 ? p.sai + ' m' : Math.round(p.sai / 1000) + ' km') + '.' + (p.sai > 2000 ? ' Sai số lớn, bạn nên nhập nơi xuất phát nếu đi gần.' : '') }), (t) => dat({ xtCho: false, xtBao: t })); } });
    o.mo.push({ t: TIM, go: () => { if (DiaDiem.khoa() && !s.xtGgLoi) return dat({ xtGg: true, xtBao: '' });
      window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(/^(https?:|\s*$)/i.test(s.xtDen || '') ? 'Việt Nam' : s.xtDen), '_blank', 'noopener');
      dat({ xtBao: 'Google Maps đã mở ở thẻ mới. Tìm nơi đến, bấm chuột phải vào đó (điện thoại thì nhấn giữ), chép dãy tọa độ rồi dán vào ô Nơi đến. Trên máy tính, bạn chép cả đường dẫn trên thanh địa chỉ cũng được.' }); } });
    o.mo.push({ t: s.xtBd ? 'Đóng bản đồ' : 'Xem hướng trên bản đồ', go: () => dat({ xtBd: !s.xtBd, xtBao: '' }) });
    o.bao = s.xtBao || ''; o.gg = !!(s.xtGg && DiaDiem.khoa() && !s.xtGgLoi);
    const kieng = [hac, H.huongPha].filter(Boolean), tranh = (h) => kieng.includes(h);
    /* Hướng đi thật: đường chim bay từ nơi xuất phát tới nơi đến, xếp vào một trong tám hướng. */
    const chonDung = (v, p) => (p && v === p.o ? p : DiaDiem.doc(v)), di = chonDung(s.xtDi, s.xtGps), den = chonDung(s.xtDen, s.xtNoi), tuyen = di && den ? DiaDiem.tinh(di, den) : null, duong = tuyen && tuyen.km >= .05 ? tuyen : null, hd = duong ? X.HUONG[duong.o] : null;
    const xetHuong = (h, c, hacNgay, phaNam) => (h === hacNgay ? ['Trùng hướng Hạc thần, sách khuyên tránh.', 'Nên tránh', -1] : h === phaNam ? ['Trùng hướng Tuế Phá của năm, sách khuyên tránh đi xa.', 'Nên tránh', -1] : h === X.hyThan(c) && h === X.taiThan(c) ? ['Trùng cả Hỷ thần và Tài thần.', 'Hướng tốt', 1] : h === X.hyThan(c) ? ['Trùng hướng Hỷ thần.', 'Hướng tốt', 1] : h === X.taiThan(c) ? ['Trùng hướng Tài thần.', 'Hướng tốt', 1] : ['Không trùng hướng tốt, cũng không trùng hướng kiêng.', 'Bình thường', 0]);
    ketQua(THU[md(j, 7)] + ', ' + dmy(j) + ' (âm ' + lunar(j).d + '/' + lunar(j).m + '), ngày ' + ccD(j) + '.', 0);
    o.la = { huong: X.HUONG.map((h, i) => ({ t: h, r: 'rotate(' + i * 45 + ')', r2: 'rotate(' + -i * 45 + ' 0 -104)', f: h === hy || h === tai ? '#B71C1C' : tranh(h) ? '#D9CDBB' : '#FFF6E0', c: h === hy || h === tai ? '#FFF6E0' : '#4A1B14', n: [h === hy && 'Hỷ thần', h === tai && 'Tài thần', tranh(h) && 'kiêng'].filter(Boolean).map((t, q) => ({ t, y: -90 + q * 15 })) })), a: 'Hướng Hỷ thần ' + hy + ', hướng Tài thần ' + tai };
    Object.assign(o.la, { tam: duong ? 'A' : 'Nhà', coTia: !!duong, tia: duong ? 'rotate(' + duong.goc.toFixed(1) + ')' : '', tiaB: duong ? 'rotate(' + (-duong.goc).toFixed(1) + ' 0 -168)' : '' });
    if (s.xtBd) {
      o.bd = di ? (den ? 'Chạm vào bản đồ để đổi nơi đến.' : 'Chạm vào bản đồ để chọn nơi đến.') + ' Muốn chọn lại nơi xuất phát, bạn xóa ô Nơi xuất phát rồi chạm.' : 'Chạm vào bản đồ để chọn nơi xuất phát, hoặc bấm Lấy vị trí GPS của tôi.';
      const DIEM = 'Điểm chọn trên bản đồ';
      BanDo.cap({ di, den, tuyen: duong, huong: X.HUONG.map((h, i) => ({ t: h, n: o.la.huong[i].n.map((x) => x.t), loai: tranh(h) ? -1 : h === hy || h === tai ? 1 : 0 })), loi: (t) => dat({ xtBao: t }),
        cham: (p) => { const q = { ...p, t: 'điểm chọn trên bản đồ', o: DIEM }; dat(di ? { xtDen: DIEM, xtNoi: q, xtBao: '' } : { xtDi: DIEM, xtGps: q, xtBao: '' }); } });
    }
    if (duong) { o.la.a += '. Nơi đến ở hướng ' + hd; const [ly, nhan, d] = xetHuong(hd, n % 10, hac, H.huongPha), km = duong.km < 10 ? duong.km.toFixed(1).replace('.', ',') : Math.round(duong.km).toLocaleString('vi-VN');
      nhom('Hướng đi của bạn', [dong('Từ ' + di.t + ' đến ' + den.t, 'Cách ' + km + ' km theo đường chim bay.' + (duong.sat === null ? '' : ' Nơi đến nằm sát ranh giới với hướng ' + X.HUONG[duong.sat] + ', nên xem cả hướng này.') + (den.gg || di.gg ? ' Vị trí theo Google Maps.' : '') + (den.tam || di.tam ? ' Đường dẫn này chỉ có tâm bản đồ, bạn nên bấm chọn đúng nơi rồi chép lại.' : '') + (di.sai > duong.km * 1000 / 8 ? ' Vị trí GPS sai số lớn so với quãng đường, hướng có thể lệch.' : ''), hd, 0), dong('So với ngày đã chọn', ly, nhan, d)]);
    } else { const la = [['Nơi xuất phát', s.xtDi, di], ['Nơi đến', s.xtDen, den]].filter((x) => String(x[1] || '').trim() && !x[2]).map((x) => x[0]);
      nhom('Hướng đi của bạn', [], tuyen ? 'Nơi xuất phát và nơi đến đang trùng nhau.' : la.length ? la.join(' và ') + ' chưa có trong danh sách. Bạn chạm chọn trên bản đồ, bấm Tìm nơi đến trên Google Maps, hoặc dán tọa độ chép từ bản đồ, ví dụ 21.028, 105.854.' + ([s.xtDi, s.xtDen].some((v) => /goo\.gl/.test(v || '')) ? ' Đường dẫn rút gọn không chứa tọa độ nên không dùng được.' : '') : 'Nhập nơi xuất phát và nơi đến ở trên để biết chuyến đi thuộc hướng nào.'); }
    nhom('Hướng của ngày', [dong('Hỷ thần', tranh(hy) ? 'Trùng hướng sách kiêng trong ngày này.' : 'Cầu niềm vui, gặp gỡ, cưới hỏi', hy, tranh(hy) ? 0 : 1), dong('Tài thần', tranh(tai) ? 'Trùng hướng sách kiêng trong ngày này.' : 'Cầu tài lộc, mở hàng', tai, tranh(tai) ? 0 : 1), dong('Hạc thần (kiêng)', hac ? '' : 'Ngày này thần ở trên trời, không kiêng hướng nào.', hac || 'Không', hac ? -1 : 0), dong('Tuế Phá của năm (kiêng đi xa)', 'Phương ' + CHI[H.tuePha], H.huongPha, -1)]);
    nhom('Ngày và giờ', [dong('Việc xuất hành', viec.t, viec.m > 0 ? 'Nên' : viec.m < 0 ? 'Tránh' : 'Không ghi', viec.m), dong('Giờ hoàng đạo', HoangDao.gio(md(j + 1, 12)).filter((g) => g.tot).map((g) => CHI[g.chi] + ' ' + g.tu + 'h–' + g.den + 'h').join(', '))]);
    nhom('Mười ngày liền', Array.from({ length: 10 }, (_, i) => { const q = j + i, c = md(q + 9, 10), v = xetViec(q, 'Xuất hành'); const hq = hd ? xetHuong(hd, c, X.hacThan(md(q + 49, 60)), X.huongNam(lunar(q).y).huongPha) : null; return ngayRow(q, 'Hỷ thần ' + X.hyThan(c) + ', Tài thần ' + X.taiThan(c) + (hq && hq[2] ? '. Hướng đi ' + hd + ': ' + (hq[2] > 0 ? 'hướng tốt' : 'nên tránh') : ''), v.m > 0 ? 'Nên đi' : v.m < 0 ? 'Tránh' : '', v.m); }));
    ghi('Cách xác định hướng đi', 'Lấy nơi bạn xuất phát làm tâm, gọi là điểm A. Đó là nhà bạn, hoặc công ty nếu bạn đi ký kết, bàn việc làm ăn.', 'Nơi đến là điểm B. Nối thẳng từ A tới B theo đường chim bay, B nằm về phía nào của A thì đó là hướng xuất hành.', 'Đường xe chạy vòng về phía nào cũng không tính. Ví dụ từ TP Hồ Chí Minh lên Đà Lạt, xe chạy về phía Đông rồi mới ngược lên, nhưng hướng xuất hành vẫn là Đông Bắc. Từ Hà Nội đi Hạ Long là hướng Đông.', 'Tên thành phố được tính theo điểm trung tâm. Khi đi gần, bạn lấy vị trí GPS và tìm đúng nơi đến trên Google Maps để có hướng đúng hơn. Vị trí GPS được tính ngay trên máy bạn, Huyền Lịch không nhận và không lưu.', 'Khi bạn mở bản đồ, ảnh của vùng đang xem được tải từ OpenStreetMap, nên bên đó biết bạn đang xem vùng nào.');
    ghi('Cách tính hướng tốt', 'Hỷ thần và Tài thần tính theo can của ngày. Hạc thần tính theo ngày can chi. Tuế Phá đối diện với chi của năm.', 'Bản này theo tục Việt là đi về phía Hỷ thần hoặc Tài thần; câu trong Ngọc Hạp Ký có thể hiểu là quay mặt hoặc quay lưng về hướng đó.', 'Có lịch và báo ở Việt Nam ghi hướng Tài thần khác. Chưa rõ các nơi đó dựa vào sách nào.', 'Đi thật thì chọn đường an toàn, không cần vòng xa để đúng hướng.');
    o.nguon = ['Hỷ thần, Hạc thần, Tuế Phá, ngày giờ: ' + NGUON_XT.hk, 'Tài thần: ' + NGUON_XT.nh, 'Lấy hướng theo đường chim bay: cách làm thông hành, chưa tìm được sách gốc.', 'Tọa độ các thành phố: GeoNames, giấy phép CC BY 4.0.', 'Bản đồ: © OpenStreetMap contributors, giấy phép ODbL.'];
  }
  /* Công cụ của gói Pro: phần tính nằm ở máy chủ, chỉ có sau khi tải được. */
  const M = MUC_XT.find((x) => x[0] === k), laPro = PRO_XT.includes(k), P = Goi.pro();
  if (laPro && k !== 'lamanh') { if (P) P.xemTuoi({ X, k, dong, ten, doc, sinh, nam, gioi, khach, o, oSo, hoiSinh, hoiNam, hoiGioi, coNam, coSinh, nhom, ghi, ketQua, NHAC_AM, TT, ngayRow, hoa, muc3, NHAN, diemT, namOk, soRow, menhT, tong, cachDiem, NG3, NGC }, s, now, moChon); else o.d = M[2] + '.'; }
  if (laPro && !P) Object.assign(o, { form: [], loi: '', kq: '', nhom: [], ghi: [], nguon: [] });
  const namKhac = (k === 'han' || k === 'giai') && !Goi.co() && ![lunar(now).y, namToi].includes(nam);
  if (namKhac) Object.assign(o, { loi: '', kq: '', nhom: [] });
  return { ...o, L: laPro ? Goi.dong(M[1], [M[2]]) : namKhac ? Goi.dong('Xem năm khác', ['Bình thường xem được năm nay và năm tới', 'Pro xem được mọi năm']) : {}, coNguon: !!o.nguon.length, t: M[1], hinh: HINH_XT[k], cung: MUC_XT.filter((x) => x[3] === M[3]), coLoi: !!o.loi, coKq: !!o.kq && !o.loi, coCanh: !!o.canh, coHoi: !!o.hoi, coLa: !!o.la && !o.bd, coBd: !!o.bd, bdGan: BanDo.gan, coNoi: k === 'huong', coBao: !!o.bao, ggRef: GG_REF(dat), noi: k === 'huong' ? DiaDiem.DS : [], coMo: !!o.mo, muc: k };
};
