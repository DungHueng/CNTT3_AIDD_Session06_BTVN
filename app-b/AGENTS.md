# AGENTS.md: App đặt phòng họp

Chạy: `npm run server` (API, cổng 5191) và `npm run dev` (web, cổng 5190). Kiểm bằng `npm run build`.
Thiết kế: `docs/design/rooms.png` (màn Phòng họp) và `docs/design/my-bookings.png` (màn Lịch của tôi). Chỉ lấy bố cục và màu từ ảnh, không lấy dữ liệu.

## Quyết định đã chốt (mỗi dòng kiểm được trên web)

1. **Màu chính #b3121b.** Nút chính và mục đang chọn trên thanh điều hướng dùng màu này, không dùng màu chính nào khác. *Kiểm:* DevTools → nút "Đặt phòng này" có `background-color: rgb(179, 18, 27)`; mục đang chọn có chữ và gạch chân cùng màu.
2. **Thanh điều hướng có đủ ba mục "Đặt phòng", "Phòng họp", "Lịch của tôi"**, như trong ảnh thiết kế. Màn "Đặt phòng" có từ trước vẫn giữ và vẫn đặt được. Mỗi màn có địa chỉ riêng (ví dụ `#/phong-hop`), nên tải lại trang (F5) thì vẫn ở màn đó. *Kiểm:* bấm từng mục, F5, đặt thử ở màn "Đặt phòng".
3. **Ngày hiển thị dạng ngày/tháng/năm, ví dụ 14/12/2026**, ở mọi chỗ người dùng đọc: thẻ, thông báo, hộp xác nhận. Dữ liệu và API vẫn giữ `2026-12-14`. *Kiểm:* trên trang không có chuỗi `2026-12-`; `GET /api/bookings` vẫn trả `"date":"2026-12-14"`.
4. **Mọi danh sách trình bày bằng thẻ, không dùng bảng.** *Kiểm:* `document.querySelector('table')` trả `null` trên mọi màn; ở chiều rộng 375px không có thanh cuộn ngang.
5. **Hủy lịch là đổi trạng thái thành "đã hủy", không xóa dòng.** Bảng `bookings` có cột `status` (`booked` / `cancelled`). Không có `DELETE FROM bookings`. *Kiểm:* hủy một lịch, F5, lịch vẫn còn trên "Lịch của tôi" với nhãn "Đã hủy"; số dòng trong `bookings` không giảm.
6. **Lịch đã hủy không còn chiếm phòng.** Màn Phòng họp không tính nó là giờ bận, và đặt lại đúng giờ đó phải được. *Kiểm:* hủy lịch 09:00–10:00 Phòng Sen ngày 14/12/2026, rồi đặt lại đúng giờ đó.
7. **Phải hỏi lại trước khi hủy.** Chọn "không" thì không có gì thay đổi. *Kiểm:* bấm "Hủy lịch" thì hiện hộp xác nhận; bấm Hủy bỏ thì nhãn vẫn là "Đã đặt".
8. **Nhãn trạng thái theo ảnh thiết kế:** "Đã đặt" (nền xanh lá nhạt), "Đã hủy" (nền xám). Lịch đã hủy không còn nút "Hủy lịch". *Kiểm:* nhìn thẻ trên "Lịch của tôi".
9. **Mọi chữ và thông báo người dùng thấy đều bằng tiếng Việt**, kể cả lỗi từ API. *Kiểm:* đặt trùng giờ, đặt với giờ kết thúc trước giờ bắt đầu, tắt API rồi bấm; mọi thông báo hiện ra đều là tiếng Việt.
10. **App không thêm, sửa, xóa phòng.** Phòng do bộ phận hành chính quản lý. Chỉ có `GET /api/rooms`. *Kiểm:* không có nút hay form nào về phòng; `POST`, `PUT`, `DELETE` tới `/api/rooms` trả 404.
11. **Chỉ có một người dùng là "Nam", chưa có đăng nhập.** "Lịch của tôi" chỉ hiện lịch có `owner = 'Nam'`. Lịch mới đặt có `owner = 'Nam'`. *Kiểm:* lịch "Phỏng vấn" của Hà không hiện ở "Lịch của tôi"; không có màn đăng nhập.
12. **Không chép tên, ảnh hay dữ liệu giả từ ảnh thiết kế vào app.** Mọi dữ liệu lấy từ API. *Kiểm:* không có "Ôn tập sprint" hay "11/12/2026" nào nếu cơ sở dữ liệu không có.

## Bẫy đã gặp (đừng lặp lại)

- Ô `type="date"`, `type="time"` và `window.confirm` của trình duyệt hiển thị theo ngôn ngữ máy (12/14/2026, 09:00 AM, nút OK/Cancel). Chúng làm hỏng quyết định 3 và 9. Hãy dùng ô và hộp xác nhận tự dựng. *Kiểm:* trong `src/` không có `type="date"`, `type="time"`, `window.confirm`.
- Cổng 5190/5191 có thể đang bị bản khác giữ. Không dừng tiến trình mình không tự bật. Chạy web ở cổng khác (`npx vite --port 5390`). Nếu API 5191 bận thì báo lại, đừng gọi nhầm vào server của bản khác.
