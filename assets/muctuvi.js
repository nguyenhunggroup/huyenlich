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
const lapTv = (j, gio, nam) => { const l = lunar(j); return { ...TuVi.lap({ can: md(l.y + 6, 10), chi: md(l.y + 8, 12), thang: l.m, ngay: l.d, gio, nam }), nam0: l.y }; };
/* giọng câu theo từng sao: sáng tối của sao, sao không ghi độ sáng thì theo điểm của cung */
const giong = (s, d) => (sangTv(s) > 0 ? 0 : sangTv(s) < 0 ? 1 : d >= 0 ? 0 : 1);
const luanDai = (k, c, nay) => { const tu = c.tu, y = k.nam0 + tu - 1, d = diemCung(k, c.i), { ds, muon } = saoLuan(k, c), v = ds.map((s) => LTV[s.t].van[giong(s, d)]), cuoi = v[v.length - 1], n = nhanTv(d), dong = [];
  dong.push(['', (muon ? 'Cung không có chính tinh, xét theo ' + ds.map((s) => s.t).join(', ') + ' ở cung đối. ' : '') + noiCau(v.map((x) => x[0])) + ' Vận đi vào cung ' + c.ten + ' nên ' + CTV[c.ten][0] + '.']);
  if (tu < 23) dong.push([tu < 12 ? 'Học hành' : 'Học hành, vào đời', ds.map((s) => LTV[s.t].nho[giong(s, d)]).join(' ')]);
  else dong.push([tu >= 63 ? 'Việc làm, việc chung' : 'Công việc', v[0][1]], ['Tiền bạc', cuoi[2]], ['Gia đình', v[0][3]]);
  cauPhu(c, 'v', 5, tu < 12).forEach((t) => { const i = t.indexOf(':'); dong.push([t.slice(0, i), hoaChu(t.slice(i + 2))]); });
  if (tu >= 23) dong.push(['Gợi ý', CTV[c.ten][n === 0 ? 2 : 3]]);
  return { k: tu, t: tu + '–' + (tu + 9) + ' tuổi, năm ' + y + '–' + (y + 9), hien: nay >= y && nay <= y + 9, s: 'Cung ' + c.ten + ' ở ' + c.chi + ': ' + (c.chinh.map(hoaTv).join(', ') || 'không có chính tinh'), n, dong }; };
const luanNam = (k, y, nay) => { const tuoi = y - k.nam0 + 1, chi = md(y + 8, 12), c = k.cung.find((x) => x.tieuHan === TuVi.CHI[chi]), dv = k.cung.find((x) => tuoi >= x.tu && tuoi <= x.tu + 9), chiSinh = md(k.nam0 + 8, 12);
  const ki = (KI_TV[chiSinh] || []).includes(chi), d = .75 * diemCung(k, c.i) + .25 * (dv ? diemCung(k, dv.i) : 0) - (ki ? .5 : 0), { ds } = saoLuan(k, c), n = nhanTv(d), dong = [];
  dong.push(['', ((tuoi < 16 && TRE_TV[c.ten]) || CTV[c.ten][1]) + ' ' + (tuoi < 16 ? ds.map((s) => LTV[s.t].nho[giong(s, d)]).join(' ') : noiCau(ds.map((s) => LTV[s.t].nam[giong(s, d)])))]);
  if (dv && dv.i === c.i) dong.push(['', 'Đại vận và tiểu vận cùng ở cung ' + c.ten + ' nên chuyện này nổi bật hẳn trong năm, cả mặt hay lẫn mặt dở.']);
  cauPhu(c, 'v', 3, tuoi < 16).forEach((t) => { const i = t.indexOf(':'); dong.push([t.slice(0, i), hoaChu(t.slice(i + 2))]); });
  if (ki) dong.push(['', 'Năm ' + TuVi.CHI[chi] + ' là năm người tuổi ' + TuVi.CHI[chiSinh] + ' nên thận trọng hơn.']);
  if (tuoi >= 16) dong.push(['Gợi ý', CTV[c.ten][n === 0 ? 2 : 3]]);
  return { k: y, t: y + ', ' + ccY(y) + ', ' + tuoi + ' tuổi', hien: y === nay, s: 'Cung ' + c.ten + ': ' + (c.chinh.map(hoaTv).join(', ') || 'không có chính tinh'), n, dong }; };
const mucTuVi = (s, now, dat) => {
  const j = unIso(s.bIso), gioiTv = s.xtGioi || 'nam', gio = CHI.indexOf(gioChi(s.bTime || '00:00')), nay = lunar(now).y;
  const chung = { gioi: gioiTv, setGioi: (e) => dat({ xtGioi: e.target.value }) };
  if (!j || j > now) return { ...chung, loi: !j ? 'Nhập ngày sinh để lập lá số.' : 'Ngày sinh đang ở tương lai. Bạn kiểm tra lại nhé.' };
  const k = lapTv(j, gio, gioiTv === 'nam'), chon = k.cung.some((c) => c.ten === s.tc) ? s.tc : 'Mệnh', c = k.cung.find((x) => x.ten === chon), theo = (t) => k.cung.find((x) => x.ten === t), menh = theo('Mệnh'), than = k.cung[k.than];
  const doi = (n) => () => dat({ bTime: p2(md((gio + n) * 2, 24)) + ':00' }), ten = (n) => TuVi.CHI[md(gio + n, 12)];
  const the = (v, i, khoa, mo) => { const dang = s[khoa] === undefined ? v.hien : s[khoa] === v.k; return { ...v, id: khoa + i, mo: dang, moA: String(dang), cls: 'tv-van' + (v.hien ? ' nay' : ''), hienA: v.hien ? (khoa === 'tdv' ? 'Vận hiện tại' : 'Năm nay') : '', nhan: NHAN_TV[v.n], nc: 'tv-nhan n' + v.n, dau: dang ? '−' : '+', dong: v.dong.map(([a, l]) => ({ a: a ? a + ': ' : '', l })), go: () => dat({ [khoa]: dang ? null : v.k }) }; };
  const dai = k.cung.slice().sort((a, b) => a.tu - b.tu).slice(0, 8).map((x) => luanDai(k, x, nay)), lui = s.tl || 0, dau = Math.max(k.nam0, nay + lui * 12), namDs = Array.from({ length: 12 }, (_, i) => luanNam(k, dau + i, nay));
  const net = (menh.chinh.length ? '' : 'Mệnh không có chính tinh, xét theo sao ở cung đối. ') + noiNet(saoLuan(k, menh).ds) + ' ' + cauPhu(menh, 'y', 4).join(' '), gop = (t) => luanCung(k, theo(t)).slice(0, 3).join(' ');
  return { ...chung, co: true, dauDe: 'Giờ ' + TuVi.CHI[gio], dongs: [k.namSinh + ', ' + k.amDuong, 'Bản mệnh ' + k.banMenh, k.cuc, 'Mệnh ở ' + TuVi.CHI[k.menh] + ', Thân ở ' + TuVi.CHI[k.than]],
    truoc: '‹ Giờ ' + ten(-1), sau: 'Giờ ' + ten(1) + ' ›', goTruoc: doi(-1), goSau: doi(1), khuya: gio === 0 && +(s.bTime || '0').split(':')[0] === 23,
    o: [5, 6, 7, 8, 4, 9, 3, 10, 2, 1, 0, 11].map((i) => k.cung[i]).map((x) => ({ id: 'tv-o' + x.i, ten: x.ten, chi: x.chi, st: 'grid-area:' + O_TV[x.i].join('/'), on: String(x.ten === chon), go: () => dat({ tc: x.ten }), nhan: [x.than && 'Thân', x.tuan && 'Tuần', x.triet && 'Triệt'].filter(Boolean).map((t) => ({ t })), chinh: x.chinh.map((y) => ({ t: hoaTv(y), s: y.sang })), trong: !x.chinh.length, tot: x.phu.filter((y) => y.l === 'tot').map(hoaTv).join(', '), sat: x.phu.filter((y) => y.l === 'sat').map((y) => y.t).join(', '), tu: x.tu + '–' + (x.tu + 9) + ' tuổi' })),
    ct: { t: 'Cung ' + c.ten + ' ở ' + c.chi + (c.than ? ', có Thân' : ''), chinh: c.chinh.map((y) => hoaTv(y) + (y.sang ? ', ' + y.sang : '')).join('; ') || 'không có', phu: c.phu.map(hoaTv).join(', '), ts: c.ts, ls: luanCung(k, c).map((l) => ({ l })) },
    tong: [['Tính cách', net], ['Sự nghiệp', gop('Quan lộc')], ['Tiền bạc', gop('Tài bạch')], ['Tình duyên, gia đình', gop('Phu thê')], ['Sức khỏe', gop('Tật ách') + ' Lá số không thay cho khám bệnh.'], ['Nửa đời sau', THAN_TV[than.ten] + ' ' + (than.ten === 'Mệnh' ? '' : cauPhu(than, 'y', 3).join(' '))]].map(([t, l]) => ({ t, l })),
    cach: cachCuc(k).map(([t, l]) => ({ t, l })), dai: dai.map((v, i) => the(v, i, 'tdv')), nam: namDs.map((v, i) => the(v, i, 'tnv')), namT: dau + '–' + (dau + 11), coLui: dau > k.nam0, coToi: dau + 12 < k.nam0 + 95, goLui: () => dat({ tl: lui - 1, tnv: undefined }), goToi: () => dat({ tl: lui + 1, tnv: undefined }) };
};
