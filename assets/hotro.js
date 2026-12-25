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
  /* Dòng ủng hộ chỉ hiện khi mua được Pro, vì trước đó mọi mục đang mở miễn phí và chưa có trang thanh toán. */
  const ung = tao('button', bang, '', 'htung'); ung.type = 'button'; ung.hidden = true;
  ung.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21.35l-1.450-1.320C5.400 15.360 2 12.280 2 8.500 2 5.420 4.420 3 7.500 3c1.740 0 3.410.810 4.500 2.090C13.090 3.810 14.760 3 16.500 3 19.580 3 22 5.420 22 8.500c0 3.780-3.400 6.860-8.550 11.540z"/></svg>';
  tao('b', ung, 'Ủng hộ nhà phát triển để mở khóa toàn bộ tính năng');
  ung.addEventListener('click', () => { mo(false); Goi.mo(); });
  const mo = (x, ve) => { bang.hidden = !x; nut.setAttribute('aria-expanded', x); if (x) { Goi.trang(); ung.hidden = !(Goi.st.ban && Goi.st.goi === 'free'); } if (x) dong.focus(); else if (ve) nut.focus(); };
  nut.addEventListener('click', () => mo(bang.hidden, true)); dong.addEventListener('click', () => mo(false, true));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !bang.hidden) mo(false, true); });
  document.addEventListener('click', (e) => { if (!bang.hidden && !bang.contains(e.target) && !nut.contains(e.target)) mo(false); });
  Store.subscribe(() => { ung.hidden = !(Goi.st.ban && Goi.st.goi === 'free'); });
  nut.hidden = false;
})();
