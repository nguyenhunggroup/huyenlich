/* Ngày và giờ hoàng đạo theo Hiệp Kỷ Biện Phương Thư, quyển 7 (tờ 3b, 7b–8a) và quyển 32.
   Cùng dữ liệu với bộ quy tắc hiep-ky 1.0.0: https://github.com/kanripo/KR3g0051
   CÔNG TẮC: `show` quyết định có hiện kết quả xem ngày (hoàng đạo, nên/tránh, hợp/xung) hay không.
   `reviewedBy` chỉ điền khi đã có chuyên gia thẩm định. */
window.HoangDao = (() => {
  const THAN = [['Thanh Long', 1], ['Minh Đường', 1], ['Thiên Hình', 0], ['Chu Tước', 0], ['Kim Quỹ', 1], ['Bảo Quang', 1], ['Bạch Hổ', 0], ['Ngọc Đường', 1], ['Thiên Lao', 0], ['Nguyên Vũ', 0], ['Tư Mệnh', 1], ['Câu Trần', 0]];
  /* Nơi Thanh Long khởi, tra theo chi Tý…Hợi: 寅申起子 卯酉起寅 辰戌起辰 巳亥起午 子午起申 丑未起戌.
     Tính ngày thì tra theo chi của tháng, tính giờ thì tra theo chi của ngày. */
  const KHOI = [8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6], m = (a, b) => ((a % b) + b) % b;
  const than = (goc, chi) => { const [ten, tot] = THAN[m(chi - KHOI[goc], 12)]; return { ten, tot: !!tot }; };
  return {
    show: true, reviewedBy: '',
    /* Tháng theo tiết khí: tháng Dần bắt đầu từ Lập xuân (kinh độ Mặt Trời 315°), lấy lúc hết ngày. */
    thang: (kinhDo) => m(Math.floor(m(kinhDo - 315, 360) / 30) + 2, 12),
    ngay: (chiThang, chiNgay) => than(chiThang, chiNgay),
    gio: (chiNgay) => Array.from({ length: 12 }, (_, i) => ({ chi: i, tu: m(i * 2 - 1, 24), den: i * 2 + 1, ...than(chiNgay, i) })),
  };
})();
