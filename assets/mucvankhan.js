/* Màn hình Văn khấn: thư viện, trang đọc, điền tên vào bài. Dữ liệu ở vankhan.js; dùng lunar, unIso, dmy... của app.js. */
const vkBoDau = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
/* Ngày gần nhất rơi vào dịp của mục, tính từ `tu`. [30, 12] nghĩa là ngày cuối tháng Chạp. */
const vkDip = (m, tu) => { for (let j = tu; j < tu + 400 && m.dip.length; j++) { const l = lunar(j); if (!l.leap && m.dip.some(([d, t]) => (!t || t === l.m) && (d === 30 ? lunar(j + 1).d === 1 : d === l.d))) return j; } return 0; };
const vkNam = (y) => CAN[md(y + 6, 10)] + ' ' + CHI[md(y + 8, 12)];
/* Giá trị điền vào chỗ trống; thiếu thì trả về '' để giữ dấu chấm. */
const vkGiaTri = (s, j) => {
  const l = lunar(j), f = fromJd(j), moi = l.m === 12 ? l.y + 1 : l.y, hk = (y) => HANH_KHIEN[CHI[md(y + 8, 12)]] || '', sao = SAO_VK[+s.vs || 0], x = (k) => (s[k] || '').trim(), th = l.m + (l.leap ? ' nhuận' : '');
  return { ten: x('ten'), noi: x('noi'), ho: x('vho'), nguoi: x('vng'), nguoih: x('vng').replace(/^hiển\s+/i, ''), d: '' + l.d, m: th, y: vkNam(l.y), ngay: l.d + ' tháng ' + th + ' năm ' + vkNam(l.y), sd: '' + f.d, sm: '' + f.m, sy: '' + f.y, yn: vkNam(moi), hkc: hk(moi - 1), hkm: hk(moi), sao: sao[0], quan: sao[1] };
};
const vkTach = (t, V) => t.split(/(\{[^}]+\})/).filter(Boolean).map((x) => (x[0] !== '{' ? { t: x, c: '' } : V[x.slice(1, -1)] ? { t: V[x.slice(1, -1)], c: 'vk-dien-chu' } : { t: '……………', c: 'vk-trong' }));
const vkChu = (b, V) => b.b.map(([k, ls]) => ls.map((x) => (k === 'l' ? '- ' : '') + vkTach(x, V).map((g) => g.t).join('')).join('\n')).join('\n\n');
const vkChep = async (t) => {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* mở từ tệp trên máy thì trình duyệt có thể chặn */ }
  const o = document.createElement('textarea'); o.value = t; o.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(o); o.select(); let r = false; try { r = document.execCommand('copy'); } catch (e) { /* báo lỗi ở dưới */ } o.remove(); return r;
};
const vkView = (s, now, set, dat) => {
  const chon = 'background:#B71C1C;color:#FFF6E0;border-color:#8F1010', q = vkBoDau((s.vq || '').trim()), nh = s.vn ?? 0;
  const mo = (vk) => () => { dat({ vk, vb: 0, vd: null, vbao: '' }); try { window.scrollTo(0, 0); } catch (e) { /* bỏ qua */ } };
  if (s.vk == null) {
    const list = VK.filter((m) => (q ? q.split(/\s+/).every((w) => vkBoDau(m.full + ' ' + m.t + ' ' + m.bai.map((b) => b.t).join(' ')).includes(w)) : m.n === nh)).map((m) => ({ t: m.t, s: m.bai.length + ' bài khấn', go: mo(m.id) }));
    const sap = VK.filter((m) => m.dip.length && ![7, 43].includes(m.id)).map((m) => ({ m, j: vkDip(m, now) })).sort((a, b) => a.j - b.j).slice(0, 4).map(({ m, j }) => ({ t: m.t, n: THU[md(j, 7)] + ', ' + dmy(j) + (j === now ? ', hôm nay' : ', còn ' + (j - now) + ' ngày'), a: lunar(j).d + '/' + lunar(j).m + ' âm', go: mo(m.id) }));
    return { thuVien: true, vq: s.vq || '', setQ: set('vq'), list, sap, coSap: !q, dau: !q ? NHOM_VK[nh] : list.length ? 'Tìm thấy ' + list.length + ' mục' : 'Không tìm thấy bài nào. Bạn thử từ khác, ví dụ giỗ, rằm, đền.', nhom: NHOM_VK.map((t, i) => ({ t, c: VK.filter((m) => m.n === i).length, on: !q && i === nh ? 'true' : 'false', st: !q && i === nh ? chon : '', go: () => dat({ vn: i, vq: '' }) })) };
  }
  const m = VK[s.vk], ib = s.vb || 0, b = m.bai[ib], j = unIso(s.vd) ?? (vkDip(m, now) || now), l = lunar(j), V = vkGiaTri(s, j), co = new Set([...JSON.stringify(b.b).matchAll(/\{([^}"]+)\}/g)].map((x) => x[1]));
  const nhac = [];
  if (co.has('…')) nhac.push('Chỗ còn dấu chấm trong bài là phần riêng của từng nhà, bạn tự đọc hoặc viết thêm.');
  if (m.id === 40 && l.d === 29) nhac.push('Năm nay tháng Chạp chỉ có 29 ngày. Khi khấn, bạn đọc “ngày 29” thay cho “ngày 30” trong bài.');
  if (co.has('hkm') && (!V.hkc || !V.hkm)) nhac.push('Tài liệu gốc thiếu vương hiệu quan Hành Khiển năm Tuất và năm Hợi, nên chỗ đó để trống.');
  if (co.has('sao')) { const [, , d, n, mau, h] = SAO_VK[+s.vs || 0]; nhac.push('Sao ' + V.sao + ': cúng ngày ' + d + ' âm lịch, ' + n + ' nến, bài vị màu ' + mau + ', hướng ' + h + '.'); }
  return { bai: true, t: m.t, tb: b.t && m.bai.length > 1 ? b.t : '', ve: mo(null), nhieu: m.bai.length > 1, bais: m.bai.map((x, i) => ({ t: x.t, go: () => dat({ vb: i, vbao: '' }), on: i === ib ? 'true' : 'false', st: i === ib ? chon : '' })),
    khoi: b.b.map(([k, ls]) => ({ c: 'vk-k vk-' + k, ls: ls.map((x) => ({ s: vkTach((k === 'l' ? '• ' : '') + x, V) })) })), nhac: nhac.map((t) => ({ t })), coNhac: !!nhac.length, phu: m.phu.map(([t, x]) => ({ t, x })), coPhu: !!m.phu.length,
    fs: s.fs + 'px', more: () => dat({ fs: Math.min(34, s.fs + 2) }), less: () => dat({ fs: Math.max(16, s.fs - 2) }), vten: s.ten || '', vnoi: s.noi || '', setTen: set('ten'), setNoi: set('noi'), vd: iso(j), setVd: set('vd'), am: 'Ngày ' + V.ngay,
    coHo: co.has('ho'), vho: s.vho || '', setHo: set('vho'), coNg: co.has('nguoi') || co.has('nguoih'), vng: s.vng || '', setNg: set('vng'), coSao: co.has('sao'), vs: s.vs || '0', setVs: set('vs'), saos: SAO_VK.map((x, i) => ({ v: '' + i, t: x[0] })),
    chep: async () => { const ok = await vkChep(vkChu(b, V)); dat({ vbao: ok ? 'Đã chép bài khấn.' : 'Trình duyệt chặn chép. Bạn bôi đen bài khấn rồi chép tay giúp.' }); }, bao: s.vbao || '', inra: () => window.print() };
};
