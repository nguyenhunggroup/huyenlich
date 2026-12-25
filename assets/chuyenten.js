/* huyenlich.nhg.asia là địa chỉ cũ: chuyển sang huyenlich.life, mang theo dữ liệu khách lưu trên thiết bị.
   Dữ liệu đi trong phần # của địa chỉ nên không gửi lên máy chủ, và được xóa khỏi địa chỉ ngay khi nhận. */
(() => {
  const CU = 'huyenlich.nhg.asia', MOI = 'huyenlich.life', DAU = '#hl-chuyen=', KHOA = ['hl-v1-khach', 'hl-v1-ho-so'];
  if (location.hostname === CU) {
    const q = new URLSearchParams(location.search);
    /* Liên kết trong thư đã gửi chỉ mở được ở nơi đã xin thư; lần mở sau mới chuyển. */
    if (q.has('code') || q.has('error') || location.hash.includes('error')) return;
    let goi = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        /* Còn thay đổi chưa đồng bộ: để trang chạy và gửi xong đã. */
        if (k.startsWith('hl-v1-tk:') && Object.keys(JSON.parse(localStorage.getItem(k)).pending || {}).length) return;
      }
      for (const k of KHOA) { const v = localStorage.getItem(k); if (v) goi[k] = v; }
    } catch { goi = {}; }
    const du = Object.keys(goi).length ? DAU + encodeURIComponent(JSON.stringify(goi)) : location.hash;
    if (du.length > 1000000) return;
    location.replace('https://' + MOI + location.pathname + location.search + du);
  } else if (location.hostname === MOI && location.hash.startsWith(DAU)) {
    try {
      const goi = JSON.parse(decodeURIComponent(location.hash.slice(DAU.length)));
      /* Không ghi đè dữ liệu đã có ở địa chỉ mới. */
      for (const k of KHOA) if (typeof goi[k] === 'string' && localStorage.getItem(k) === null) localStorage.setItem(k, goi[k]);
    } catch { /* bỏ qua gói hỏng */ }
    history.replaceState(null, '', location.pathname + location.search);
  }
})();
