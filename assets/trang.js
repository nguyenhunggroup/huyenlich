/* Lịch trăng: góc Mặt Trăng, Mặt Trời theo Jean Meeus, Astronomical Algorithms (chương 25 và 47, rút gọn).
   goc: 0 là Sóc, 90 Thượng huyền, 180 Vọng, 270 Hạ huyền. Thời điểm tính bằng mili giây UTC. */
window.Trang = (() => {
  const R = Math.PI / 180, m = (a, b) => ((a % b) + b) % b, NGAY = 864e5, THANG = 29.530588853;
  /* [hệ số độ, D, M, M', F] của kinh độ Mặt Trăng, bảng 47.A */
  const SO = [[6.288774, 0, 0, 1, 0], [1.274027, 2, 0, -1, 0], [0.658314, 2, 0, 0, 0], [0.213618, 0, 0, 2, 0], [-0.185116, 0, 1, 0, 0], [-0.114332, 0, 0, 0, 2], [0.058793, 2, 0, -2, 0], [0.057066, 2, -1, -1, 0], [0.053322, 2, 0, 1, 0], [0.045758, 2, -1, 0, 0], [-0.040923, 0, 1, -1, 0], [-0.03472, 1, 0, 0, 0], [-0.030383, 0, 1, 1, 0], [0.015327, 2, 0, 0, -2], [-0.012528, 0, 0, 1, 2], [0.01098, 0, 0, 1, -2], [0.010675, 4, 0, -1, 0], [0.010034, 0, 0, 3, 0], [0.008548, 4, 0, -2, 0], [-0.007888, 2, 1, -1, 0], [-0.006766, 2, 1, 0, 0], [-0.005163, 1, 0, -1, 0], [0.004987, 1, 1, 0, 0], [0.004036, 2, -1, 1, 0], [0.003994, 2, 0, 2, 0], [0.003861, 4, 0, 0, 0], [0.003665, 2, 0, -3, 0], [-0.002689, 0, 1, -2, 0], [-0.002602, 2, 0, -1, 2], [0.00239, 2, -1, -2, 0], [-0.002348, 1, 0, 1, 0], [0.002236, 2, -2, 0, 0], [-0.00212, 0, 1, 2, 0], [-0.002069, 0, 2, 0, 0], [0.002048, 2, -2, -1, 0], [-0.001773, 2, 0, 1, -2], [-0.001595, 2, 0, 0, 2], [0.001215, 4, -1, -1, 0], [-0.00111, 0, 0, 2, 2]];
  const goc = (t) => {
    /* 70 giây: chênh lệch giữa giờ thiên văn và giờ đồng hồ trong thời nay */
    const T = ((t + 70e3) / NGAY + 2440587.5 - 2451545) / 36525, T2 = T * T;
    const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T2, M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T2, N = 134.9633964 + 477198.8675055 * T + 0.0087414 * T2, F = 93.272095 + 483202.0175233 * T - 0.0036539 * T2, E = 1 - 0.002516 * T;
    let g = 218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + 0.003958 * Math.sin((119.75 + 131.849 * T) * R) + 0.001962 * Math.sin((218.3164477 + 481267.88123421 * T - F) * R);
    for (const [c, d, a, b, f] of SO) g += c * E ** Math.abs(a) * Math.sin((d * D + a * M + b * N + f * F) * R);
    const mt = 280.46646 + 36000.76983 * T + 0.0003032 * T2 + (1.914602 - 0.004817 * T) * Math.sin(M * R) + (0.019993 - 0.000101 * T) * Math.sin(2 * M * R) + 0.000289 * Math.sin(3 * M * R) - 0.00569;
    return m(g - mt, 360);
  };
  /* Bốn pha chính rơi vào khoảng [a, b): chia đôi khoảng cho tới dưới một giây. */
  const moc = (a, b) => {
    const ra = [];
    for (let t = a; t < b; t += NGAY) {
      const p = Math.floor(goc(t) / 90), cuoi = Math.min(t + NGAY, b);
      if (Math.floor(goc(cuoi) / 90) === p) continue;
      let x = t, y = cuoi;
      while (y - x > 500) { const z = (x + y) / 2; if (Math.floor(goc(z) / 90) === p) x = z; else y = z; }
      ra.push({ pha: (p + 1) % 4, t: y });
    }
    return ra;
  };
  const CHINH = ['Trăng mới (Sóc)', 'Bán nguyệt đầu tháng (Thượng huyền)', 'Trăng tròn (Vọng)', 'Bán nguyệt cuối tháng (Hạ huyền)'];
  const GIUA = ['Trăng lưỡi liềm đầu tháng', 'Trăng khuyết đầu tháng', 'Trăng khuyết cuối tháng', 'Trăng lưỡi liềm cuối tháng'];
  return {
    goc, moc, CHINH, GIUA,
    sang: (g) => (1 - Math.cos(g * R)) / 2,
    /* Số ngày kể từ lần Sóc gần nhất. */
    tuoi: (t) => { const s = t - (goc(t) / 360) * THANG * NGAY, x = moc(s - 2 * NGAY, s + 2 * NGAY).filter((e) => e.pha === 0 && e.t <= t).pop(); return x ? (t - x.t) / NGAY : 0; },
    /* Phần sáng, vẽ trong ô 100 × 100, nhìn từ Bắc bán cầu: đầu tháng sáng bên phải. */
    hinh: (g) => { const r = 46, dau = g < 180, c = Math.cos(g * R), rx = (Math.abs(c) * r).toFixed(2); return `M50 4A${r} ${r} 0 0 ${dau ? 1 : 0} 50 96A${rx} ${r} 0 0 ${dau === c < 0 ? 1 : 0} 50 4Z`; },
  };
})();
