# Nhật ký giao việc — Bài 02

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | `Cho đặt phòng hộ đồng nghiệp.` (trên bản nháp `ex02/draft-starter-booking-app`) | Thêm cột `booked_by`, sửa `GET/POST/PATCH /api/bookings`, thêm checkbox đặt hộ + ô nhập tên đồng nghiệp có `<datalist>` và bộ lọc `Tất cả / Của tôi / Đặt hộ` ở `MyBookings`. | Đọc trực tiếp `server/db.js`, `server/index.js`, `src/BookingForm.jsx` và xem kết quả chạy test API + `npm run build` của agent trên bản nháp. |
| 2 | `Sửa lời báo "Thông tin chưa hợp lệ" thành câu nói rõ ô nào còn thiếu.` (trên `starter-booking-app`) | Thêm `validateFields` trong `starter-booking-app/server/index.js` trả về `Vui lòng nhập đầy đủ: ...` và `Giờ kết thúc phải sau giờ bắt đầu`. | Chạy `npm run server` + `npm run dev`, mở `http://localhost:5190`, bấm thử 5 tình huống (thiếu 1 ô, thiếu 2 ô, giờ ngược, đặt hợp lệ, kiểm tra Lịch của tôi) và chạy `npm run build`. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Chọn việc "Có" để thử giao 1 câu trên bản nháp | Việc 2: Cho đặt phòng hộ đồng nghiệp | Có nhiều cách thiết kế DB/quyền hạn hợp lý, thể hiện rõ rủi ro khi agent tự đoán. |
| Chọn việc "Không" để giao thẳng và giữ trong sản phẩm | Việc 7: Sửa lời báo "Thông tin chưa hợp lệ" thành câu nói rõ ô nào còn thiếu | Phạm vi nhỏ, chỉ đổi chuỗi lỗi ở API, bấm thử thấy ngay trên UI và không thay đổi schema DB. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- **Lệch / tự đoán gì:** Ở lần giao 1 câu cho Việc 2 trên bản nháp, agent tự đoán 5 quyết định chưa được chốt: thêm cột `booked_by`, gộp cả lịch `owner` và `booked_by` vào `GET /api/bookings?owner=...`, cho cả hai bên đổi giờ/hủy lịch, dùng ô nhập text tự do (dễ gõ sai chính tả tên đồng nghiệp) và giữ nguyên `booked_by` khi đổi giờ.
- **Phát hiện bằng cách nào:** Đọc trực tiếp mã nguồn `ex02/draft-starter-booking-app/server/db.js`, `server/index.js` và `src/BookingForm.jsx` sau khi agent hoàn tất.
- **Đã xử lý và kiểm lại ra sao:** Giữ nguyên thay đổi trong bản nháp `ex02/draft-starter-booking-app` làm bằng chứng cho bài phân loại (không đưa vào sản phẩm chính `starter-booking-app`). Với Việc 7 trong `starter-booking-app`, đã kiểm đủ 5 tình huống trên trình duyệt và xác nhận không có chỗ lệch.
