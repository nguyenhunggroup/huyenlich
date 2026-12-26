/* Bảng tám hướng vẽ trên bản đồ OpenStreetMap, dùng ở mục Hướng xuất hành.
   Thư viện Leaflet và ảnh bản đồ chỉ tải khi người dùng mở bản đồ. Ảnh bản đồ lấy theo quy định https://operations.osmfoundation.org/policies/tiles/ : giữ dòng ghi nguồn, không tải trước hàng loạt. */
const BanDo = (() => {
  const NEN = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', VN = [[6.6, 102.1], [23.4, 116.4]], RAD = Math.PI / 180;
  /* Nền của OpenStreetMap ghi tên hành chính Trung Quốc ở Hoàng Sa và Trường Sa. Phủ hai vùng này bằng màu biển của nền rồi ghi tên theo Việt Nam. */
  const BIEN = '#AAD3DF', DAO = [['Quần đảo Hoàng Sa', [[15.2, 110.75], [17.7, 115.4]], [16.45, 112.1]], ['Quần đảo Trường Sa', [[6.8, 111.3], [12.1, 116.3]], [9.4, 113.8]]];
  let tai = null, map = null, lop = null, khung = null, moi = null, cuVe = '', cuNhin = '';
  const taiThuVien = () => (tai ||= new Promise((ok, hong) => {
    const c = document.createElement('link'), s = document.createElement('script');
    c.rel = 'stylesheet'; c.href = 'assets/leaflet.css?v=1.9.4'; s.src = 'assets/leaflet.js?v=1.9.4'; s.onload = ok; s.onerror = hong;
    document.head.append(c, s);
  }).catch((e) => { tai = null; throw e; }));
  /* Điểm cách nơi xuất phát km theo góc phương vị, trên mặt cầu, cùng cách tính với DiaDiem.tinh. */
  const diem = (a, goc, km) => {
    const d = km / 6371, f = a.vi * RAD, g = goc * RAD, v = Math.asin(Math.sin(f) * Math.cos(d) + Math.cos(f) * Math.sin(d) * Math.cos(g));
    return [v / RAD, a.kinh + Math.atan2(Math.sin(g) * Math.sin(d) * Math.cos(f), Math.cos(d) - Math.sin(f) * Math.sin(v)) / RAD];
  };
  const nhan = (vt, lopCss, dongChu, cx) => {
    const e = document.createElement('div'); e.className = 'bd-nhan ' + lopCss;
    dongChu.forEach((t, i) => { const x = document.createElement(i ? 'small' : 'b'); x.textContent = t; e.append(x); });
    return L.marker(vt, { icon: L.divIcon({ className: 'bd-o', html: e, iconSize: [0, 0] }), interactive: false, keyboard: false, zIndexOffset: cx || 0 });
  };
  const ve = () => {
    if (!map || !moi) return;
    const { di, den, tuyen, huong } = moi, khoaVe = JSON.stringify([di, den, huong]), khoaNhin = JSON.stringify([di, den]);
    if (khoaVe === cuVe) return;
    cuVe = khoaVe; lop.clearLayers();
    let vung = VN;
    if (di) {
      const R = tuyen ? Math.min(tuyen.km * 1.18, 5000) : 10, cung = (a, b) => Array.from({ length: 16 }, (_, i) => diem(di, a + (b - a) * i / 15, R));
      huong.forEach((h, i) => {
        const g = i * 45;
        L.polygon([[di.vi, di.kinh], ...cung(g - 22.5, g + 22.5)], { color: '#8F1010', weight: 1.5, opacity: .7, fillColor: h.loai > 0 ? '#D01F1F' : h.loai < 0 ? '#4A4038' : '#FFF6E0', fillOpacity: h.loai ? .38 : .16, interactive: false }).addTo(lop);
        nhan(diem(di, g, R * (tuyen?.o === i ? .47 : .64)), h.loai > 0 ? 'tot' : h.loai < 0 ? 'kieng' : '', [h.t, ...h.n]).addTo(lop);
      });
      if (tuyen) {
        const duong = Array.from({ length: 33 }, (_, i) => diem(di, tuyen.goc, tuyen.km * i / 32));
        L.polyline(duong, { color: '#FFFFFF', weight: 7, opacity: .85, interactive: false }).addTo(lop);
        L.polyline(duong, { color: '#1D3FC4', weight: 4, dashArray: '10 7', interactive: false }).addTo(lop);
        nhan([den.vi, duong[32][1]], 'cham b', ['B'], 900).addTo(lop);
      }
      nhan([di.vi, di.kinh], 'cham a', ['A'], 1000).addTo(lop);
      vung = L.latLngBounds([0, 90, 180, 270].map((g) => diem(di, g, R)));
    }
    if (khoaNhin !== cuNhin) { cuNhin = khoaNhin; map.fitBounds(vung, { padding: [6, 6], animate: false }); }
  };
  const dong = () => { map?.remove(); map = lop = khung = null; cuVe = cuNhin = ''; };
  /* Một hàm duy nhất để React chỉ gọi khi khung bản đồ hiện ra hoặc mất đi. */
  const gan = (k) => {
    if (!k) return dong();
    khung = k;
    taiThuVien().then(() => {
      if (khung !== k || map) return;
      map = L.map(k, { scrollWheelZoom: false, zoomControl: false, worldCopyJump: true, zoomSnap: .25, zoomDelta: 1 });
      L.control.zoom({ zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map); map.attributionControl.setPrefix(false);
      let duoc = 0, hong = 0;
      L.tileLayer(NEN, { maxZoom: 19, referrerPolicy: 'strict-origin-when-cross-origin', attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>' })
        .on('tileload', () => duoc++).on('tileerror', () => { if (++hong === 4 && !duoc) moi?.loi('Chưa tải được nền bản đồ. Vòng hướng và kết quả bên dưới vẫn dùng được.'); }).addTo(map);
      map.createPane('dao').style.zIndex = 250;
      DAO.forEach(([t, vung, vt]) => { L.rectangle(vung, { pane: 'dao', stroke: false, fillColor: BIEN, fillOpacity: 1, interactive: false }).addTo(map); nhan(vt, 'dao', [t, '(Việt Nam)']).addTo(map); });
      lop = L.layerGroup().addTo(map); map.fitBounds(VN); map.on('click', (e) => { const p = e.latlng.wrap(); moi?.cham({ vi: +p.lat.toFixed(5), kinh: +p.lng.toFixed(5) }); });
      ve();
    }).catch(() => moi?.loi('Chưa tải được bản đồ. Bạn thử đóng rồi mở lại.'));
  };
  return { gan, cap: (d) => { moi = d; queueMicrotask(ve); } };
})();
