/* Màn hình Tử vi: an sao (tuvi.js), ghép lời luận (luantuvi.js), đại vận và tiểu vận. Dùng lunar, fromJd, md, CAN, CHI... của app.js. */
const NHAN_TV = ['Thuận', 'Đan xen', 'Giữ gìn'];
const O_TV = [[4, 3], [4, 2], [4, 1], [3, 1], [2, 1], [1, 1], [1, 2], [1, 3], [1, 4], [2, 4], [3, 4], [4, 4]];
const hoaTv = (s) => s.t + (s.hoa ? ' (Hóa ' + s.hoa + ')' : '');
const sangTv = (s) => (s.sang === 'miếu' || s.sang === 'vượng' ? 1 : s.sang === 'hãm' ? -1 : 0);
const hoaChu = (t) => t[0].toUpperCase() + t.slice(1);
/* Điểm của một cung: chính tinh theo độ sáng, phụ tinh, tứ hóa; cung đối và tam hợp tính một phần. Chỉ dùng để chọn nhãn và giọng câu. */
const diemRieng = (c) => { let d = 0; const n = c.chinh.length;
  c.chinh.forEach((s) => { d += 1.4 * sangTv(s) / n; }); [...c.chinh, ...c.phu].forEach((s) => { d += (PTV[s.t]?.[2] || 0) + (s.hoa ? HTV[s.hoa][2] : 0); });
  if (c.tuan || c.triet) d *= .6; return d; };
const diemCung = (k, i) => diemRieng(k.cung[i]) + .3 * diemRieng(k.cung[(i + 6) % 12]) + .2 * (diemRieng(k.cung[(i + 4) % 12]) + diemRieng(k.cung[(i + 8) % 12]));
const nhanTv = (d) => (d >= 1.2 ? 0 : d > -.6 ? 1 : 2);
/* Chính tinh để luận: cung trống thì mượn cung đối. */
const saoLuan = (k, c) => (c.chinh.length ? { ds: c.chinh, muon: false } : { ds: k.cung[(c.i + 6) % 12].chinh, muon: true });
/* Phụ tinh đáng kể trong cung, sao nặng điểm đứng trước. */
const phuNang = (c, n, tre) => [...c.chinh, ...c.phu].flatMap((s) => [...(PTV[s.t] ? [{ t: s.t, y: PTV[s.t][0], v: PTV[s.t][1], d: PTV[s.t][2] }] : []), ...(s.hoa ? [{ t: HTV[s.hoa][0], y: HTV[s.hoa][1], v: HTV[s.hoa][1], d: HTV[s.hoa][2] }] : [])]).filter((x) => !tre || !['Đào Hoa', 'Hồng Loan'].includes(x.t)).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, n);
const keSao = (ds, y) => ds.map((x) => x[y] + ' (' + x.t + ')').join('; ');
const cauPhu = (c, y, n, tre) => { const p = phuNang(c, n, tre), tot = p.filter((x) => x.d > 0), xau = p.filter((x) => x.d < 0); return [...(tot.length ? ['Được thêm: ' + keSao(tot, y) + '.'] : []), ...(xau.length ? ['Cần để ý: ' + keSao(xau, y) + '.'] : [])]; };
const thuong = (t) => t[0].toLowerCase() + t.slice(1);
/* "Vận A", "Vận B" thành "Đây là vận A, cũng là vận B." */
const noiCau = (ds) => 'Đây là ' + ds.map((t) => thuong(t.replace(/\.$/, ''))).join('. Cũng là ') + '.';
/* Tính cách của một hoặc hai chính tinh: gộp mặt hay, rồi gộp mặt trái. */
const noiNet = (ds) => { const x = ds.map((s) => LTV[s.t].net.replace(/\.$/, '').split('. Mặt trái là ')); return x.map((y) => y[0]).join('. Bên cạnh đó là nét ').replace(/nét (.)/, (m, c) => 'nét ' + c.toLowerCase()) + '. Mặt trái là ' + x.map((y) => y[1]).join('; có lúc ') + '.'; };
const cauSang = (c) => { const s = c.chinh.filter((x) => sangTv(x) > 0).map((x) => x.t), h = c.chinh.filter((x) => sangTv(x) < 0).map((x) => x.t), ra = [];
  if (s.length) ra.push(s.join(', ') + ' ở vị trí sáng nên mặt tốt rõ hơn.'); if (h.length) ra.push(h.join(', ') + ' ở vị trí tối nên kết quả đến chậm, phải bền sức hơn.');
  const kh = [c.tuan && 'Tuần', c.triet && 'Triệt'].filter(Boolean).join(' và '); if (kh) ra.push(!c.chinh.length ? 'Cung trống gặp ' + kh + ' lại đỡ xáo trộn, về sau ổn dần.' : 'Gặp ' + kh + (h.length && !s.length ? ' nên bớt được mặt xấu của sao, trước khó sau dễ.' : ' nên việc đến muộn hơn, thường trắc trở lúc đầu.')); return ra; };
const luanCung = (k, c) => { const { ds, muon } = saoLuan(k, c); return [(muon ? 'Cung không có chính tinh, xét theo ' + ds.map((s) => s.t).join(', ') + ' ở cung đối. ' : '') + ds.map((s) => LTV[s.t].cung[c.v]).join(' '), ...cauSang(c), ...cauPhu(c, 'y', 5)]; };
/* Các cách cục dễ nhận, xét Mệnh cùng cung đối và hai cung tam hợp. */
const cachCuc = (k) => { const c0 = k.cung[k.menh], b = [0, 6, 4, 8].map((n) => k.cung[(k.menh + n) % 12]), co = new Set(b.flatMap((c) => [...c.chinh, ...c.phu].flatMap((s) => [s.t, ...(s.hoa ? ['Hóa ' + s.hoa] : [])]))), tai = new Set(saoLuan(k, c0).ds.map((s) => s.t)), dem = (x) => x.filter((t) => co.has(t)).length, coTai = (x) => x.some((t) => tai.has(t)), ra = [];
  const N = ['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'], M = ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'], sang = (t) => b.some((c) => c.chinh.some((s) => s.t === t && sangTv(s) > 0));
  if (coTai(['Thất Sát', 'Phá Quân', 'Tham Lang'])) ra.push(['Sát Phá Tham', 'Đời nhiều biến động, hợp xông pha, tự mở đường. Thành công thường đến sau vài lần thay đổi lớn.']);
  if (coTai(N) && dem(N) >= 3) ra.push(['Tử Phủ Vũ Tướng', 'Hợp quản lý, làm chủ, tài chính. Lên bằng uy tín và nền tảng vững.']);
  if (coTai(M) && dem(M) >= 3) ra.push(['Cơ Nguyệt Đồng Lương', 'Hợp công việc ổn định, chuyên môn, văn phòng, giáo dục, y dược. Đi đều thì xa.']);
  if (coTai(['Cự Môn', 'Thái Dương']) && dem(['Cự Môn', 'Thái Dương']) === 2) ra.push(['Cự Nhật', 'Nổi tiếng nhờ lời nói, giảng dạy, luật, truyền thông.']);
  if (sang('Thái Dương') && sang('Thái Âm')) ra.push(['Nhật Nguyệt cùng sáng', 'Sáng dạ, có danh có lợi, được cả người trên lẫn bạn bè giúp.']);
  if (!c0.chinh.length) ra.push(['Mệnh không chính tinh', 'Dễ thích nghi, đa tài, chịu ảnh hưởng nhiều của môi trường. Chọn đúng nơi, đúng người thì phát triển tốt.']);
  if (dem(['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa']) >= 2) ra.push(['Tam Hóa hội Mệnh', 'Có nhiều cơ hội về tiền bạc, quyền hạn hoặc danh tiếng.']);
  if (co.has('Thiên Mã') && (co.has('Lộc Tồn') || co.has('Hóa Lộc'))) ra.push(['Lộc Mã gặp nhau', 'Càng đi, càng giao thương thì càng có lộc.']);
  [[['Tả Phù', 'Hữu Bật'], 'Tả Hữu hội Mệnh', 'Nhiều người giúp sức, hợp làm việc nhóm.'], [['Văn Xương', 'Văn Khúc'], 'Xương Khúc hội Mệnh', 'Có khiếu chữ nghĩa, nghệ thuật, thi cử thuận.'], [['Thiên Khôi', 'Thiên Việt'], 'Khôi Việt hội Mệnh', 'Hay gặp quý nhân, được bậc trên nâng đỡ.'], [['Địa Không', 'Địa Kiếp'], 'Không Kiếp hội Mệnh', 'Tiền bạc dễ lên xuống bất ngờ. Nên giữ khoản dự phòng và tránh liều.']].forEach(([x, t, l]) => { if (dem(x) === 2) ra.push([t, l]); });
  return ra; };
/* Tuổi nên thận trọng theo chi năm sinh; chỉ dùng những cặp sách ghi rõ. */
const KI_TV = { 0: [2, 8], 1: [1, 6], 2: [5, 11], 3: [5, 11], 4: [4], 5: [5], 6: [2, 8], 7: [9, 11] };
/* Câu mở của năm khi còn dưới 16 tuổi, thay cho chuyện nghề nghiệp, hôn nhân của người lớn. */
const TRE_TV = { 'Phụ mẫu': 'Năm gần gũi cha mẹ, thầy cô.', 'Phúc đức': 'Năm có việc họ hàng, tinh thần cần được để ý.', 'Điền trạch': 'Năm nhà cửa, chỗ ở có thể thay đổi.', 'Quan lộc': 'Năm của việc học.', 'Nô bộc': 'Năm của bạn bè.', 'Tài bạch': 'Năm học cách giữ gìn đồ đạc, tiền bạc.', 'Tử tức': 'Năm của sở thích và năng khiếu.', 'Phu thê': 'Năm của bạn bè và tình cảm trong nhà.' };
const lapTv = (j, gio, nam) => { const l = lunar(j); return { ...TuVi.lap({ can: md(l.y + 6, 10), chi: md(l.y + 8, 12), thang: l.m, ngay: l.d, gio, nam }), nam0: l.y, thang: l.m, gio }; };
/* giọng câu theo từng sao: sáng tối của sao, sao không ghi độ sáng thì theo điểm của cung */
const giong = (s, d) => (sangTv(s) > 0 ? 0 : sangTv(s) < 0 ? 1 : d >= 0 ? 0 : 1);
const luanDai = (k, c, nay) => { const tu = c.tu, y = k.nam0 + tu - 1, d = diemCung(k, c.i), { ds, muon } = saoLuan(k, c), v = ds.map((s) => LTV[s.t].van[giong(s, d)]), cuoi = v[v.length - 1], n = nhanTv(d), dong = [];
  dong.push(['', (muon ? 'Cung không có chính tinh, xét theo ' + ds.map((s) => s.t).join(', ') + ' ở cung đối. ' : '') + noiCau(v.map((x) => x[0])) + ' Vận đi vào cung ' + c.ten + ' nên ' + CTV[c.ten][0] + '.']);
  if (tu < 23) dong.push([tu < 12 ? 'Học hành' : 'Học hành, vào đời', ds.map((s) => LTV[s.t].nho[giong(s, d)]).join(' ')]);
  else dong.push([tu >= 63 ? 'Việc làm, việc chung' : 'Công việc', v[0][1]], ['Tiền bạc', cuoi[2]], ['Gia đình', v[0][3]]);
  cauPhu(c, 'v', 5, tu < 12).forEach((t) => { const i = t.indexOf(':'); dong.push([t.slice(0, i), hoaChu(t.slice(i + 2))]); });
  if (tu >= 23) dong.push(['Gợi ý', CTV[c.ten][n === 0 ? 2 : 3]]);
  return { k: tu, t: tu + '–' + (tu + 9) + ' tuổi, năm ' + y + '–' + (y + 9), hien: nay >= y && nay <= y + 9, s: 'Cung ' + c.ten + ' ở ' + c.chi + ': ' + (c.chinh.map(hoaTv).join(', ') || 'không có chính tinh'), n, dong }; };
/* Mọi thứ thay đổi theo năm xem: sao lưu, cung tiểu vận, cung lưu niên đại hạn, cung của từng tháng. */
const xemNam = (k, y) => { const can = md(y + 6, 10), chi = md(y + 8, 12), tuoi = y - k.nam0 + 1, dv = k.cung.find((x) => tuoi >= x.tu && tuoi <= x.tu + 9), tieu = k.cung.find((x) => x.tieuHan === TuVi.CHI[chi]);
  return { y, tuoi, dv, tieu, luu: TuVi.saoLuu(can, chi), ln: dv ? k.cung[TuVi.luuDaiHan(dv.i, tuoi - dv.tu, k.thuan)] : null, gieng: TuVi.thangGieng(tieu.i, k.thang, k.gio) }; };
/* Sao lưu chỉ tính khi đóng tại cung đang xét hoặc chiếu tới (cung đối, tam hợp). Gặp đúng sao gốc cùng tên thì rõ gấp đôi. */
const luuGap = (k, luu, c) => Object.entries(luu).map(([t, i]) => { const xa = md(i - c.i, 12), dong = xa === 0; if (!dong && ![4, 6, 8].includes(xa)) return null;
  const goc = k.sao[t] === i, o = k.cung[i], vuong = t === 'Thiên Mã' && (o.tuan || o.triet), nhe = (t === 'Thiên Khốc' || t === 'Thiên Hư') && (i === 0 || i === 6);
  return { t, dong, goc, y: vuong ? 'đi lại dễ vướng, kiểm tra xe cộ, giấy tờ trước khi đi' : LUU_TV[t][0], d: (vuong ? -.3 : LUU_TV[t][1]) * (dong ? 1 : .4) * (goc ? 2 : 1) * (nhe ? .5 : 1) }; }).filter(Boolean);
const cauLuu = (g) => [['Sao lưu tại cung', g.filter((x) => x.dong)], ['Sao lưu chiếu tới', g.filter((x) => !x.dong)]].filter((x) => x[1].length).map(([a, ds]) => [a, ds.map((x) => 'Lưu ' + x.t + (x.goc ? ', trùng sao gốc nên rõ gấp đôi' : '') + ': ' + x.y).join('; ') + '.']);
/* Ngày dương của ngày âm; null nếu năm đó không có ngày này. */
const duongCua = (d, m, y, nhuan) => { if (!(y > 1899 && y < 2199)) return null; const dau = toJd(1, 1, y) + Math.max(0, (m - 1) * 29); for (let j = dau; j < dau + 130; j++) { const b = lunar(j); if (b.y === y && b.m === m && b.d === d && b.leap === !!nhuan) return j; } return null; };
const luanThang = (k, x, n, hien) => { const c = k.cung[md(x.gieng + n - 1, 12)], g = luuGap(k, x.luu, c).filter((v) => v.dong), d = .7 * diemCung(k, c.i) + .3 * diemCung(k, x.tieu.i) + g.reduce((a, v) => a + v.d, 0), nh = nhanTv(d), tre = x.tuoi < 16, { ds } = saoLuan(k, c);
  const j1 = duongCua(1, n, x.y), j2 = n < 12 ? duongCua(1, n + 1, x.y) : duongCua(1, 1, x.y + 1), ngan = (j) => { const f = fromJd(j); return f.d + '/' + f.m; }, dong = [['', THANG_TV[c.ten][tre ? 1 : 0] + ' ' + (tre ? ds.map((s) => LTV[s.t].nho[giong(s, d)]).join(' ') : ds.map((s) => LTV[s.t].van[giong(s, d)][nh === 2 ? 2 : 1]).join(' '))]];
  if (c.i === x.tieu.i) dong.push(['', 'Tháng này vào đúng cung tiểu vận nên chuyện của năm rõ nhất ở đây.']);
  cauPhu(c, 'v', 3, tre).forEach((t) => { const i = t.indexOf(':'); dong.push([t.slice(0, i), hoaChu(t.slice(i + 2))]); });
  dong.push(...cauLuu(g)); if (!tre) dong.push(['Gợi ý', CTV[c.ten][nh === 0 ? 2 : 3]]);
  return { k: n, t: 'Tháng ' + n + ' âm' + (j1 && j2 ? ', ' + ngan(j1) + '–' + dmy(j2 - 1) : ''), hien, s: 'Cung ' + c.ten + ' ở ' + c.chi + (j1 && j2 && j2 - j1 > 31 ? ', gồm cả tháng nhuận' : ''), n: nh, dong }; };
const luanNam = (k, y, nay) => { const x = xemNam(k, y), { tuoi, dv, tieu: c, ln } = x, chi = md(y + 8, 12), luu = luuGap(k, x.luu, c), chiSinh = md(k.nam0 + 8, 12);
  const ki = (KI_TV[chiSinh] || []).includes(chi), d = .65 * diemCung(k, c.i) + .2 * (dv ? diemCung(k, dv.i) : 0) + .15 * (ln ? diemCung(k, ln.i) : 0) + luu.reduce((q, v) => q + v.d, 0) - (ki ? .5 : 0), { ds } = saoLuan(k, c), n = nhanTv(d), dong = [];
  dong.push(['', ((tuoi < 16 && TRE_TV[c.ten]) || CTV[c.ten][1]) + ' ' + (tuoi < 16 ? ds.map((s) => LTV[s.t].nho[giong(s, d)]).join(' ') : noiCau(ds.map((s) => LTV[s.t].nam[giong(s, d)])))]);
  if (dv && dv.i === c.i) dong.push(['', 'Đại vận và tiểu vận cùng ở cung ' + c.ten + ' nên chuyện này nổi bật hẳn trong năm, cả mặt hay lẫn mặt dở.']);
  cauPhu(c, 'v', 3, tuoi < 16).forEach((t) => { const i = t.indexOf(':'); dong.push([t.slice(0, i), hoaChu(t.slice(i + 2))]); });
  dong.push(...cauLuu(luu));
  if (ki) dong.push(['', 'Năm ' + TuVi.CHI[chi] + ' là năm người tuổi ' + TuVi.CHI[chiSinh] + ' nên thận trọng hơn.']);
  if (tuoi >= 16) dong.push(['Gợi ý', CTV[c.ten][n === 0 ? 2 : 3]]);
  return { k: y, t: y + ', ' + ccY(y) + ', ' + tuoi + ' tuổi', hien: y === nay, s: 'Cung ' + c.ten + ': ' + (c.chinh.map(hoaTv).join(', ') || 'không có chính tinh'), n, dong }; };
const mucTuVi = (s, now, dat) => {
  const j = unIso(s.bIso), gioiTv = s.xtGioi || 'nam', gio = CHI.indexOf(gioChi(s.bTime || '00:00')), nay = lunar(now).y;
  /* Nhập ngày âm: các ô âm theo ngày dương đang có, trừ khi đang gõ dở (tvA). */
  const la = j ? lunar(j) : { d: 1, m: 1, y: nay, leap: false }, nhap = s.tvA && s.tvA.iso === s.bIso ? s.tvA : { d: la.d, m: la.m, y: la.y, l: la.leap };
  const doiAm = (moi) => { const v = { ...nhap, ...moi }, jj = duongCua(+v.d, +v.m, +v.y, v.l); dat(jj ? { bIso: iso(jj), tvA: { ...v, iso: iso(jj) } } : { tvA: { ...v, iso: s.bIso, sai: true } }); }, saiAm = s.tvAm && nhap.sai && !duongCua(+nhap.d, +nhap.m, +nhap.y, nhap.l);
  const kieu = (am) => ({ on: String(!!s.tvAm === am), cls: 'pill' + (!!s.tvAm === am ? ' red' : ''), go: () => dat({ tvAm: am, tvA: null }) });
  const chung = { gioi: gioiTv, setGioi: (e) => dat({ xtGioi: e.target.value }), kDuong: kieu(false), kAm: kieu(true), nhapDuong: !s.tvAm, nhapAm: !!s.tvAm, aD: nhap.d, aM: nhap.m, aY: nhap.y, aL: !!nhap.l, setAD: (e) => doiAm({ d: e.target.value }), setAM: (e) => doiAm({ m: e.target.value }), setAY: (e) => doiAm({ y: e.target.value }), setAL: () => doiAm({ l: !nhap.l }) };
  if (saiAm) return { ...chung, loi: +nhap.y > 1899 && +nhap.y < 2199 ? 'Năm âm ' + nhap.y + ' không có ngày ' + nhap.d + ' tháng ' + nhap.m + (nhap.l ? ' nhuận' : '') + '. Bạn kiểm tra lại nhé.' : 'Nhập năm từ 1900 trở đi, đủ bốn chữ số.' };
  if (!j || j > now) return { ...chung, loi: !j ? 'Nhập ngày sinh để lập lá số.' : 'Ngày sinh đang ở tương lai. Bạn kiểm tra lại nhé.' };
  const k = lapTv(j, gio, gioiTv === 'nam'), chon = k.cung.some((c) => c.ten === s.tc) ? s.tc : 'Mệnh', c = k.cung.find((x) => x.ten === chon), theo = (t) => k.cung.find((x) => x.ten === t), menh = theo('Mệnh'), than = k.cung[k.than];
  const cuoi = Math.min(k.nam0 + 94, 2197), nx = Math.min(cuoi, Math.max(k.nam0, s.nx || nay)), tx = s.tx || 0, X = xemNam(k, nx), hom = lunar(now), thangs = Array.from({ length: 12 }, (_, i) => luanThang(k, X, i + 1, nx === nay && hom.m === i + 1)), cThang = tx ? k.cung[md(X.gieng + tx - 1, 12)] : null, daiNam = luanNam(k, nx, nay);
  const datNam = (y) => dat({ nx: y, nxG: undefined, ttv: undefined }), luuO = (i) => Object.entries(X.luu).filter((v) => v[1] === i).map((v) => 'L. ' + v[0].replace('Thiên ', '')).join(', ');
  const doi = (n) => () => dat({ bTime: p2(md((gio + n) * 2, 24)) + ':00' }), ten = (n) => TuVi.CHI[md(gio + n, 12)];
  const the = (v, i, khoa, mo) => { const dang = s[khoa] === undefined ? v.hien && khoa !== 'ttv' : s[khoa] === v.k; return { ...v, id: khoa + i, mo: dang, moA: String(dang), cls: 'tv-van' + (v.hien ? ' nay' : ''), hienA: v.hien ? ({ tdv: 'Vận hiện tại', tnv: 'Năm nay', ttv: 'Tháng này' })[khoa] : '', nhan: NHAN_TV[v.n], nc: 'tv-nhan n' + v.n, dau: dang ? '−' : '+', dong: v.dong.map(([a, l]) => ({ a: a ? a + ': ' : '', l })), go: () => dat({ [khoa]: dang ? null : v.k, ...(khoa === 'ttv' ? { tx: dang ? 0 : v.k } : {}) }) }; };
  const dai = k.cung.slice().sort((a, b) => a.tu - b.tu).slice(0, 8).map((x) => luanDai(k, x, nay)), lui = s.tl || 0, dau = Math.max(k.nam0, nay + lui * 12), namDs = Array.from({ length: 12 }, (_, i) => luanNam(k, dau + i, nay));
  const net = (menh.chinh.length ? '' : 'Mệnh không có chính tinh, xét theo sao ở cung đối. ') + noiNet(saoLuan(k, menh).ds) + ' ' + cauPhu(menh, 'y', 4).join(' '), gop = (t) => luanCung(k, theo(t)).slice(0, 3).join(' ');
  return { ...chung, co: true, dauDe: 'Giờ ' + TuVi.CHI[gio], dongs: [k.namSinh + ', ' + k.amDuong, 'Bản mệnh ' + k.banMenh, k.cuc, 'Mệnh ở ' + TuVi.CHI[k.menh] + ', Thân ở ' + TuVi.CHI[k.than]],
    truoc: '‹ Giờ ' + ten(-1), sau: 'Giờ ' + ten(1) + ' ›', goTruoc: doi(-1), goSau: doi(1), khuya: gio === 0 && +(s.bTime || '0').split(':')[0] === 23,
    o: [5, 6, 7, 8, 4, 9, 3, 10, 2, 1, 0, 11].map((i) => k.cung[i]).map((x) => ({ id: 'tv-o' + x.i, ten: x.ten, chi: x.chi, st: 'grid-area:' + O_TV[x.i].join('/'), on: String(x.ten === chon), go: () => dat({ tc: x.ten }), nhan: [x.than && 'Thân', x.tuan && 'Tuần', x.triet && 'Triệt'].filter(Boolean).map((t) => ({ t })), nhanNam: [x === X.dv && 'Đại vận', x === X.tieu && 'Tiểu vận', x === X.ln && 'Lưu đại vận', x === cThang && 'Tháng ' + tx].filter(Boolean).map((t) => ({ t })), luu: luuO(x.i), phu: x.phu.filter((y) => y.l === 'phu').map(hoaTv).join(', '), ts: x.ts, th: 'Th. ' + (md(x.i - X.gieng, 12) + 1), chinh: x.chinh.map((y) => ({ t: hoaTv(y), s: y.sang })), trong: !x.chinh.length, tot: x.phu.filter((y) => y.l === 'tot').map(hoaTv).join(', '), sat: x.phu.filter((y) => y.l === 'sat').map((y) => y.t).join(', '), tu: x.tu + '–' + (x.tu + 9) + ' tuổi' })),
    ten: s.hoTen || '', sinh: 'Sinh ' + dmy(j) + ' dương, ' + la.d + '/' + la.m + (la.leap ? ' nhuận' : '') + ' âm, ' + (s.bTime || '00:00'), inRa: () => window.print(),
    nx, nxG: s.nxG ?? nx, nxDau: k.nam0, nxCuoi: cuoi, setNx: (e) => { const v = +e.target.value; v >= k.nam0 && v <= cuoi ? datNam(v) : dat({ nxG: e.target.value }); }, boNx: () => dat({ nxG: undefined }), coTruoc: nx > k.nam0, coSau: nx < cuoi, namTruoc: '‹ ' + (nx - 1), namSau: nx + 1 + ' ›', goNamTruoc: () => datNam(nx - 1), goNamSau: () => datNam(nx + 1), khacNay: nx !== nay, veNay: () => datNam(nay), tx: String(tx), setTx: (e) => dat({ tx: +e.target.value, ttv: +e.target.value || undefined }),
    xn: { t: 'Năm ' + nx + ', ' + ccY(nx) + ', ' + X.tuoi + ' tuổi', nhan: NHAN_TV[daiNam.n], nc: 'tv-nhan n' + daiNam.n, vt: [X.dv ? 'Đại vận ở cung ' + X.dv.ten : 'Chưa vào đại vận đầu', 'tiểu vận ở cung ' + X.tieu.ten, X.ln && 'lưu đại vận ở cung ' + X.ln.ten].filter(Boolean).join(', ') + '.', dong: [...daiNam.dong, ['Nơi nhiều việc', 'Lưu Thái Tuế ở cung ' + k.cung[X.luu['Thái Tuế']].ten + ', nên chuyện của cung này cũng hay được nhắc tới trong năm.']].map(([a, l]) => ({ a: a ? a + ': ' : '', l })), thang: thangs.map((v, i) => the(v, i, 'ttv')) },
    ct: { t: 'Cung ' + c.ten + ' ở ' + c.chi + (c.than ? ', có Thân' : ''), chinh: c.chinh.map((y) => hoaTv(y) + (y.sang ? ', ' + y.sang : '')).join('; ') || 'không có', phu: c.phu.map(hoaTv).join(', '), ts: c.ts, luu: luuO(c.i).replaceAll('L. ', 'Lưu '), ls: luanCung(k, c).map((l) => ({ l })) },
    tong: [['Tính cách', net], ['Sự nghiệp', gop('Quan lộc')], ['Tiền bạc', gop('Tài bạch')], ['Tình duyên, gia đình', gop('Phu thê')], ['Sức khỏe', gop('Tật ách') + ' Lá số không thay cho khám bệnh.'], ['Nửa đời sau', THAN_TV[than.ten] + ' ' + (than.ten === 'Mệnh' ? '' : cauPhu(than, 'y', 3).join(' '))]].map(([t, l]) => ({ t, l })),
    cach: cachCuc(k).map(([t, l]) => ({ t, l })), dai: dai.map((v, i) => the(v, i, 'tdv')), nam: namDs.map((v, i) => the(v, i, 'tnv')), namT: dau + '–' + (dau + 11), coLui: dau > k.nam0, coToi: dau + 12 < k.nam0 + 95, goLui: () => dat({ tl: lui - 1, tnv: undefined }), goToi: () => dat({ tl: lui + 1, tnv: undefined }) };
};
