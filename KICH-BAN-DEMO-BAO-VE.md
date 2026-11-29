# Kịch bản Demo 7 Phút & Phản biện Bảo vệ — AgriMentor (Nhóm 2)

Tài liệu đối chiếu trực tiếp với báo cáo [Dự án CNNN Nhóm 2.md](./Dự%20án%20CNNN%20Nhóm%202.md) và bản chạy live tại `http://localhost:5173/`.

---

## 1. Checklist chuẩn bị 2 phút trước khi trình bày

1. **Khởi động lại dữ liệu sạch** (nếu trước đó đã bấm thử):
   - Mở thư mục `agrimentor-web`, chạy `npm run reset-db`, hoặc bấm nút **Reset Demo** ở góc phải trong cổng.
2. **Mở sẵn 2 tiến trình** (nếu chưa chạy):
   - Backend SQLite API: `npm run server` (`http://127.0.0.1:4000`)
   - Frontend React/Vite: `npm run dev` (`http://localhost:5173/`)
3. **Ghi nhớ 3 tài khoản 1 chạm** (trên màn hình Đăng nhập bấm 1 nút là vào thẳng, mật khẩu mặc định `123456`):
   - **Nông dân / HTX:** `nongdan@agrimentor.vn`
   - **Doanh nghiệp thu mua:** `doanhnghiep@agrimentor.vn`
   - **Chuyên gia & Quản trị:** `chuyengia@agrimentor.vn` (Passcode mở khóa Admin M7: `2026`)
4. **Đảm bảo cả 2 terminal đang chạy** (`npm run server` và `npm run dev`) để dữ liệu lưu thật vào SQLite và đồng bộ chéo giữa 3 vai trò.

---

## 2. Kịch bản Demo Live 7 Phút (theo từng cú click)

### Phút 0:00 – 1:00 | Trang chủ & Bài toán thực tế
- **Mở:** `http://localhost:5173/`
- **Nói ngắn:** Giải thích 3 nguyên nhân gốc trong cây vấn đề: thiếu quy trình chuẩn dễ hiểu, thiếu chuyên gia kịp thời, thiếu dữ liệu kiểm chứng để kết nối doanh nghiệp. Nhấn mạnh mục tiêu tuân thủ định danh lô theo TCVN 12850:2019 và Nghị định 372/2026/NĐ-CP (hiệu lực 01/01/2027).
- **Chuyển tiếp:** Bấm nút **Đăng nhập** trên thanh điều hướng → bấm 1 chạm **Nông dân / HTX**.

### Phút 1:00 – 3:00 | Cổng Nông dân (M1, M2, M3, M5 — Mục đích 1 LFA)
- **Chỉ thanh "Hành trình 4 việc hôm nay":** Nêu rõ thiết kế mobile-first, chia đúng 4 việc để nông dân lớn tuổi cũng dùng được.
- **M2 (Lộ trình chuẩn):** Đổi tiêu chuẩn từ `VietGAP (TCVN 11892-1:2017)` sang `GLOBALG.A.P.` → chỉ cho giảng viên thấy hộp **Yêu cầu riêng** và nhắc việc tuần thay đổi theo ngày tuổi cây trồng.
- **M1 (Trợ lý AI có kiểm soát):**
  - Bấm 1 chạm chip **`Lá cà chua có đốm nâu, xử lý sinh học thế nào?`** → AI trả lời kèm ngữ cảnh ngày tuổi + ngày PHI từ nhật ký + trích nguồn TCVN.
  - Bấm 1 chạm chip đỏ **`Có phun được Chlorpyrifos không?`** → chứng minh guardrail **từ chối khuyến cáo thuốc cấm** và ghi log an toàn sang Admin.
  - Bấm nút **Hỏi Chuyên gia thật →** để tạo ticket chuyển sang Cổng Chuyên gia (SLA 24h).
- **M3 & M5 (Khóa QR tự động khi thiếu PHI / rớt điểm liệt):**
  - Sang tab **`2. Ghi Nhật ký`**, bấm **`Thử ghi phun hôm nay (test khóa QR)`**.
  - Sang tab **`3. Sơ kiểm & QR`** → chỉ thẳng vào hộp **Mã QR đang bị khóa** (vì chưa đủ 7 ngày cách ly PHI, dù tổng điểm vẫn 84%).
  - Quay lại tab `2. Ghi Nhật ký`, bấm icon thùng rác xóa dòng test vừa tạo → quay lại tab `3. Sơ kiểm & QR` thấy **Mã QR đã mở khóa**.

### Phút 3:00 – 4:30 | Cổng Chuyên gia & Quản trị (M4, M7 — Mục đích 2 LFA)
- Bấm **Đăng xuất** → bấm 1 chạm **Chuyên gia**.
- **M4 (Xử lý ticket & Video call):**
  - Nhập câu trả lời cho ticket mới chuyển từ nông dân (hoặc `TK-104`) → bấm **Gửi trả lời**.
  - Ở mục **Lịch hẹn tư vấn**, chỉ link **Mở phòng Video** (`meet.jit.si`) đã sinh tự động khi chuyên gia xác nhận lịch.
- **M7 (Mở khóa Admin 2 lớp):**
  - Nhập passcode `2026` → bấm **Mở khóa**.
  - Chỉ nhanh **4 KPI động**, **Điều phối Kiểm định Mức 2**, **Nhật ký An toàn AI** (bấm **`Ẩn & Chuyển chuyên gia`** để chứng minh log rủi ro cao tạo ticket thật), **Quản lý tài khoản người dùng** và **Kho tri thức RAG (16 mục)**.

### Phút 4:30 – 6:00 | Cổng Doanh nghiệp ↔ Nông dân (M6 — Mục đích 3 LFA)
- Bấm **Đăng xuất** → bấm 1 chạm **Doanh nghiệp**.
- Lọc nhanh vùng trồng `Chỉ vùng đạt Sơ kiểm ≥ 80%`.
- Trên thẻ vùng trồng **Tổ hợp tác Thí điểm Địa bàn 2**, bấm **Đề nghị hợp tác**.
- Bấm **Đăng xuất** → bấm 1 chạm **Nông dân** → bấm tab **`5. Doanh nghiệp`** → bấm **Chấp nhận hợp tác** để khép kín vòng kết nối hai chiều.

### Phút 6:00 – 7:00 | Trang Truy xuất QR Công khai & Chống giả (M6)
- Ở thanh điều hướng trên cùng, bấm **Truy xuất QR** (mở `/#/trace/AM-TOM-2026-089`). Có thể chọn nhanh lô Cây ăn quả `AM-FRUIT-2026-015` trên dropdown để chứng minh đủ 3 nhóm cây thí điểm.
- Ở khung **Xác thực mã ẩn 6 số**:
  - Bấm **`Cào tem thử`** (hiện mã `839201`) → **`Điền nhanh mã này`** → **`Xác thực nguồn gốc`** → hiện **Hàng chính hãng!**.
  - Nhập thử sai mã (vd `111111`) → hiện **Cảnh báo nghi ngờ hàng giả!** và tăng bộ đếm lượt quét.
- **Chốt bài:** Nhắc lại 2 nguyên tắc an toàn: AI không thay thế chuyên gia, nền tảng chỉ Sơ kiểm Mức 1 & kết nối Kiểm định Mức 2, không tự cấp chứng nhận.

---

## 3. Bộ 8 Câu hỏi Phản biện Giảng viên hay hỏi & Gợi ý trả lời

1. **Hỏi: Nền tảng có tự cấp chứng nhận VietGAP / GLOBALG.A.P. không? Cơ sở pháp lý ở đâu?**
   - **Trả lời:** Không. Theo Luật Chất lượng sản phẩm hàng hóa và TCVN 11892-1:2017, chỉ tổ chức chứng nhận được công nhận mới có quyền cấp chứng nhận. AgriMentor chỉ thực hiện **Sơ kiểm Mức 1** dựa trên nhật ký + 10 tiêu chí rút gọn (để hộ nhỏ tự rà soát và giảm chi phí trước kiểm tra), sau đó điều phối hồ sơ gửi mẫu sang đơn vị kiểm định độc lập **Mức 2** và tổ chức chứng nhận **Mức 3**.

2. **Hỏi: Nếu nông dân tick bừa cả 10 tiêu chí Sơ kiểm để đạt 100% và xuất mã QR thì hệ thống xử lý thế nào?**
   - **Trả lời:** Hiện hệ thống đã tách 5 tiêu chí bắt buộc làm **điểm liệt** (bỏ 1 tiêu chí là khóa QR dù điểm vẫn ≥ 80%), đồng thời đối chiếu chéo tự động với bảng `farming_logs` ở cả Frontend lẫn Server (`POST /api/batches`): nếu nhật ký có lần phun thuốc chưa đủ ngày **PHI** hoặc ghi vật tư nằm trong danh mục cấm, server chặn xuất QR ngay lập tức. Ngoài thực tế triển khai thí điểm còn kết hợp ảnh chụp kèm thời gian, cán bộ hiện trường và xét nghiệm ngẫu nhiên Mức 2 để chống gian lận.

3. **Hỏi: Làm sao đảm bảo Trợ lý AI không bịa liều lượng thuốc BVTV gây hại mùa vụ?**
   - **Trả lời:** Áp dụng 3 lớp bảo vệ: (1) Bộ lọc chặn cứng từ khóa hoạt chất cấm/nguy hiểm (`Chlorpyrifos`, `Paraquat`, phân tươi…) trước khi gọi LLM; (2) RAG chỉ trả lời dựa trên kho tri thức đã được chuyên gia thẩm định (`knowledgeBase.json` — 16 mục), bắt buộc trích tên tiêu chuẩn; (3) Câu hỏi rủi ro cao được log sang Admin M7 rà soát và luôn có nút **Hỏi Chuyên gia thật (SLA 24h)** kèm dòng miễn trừ trách nhiệm cố định.

4. **Hỏi: Nông dân vùng nông thôn thường lớn tuổi, ngại nhập liệu dài — giao diện có thực tế không?**
   - **Trả lời:** Giao diện Cổng Nông dân được thiết kế theo mô hình mobile-first: có thanh **Hành trình 4 việc hôm nay** dẫn thẳng tới từng bước, hỗ trợ **nhập giọng nói tiếng Việt** (Web Speech API) và **tải ảnh lá bệnh**, có sẵn **4 nút hỏi nhanh 1 chạm**, và nút xuất báo cáo nhật ký CSV/PDF để in nộp khi kiểm tra thực địa.

5. **Hỏi: Chi phí xét nghiệm dư lượng MRL (Mức 2) rất cao, hộ trồng vài sào làm sao kham nổi?**
   - **Trả lời:** Trong thiết kế Mục 5.7 và Dự toán kinh phí (Mục 6), nền tảng sàng lọc trước bằng Sơ kiểm Mức 1 (miễn phí) để loại sớm hộ chưa đạt, sau đó gom **lấy mẫu đại diện theo nhóm hộ / HTX** cùng quy trình canh tác để chia đều chi phí xét nghiệm trên một vùng trồng thay vì mỗi hộ nhỏ tự xét nghiệm riêng.

6. **Hỏi: Khi ra ngoài đồng mất mạng Internet thì nông dân có dùng được không?**
   - **Trả lời:** Frontend đã có lớp lưu tạm trên trình duyệt (`localStorage`) giúp vẫn xem được lộ trình, ghi nhận nhật ký, kiểm tra Sơ kiểm Mức 1 và tra cứu kho tri thức cục bộ khi mất kết nối API; ở giai đoạn sau thí điểm sẽ đóng gói PWA (Service Worker) để tự động đồng bộ lại lên máy chủ khi có 4G/Wi-Fi.

7. **Hỏi: Sau 6 tháng thí điểm hết tài trợ thì lấy tiền đâu duy trì hệ thống?**
   - **Trả lời:** Theo Mục 11.1, nông dân luôn được miễn phí các chức năng cốt lõi để giữ nguồn dữ liệu vùng trồng. Doanh thu đến từ gói thành viên doanh nghiệp (1,5–3 triệu/tháng để tìm vùng đạt chuẩn), phí dịch vụ sơ kiểm & cấp mã QR theo lô (500.000–1.000.000đ/lô) và chia sẻ phí tư vấn chuyên sâu (80/20). Điểm hòa vốn ước tính khoảng 6 doanh nghiệp + 5 lô hàng/tháng để bù chi phí vận hành tối thiểu (~15 triệu/tháng).

8. **Hỏi: Nhóm dùng SQLite và `knowledgeBase.json` — nếu mở rộng lên hàng chục nghìn hộ thì có đáp ứng được không?**
   - **Trả lời:** Trong phạm vi bản MVP thí điểm (300 hộ tại 2 địa bàn), SQLite (`node:sqlite`) + `node:http` giúp triển khai nhẹ, gọn, dễ kiểm thử độc lập không tốn chi phí cloud. Kiến trúc đã tách rõ lớp API, dịch vụ RAG và CSDL nên khi mở rộng toàn quốc (Mục 5.8) chỉ cần thay lớp lưu trữ sang **PostgreSQL + `pgvector`**, tách dữ liệu multi-tenant theo từng `user_id` và ẩn `secretPin` khỏi endpoint công khai.
