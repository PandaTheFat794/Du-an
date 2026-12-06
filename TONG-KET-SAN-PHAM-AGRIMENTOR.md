# Tổng kết Sản phẩm AgriMentor — Giới thiệu Tính năng & Hướng dẫn Sử dụng

Tài liệu tổng hợp toàn bộ sản phẩm **AgriMentor** phục vụ gửi Nhóm trưởng, rà soát trước bảo vệ đồ án môn học và bàn giao dùng thử.

---

## 1. Tổng quan sản phẩm & Kiến trúc hệ thống

**AgriMentor** là nền tảng web hỗ trợ nông dân/hợp tác xã canh tác theo tiêu chuẩn VietGAP / ASEAN GAP / GLOBALG.A.P., kết nối chuyên gia nông học (SLA 24h), minh bạch hóa nhật ký điện tử để xuất **mã QR truy xuất nguồn gốc kèm mã ẩn 6 số chống giả**, đồng thời kết nối trực tiếp với doanh nghiệp thu mua.

**Nguyên tắc pháp lý xuyên suốt trên giao diện & nghiệp vụ:**
- AgriMentor thực hiện **Sơ kiểm Mức 1** (bảng kiểm 14 tiêu chí, tự động đối chiếu ngày cách ly PHI và danh mục vật tư) và **kết nối Kiểm định đối tác Mức 2** (gửi mẫu phòng thử nghiệm độc lập).
- Hệ thống **không tự cấp chứng nhận** VietGAP hay GLOBALG.A.P. thay cho tổ chức chứng nhận được công nhận (Mức 3).

**Kiến trúc công nghệ:**
- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Framer Motion, Lucide Icons, `qrcode.react` (chạy mặc định tại `http://localhost:5173/`).
- **Backend REST API:** Node.js (`node:http`) chạy tại `http://127.0.0.1:4000`, lưu trữ bền vững bằng SQLite tích hợp (`node:sqlite` tại `agrimentor-web/server/agrimentor.db`), xác thực phiên đăng nhập bằng token ký HMAC và phân quyền theo vai trò.
- **Trợ lý Chuyên gia số (AI RAG):** Kết hợp Gemini API (`agrimentor-web/.env`) với **Kho tài liệu chuẩn kỹ thuật** cục bộ gồm **16 mục tri thức** đã thẩm định (`agrimentor-web/server/knowledgeBase.json` — TCVN 11892-1:2017, ASEAN GAP, GLOBALG.A.P., QCVN, IPM, MRL), tự động fallback sang xử lý cục bộ nếu không có mạng/API key.

---

## 2. Giới thiệu chi tiết từng tính năng (Đối chiếu M1–M7)

### 2.1. Trang chủ & Điều hướng công khai (`LandingSections.jsx`, `Navbar.jsx`)
- Thanh điều hướng cố định phía trên gồm nút **Trang chủ**, **Giải pháp**, **Nghị định 372**, **Bảng giá**, **Truy xuất QR**, **FAQ** cùng nút **Đăng nhập / Đăng ký** và **Đăng ký tư vấn**.
- Giới thiệu bài toán thực địa, **3 nhóm cây trồng thí điểm** (Rau ăn quả, Rau ăn lá, Cây ăn quả chủ lực), hành trình dữ liệu 4 bước, khung pháp lý **Nghị định 372/2026/NĐ-CP** & **TCVN 12850:2019**, bảng giá và biểu mẫu đăng ký tư vấn có kiểm tra dữ liệu nhập bằng tiếng Việt.

### 2.2. Trang Truy xuất nguồn gốc QR công khai (`PublicTracePage.jsx`)
- **Mục đích:** Đây là trang đích khi người mua hàng tại siêu thị/chợ hoặc doanh nghiệp quét mã QR in trên bao bì sản phẩm, vì vậy **ai cũng xem được công khai mà không cần tài khoản đăng nhập**.
- **Tính năng chính:**
  - Tra cứu bằng ô **Tra cứu mã lô** hoặc danh sách chọn nhanh tất cả các lô hàng đã hoàn tất Sơ kiểm Mức 1 và được xuất QR công khai.
  - Hiển thị **3 lớp minh bạch**: điểm Sơ kiểm Mức 1 (%), số ngày cách ly PHI thực tế / yêu cầu, trạng thái Kiểm định đối tác Mức 2 và dòng thời gian **Nhật ký canh tác & sử dụng vật tư** (kèm ảnh hiện trường nếu có).
  - **Xác thực chống làm giả tem 2 lớp:** Mô phỏng tem vật lý với nút **Cào tem thử** để lộ mã ẩn 6 số, nhập mã để xác thực nguồn gốc:
    - Đúng mã và lượt quét ≤ 5: xác nhận **Hàng chính hãng**.
    - Đúng mã nhưng lượt quét > 5: bật **Cảnh báo quét bất thường** (nghi sao chép tem hàng loạt).
    - Sai mã: bật **Cảnh báo nghi ngờ hàng giả**.

### 2.3. Đăng nhập & Đăng ký theo thẩm quyền (`AuthView.jsx`)
- Phân tách 3 vai trò độc lập (**Nông dân / HTX**, **Doanh nghiệp**, **Chuyên gia**); tài khoản vai trò nào chỉ vào đúng khu vực làm việc của vai trò đó.
- **Đăng ký Nông dân / HTX:** Chọn tên HTX và khu vực canh tác thực tế (`Lâm Đồng`, `Đồng Tháp`, `Hải Dương`, `Sơn La`, `Bình Thuận`, `Địa bàn thí điểm 1`, `Địa bàn thí điểm 2`).
- **Đăng ký Doanh nghiệp:** Bắt buộc nhập **Tên Doanh nghiệp / Đơn vị thu mua** và **Mã số thuế (MST 10–13 chữ số)** để phục vụ đối chiếu xác minh pháp nhân.
- **Đăng ký Chuyên gia:** Không cho tự tạo mật khẩu mở tài khoản trực tiếp; hiển thị biểu mẫu **Gửi hồ sơ thẩm định Chuyên gia** (đơn vị công tác, lĩnh vực chuyên môn, số năm kinh nghiệm / chứng chỉ) gửi về Ban điều phối xét duyệt trước khi cấp tài khoản.

### 2.4. Khu vực làm việc của Người canh tác / HTX (`FarmerPortal.jsx` — M1, M2, M3, M4, M5, M6)
Thanh **Hành trình 4 việc hôm nay** hướng dẫn người dùng đi lần lượt qua 5 tab chức năng:
1. **`1. Hỏi AI & Lộ trình` (M1, M2):**
   - Chọn **Cây trồng đang canh tác**, **Ngày xuống giống** và **Tiêu chuẩn mục tiêu** (`VietGAP`, `ASEAN GAP`, `GLOBALG.A.P. IFA`), hiển thị khung yêu cầu kỹ thuật tương ứng của tiêu chuẩn đã chọn.
   - **Chuyên gia số RAG:** Trả lời tự nhiên như kỹ sư thực địa (không dùng ký tự `*` markdown thô), có hiệu ứng loading 3 chấm khi phân tích, hỗ trợ đính kèm ảnh lá bệnh và nhập giọng nói tiếng Việt (`Web Speech API`), có 4 câu hỏi gợi ý bấm nhanh 1 chạm.
   - **Hàng rào an toàn:** Tự động chặn và cảnh báo khi hỏi về hoạt chất cấm (`Chlorpyrifos`, `Carbofuran`, `Paraquat`, `Fipronil`...), đồng thời từ chối lịch sự nếu người dùng hỏi nội dung ngoài chuyên ngành trồng trọt.
   - Nút **Hỏi Chuyên gia thật** chuyển ngay câu hỏi kèm ngữ cảnh vườn trồng thành ticket SLA 24h.
2. **`2. Ghi Nhật ký` (M3):**
   - Ghi chép phân bón, thuốc BVTV, giống, nước tưới, thu hoạch kèm **thời gian cách ly PHI** và **ảnh hiện trường**.
   - Tự động tính số ngày đã cách ly từ lần phun thuốc BVTV gần nhất; tự cảnh báo và đánh dấu nếu ghi nhận vật tư cấm/rủi ro; hỗ trợ xuất file CSV.
3. **`3. Sơ kiểm & QR` (M5):**
   - Bảng kiểm **14 tiêu chí Sơ kiểm Mức 1** (trong đó có 5 tiêu chí bắt buộc — điểm liệt và 9 tiêu chí thực hành).
   - **Khóa an toàn 4 điều kiện (được kiểm tra lại ở cả server):** Chỉ cho phép sinh **mã QR động + mã ẩn 6 số** khi đạt đồng thời: ≥ 80% điểm tuân thủ, đạt đủ 5/5 tiêu chí bắt buộc, đủ ngày cách ly PHI, và không có nhật ký vi phạm vật tư cấm. Có nút test nhanh trường hợp phun thuốc chưa đủ ngày cách ly để quan sát hệ thống tự khóa QR.
   - Form gửi yêu cầu **Kiểm định đối tác Mức 2** (chọn đơn vị kiểm định, loại mẫu đất/nước/MRL).
4. **`4. Chuyên gia` (M4):**
   - Theo dõi tiến độ trả lời của Chuyên gia trên từng ticket đã chuyển và **đánh giá 1–5 sao** sau khi nhận tư vấn.
   - Đặt **Lịch hẹn tư vấn** theo 5 lĩnh vực chuyên môn (ngày, khung giờ, ghi chú); khi chuyên gia xác nhận sẽ hiện thông báo liên hệ trực tiếp qua SĐT/Zalo theo khung giờ đã hẹn.
5. **`5. Doanh nghiệp` (M6):**
   - Nhận các **Đề nghị hợp tác thu mua** do Doanh nghiệp gửi tới (kèm giá đề nghị, sản lượng, ngày lấy hàng dự kiến, bảo chứng chuyên gia nếu có) và bấm **Chấp nhận** hoặc **Từ chối**.
   - Xem các tin **Nhu cầu thu mua đang mở** trên thị trường.

### 2.5. Khu vực làm việc của Doanh nghiệp thu mua (`EnterprisePortal.jsx` — M6)
Gồm 4 tab chính và các thẻ KPI tổng hợp:
1. **`Đề xuất từ Chuyên gia`:** Xem danh sách vùng trồng do Chuyên gia thẩm định và ghép nối trực tiếp với nhu cầu thu mua của Doanh nghiệp, kèm nhận định kỹ thuật và nút gửi đề nghị thu mua nhanh.
2. **`Tìm & Lọc vùng trồng`:** Lọc vùng trồng theo từ khóa, nhóm cây trồng, ngưỡng điểm Sơ kiểm Mức 1, trạng thái cách ly PHI và trạng thái Mức 2; mở trang QR truy xuất của lô hàng; gửi yêu cầu kiểm định Mức 2 hoặc mở khung soạn **Đề nghị hợp tác thu mua** (giá, sản lượng, ghi chú).
3. **`Đề nghị hợp tác`:** Theo dõi trạng thái phản hồi 2 chiều (`Chờ nông dân phản hồi`, `Đã chấp nhận`, `Đã từ chối`) hoặc rút lại đề nghị đang chờ.
4. **`Nhu cầu thu mua`:** Đăng nhu cầu thu mua mới (sản phẩm, sản lượng, tiêu chuẩn, giá dự kiến), đóng/mở lại nhu cầu và bật/tắt cờ **Gợi ý** để nhờ Chuyên gia giới thiệu vùng trồng đạt chuẩn.

### 2.6. Khu vực Chuyên gia & Quản trị hệ thống (`ExpertAdminPortal.jsx` — M4, M6, M7)
- **Hàng đợi câu hỏi SLA 24h (M4):** Xem câu hỏi chuyển tiếp từ AI (kèm ảnh lá nếu có), soạn và gửi câu trả lời chuyên môn.
- **Lịch hẹn tư vấn:** Xem danh sách lịch hẹn của nông dân và bấm **Xác nhận lịch**.
- **Cầu nối Chuyên gia – Doanh nghiệp:** Chọn nhu cầu thu mua đang cần gợi ý, ghép nối với vùng trồng đạt chuẩn kèm sản lượng khuyến nghị và nhận định kỹ thuật để đẩy sang màn hình Doanh nghiệp.
- **M7. Quản trị hệ thống (Xác thực 2 lớp — Passcode):** Khi mở khóa bằng passcode quản trị (`2026`), mở rộng 5 bảng điều hành:
  1. **KPI thời gian thực:** Số người dùng, tổng lượt quét QR, cảnh báo quét bất thường, số phiếu đã trả lời, doanh nghiệp đã duyệt.
  2. **Duyệt phiếu Kiểm định đối tác Mức 2:** Chuyển trạng thái tiếp nhận / đạt chuẩn MRL.
  3. **Nhật ký an toàn AI:** Rà soát các câu trả lời AI ở mức rủi ro cao/trung bình; bấm **Ẩn & Chuyển chuyên gia** để ẩn câu trả lời và tự động tạo ticket mới giao chuyên gia xử lý.
  4. **Quản lý người dùng:** Xem danh sách tài khoản theo vai trò và đơn vị.
  5. **Kho tài liệu chuẩn kỹ thuật (RAG) & Phiên bản:** Xem 16 tài liệu chuẩn hiện có và nạp thêm hướng dẫn mới đã thẩm định vào `knowledgeBase.json` để AI tra cứu ngay.

---

## 3. Hướng dẫn cài đặt, khởi chạy & trải nghiệm nhanh

### 3.1. Cài đặt & Khởi chạy cục bộ (Local)
Mở terminal tại `d:\Code\Trường rác\Dự án\agrimentor-web`:

```bash
# 1. Cài đặt thư viện (lần đầu)
npm install

# 2. (Tùy chọn) Khôi phục database SQLite về dữ liệu mẫu chuẩn
npm run reset-db

# 3. Chạy Backend API + SQLite (Terminal 1 - cổng 4000)
npm run server

# 4. Chạy Frontend Vite (Terminal 2 - cổng 5173)
npm run dev
```

Truy cập ứng dụng tại `http://localhost:5173/`.
- Để AI dùng Gemini API thực, cần có `GEMINI_API_KEY` trong `agrimentor-web/.env` (đã cấu hình sẵn trên máy phát triển; nếu thiếu key, hệ thống tự chạy bộ suy luận RAG cục bộ).

### 3.2. Tài khoản trải nghiệm & Dữ liệu QR mẫu

| Vai trò | Email đăng nhập | Mật khẩu | Ghi chú |
| :--- | :--- | :--- | :--- |
| Nông dân / HTX | `nongdan@agrimentor.vn` | `123456` | Xem đủ M1–M6 phía người canh tác |
| Doanh nghiệp thu mua | `doanhnghiep@agrimentor.vn` | `123456` | Xem ghép nối, lọc vùng trồng, gửi đề nghị |
| Chuyên gia & Quản trị | `chuyengia@agrimentor.vn` | `123456` | Passcode mở khóa M7 lớp 2: `2026` |

**3 mã lô QR mẫu sẵn trong hệ thống:**
- `AM-TOM-2026-089` (Cà chua Beef VietGAP) — Mã ẩn cào: `839201`
- `AM-LEAF-2026-042` (Rau cải ngọt An toàn) — Mã ẩn cào: `512094`
- `AM-FRUIT-2026-015` (Cam sành VietGAP / GLOBALG.A.P.) — Mã ẩn cào: `647290`

### 3.3. Quy trình test nhanh 5 phút (khép kín 3 vai trò)
1. **Trang chủ & QR công khai:** Mở `http://localhost:5173/`, cuộn xem các mục, vào `Truy xuất QR` trên thanh menu, bấm **Cào tem thử**, điền mã 6 số để xác thực hàng chính hãng.
2. **Người canh tác:** Vào đăng nhập -> chọn **Nông dân / HTX** -> hỏi thử câu kỹ thuật (hoặc thử hỏi `Chlorpyrifos` / một câu ngoài lề như `viết văn tả mẹ` để kiểm tra hàng rào an toàn) -> sang tab `3. Sơ kiểm & QR` thử **Mô phỏng phun hôm nay** để thấy QR tự khóa, sau đó xóa dòng vừa mô phỏng và sinh mã QR mới.
3. **Doanh nghiệp -> Nông dân -> Chuyên gia:** Đăng xuất, vào **Doanh nghiệp**, lọc vùng trồng hoặc xem tab **Đề xuất từ Chuyên gia**, gửi một **Đề nghị hợp tác** -> quay lại **Nông dân / HTX** tab `5. Doanh nghiệp` bấm **Chấp nhận** -> vào **Chuyên gia**, nhập passcode `2026` để kiểm tra phần quản trị M7 và bổ sung tài liệu vào kho chuẩn.

---

## 4. Kết quả Final Test (Đo thực tế ngày 06/12/2026)

| Hạng mục kiểm tra | Lệnh / Endpoint | Kết quả đo thực tế |
| :--- | :--- | :--- |
| Build Frontend Production | `npm run build` | **PASS** (`✓ built in 8.19s`) |
| Kiểm thử tự động Backend | `node --test server/verify.test.js` | **PASS 8/8** (0 failed, 8869ms): kiểm tra khóa QR theo PHI/tiêu chí/thuốc cấm, PIN 6 số (> 5 lượt quét), AI guardrail & Jitsi, cầu nối 2 chiều M6, 2FA M7, cô lập đa hộ & hạn mức gói |
| Backend API Live Health | `GET http://127.0.0.1:4000/api/health` | **PASS** (`{"ok":true,"db":"sqlite"}`) |
| Backend Bootstrap Live | `GET http://127.0.0.1:4000/api/bootstrap` | **PASS** (`5` batches, `4` logs, `2` tickets, `5` farmListings, `3` demands, `1` offer) |
| Kho tri thức RAG | `server/knowledgeBase.json` | **PASS** (`16` mục tri thức, UTF-8 không có BOM) |
| Kiểm tra từ ngữ giao diện | Quét `cổng` trong `src/` | **0** kết quả còn sót |

---

## 5. Đánh giá hiện trạng & Đề xuất cải thiện tiếp theo

### Mức độ sẵn sàng hiện tại
- Sản phẩm đã đáp ứng đầy đủ các module **M1–M7** theo tài liệu dự án Nhóm 2, có backend SQLite thực, AI RAG có trích nguồn + chặn nội dung sai phạm/ngoài phạm vi, xác thực QR chống giả 2 lớp, giao diện hoàn thiện và kịch bản bảo vệ chi tiết ([KICH-BAN-DEMO-BAO-VE.md](KICH-BAN-DEMO-BAO-VE.md)).
- **Kết luận cho mục tiêu bảo vệ môn học / demo thí điểm:** Không cần thêm tính năng mới vì đã đủ chiều sâu nghiệp vụ và dễ gây phân tán khi trình bày.

### Việc nhỏ nên tự rà soát trước khi thuyết trình
1. **Kiểm tra hiển thị trên màn hình điện thoại (375px–430px):** Bấm F12 -> Toggle Device Toolbar trên trình duyệt để kiểm tra nhanh các bảng thẻ và nút bấm trên giao diện mobile.
2. **Chạy `npm run reset-db` trước giờ bảo vệ:** Đưa số liệu lượt quét và các lô hàng test về đúng 3 lô mẫu sạch (`AM-TOM-2026-089`, `AM-LEAF-2026-042`, `AM-FRUIT-2026-015`).

### Hướng nâng cấp nếu triển khai thực tế sau giai đoạn thí điểm (Roadmap)
1. **Cô lập dữ liệu nhiều hộ nông dân (`multi-tenant`):** Hiện tại bản demo dùng chung một thửa ruộng mẫu `PLOT-01` để 3 vai trò dễ thấy thay đổi tức thì; khi đưa vào vận hành nhiều HTX cần gắn chặt mọi bảng nhật ký/sơ kiểm/lô hàng theo `user_id` của từng hộ.
2. **Bảo mật mã ẩn tem QR trên API công khai:** Ẩn trường `secretPin` khỏi `/api/bootstrap` ở môi trường production, chỉ xác thực PIN 6 số hoàn toàn ở backend (`POST /api/batches/:code/verify`) và bỏ nút "Cào tem thử" ở bản phát hành thật (vì tem thật là tem giấy phủ cào vật lý).
3. **Lưu trữ ảnh & triển khai đám mây:** Chuyển ảnh chụp lá/nhật ký từ base64 trong SQLite sang Object Storage (S3/Cloudflare R2) và tách cấu hình mã hóa JWT/passcode admin bằng biến môi trường riêng trên server production.
