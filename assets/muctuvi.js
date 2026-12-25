/* Màn hình Tử vi: an sao (tuvi.js), ghép lời luận (luantuvi.js). Đại vận, tiểu vận, năm tháng thuộc gói Pro (HL_PRO.tuVi). Dùng lunar, fromJd, md, CAN, CHI... của app.js. */
const O_TV = [[4, 3], [4, 2], [4, 1], [3, 1], [2, 1], [1, 1], [1, 2], [1, 3], [1, 4], [2, 4], [3, 4], [4, 4]];
const hoaTv = (s) => s.t + (s.hoa ? ' (Hóa ' + s.hoa + ')' : '');
const sangTv = (s) => (s.sang === 'miếu' || s.sang === 'vượng' ? 1 : s.sang === 'hãm' ? -1 : 0);
/* Chính tinh để luận: cung trống thì mượn cung đối. */
const saoLuan = (k, c) => (c.chinh.length ? { ds: c.chinh, muon: false } : { ds: k.cung[(c.i + 6) % 12].chinh, muon: true });
/* Phụ tinh đáng kể trong cung, sao nặng điểm đứng trước. */
const phuNang = (c, n, tre) => [...c.chinh, ...c.phu].flatMap((s) => [...(PTV[s.t] ? [{ t: s.t, y: PTV[s.t][0], v: PTV[s.t][1], d: PTV[s.t][2] }] : []), ...(s.hoa ? [{ t: HTV[s.hoa][0], y: HTV[s.hoa][1], v: HTV[s.hoa][1], d: HTV[s.hoa][2] }] : [])]).filter((x) => !tre || !['Đào Hoa', 'Hồng Loan'].includes(x.t)).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, n);
const keSao = (ds, y) => ds.map((x) => x[y] + ' (' + x.t + ')').join('; ');
const cauPhu = (c, y, n, tre) => { const p = phuNang(c, n, tre), tot = p.filter((x) => x.d > 0), xau = p.filter((x) => x.d < 0); return [...(tot.length ? ['Được thêm: ' + keSao(tot, y) + '.'] : []), ...(xau.length ? ['Cần để ý: ' + keSao(xau, y) + '.'] : [])]; };
/* Tính cách của một hoặc hai chính tinh: gộp mặt hay, rồi gộp mặt trái. */
const noiNet = (ds) => { const x = ds.map((s) => LTV[s.t].net.replace(/\.$/, '').split('. Mặt trái là ')); return x.map((y) => y[0]).join('. Bên cạnh đó là nét ').replace(/nét (.)/, (m, c) => 'nét ' + c.toLowerCase()) + '. Mặt trái là ' + x.map((y) => y[1]).join('; có lúc ') + '.'; };
const cauSang = (c) => { const s = c.chinh.filter((x) => sangTv(x) > 0).map((x) => x.t), h = c.chinh.filter((x) => sangTv(x) < 0).map((x) => x.t), ra = [];
  if (s.length) ra.push(s.join(', ') + ' ở vị trí sáng nên mặt tốt rõ hơn.'); if (h.length) ra.push(h.join(', ') + ' ở vị trí tối nên kết quả đến chậm, phải bền sức hơn.');
  const kh = [c.tuan && 'Tuần', c.triet && 'Triệt'].filter(Boolean).join(' và '); if (kh) ra.push(!c.chinh.length ? 'Cung trống gặp ' + kh + ' lại đỡ xáo trộn, về sau ổn dần.' : 'Gặp ' + kh + (h.length && !s.length ? ' nên bớt được mặt xấu của sao, trước khó sau dễ.' : ' nên việc đến muộn hơn, thường trắc trở lúc đầu.')); return ra; };
const luanCung = (k, c, kho = LTV) => { const { ds, muon } = saoLuan(k, c); return [(muon ? 'Cung không có chính tinh, xét theo ' + ds.map((s) => s.t).join(', ') + ' ở cung đối. ' : '') + ds.map((s) => kho[s.t].cung[c.v]).join(' '), ...cauSang(c), ...cauPhu(c, 'y', 5)]; };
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
const lapTv = (j, gio, nam) => { const l = lunar(j); return { ...TuVi.lap({ can: md(l.y + 6, 10), chi: md(l.y + 8, 12), thang: l.m, ngay: l.d, gio, nam }), nam0: l.y, thang: l.m, gio }; };
/* Ngày dương của ngày âm; null nếu năm đó không có ngày này. */
const duongCua = (d, m, y, nhuan) => { if (!(y > 1899 && y < 2199)) return null; const dau = toJd(1, 1, y) + Math.max(0, (m - 1) * 29); for (let j = dau; j < dau + 130; j++) { const b = lunar(j); if (b.y === y && b.m === m && b.d === d && b.leap === !!nhuan) return j; } return null; };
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
  const doi = (n) => () => dat({ bTime: p2(md((gio + n) * 2, 24)) + ':00' }), ten = (n) => TuVi.CHI[md(gio + n, 12)];
  const net = (menh.chinh.length ? '' : 'Mệnh không có chính tinh, xét theo sao ở cung đối. ') + noiNet(saoLuan(k, menh).ds) + ' ' + cauPhu(menh, 'y', 4).join(' '), gop = (t) => luanCung(k, theo(t)).slice(0, 3).join(' ');
  const doc = Goi.co() || c.ten === 'Mệnh' || c.than;
  const goc = { ...chung, co: true, dauDe: 'Giờ ' + TuVi.CHI[gio], dongs: [k.namSinh + ', ' + k.amDuong, 'Bản mệnh ' + k.banMenh, k.cuc, 'Mệnh ở ' + TuVi.CHI[k.menh] + ', Thân ở ' + TuVi.CHI[k.than]],
    truoc: '‹ Giờ ' + ten(-1), sau: 'Giờ ' + ten(1) + ' ›', goTruoc: doi(-1), goSau: doi(1), khuya: gio === 0 && +(s.bTime || '0').split(':')[0] === 23,
    o: [5, 6, 7, 8, 4, 9, 3, 10, 2, 1, 0, 11].map((i) => k.cung[i]).map((x) => ({ id: 'tv-o' + x.i, ten: x.ten, chi: x.chi, st: 'grid-area:' + O_TV[x.i].join('/'), on: String(x.ten === chon), go: () => dat({ tc: x.ten }), nhan: [x.than && 'Thân', x.tuan && 'Tuần', x.triet && 'Triệt'].filter(Boolean).map((t) => ({ t })), i: x.i, nhanNam: [], luu: '', th: '', phu: x.phu.filter((y) => y.l === 'phu').map(hoaTv).join(', '), ts: x.ts, chinh: x.chinh.map((y) => ({ t: hoaTv(y), s: y.sang })), trong: !x.chinh.length, tot: x.phu.filter((y) => y.l === 'tot').map(hoaTv).join(', '), sat: x.phu.filter((y) => y.l === 'sat').map((y) => y.t).join(', '), tu: x.tu + '–' + (x.tu + 9) + ' tuổi' })),
    ten: s.hoTen || '', sinh: 'Sinh ' + dmy(j) + ' dương, ' + la.d + '/' + la.m + (la.leap ? ' nhuận' : '') + ' âm, ' + (s.bTime || '00:00'), 
    ct: { t: 'Cung ' + c.ten + ' ở ' + c.chi + (c.than ? ', có Thân' : ''), chinh: c.chinh.map((y) => hoaTv(y) + (y.sang ? ', ' + y.sang : '')).join('; ') || 'không có', phu: c.phu.map(hoaTv).join(', '), ts: c.ts, luu: '', ls: doc ? luanCung(k, c).map((l) => ({ l })) : [], khoa: !doc && Goi.trang() === 'khoa', goi: Goi.xemGoi },
    tong: [['Tính cách', net], ['Sự nghiệp', gop('Quan lộc')], ['Tiền bạc', gop('Tài bạch')], ['Tình duyên, gia đình', gop('Phu thê')], ['Sức khỏe', gop('Tật ách') + ' Lá số không thay cho khám bệnh.'], ['Nửa đời sau', THAN_TV[than.ten] + ' ' + (than.ten === 'Mệnh' ? '' : cauPhu(than, 'y', 3).join(' '))]].map(([t, l]) => ({ t, l })),
    cach: cachCuc(k).map(([t, l]) => ({ t, l })), };
  const P = Goi.pro();
  return P ? { ...goc, ...P.tuVi({ s, now, dat, k, c, nay, goc }), L: Goi.dong() } : { ...goc, L: Goi.dong('Xem đủ lá số', ['Luận đủ 12 cung', 'Đại vận 10 năm và tiểu vận từng năm', 'Sao lưu, xem theo năm và theo tháng', 'In lá số ra giấy']) };
};
