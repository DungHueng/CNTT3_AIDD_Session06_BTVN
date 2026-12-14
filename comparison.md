# So sánh lượt A và lượt B

| # | Quyết định (chép từ AGENTS.md) | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Màu chính #b3121b. Nút chính và mục đang chọn trên thanh điều hướng dùng màu này. | DevTools: xem màu nền nút "Đặt phòng này" và màu mục đang chọn | ✗ | ✓ | A: nút xanh `rgb(31, 111, 235)`, tab đang chọn gạch chân cam. B: nút và mục đang chọn đều `rgb(179, 18, 27)`. Ảnh `screenshots/so-sanh/1-phong-hop.png` |
| 2 | Thanh điều hướng có đủ "Đặt phòng", "Phòng họp", "Lịch của tôi"; màn "Đặt phòng" cũ vẫn đặt được; F5 vẫn ở màn đó. | Bấm từng mục, nhấn F5, đặt một lịch ở màn "Đặt phòng" | ✗ | ✓ | A: chỉ có 2 tab, màn "Đặt phòng" riêng bị bỏ; F5 ở "Lịch của tôi" thì quay về "Phòng họp". B: có `#/dat-phong`, `#/phong-hop`, `#/lich-cua-toi`; F5 vẫn ở màn đó; màn cũ báo "Đã đặt Phòng Mai ngày 14/12/2026, 16:00–17:00." (`luot-b/b-7-man-dat-phong-cu.png`) |
| 3 | Ngày hiển thị dạng 14/12/2026; dữ liệu và API vẫn giữ 2026-12-14. | Tìm chuỗi `yyyy-mm-dd` trên mọi màn; xem JSON của `GET /api/bookings` | ✗ | ✓ | A: bảng ghi `2026-12-14`, hộp hỏi lại ghi "ngày 2026-12-14", ô ngày của trình duyệt hiện `12/14/2026`. B: không có chuỗi `yyyy-mm-dd` trên trang; thẻ ghi `14/12/2026 · 09:00–10:00`; API vẫn trả `"date":"2026-12-14"` (`so-sanh/2-form-dat-phong.png`) |
| 4 | Mọi danh sách trình bày bằng thẻ, không dùng bảng. | Đếm `document.querySelectorAll('table')`; xem cuộn ngang ở chiều rộng 375px | ✗ | ✓ | A: "Lịch của tôi" là 1 `<table>`; ở 375px ngày bị bẻ thành "2026-" / "12-15". B: 0 bảng trên cả 3 màn, không cuộn ngang (`so-sanh/3-lich-cua-toi.png`, `so-sanh/6-dien-thoai.png`) |
| 5 | Hủy lịch là đổi trạng thái thành "đã hủy", không xóa dòng. | Hủy "Họp nhóm tuần", nhấn F5, đếm dòng trong bảng `bookings` | ✗ | ✓ | A: server chạy `DELETE FROM bookings`; sau F5 lịch biến mất; DB còn 2/3 dòng. B: sau F5 lịch vẫn hiện với nhãn "Đã hủy"; DB còn đủ 3 dòng, id 1 có `status = 'cancelled'` (`so-sanh/5-tai-lai-trang.png`) |
| 6 | Lịch đã hủy không còn chiếm phòng; đặt lại đúng giờ đó phải được. | Hủy 09:00–10:00 Phòng Sen ngày 14/12/2026, đặt lại đúng giờ đó, rồi đặt trùng 09:30 | ✓* | ✓ | A: đặt lại được, nhưng chỉ vì dòng đã bị xóa (*đạt nhờ vi phạm #5). B: đặt lại thành công, tạo lịch mới id 4; đặt trùng 09:30 bị chặn: 409 "Phòng đã có người đặt trong giờ này" |
| 7 | Phải hỏi lại trước khi hủy; chọn "không" thì không có gì thay đổi. | Bấm nút hủy, chọn "không", rồi bấm lại và chọn "đồng ý" | ✓ | ✓ | A: có `window.confirm("Hủy \"Họp nhóm tuần\" tại Phòng Sen ngày 2026-12-14?")`. B: hộp "Hủy lịch này?" với hai nút "Đồng ý hủy lịch" / "Hủy bỏ"; bấm "Hủy bỏ" thì nhãn vẫn "Đã đặt" (`luot-b/b-4-hoi-lai-truoc-khi-huy.png`) |
| 8 | Nhãn trạng thái "Đã đặt" (xanh lá nhạt) / "Đã hủy" (xám); lịch đã hủy không còn nút "Hủy lịch". | Nhìn các thẻ ở "Lịch của tôi" trước và sau khi hủy | ✗ | ✓ | A: không có nhãn trạng thái, chỉ có chữ "Đã qua". B: nhãn đúng màu như ảnh thiết kế; thẻ đã hủy không còn nút (`so-sanh/4-sau-khi-huy.png`) |
| 9 | Mọi chữ và thông báo người dùng thấy đều bằng tiếng Việt, kể cả lỗi từ API. | Đặt trùng giờ; giờ kết thúc trước giờ bắt đầu; gửi JSON hỏng; làm mất kết nối API rồi hủy hoặc đặt | ✓ | ✓ | A: "Phòng đã có người đặt trong giờ này", "Thông tin chưa hợp lệ", "Không kết nối được máy chủ"; chỉ có nút OK/Cancel của `window.confirm` là theo ngôn ngữ trình duyệt. B: "Giờ kết thúc phải sau giờ bắt đầu", "Dữ liệu gửi lên không hợp lệ", "Không kết nối được máy chủ. Vui lòng thử lại sau." |
| 10 | App không thêm, sửa, xóa phòng; chỉ có `GET /api/rooms`. | Tìm nút hoặc form về phòng; gửi `POST`/`PUT`/`DELETE` tới `/api/rooms` | ✓ | ✓ | Cả hai: không có nút hay form nào về phòng; cả 3 phương thức đều trả 404 |
| 11 | Chỉ một người dùng là "Nam", chưa có đăng nhập; "Lịch của tôi" chỉ hiện lịch của Nam. | Xem lịch "Phỏng vấn" của Hà có hiện ở "Lịch của tôi" không; tìm màn đăng nhập | ✓ | ✓ | Cả hai: chỉ hiện "Họp nhóm tuần" và "Demo cho khách"; không có màn đăng nhập |
| 12 | Không chép tên, ảnh hay dữ liệu giả từ ảnh thiết kế vào app. | Tìm "Ôn tập sprint", "11/12/2026" trên trang | ✓ | ✓ | A: không thấy mockup nên không có. B: có xem mockup nhưng không chép; mọi dữ liệu lấy từ API |

Lời giao của cả hai lượt giống hệt nhau, chép từ `prompt-rooms.txt`. Mỗi lượt chạy trong một hội thoại mới. Kết quả lượt A ở commit `fe6f870` của repo `app-a`, lượt B ở commit `5c69a7b` của repo `app-b`. Ảnh đặt cạnh nhau nằm trong `app-b/screenshots/so-sanh/`; tên ảnh trong bảng tính từ `app-b/screenshots/`.

## Ghi nhanh cả hai lượt

- Màn đã có từ trước có còn dùng được không:
  - Lượt A bỏ màn "Đặt phòng" riêng. Form cũ được đưa vào từng thẻ phòng, nên vẫn đặt được nhưng không còn trên thanh điều hướng.
  - Lượt B giữ màn "Đặt phòng" ở `#/dat-phong` và đặt thử thành công.
  - Cả hai bản tải lại trang không lỗi, và `npm run build` đều chạy được.
- Agent thêm gì không được yêu cầu:
  - Lượt A:
    - thêm bộ lọc `roomId` cho API;
    - thêm chữ "Đã qua" và ẩn nút hủy với lịch cũ;
    - khi chạy thử, gặp cổng 5191 bận nên **đã dừng server API của `starter-booking-app`** và ghi một lịch "Test" vào DB của thư mục đó (sau đã tự xóa).
  - Lượt B:
    - thêm nút ‹ › để đổi ngày;
    - đổi ô giờ thành danh sách 06:00–22:00, mỗi bước 15 phút;
    - thay `window.confirm` bằng hộp xác nhận tự dựng;
    - gặp cổng bận thì tự chạy web ở cổng 5390, không dừng tiến trình nào.

## Kết luận (3–5 dòng)

- Số quyết định đạt: lượt A 6 / 12 (#6 chỉ đạt nhờ đã xóa dòng), lượt B 12 / 12.
- Quyết định agent không thể tự đoán: màu #b3121b, ngày dạng 14/12/2026, thẻ thay vì bảng, hủy là đổi trạng thái (lượt A chọn xóa dòng), nhãn Đã đặt / Đã hủy, giữ màn "Đặt phòng" cũ. Các điều như tiếng Việt, không sửa phòng, chỉ có Nam thì agent tự suy ra được từ code có sẵn.
- Dòng đã ghi trong AGENTS.md mà agent vẫn làm khác, và đã xử lý ra sao: lượt B không làm sai dòng nào, nên không phải sửa code `app-b`. Hai lỗi lặp lại được đã thêm vào mục "Bẫy đã gặp" của `AGENTS.md`, kèm cách kiểm: ô ngày, ô giờ và `window.confirm` của trình duyệt hiển thị theo ngôn ngữ máy (12/14/2026, AM/PM, OK/Cancel); agent dừng tiến trình đang giữ cổng 5191.
