# Khám phá ảnh vũ trụ & Thiên văn học

HTML, CSS, JavaScript thuần + NASA API + Firebase.

## 1. Cài Firebase (cho bộ sưu tập và ghi chú)
1. Vào https://console.firebase.google.com → tạo project.
2. Thêm ứng dụng Web (biểu tượng </>), chép cấu hình vào `js/firebase-config.js`.
3. Authentication → Sign-in method → bật **Anonymous** (ẩn danh).
4. Firestore Database → tạo database.
5. Tab **Rules**: dán nội dung file `firestore.rules` → Publish.

## 2. Chạy web
Mở thư mục bằng VS Code → cài extension **Live Server** → chuột phải `index.html` → Open with Live Server.
Không nên mở file trực tiếp (file://).

## 3. Cấu trúc
| File | Nội dung |
|---|---|
| js/common.js | Menu, gọi API, hiển thị ảnh, lưu Firestore |
| js/home.js | index.html |
| login.html, register.html | Giao diện, báo ô còn thiếu (script nằm trong HTML) |
| js/gallery.js | Tìm kiếm, phân trang |
| js/detail.js | Chi tiết ảnh, lấy ảnh HD |
| js/archive.js | Tra theo ngày, hôm trước/sau, ngẫu nhiên |
| js/collection.js | Xem, lọc, xóa ảnh đã lưu |
| js/notes.js | Thêm, sửa, xóa ghi chú |

Đăng ký, đăng nhập chỉ là giao diện, không tạo tài khoản. 8/9 trang có xử lý JavaScript riêng hoặc gọi API (yêu cầu tối thiểu 2/3).

## 4. API
- APOD: `https://science.nasa.gov/wp-json/wp/v2/apod-basic?per_page=1` hoặc `/apod-basic/YYMMDD`. Không cần key.
  API cũ `api.nasa.gov/planetary/apod` đã ngừng.
- Kho ảnh: `https://images-api.nasa.gov/search?q=...`, `/asset/{nasa_id}`.

## 5. Dữ liệu Firestore
- `users/{uid}/collection/{id}`: ảnh đã lưu
- `users/{uid}/notes/{id}`: title, content, imageId, createdAt

## Cách học thuộc nhanh
Mọi trang đều theo 3 bước: **lấy dữ liệu** (`getJSON`) → **đổi về dạng chung** (`convertApod`, `convertLibrary`) → **hiển thị** (`renderDetail`, `createCard`).
Học `js/common.js` trước, sau đó mỗi file còn lại chỉ vài chục dòng.

Video: `findVideo()` tìm thẻ video hoặc iframe trong `basic_html`; file video dùng `<video>`, YouTube dùng `<iframe>`.

## 6. Câu hỏi hay bị hỏi khi bảo vệ
- **async/await dùng để làm gì?** Chờ kết quả từ API/Firebase mà không làm treo trang.
- **Sao dùng textContent thay vì innerHTML?** Dữ liệu từ bên ngoài không bị chạy như mã HTML.
- **Sao không lưu trùng ảnh?** Id document chính là id ảnh, lưu lại chỉ ghi đè.
- **Bảo mật dữ liệu thế nào?** Nhờ Firestore Rules; mỗi trình duyệt có một tài khoản ẩn danh riêng.
