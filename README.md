# BE-decaf

Backend API dùng chung cho hai ứng dụng frontend trong repo này:

- [`decaf/`](../decaf) — trang web công khai tra cứu pháp luật (chỉ đọc dữ liệu qua API).
- [`CMS-decaf/`](../CMS-decaf) — trang quản trị nội dung (đọc + ghi dữ liệu qua API).

Mã nguồn nằm ở [`my-node-app/`](./my-node-app) (Express 5). Dữ liệu được lưu trong tệp JSON (`my-node-app/data/db.json`), tự tạo từ dữ liệu mẫu trong `my-node-app/data/seedData.js` nếu chưa tồn tại — không cần cài đặt cơ sở dữ liệu.

## Chạy server

```powershell
cd my-node-app
npm install
npm start            # hoặc: npm run dev (tự khởi động lại khi sửa code)
```

Mặc định server lắng nghe ở `http://localhost:4790` (đặt biến môi trường `PORT` để đổi cổng).

## API

Tất cả phản hồi là JSON và đã bật CORS cho mọi origin.

| Method | Endpoint | Mô tả |
| --- | --- | --- |
| GET | `/api/health` | Kiểm tra server còn sống |
| GET | `/api/site-settings` | Lấy nhận diện website (dòng giới thiệu, tên) |
| PUT | `/api/site-settings` | Cập nhật nhận diện website |
| GET | `/api/quick-links` | Danh sách mục nhanh trên trang chủ |
| POST | `/api/quick-links` | Thêm mục nhanh |
| PUT | `/api/quick-links/:id` | Sửa một mục nhanh |
| DELETE | `/api/quick-links/:id` | Xóa một mục nhanh |
| POST | `/api/quick-links/reset` | Khôi phục danh sách mục nhanh mặc định |
| GET | `/api/laws` | Danh sách toàn bộ văn bản pháp luật |
| GET | `/api/laws/:id` | Chi tiết một văn bản (gồm các điều khoản) |
| POST | `/api/laws` | Thêm văn bản mới |
| PUT | `/api/laws/:id` | Sửa văn bản (và các điều khoản) |
| DELETE | `/api/laws/:id` | Xóa văn bản |
