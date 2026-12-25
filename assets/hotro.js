/* Kênh hỗ trợ. Để trống kênh nào thì dòng đó không hiện; trống cả ba thì không hiện nút. */
(() => {
  const KENH = { zalo: '0868 616 619', dienThoai: '0365 313 393', email: '' };
  const so = (x) => x.replace(/[^\d+]/g, '');
  const HINH = {
    zalo: 'M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.5 3.4 6L5 21l4.2-2.3c.9.2 1.8.3 2.8.3 5.5 0 10-3.6 10-8s-4.5-8-10-8',
    goi: 'M6.600 10.800c1.400 2.800 3.800 5.100 6.600 6.600l2.200-2.200c.3-.3.7-.4 1-.2 1.100.4 2.300.6 3.600.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.600 21 3 13.400 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.300.2 2.500.6 3.600.1.300 0 .7-.2 1z',
    thu: 'M20 8l-8 5-8-5V6l8 5 8-5m0-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2',
  };
  const nut = document.querySelector('.htro'), bang = document.getElementById('htbang');
  const ds = [
    KENH.zalo && ['zalo', 'Nhắn Zalo', KENH.zalo, /^https:/.test(KENH.zalo) ? KENH.zalo : 'https://zalo.me/' + so(KENH.zalo)],
    KENH.dienThoai && ['goi', 'Gọi điện', KENH.dienThoai, 'tel:' + so(KENH.dienThoai)],
    KENH.email && ['thu', 'Gửi email', KENH.email, 'mailto:' + KENH.email],
  ].filter(Boolean);
  if (!ds.length) return;
  const tao = (t, cha, chu, lop) => { const e = document.createElement(t); if (chu) e.textContent = chu; if (lop) e.className = lop; cha.append(e); return e; };
  const dau = tao('div', bang, '', 'htdau'), tua = tao('h2', dau, 'Bạn cần hỗ trợ gì?'); tua.id = 'httua';
  const dong = tao('button', dau, 'Đóng', 'htdong'); dong.type = 'button';
  ds.forEach(([k, ten, chu, den]) => {
    const a = tao('a', bang); a.href = den; if (k === 'zalo') { a.target = '_blank'; a.rel = 'noopener'; }
    a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${HINH[k]}"/></svg>`;
    const d = tao('div', a); tao('b', d, ten); tao('small', d, /^https:/.test(chu) ? 'Mở Zalo' : chu);
  });
  const mo = (x, ve) => { bang.hidden = !x; nut.setAttribute('aria-expanded', x); if (x) dong.focus(); else if (ve) nut.focus(); };
  nut.addEventListener('click', () => mo(bang.hidden, true)); dong.addEventListener('click', () => mo(false, true));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !bang.hidden) mo(false, true); });
  document.addEventListener('click', (e) => { if (!bang.hidden && !bang.contains(e.target) && !nut.contains(e.target)) mo(false); });
  nut.hidden = false;
})();
