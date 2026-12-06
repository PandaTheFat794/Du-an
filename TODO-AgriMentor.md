# Danh sách công việc cần làm — Website AgriMentor (Nhóm 2)

Đối chiếu từ báo cáo [Dự án CNNN Nhóm 2.md](./Dự%20án%20CNNN%20Nhóm%202.md) và mã nguồn hiện có tại thư mục `agrimentor-web/`.

---

## 1. Hiện trạng đã hoàn thành (Frontend MVP)

- [x] **Landing Page 13 section** theo bố cục tham khảo VNCX (`agrimentor-web/src/components/LandingSections.jsx`): Hero tối `emerald-950`, mockup điện thoại cuộn được có xác thực mã ẩn 6 số (`839201`), Trợ lý AI, 4 Vấn đề, 3 Nhóm cây thí điểm, Live Stats, Hành trình 4 bước, Tuân thủ Nghị định 372/2026/NĐ-CP, Triển khai `01–03`, Case study, Bảng giá, FAQ Accordion, Form tư vấn, Footer.
- [x] **Tách 3 cổng truy cập** (`agrimentor-web/src/components/InteractivePortals.jsx`): Cổng Nông dân / HTX, Cổng Doanh nghiệp, Cổng Chuyên gia & Admin (passcode `2026`).
- [x] **M1 (Trợ lý AI cơ bản)**: Khung chat gắn ngữ cảnh cây trồng, trích nguồn `TCVN 11892-1:2017`, cảnh báo thuốc BVTV, dòng disclaimer cố định và nút chuyển Chuyên gia thật.
- [x] **M2 (Thư viện lộ trình)**: Seed data 3 nhóm cây (Cà chua/Dưa chuột, Rau ăn lá, Cây ăn quả) trong `agrimentor-web/src/data/mockData.js`.
- [x] **M3 & M5 (Sơ kiểm Mức 1 + PHI)**: Chấm điểm theo đúng cơ cấu 14 tiêu chí (5 tiêu chí liệt 60% + 9 tiêu chí thực hành 40%), kiểm tra ngày cách ly PHI trước khi mở khóa mã QR.
- [x] **M4 (Hàng đợi chuyên gia)**: Chuyển câu hỏi từ AI sang ticket có SLA 24h và chuyên gia trả lời trực tiếp.
- [x] **M7 (Admin KPI)**: Bảng thống kê sau lớp passcode Admin.
- [x] **Làm sạch thông tin**: Đã gỡ toàn bộ tên doanh nghiệp/SĐT bên thứ ba, thay bằng thông tin Nhóm 2 (UET-VNU).

---

## 2. Việc cần làm tiếp — Ưu tiên 1 (Khớp 100% đề bài trên Frontend)

Mục tiêu: Demo trơn tru toàn bộ 7 module `M1–M7` trên trình duyệt, không bị hụt đầu mục khi giảng viên kiểm tra.

- [x] **M1 — Nhập giọng nói & tải ảnh cây trồng**:
  - Thêm nút nhập giọng nói (Web Speech API `vi-VN`) và nút chọn/xem trước ảnh cây trồng ngay trong khung chat AI.
- [x] **M3 — Form Nhật ký canh tác điện tử đầy đủ**:
  - Thêm biểu mẫu nhập từng dòng nhật ký: loại hoạt động (giống, phân bón, thuốc BVTV, nước tưới, thu hoạch), tên vật tư, ngày thực hiện, ảnh kèm timestamp.
  - Tự động tính `daysSinceLastSpray` từ bản ghi phun thuốc gần nhất thay vì nhập tay.
  - Thêm nút **Xuất báo cáo nhật ký** (in/PDF hoặc tải JSON/CSV) cho doanh nghiệp và đơn vị kiểm định.
- [x] **M4 — Đặt lịch hẹn & Đánh giá chuyên gia**:
  - Thêm form **Đặt lịch hẹn tư vấn** (chọn lĩnh vực, ngày/giờ hẹn, tự sinh số thứ tự chờ).
  - Thêm mục **Đánh giá chất lượng tư vấn (1–5 sao)** sau khi chuyên gia trả lời ticket.
- [x] **M5 — Kiểm định Mức 2**:
  - Thêm tab/modal **Đăng ký kiểm định Mức 2**: hiển thị danh sách đơn vị kiểm định đối tác (trung lập), hướng dẫn quy cách lấy mẫu đất/nước/nông sản và **Tờ khai đăng ký gửi mẫu** gửi về hàng đợi của Admin.
- [x] **M6 — Trang truy xuất QR công khai & Form Doanh nghiệp**:
  - Tạo route công khai `/trace/:batchCode` chạy ngay trên web để khi bấm hoặc quét mã QR mở ra trang thông tin lô hàng (vùng trồng, nhật ký phân/thuốc, PHI, điểm tuân thủ Mức 1, kết quả Mức 2, ô nhập mã ẩn 6 số).
  - Thêm form trên **Cổng Doanh nghiệp** cho phép đăng nhu cầu thu mua mới và bộ lọc vùng trồng theo loại cây / điểm sơ kiểm.
- [x] **Lưu trạng thái tạm bằng `localStorage`**:
  - Lưu nhật ký, ticket, đánh giá, tờ khai Mức 2 và nhu cầu doanh nghiệp vào `localStorage` để tải lại trang (F5) không bị mất dữ liệu demo.

---

## 3. Việc cần làm tiếp — Ưu tiên 2 (Backend & Database thật — nếu yêu cầu Full-stack)

Tham chiếu kiến trúc API đã phân tích từ VNCX (REA) và yêu cầu báo cáo:

- [x] **Khởi tạo Backend API** (`node:http` REST API tại `agrimentor-web/server/index.js`) + **SQLite** (`node:sqlite` tại `agrimentor-web/server/agrimentor.db`).
- [x] **Thiết kế các bảng dữ liệu cốt lõi** (`server/db.js`):
  1. `users` (role: `farmer`, `enterprise`, `expert` + `scrypt` password hash + RBAC)
  2. `farms_plots` (hồ sơ hộ/vùng trồng, loại cây, ngày xuống giống, checklist)
  3. `farming_logs` (nhật ký canh tác, ảnh, ngày phun thuốc/PHI)
  4. `ai_conversations` (nhật ký an toàn AI, nguồn trích dẫn, cờ cảnh báo rủi ro)
  5. `expert_tickets` & `expert_appointments` (câu hỏi chuyển tiếp, lịch hẹn STT, SLA 24h, rating)
  6. `compliance_level2_requests` (tờ khai/kết quả kiểm định Mức 2)
  7. `supply_batches_qr`, `farm_listings`, `enterprise_demands`, `enterprise_offers`, `contact_leads`
- [x] **Xây dựng bộ API endpoints chính**:
  - `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` — đăng ký/đăng nhập + HMAC token + RBAC.
  - `POST /api/leads` — lưu yêu cầu tư vấn từ Landing Page.
  - `POST /api/trace/verify-pin` — xác thực mã ẩn 6 số, đếm lượt quét và cảnh báo quét bất thường.
  - `PUT /api/farm/profile`, `POST/DELETE /api/logs`, `POST /api/batches` — lưu hồ sơ, nhật ký và kiểm tra Sơ kiểm Mức 1 + PHI phía server.
  - `POST/PATCH /api/tickets`, `POST/PATCH /api/appointments` — luồng hỏi đáp chuyên gia & đặt lịch.
  - `POST/PATCH /api/level2`, `POST/PATCH /api/ai-logs` — tờ khai Mức 2 & rà soát an toàn AI.
  - `POST /api/demands`, `POST /api/offers` — đăng nhu cầu thu mua và gửi đề nghị hợp tác.
  - `POST /api/admin/verify-passcode` — xác thực 2 lớp Admin phía server.

---

## 4. Việc cần làm tiếp — Ưu tiên 3 (Trợ lý AI thật — tùy chọn nâng cao)

- [x] Nạp kho tri thức chuẩn hóa (`TCVN 11892-1:2017`, `QCVN 03-MT`, `QCVN 08-MT`, `TCVN 12850:2019`, Nghị định `372/2026/NĐ-CP`, danh mục thuốc BVTV được phép) thành file JSON có cấu trúc tại `agrimentor-web/server/knowledgeBase.json`.
- [x] Tạo dịch vụ RAG + Endpoint `POST /api/ai/chat` (`agrimentor-web/server/ragService.js`) gọi API LLM (`gemini-3-flash-preview` và chuỗi fallback khi cấu hình `GEMINI_API_KEY` trong `.env`, có fallback RAG nội bộ khi chưa gắn key):
  - Chỉ trả lời từ đoạn tri thức truy xuất được (RAG) và bắt buộc ghi rõ nguồn trích dẫn.
  - Chặn khuyến cáo thuốc ngoài danh mục và tự động gắn cờ chuyển chuyên gia khi rủi ro cao.
  - Ghi log câu trả lời rủi ro vào bảng SQLite `ai_conversations` để chuyên gia/Admin rà soát ở `M7`.

---

## 5. Checklist kiểm thử trước khi nộp / bảo vệ

- [x] **Test ca vi phạm điểm liệt**: Bỏ chọn 1 trong 5 tiêu chí bắt buộc -> hệ thống phải báo đỏ và **khóa mã QR** kể cả khi tổng điểm cao (đã kiểm chứng bằng `server/verify.test.js`).
- [x] **Test ca chưa đủ ngày PHI**: Nhập số ngày từ lần phun cuối `< 7` -> hệ thống phải cảnh báo chưa đủ cách ly và **khóa mã QR** (đã kiểm chứng bằng `server/verify.test.js` + chặn vật tư cấm phía server).
- [x] **Test chống giả mã ẩn 6 số**: Nhập đúng `839201` -> báo hàng chính hãng; nhập sai -> báo cảnh báo nghi ngờ và tăng số lượt quét (đã kiểm chứng bằng `server/verify.test.js`).
- [x] **Test chuyển tiếp AI -> Chuyên gia**: Bấm *Hỏi Chuyên gia thật* ở Cổng Nông dân -> ticket mới xuất hiện ngay ở Cổng Chuyên gia và trả lời được (đã kiểm chứng bằng `server/verify.test.js` gồm cả chuyển tiếp từ Nhật ký an toàn AI & link video Jitsi).
- [ ] **Test hiển thị Mobile**: Kiểm tra trực quan responsive trên trình duyệt thật ở màn hình điện thoại (375px–430px) — mới kiểm tra bố cục CSS `grid-cols-2 sm:grid-cols-5`.
- [x] **Kiểm tra ranh giới pháp lý trên UI**: Không dùng cụm từ "Nền tảng cấp chứng nhận VietGAP", chỉ dùng "Sơ kiểm Mức 1" và "Đăng ký kiểm định đối tác Mức 2".
