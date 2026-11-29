# Giới thiệu & Hướng dẫn sử dụng Website AgriMentor

## 0. Giới thiệu Website

**AgriMentor** là nền tảng web hỗ trợ nông dân/HTX canh tác theo tiêu chuẩn quốc tế (**VietGAP**, **ASEAN GAP**, **GLOBALG.A.P.**), kết nối trực tiếp với **chuyên gia thật** và **doanh nghiệp thu mua**, đồng thời cấp **mã QR động kèm mã ẩn 6 số chống giả** cho từng lô nông sản (sẵn sàng cho Nghị định `372/2026/NĐ-CP`).

Website gồm 2 phần chính:
- **Trang chủ (Landing Page)**: Trình bày 13 mục giới thiệu giải pháp, 3 nhóm cây trồng thí điểm, thống kê lượt quét trực tiếp (Live Stats), quy trình tuân thủ Nghị định 372, bảng giá (`0đ` cho nông dân, tem QR từ `23₫/mã`), FAQ, form đăng ký tư vấn và **mockup điện thoại cuộn được** ngay tại Hero để kiểm tra thử tem chống giả.
- **Hệ thống 3 Cổng tương tác** (bấm **Mở Demo 3 Cổng** trên thanh menu):
  - **Cổng Nông dân / HTX**: Xem lộ trình canh tác theo ngày tuổi, hỏi đáp **Trợ lý AI** (trích nguồn `TCVN 11892-1:2017`, cảnh báo thuốc BVTV), bấm **Hỏi Chuyên gia thật** khi gặp ca khó và chấm điểm **Sơ kiểm Mức 1 + thời gian cách ly (PHI)** để mở khóa sinh mã QR.
  - **Cổng Doanh nghiệp**: Xem danh sách nhu cầu thu mua theo sản lượng, tiêu chuẩn và gửi hồ sơ vùng trồng đạt chuẩn.
  - **Cổng Chuyên gia & Admin**: Chuyên gia xử lý ticket chuyển tiếp từ AI (đếm ngược SLA `24h`); Admin nhập passcode `2026` để mở bảng KPI quản trị.

---

## 1. Cấu trúc thư mục chính

- `agrimentor-web/src/App.jsx`: Điều phối giữa Landing Page và 3 Cổng nghiệp vụ (có `React.lazy` + `Suspense` giúp tải nhanh trên mạng di động).
- `agrimentor-web/src/components/Navbar.jsx`: Thanh điều hướng cố định, tự thu gọn thành menu mobile dưới `768px`.
- `agrimentor-web/src/components/HeroPhoneMockup.jsx`: Mockup điện thoại cuộn được ngay trên Hero, cho phép xác thực **mã ẩn 6 số** (`839201`).
- `agrimentor-web/src/components/LandingSections.jsx`: Landing Page 13 section (Trợ lý AI, 3 nhóm cây thí điểm, Live Stats, Hành trình 4 bước, Nghị định 372/2026/NĐ-CP, Bảng giá, FAQ, Form tư vấn).
- `agrimentor-web/src/components/InteractivePortals.jsx`: 3 cổng tương tác (**Cổng Nông dân**, **Cổng Doanh nghiệp**, **Cổng Chuyên gia & Admin**).
- `agrimentor-web/src/data/mockData.js`: Dữ liệu mẫu 3 nhóm cây trồng, 10 tiêu chí Sơ kiểm Mức 1, lô QR và ticket chuyên gia.

---

## 2. Cách chạy trên máy (Local)

```powershell
cd "d:\Code\Trường rác\Dự án\agrimentor-web"
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`.

Để build bản production kiểm tra tối ưu bundle:

```powershell
npm run build
```

---

## 3. Thiết kế Responsive (Mobile-First cho Nông dân)

- **Mobile (`< 640px`)**: Nút CTA kéo giãn toàn chiều rộng (`w-full`, cao `48px` đạt chuẩn chạm), Live Stats xếp lưới 3 cột gọn không vỡ dòng, mockup điện thoại co chiều cao `440px`, thanh chuyển 3 cổng xếp dọc dễ bấm.
- **Tablet & Desktop (`>= 768px`)**: Tự động mở rộng lưới 2–4 cột, hiển thị menu ngang đầy đủ và hiệu ứng hover mượt.

---

## 4. Kịch bản Demo nhanh khi bảo vệ môn học

1. **Xác thực tem chống giả trên Hero**: Cuộn khung điện thoại bên phải Hero, nhập `839201` -> báo **Hàng chính hãng**; nhập số khác -> báo **Cảnh báo nghi ngờ**.
2. **Cổng Nông dân (AI + Sơ kiểm Mức 1 + PHI)**:
   - Bấm **Mở Demo 3 Cổng** -> chọn `1. Cổng Nông dân`.
   - Thử hỏi Trợ lý AI về thuốc/phân bón, sau đó bấm **Hỏi Chuyên gia thật** để đẩy ticket sang Cổng Chuyên gia.
   - Ở bảng **Sơ kiểm Mức 1 & PHI**: thử bỏ chọn 1 tiêu chí *Điểm liệt* hoặc giảm số ngày phun thuốc xuống `< 7` -> mã QR tự động bị **khóa**. Đạt đủ 5 tiêu chí liệt, tổng `>= 80%` và `>= 7` ngày PHI -> mã QR mở khóa.
3. **Cổng Doanh nghiệp**: Xem danh sách nhu cầu thu mua và bấm gửi hồ sơ vùng trồng đạt chuẩn.
4. **Cổng Chuyên gia & Admin**: Trả lời ticket vừa chuyển tiếp từ AI, sau đó nhập passcode `2026` ở khung bên phải để mở bảng KPI quản trị.
