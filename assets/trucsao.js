/* Trực và sao của ngày.
   Trực: nên và kiêng theo Hiệp Kỷ Biện Phương Thư, quyển 11; xếp tốt xấu theo quyển 8
   (除危定執成開為黃道, 建破平收滿閉為黑道).
   Sao: vòng 28 sao theo Hiệp Kỷ, quyển 1 (ngày Giáp Tý đầu tiên khởi sao Hư, sao Hư luôn là Chủ nhật);
   tốt xấu và việc nên, kiêng tóm từ bài ca 二十八宿值日吉凶歌 trong Ngọc Hạp Ký. */
window.TrucSao = (() => {
  const TRUC = {
    'Kiến': [0, 'Nhận chức, cử người đi xa, tiến cử người tài', 'Động thổ, xây sửa nhà, sửa kho, đào giếng, trồng trọt'],
    'Trừ': [1, 'Giải trừ, tắm gội, cắt tóc, chữa bệnh, dọn nhà, nhận chức', ''],
    'Mãn': [0, 'Cúng tế, cầu phúc, khai trương, ký kết, nhập kho, thu nhận tiền của, may mặc', 'Nhận chức, dạm ngõ, ăn hỏi, chữa bệnh'],
    'Bình': [0, 'Sửa tường, san đường', 'Cưới hỏi, chuyển nhà, khai trương, ký kết, động thổ, cất nóc, nhận chức, chữa bệnh'],
    'Định': [1, 'Lễ trưởng thành, bàn tính kế hoạch', 'Chữa bệnh, trồng trọt'],
    'Chấp': [1, 'Săn bắt, đánh cá theo mùa', 'Khai trương, ký kết, sửa kho, xuất tiền của'],
    'Phá': [0, 'Chữa bệnh, dỡ nhà cũ, phá tường', 'Hầu hết việc lớn: cưới hỏi, chuyển nhà, khai trương, ký kết, động thổ, an táng'],
    'Nguy': [1, 'Kê giường; đốn gỗ theo mùa', ''],
    'Thành': [1, 'Nhập học, cưới hỏi, chuyển nhà, khai trương, nhận chức, chữa bệnh', ''],
    'Thu': [0, 'Thu nhận tiền của, thêm người, mua gia súc', 'Cưới hỏi, chuyển nhà, khai trương, động thổ, cất nóc, nhận chức, chữa bệnh, an táng'],
    'Khai': [1, 'Cúng tế, cầu phúc, nhập học, chuyển nhà, khai trương, động thổ, cất nóc, đào giếng, trồng trọt', 'Phá thổ, an táng, đốn gỗ, săn bắt'],
    'Bế': [0, 'Đắp đê, vá tường, lấp hang', 'Cưới hỏi, chuyển nhà, khai trương, động thổ, cất nóc, nhận chức, chữa mắt'],
  };
  const XD = 'xây dựng', CH = 'cưới hỏi', AT = 'an táng', MC = 'mở cửa, khơi nước';
  /* [tên, tên đầy đủ, tốt, nên, kiêng] theo thứ tự trong vòng, bắt đầu từ sao Giác. */
  const SAO = [
    ['Giác', 'Giác Mộc Giao', 1, [XD, CH], [AT, 'tu sửa mộ']], ['Cang', 'Cang Kim Long', 0, [], [XD, CH, AT]], ['Đê', 'Đê Thổ Lạc', 0, [], [XD, CH, AT, 'đi thuyền']], ['Phòng', 'Phòng Nhật Thố', 1, [XD, CH, AT], []],
    ['Tâm', 'Tâm Nguyệt Hồ', 0, [], [XD, CH, AT]], ['Vĩ', 'Vĩ Hỏa Hổ', 1, [XD, CH, AT, MC], []], ['Cơ', 'Cơ Thủy Báo', 1, [XD, AT, 'tu sửa mộ', MC], []], ['Đẩu', 'Đẩu Mộc Giải', 1, [XD, 'tu sửa mộ', MC], []],
    ['Ngưu', 'Ngưu Kim Ngưu', 0, [], [XD, CH, MC]], ['Nữ', 'Nữ Thổ Bức', 0, [], [XD, AT, MC]], ['Hư', 'Hư Nhật Thử', 0, [], [XD, MC]], ['Nguy', 'Nguy Nguyệt Yến', 0, [], ['dựng nhà cao', AT, MC]],
    ['Thất', 'Thất Hỏa Trư', 1, [XD, CH, AT, MC], []], ['Bích', 'Bích Thủy Du', 1, [XD, CH, AT, MC], []], ['Khuê', 'Khuê Mộc Lang', 0, [XD], [AT, MC]], ['Lâu', 'Lâu Kim Cẩu', 1, ['dựng cột', CH, MC], []],
    ['Vị', 'Vị Thổ Trĩ', 1, [XD, CH, AT], []], ['Mão', 'Mão Nhật Kê', 0, [XD], [CH, AT, MC]], ['Tất', 'Tất Nguyệt Ô', 1, [CH, AT, MC], []], ['Chủy', 'Chủy Hỏa Hầu', 0, [], [XD, AT]],
    ['Sâm', 'Sâm Thủy Viên', 1, [XD, MC], [CH, AT]], ['Tỉnh', 'Tỉnh Mộc Hãn', 1, [XD, MC], [AT]], ['Quỷ', 'Quỷ Kim Dương', 0, [AT], [XD, CH, MC]], ['Liễu', 'Liễu Thổ Chương', 0, [], [XD, AT, MC]],
    ['Tinh', 'Tinh Nhật Mã', 0, ['dựng nhà mới'], [CH, AT, MC]], ['Trương', 'Trương Nguyệt Lộc', 1, [XD, CH, AT, MC], []], ['Dực', 'Dực Hỏa Xà', 0, [], ['dựng nhà cao', CH, AT, MC]], ['Chẩn', 'Chẩn Thủy Dẫn', 1, [XD, CH, AT], []],
  ];
  const cau = (xs) => { const t = xs.join(', '); return t && t[0].toUpperCase() + t.slice(1); };
  return {
    truc: (ten) => { const [tot, nen, kieng] = TRUC[ten]; return { ten, tot: !!tot, nen, kieng }; },
    /* jd: số ngày Julius của ngày dương lịch. */
    sao: (jd) => { const [ten, day, tot, nen, kieng] = SAO[(((jd + 11) % 28) + 28) % 28]; return { ten, day, tot: !!tot, nen: cau(nen), kieng: cau(kieng) }; },
  };
})();
