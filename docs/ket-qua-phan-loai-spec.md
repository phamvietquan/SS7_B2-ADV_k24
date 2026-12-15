# Bài 02: Việc nào cần viết spec

## 1. Phân loại 8 việc trong `ex02/docs/backlog.md`

Quy tắc áp dụng: **Cần spec khi có ít nhất hai cách làm hợp lý cho một tình huống và chọn sai thì khó sửa sau.**

| Việc | Cần spec? | Hai cách làm hợp lý (nếu cần) | Chọn sai thì hỏng gì |
|---|---|---|---|
| 1. Đổi chữ nút "Đặt phòng này" thành "Chọn phòng". | Không (ví dụ) | không có | sửa lại chữ là xong |
| 2. Cho đặt phòng hộ đồng nghiệp. | Có | (A) Ghi thẳng tên đồng nghiệp vào `owner`, người đặt hộ không còn thấy lịch; (B) Lưu `owner` là đồng nghiệp và thêm cột `booked_by` cho người đặt hộ, cùng thấy và cùng/chỉ một bên được đổi giờ, hủy lịch; hoặc nhập tên tự do vs chọn từ danh sách nhân sự. | Thiếu cột `booked_by` làm mất dấu người đặt hộ trong DB, nhập tự do dễ sai tên (`Hà`/`Ha`) gây lệch lọc lịch, sai quyền hủy/đổi giờ — sau phải migrate DB và sửa lại cả API lẫn UI. |
| 3. Thêm lời nhắn "Đang lưu..." khi bấm Đặt phòng. | Không | không có | chỉ lệch nhỏ về hiển thị (trên nút hay dòng chữ bên dưới), sửa vài dòng JSX là xong, không ảnh hưởng dữ liệu. |
| 4. Không cho đặt phòng vào cuối tuần, trừ trường hợp đặc biệt. | Có | (A) Cho đặt cuối tuần khi tick "Trường hợp đặc biệt" kèm nhập lý do (`exception_reason`); (B) Chỉ quản lý/admin được đặt hoặc tạo lịch ở trạng thái `pending` chờ duyệt. | Mở quá lỏng thì nhân viên lách luật đặt tràn lan; đóng quá chặt hoặc sai luồng duyệt thì thiếu cột/trạng thái trong DB, phải sửa lại schema, API và dữ liệu lịch cuối tuần đã lưu. |
| 5. Sắp xếp phòng ở màn Phòng họp theo sức chứa tăng dần. | Không | không có | chỉ lệch thứ tự hiển thị danh sách (hoặc khi hai phòng bằng sức chứa), sửa 1 dòng `ORDER BY` / `.sort()` là xong. |
| 6. Tự hủy lịch nếu không ai đến. | Có | (A) Thêm nút check-in trên web (`checked_in_at`), quá X phút (10/15/30 phút) chưa check-in thì job tự ghi `cancelled_at` kèm lý do; (B) Lễ tân/cảm biến đánh dấu vắng mặt, hoặc gửi nhắc nhở trước khi hủy. | Hủy nhầm lịch của nhóm đang họp thật, không phân biệt được lịch người dùng tự hủy với lịch hệ thống tự hủy trong DB, hoặc phải đập đi làm lại schema, cron job và UI check-in. |
| 7. Sửa lời báo "Thông tin chưa hợp lệ" thành câu nói rõ ô nào còn thiếu. | Không | không có | câu chữ báo lỗi chưa thật tự nhiên hoặc thứ tự liệt kê chưa ưng ý, sửa trực tiếp chuỗi thông báo là xong, không đụng dữ liệu. |
| 8. Ngừng sử dụng một phòng. | Có | (A) Đánh dấu ngừng hoạt động (`disabled_at` / `is_active = 0`) để ẩn khi đặt mới nhưng giữ lịch sử tên phòng, và chốt cách xử lý lịch tương lai (giữ nguyên, cảnh báo hay tự hủy); (B) Xóa dòng phòng khỏi `rooms` hoặc hẹn ngày ngừng hiệu lực (`disabled_from`). | Xóa cứng làm vỡ khóa ngoại `bookings.room_id` hoặc mất tên phòng ở lịch cũ; xử lý sai lịch tương lai khiến người đặt đến họp không có phòng hoặc tự hủy nhầm khó khôi phục. |

---

## 2. Thử nghiệm việc ghi "Có" trên bản nháp (Việc 2: Cho đặt phòng hộ đồng nghiệp)

- **Bản nháp sử dụng:** `ex02/draft-starter-booking-app` (chép từ `starter-booking-app`).
- **Lời giao một câu:** `Cho đặt phòng hộ đồng nghiệp.`
- **Agent đã tự chọn cách làm sau (khi không có spec):**
  1. **Schema DB (`server/db.js`):** Tự thêm cột `booked_by TEXT` vào bảng `bookings` (`owner` = đồng nghiệp sử dụng phòng, `booked_by` = người đặt hộ hoặc `NULL` nếu tự đặt).
  2. **API lọc lịch (`server/index.js`):** Tự đổi `GET /api/bookings?owner=...` thành `b.owner = ? OR b.booked_by = ?` để cả người đặt hộ lẫn đồng nghiệp đều thấy lịch trong "Lịch của tôi".
  3. **Quyền sửa/hủy & đổi giờ (`server/index.js`, `src/MyBookings.jsx`):** Cho phép cả người đặt hộ và đồng nghiệp đều đổi giờ/hủy lịch; khi đổi giờ (`reschedule`) thì giữ nguyên `booked_by` cũ.
  4. **Cách nhập đồng nghiệp (`src/BookingForm.jsx`):** Dùng checkbox `Đặt hộ đồng nghiệp` mặc định tắt; khi bật thì cho nhập tên tự do kèm gợi ý `<datalist>` lấy từ các `owner` từng có trong `bookings`, chặn nhập trùng với `CURRENT_USER = 'Nam'`.
  5. **Hiển thị (`src/MyBookings.jsx`):** Tự thêm bộ lọc `Tất cả` / `Của tôi` / `Đặt hộ` và nhãn `Đặt hộ: <Tên>` / `Đặt bởi: <Tên>` trên từng thẻ lịch.
- **Nhận xét:** Chỉ từ một câu ngắn, agent đã phải tự đoán 5 quyết định nghiệp vụ và dữ liệu quan trọng. Nếu nhóm thực tế muốn chọn đồng nghiệp từ danh sách nhân sự cố định (tránh gõ lệch `Hà`/`Ha`) hoặc chỉ cho đồng nghiệp được hủy lịch thì phải sửa lại cả DB, API và UI.

---

## 3. Giao thẳng việc ghi "Không" và giữ trong sản phẩm (Việc 7)

- **Việc chọn:** `7. Sửa lời báo "Thông tin chưa hợp lệ" thành câu nói rõ ô nào còn thiếu.`
- **File đã sửa trong sản phẩm chính:** `starter-booking-app/server/index.js`
  - Thêm hàm `validateFields` kiểm tra lần lượt các trường bắt buộc (`Phòng`, `Người đặt`, `Nội dung`, `Ngày`, `Giờ bắt đầu`, `Giờ kết thúc`) trên `POST /api/bookings` và (`Giờ bắt đầu`, `Giờ kết thúc`) trên `PATCH /api/bookings/:id/reschedule`.
  - Trả về câu rõ ô còn thiếu: `Vui lòng nhập đầy đủ: <danh sách ô thiếu>` (và `Giờ kết thúc phải sau giờ bắt đầu` nếu giờ không hợp lệ).
- **Kết quả bấm thử trực tiếp trên trình duyệt (`http://localhost:5190`):**
  1. Để trống **Nội dung**, bấm **Đặt phòng** → hiển thị `Vui lòng nhập đầy đủ: Nội dung`.
  2. Để trống cả **Nội dung** và **Ngày**, bấm **Đặt phòng** → hiển thị `Vui lòng nhập đầy đủ: Nội dung, Ngày`.
  3. Nhập **Nội dung** = `Họp kiểm thử`, **Từ** = `11:00`, **Đến** = `10:00`, bấm **Đặt phòng** → hiển thị `Giờ kết thúc phải sau giờ bắt đầu`.
  4. Sửa **Từ** = `09:00`, **Đến** = `10:00`, bấm **Đặt phòng** → hiển thị `Đã đặt phòng`, kiểm tra màn **Lịch của tôi** thấy đúng thẻ `Họp kiểm thử · Phòng Sen · Thứ Tư, 16/12 · 09:00–10:00`.
  5. Chạy `npm run build` thành công, giữ nguyên kết quả trong `starter-booking-app`.

---

## 4. Ba dòng giúp nhóm quyết định có viết spec hay không

1. Yêu cầu này có tồn tại **ít nhất hai cách hiểu hoặc cách làm hợp lý** về nghiệp vụ, quyền hạn hay cấu trúc dữ liệu không?
2. Nếu agent tự chọn sai một cách làm, việc sửa lại sau có làm **sai/mất dữ liệu, phải migrate cơ sở dữ liệu hoặc phá vỡ hợp đồng API** không?
3. Chỉ viết spec khi **cả hai câu trên đều là Có**; nếu không (chỉ đổi chữ, trạng thái tải, sắp xếp hay thông báo rõ hơn), giao thẳng rồi bấm thử để kiểm chứng.
