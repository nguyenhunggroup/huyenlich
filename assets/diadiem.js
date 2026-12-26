/* Nơi đi, nơi đến để tính hướng xuất hành theo đường chim bay. Tọa độ: GeoNames (geonames.org), giấy phép CC BY 4.0.
   Tính ngay trên máy người dùng. Tọa độ GPS không gửi đi đâu, nhưng khi mở bản đồ thì ảnh vùng đang xem được tải từ OpenStreetMap; từ khóa tìm nơi đến chỉ tới Google khi người dùng bấm tìm trên Google Maps. */
const DiaDiem = (() => {
  const DS = 'Hà Nội|21.024|105.841;TP Hồ Chí Minh|10.823|106.630;Đà Nẵng|16.068|108.221;Hải Phòng|20.865|106.683;Cần Thơ|10.037|105.788;Huế|16.462|107.595;An Khê|13.950|108.650;Bà Rịa|10.496|107.168;Bạc Liêu|9.294|105.728;Bắc Giang|21.273|106.195;Bắc Hà|22.539|104.293;Bắc Kạn|22.147|105.835;Bắc Ninh|21.186|106.076;Bảo Lộc|11.548|107.808;Ba Vì|21.083|105.383;Bến Tre|10.241|106.376;Biên Hòa|10.945|106.824;Bỉm Sơn|20.078|105.860;Buôn Ma Thuột|12.667|108.038;Cà Mau|9.177|105.152;Cam Ranh|11.921|109.159;Cao Bằng|22.666|106.258;Cao Lãnh|10.460|105.633;Cát Bà|20.728|107.048;Cẩm Phả|21.010|107.273;Châu Đốc|10.700|105.117;Chí Linh|21.067|106.317;Côn Đảo|8.703|106.649;Cô Tô (Quảng Ninh)|20.973|107.766;Củ Chi|10.973|106.493;Cửa Lò|18.817|105.717;Đà Lạt|11.946|108.442;Điện Biên Phủ|21.386|103.023;Đồ Sơn|20.714|106.789;Đông Hà|16.816|107.100;Đồng Hới|17.469|106.622;Đồng Văn|23.278|105.363;Đồng Xoài|11.535|106.883;Gia Nghĩa|12.004|107.691;Gò Công|10.367|106.667;Hà Đông|20.971|105.779;Hà Giang|22.823|104.984;Hà Tiên|10.383|104.488;Hà Tĩnh|18.343|105.906;Hạ Long|20.950|107.073;Hải Dương|20.941|106.333;Hòa Bình|20.817|105.338;Hội An|15.879|108.335;Hưng Yên|20.646|106.051;Kon Tum|14.355|108.008;Kỳ Anh|18.062|106.298;La Gi|10.660|107.772;Lạng Sơn|21.853|106.761;Lai Châu|22.396|103.458;Lào Cai|22.486|103.971;Long Khánh|10.927|107.248;Long Xuyên|10.386|105.435;Lý Sơn|15.372|109.119;Măng Đen|14.601|108.291;Mèo Vạc|23.164|105.410;Mộc Châu|20.852|104.622;Móng Cái|21.525|107.966;Mũi Né|10.933|108.283;Mù Cang Chải|21.851|104.090;Mỹ Tho|10.360|106.360;Nam Định|20.434|106.177;Nghi Sơn|19.327|105.821;Nghĩa Lộ|21.600|104.517;Nha Trang|12.245|109.194;Ninh Bình|20.258|105.980;Phan Rang|11.564|108.989;Phan Thiết|10.929|108.102;Phú Quốc|10.224|103.972;Phú Quý|10.517|108.933;Phủ Lý|20.545|105.912;Phú Thọ|21.400|105.222;Phúc Yên|21.237|105.705;Pleiku|13.983|108.000;Quảng Ngãi|15.120|108.792;Quảng Trị|16.751|107.183;Quy Nhơn|13.776|109.224;Rạch Giá|10.012|105.081;Sa Đéc|10.291|105.756;Sa Pa|22.340|103.844;Sầm Sơn|19.733|105.900;Sóc Trăng|9.600|105.972;Sơn La|21.326|103.919;Sơn Tây|21.141|105.507;Tam Đảo|21.393|105.614;Tam Kỳ|15.574|108.474;Tân An|10.536|106.414;Tây Ninh|11.310|106.098;Thái Bình|20.450|106.340;Thái Nguyên|21.594|105.848;Thanh Hóa|19.800|105.767;Thủ Dầu Một|10.980|106.652;Thủ Đức|10.849|106.772;Trà Vinh|9.947|106.342;Tuy Hòa|13.095|109.321;Tuyên Quang|21.824|105.214;Uông Bí|21.034|106.770;Vị Thanh|9.784|105.470;Việt Trì|21.323|105.402;Vinh|18.673|105.692;Vĩnh Long|10.254|105.972;Vĩnh Yên|21.309|105.605;Vũng Tàu|10.346|107.084;Yên Bái|21.723|104.911;Bangkok (Thái Lan)|13.754|100.501;Chiang Mai (Thái Lan)|18.790|98.985;Phuket (Thái Lan)|7.891|98.398;Viêng Chăn (Lào)|17.967|102.600;Luang Prabang (Lào)|19.893|102.153;Phnôm Pênh (Campuchia)|11.562|104.916;Siêm Riệp (Campuchia)|13.362|103.861;Singapore|1.290|103.850;Kuala Lumpur (Malaysia)|3.141|101.687;Bali (Indonesia)|-8.650|115.217;Hồng Kông|22.278|114.175;Ma Cao|22.201|113.546;Quảng Châu (Trung Quốc)|23.117|113.250;Thượng Hải (Trung Quốc)|31.222|121.458;Bắc Kinh (Trung Quốc)|39.907|116.397;Đài Bắc (Đài Loan)|25.053|121.526;Seoul (Hàn Quốc)|37.566|126.978;Tokyo (Nhật Bản)|35.690|139.692;Osaka (Nhật Bản)|34.694|135.501'.split(';').map((x) => { const [t, vi, kinh] = x.split('|'); return { t, vi: +vi, kinh: +kinh }; });
  const gon = (t) => t.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/^(thanh pho\s+|tp\.\s*|tp\s+|tinh\s+|thi xa\s+|dao\s+)/, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const KHAC = { 'sai gon': 'ho chi minh', hcm: 'ho chi minh', tphcm: 'ho chi minh', 'ha noi viet nam': 'ha noi', 'da lat lam dong': 'da lat', 'qui nhon': 'quy nhon', 'ban me thuot': 'buon ma thuot', 'buon me thuot': 'buon ma thuot', 'phan rang thap cham': 'phan rang', 'hoa lu': 'ninh binh', 'con son': 'con dao', 'mui ne phan thiet': 'mui ne' };
  /* Đường dẫn Google Maps chép từ thanh địa chỉ: ưu tiên điểm được ghim (!3d…!4d…), rồi tọa độ trong câu hỏi, cuối cùng là tâm bản đồ (@…). */
  const docLink = (s) => {
    let u; try { u = new URL(s); } catch { return null; }
    if (!/(^|\.)google\.[a-z.]+$/.test(u.hostname)) return null;
    const so = '(-?\\d{1,3}(?:\\.\\d+)?)', chu = u.pathname + u.hash + u.search, ghim = [...chu.matchAll(new RegExp('!3d' + so + '!4d' + so, 'g'))].pop();
    const hoi = ['destination', 'query', 'q', 'll'].map((k) => new RegExp('^\\s*' + so + '\\s*,\\s*' + so + '\\s*$').exec(u.searchParams.get(k) || '')).find(Boolean), a = ghim || hoi || new RegExp('@' + so + ',' + so).exec(chu);
    if (!a || Math.abs(+a[1]) > 90 || Math.abs(+a[2]) > 180) return null;
    let ten = ''; try { ten = decodeURIComponent((/\/place\/([^/@]+)/.exec(u.pathname) || [])[1] || '').replace(/\+/g, ' ').trim(); } catch { /* tên hỏng thì bỏ */ }
    return { t: ten && !/^[-\d.,°'"NSEW\s]+$/i.test(ten) ? ten.slice(0, 80) : 'điểm trên bản đồ', vi: +a[1], kinh: +a[2], gg: true, tam: !ghim && !hoi };
  };
  /* Đọc ô nhập: tên trong danh sách (có dấu hay không đều được), hoặc tọa độ chép từ bản đồ như "10.776, 106.700". */
  const doc = (v) => {
    const s = String(v || '').trim(); if (!s) return null;
    if (/^https?:/i.test(s)) return docLink(s);
    const a = /^\(?\s*(-?\d{1,2}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*\)?$/.exec(s);
    if (a) return Math.abs(+a[1]) <= 90 && Math.abs(+a[2]) <= 180 ? { t: 'tọa độ ' + a[1] + ', ' + a[2], vi: +a[1], kinh: +a[2] } : null;
    const g = gon(s), k = KHAC[g] || g; if (!k) return null;
    return DS.find((x) => gon(x.t) === k) || DS.find((x) => gon(x.t.replace(/ \(.*/, '')) === k) || null;
  };
  /* Góc lúc xuất phát của đường thẳng ngắn nhất từ a đến b, tính từ hướng Bắc theo chiều kim đồng hồ, và khoảng cách km. */
  const tinh = (a, b) => {
    const r = Math.PI / 180, p = a.vi * r, q = b.vi * r, l = (b.kinh - a.kinh) * r;
    const goc = (Math.atan2(Math.sin(l) * Math.cos(q), Math.cos(p) * Math.sin(q) - Math.sin(p) * Math.cos(q) * Math.cos(l)) / r + 360) % 360;
    const h = Math.sin((q - p) / 2) ** 2 + Math.cos(p) * Math.cos(q) * Math.sin(l / 2) ** 2;
    const o = Math.floor(((goc + 22.5) % 360) / 45), lech = ((goc - o * 45 + 540) % 360) - 180;
    /* sat: hướng bên cạnh khi đường đi chỉ cách ranh giới hai hướng dưới 3 độ */
    return { goc, km: 12742 * Math.asin(Math.min(1, Math.sqrt(h))), o, sat: 22.5 - Math.abs(lech) < 3 ? (o + (lech > 0 ? 1 : 7)) % 8 : null };
  };
  /* Vị trí của thiết bị, hỏi trình duyệt khi người dùng bấm nút. Chỉ giữ trong trang đang mở. */
  const LOI_GPS = { 1: 'Bạn chưa cho phép lấy vị trí. Mở phần quyền của trang trong trình duyệt, cho phép Vị trí rồi bấm lại.', 2: 'Thiết bị chưa xác định được vị trí. Bạn bật định vị rồi thử lại, hoặc nhập nơi xuất phát.', 3: 'Lấy vị trí quá lâu. Bạn thử lại ở chỗ thoáng hơn, hoặc nhập nơi xuất phát.' };
  const gps = (xong, loi) => { if (!navigator.geolocation) return loi('Trình duyệt này không lấy được vị trí. Bạn nhập nơi xuất phát giúp nhé.');
    navigator.geolocation.getCurrentPosition((p) => xong({ t: 'vị trí của bạn', vi: p.coords.latitude, kinh: p.coords.longitude, sai: Math.round(p.coords.accuracy) }), (e) => loi(LOI_GPS[e.code] || LOI_GPS[2]), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }); };
  /* Ô tìm kiếm của Google Maps trong trang. Chỉ có khi config.js có khóa `maps`; chỉ tải mã của Google sau khi người dùng bấm tìm. */
  const khoa = () => (window.HUYEN_LICH || {}).maps || '';
  let tai = null, o = null, nghe = null;
  const taiMaps = () => (tai ||= new Promise((ok, hong) => {
    window.gm_authFailure = () => nghe?.loi(); window.hlMapsXong = () => ok();
    const s = document.createElement('script'); s.async = true; s.onerror = hong;
    s.src = 'https://maps.googleapis.com/maps/api/js?' + new URLSearchParams({ key: khoa(), v: 'weekly', loading: 'async', libraries: 'places', language: 'vi', region: 'VN', callback: 'hlMapsXong' });
    document.head.append(s); setTimeout(hong, 20000);
  }).catch((e) => { tai = null; throw e; }));
  const oTim = async (chon, loi) => {
    nghe = { chon, loi };
    try {
      await taiMaps(); if (o) return o;
      const { PlaceAutocompleteElement } = await google.maps.importLibrary('places');
      o = new PlaceAutocompleteElement({ requestedLanguage: 'vi', requestedRegion: 'vn' }); o.id = 'xt-gg-o'; o.setAttribute('aria-label', 'Tìm nơi đến trên Google Maps');
      o.addEventListener('gmp-error', () => nghe.loi());
      o.addEventListener('gmp-select', async (e) => { try { const p = e.placePrediction.toPlace(); await p.fetchFields({ fields: ['displayName', 'location'] }); nghe.chon({ t: p.displayName || 'điểm trên bản đồ', vi: p.location.lat(), kinh: p.location.lng(), gg: true }); } catch { nghe.loi(); } });
      return o;
    } catch { nghe.loi(); return null; }
  };
  return { DS, doc, tinh, gps, khoa, oTim };
})();
if (typeof module !== 'undefined') module.exports = DiaDiem;
