ĐẠI HỌC QUỐC GIA HÀ NỘI

TRƯỜNG ĐẠI HỌC CÔNG NGHỆ

KHOA CÔNG NGHỆ NÔNG NGHIỆP

![image1](assets/image1.png)

BÁO CÁO MÔN HỌC: DỰ ÁN CÔNG NGHỆ NÔNG NGHIỆP

BÁO CÁO CUỐI KỲ & KẾ HOẠCH DỰ ÁN

NỀN TẢNG WEB TƯ VẤN CANH TÁC CHUẨN QUỐC TẾ VÀ KẾT NỐI NÔNG DÂN – CHUYÊN GIA – DOANH NGHIỆP (AGRIMENTOR)

| Nhóm: | 2 |
| --- | --- |
| Học phần: | Dự án Công nghệ Nông nghiệp (AGT4001) – 2 tín chỉ |
| Giảng viên hướng dẫn: | Phạm Châu Thuỳ |
| Thành viên nhóm: | Chu Đức Hải<br>Lê Đỗ Công Minh<br>Cao Văn Dĩnh<br>Nguyễn Hồng Dương<br>Tạ Minh Quân |

Hà Nội, tháng 12 năm 2026

## BẢNG PHÂN CÔNG NHIỆM VỤ CÁC THÀNH VIÊN

| STT | Họ và tên | Nhiệm vụ chính phụ trách | Mức độ hoàn thành |
| --- | --- | --- | --- |
| 1 | Chu Đức Hải | Điều phối chung dự án; thiết kế Khung logic (LFA), kế hoạch thực hiện, dự toán kinh phí và quản lý rủi ro | Hoàn thành |
| 2 | Lê Đỗ Công Minh | Khảo sát bối cảnh, phân tích các bên liên quan, cây vấn đề – cây mục tiêu và tổng hợp minh chứng thực tiễn | Hoàn thành |
| 3 | Cao Văn Dĩnh | Chuẩn hóa quy trình nông học (VietGAP, ASEAN GAP, GLOBALG.A.P., QCVN), bộ 14 tiêu chí Sơ kiểm Mức 1 và kho tri thức | Hoàn thành |
| 4 | Nguyễn Hồng Dương | Thiết kế luồng trải nghiệm người dùng, nghiệp vụ kết nối Chuyên gia – Doanh nghiệp, slide bảo vệ và kiểm thử | Hoàn thành |
| 5 | Tạ Minh Quân | Kiến trúc hệ thống thông tin, phát triển Full-stack (Web/API/SQLite), tích hợp Trợ lý AI RAG và QR chống giả | Hoàn thành |

MỤC LỤC

# 1. THÔNG TIN TỔNG QUAN DỰ ÁN

| Nội dung | Mô tả |
| --- | --- |
| Tên dự án | Nền tảng web tư vấn canh tác chuẩn quốc tế và kết nối nông dân – chuyên gia – doanh nghiệp (AgriMentor — MVP v1.2.0) |
| Loại dự án | Dự án hệ thống thông tin (Information System Project) có yếu tố nghiên cứu và phát triển (R&D), thuộc lĩnh vực chuyển đổi số nông nghiệp |
| Vấn đề dự án giải quyết | Sản xuất nông nghiệp manh mún, chất lượng nông sản không đồng đều và chưa được kiểm chứng, dẫn đến giá trị thấp và khó tiếp cận doanh nghiệp, thị trường xuất khẩu |
| Giải pháp | Website có trợ lý AI (RAG trên kho tri thức đã thẩm định) cung cấp lộ trình trồng trọt theo tiêu chuẩn quốc tế; nhật ký điện tử kiểm soát thời gian cách ly (PHI); kết nối chuyên gia thật (SLA 24h, video Jitsi); Sơ kiểm Mức 1 (14 tiêu chí), điều phối Kiểm định Mức 2, cấp mã QR động kèm PIN 6 số chống giả và cổng kết nối doanh nghiệp |
| Nhóm đối tượng (target group) | Hộ nông dân, tổ hợp tác, hợp tác xã trồng trọt quy mô nhỏ tại địa bàn thí điểm |
| Người hưởng lợi cuối cùng | Nông dân; doanh nghiệp thu mua, chế biến, xuất khẩu; người tiêu dùng (nông sản an toàn, truy xuất được) |
| Cây trồng thí điểm & thư viện hệ thống | Thí điểm thực địa 6 tháng tập trung 03 nhóm chu kỳ đại diện (rau ăn lá ngắn ngày, cà chua/dưa chuột trung ngày, cây ăn quả dài ngày). Trên bản phần mềm MVP v1.2.0 đã tích hợp sẵn thư viện cho **09 nhóm cây trồng chủ lực Việt Nam** (Lúa, Cà phê, Sầu riêng, Thanh long, Hồ tiêu, Điều, Cao su, Chè, Khoai lang) cùng các mẫu truy xuất đối chứng |
| Đối tác dự kiến | Viện/trường nông nghiệp, trung tâm khuyến nông, doanh nghiệp thu mua – chế biến – xuất khẩu, tổ chức kiểm định/chứng nhận được công nhận, hợp tác xã địa phương |

### Tóm tắt dự án

Nông nghiệp Việt Nam vẫn chủ yếu dựa trên các hộ sản xuất nhỏ lẻ. Mỗi hộ canh tác theo kinh nghiệm riêng, ít được tiếp cận quy trình chuẩn và chuyên gia, nên chất lượng nông sản không đồng đều và khó chứng minh. Doanh nghiệp muốn thu mua hoặc xuất khẩu lại cần vùng nguyên liệu ổn định, đạt chuẩn, nên phải tốn nhiều chi phí để tìm kiếm và kiểm soát chất lượng.

Dự án xây dựng một nền tảng web đóng vai trò “chuyên gia trong túi áo” của nông dân: người dân hỏi gì sẽ được trợ lý AI trả lời kèm lộ trình trồng trọt theo các tiêu chuẩn như VietGAP, ASEAN GAP, GLOBALG.A.P.; khi gặp vấn đề khó có thể trao đổi trực tiếp với chuyên gia thật. Song song, nền tảng ghi nhận nhật ký canh tác, tính điểm tuân thủ và kết nối nông dân với doanh nghiệp, đơn vị kiểm định để chất lượng nông sản được xác minh, từ đó mở đường cho tiêu thụ ổn định và xuất khẩu.

Dự án được thiết kế theo phương pháp khung logic (LFA) trong giáo trình, gồm các giai đoạn: phân tích (bên liên quan, cây vấn đề, cây mục tiêu, chiến lược), lập kế hoạch (ma trận khung logic, kế hoạch hoạt động, đầu vào), thực hiện – giám sát, đánh giá và kết thúc.

# 2. BỐI CẢNH VÀ SỰ CẦN THIẾT

## 2.1. Thực trạng sản xuất nông nghiệp manh mún, chất lượng chưa đồng đều

- Quy mô nhỏ lẻ chiếm ưu thế. Theo một bài báo trên Thanh tra, khoảng 90% nông dân Việt Nam sản xuất nhỏ lẻ, manh mún và có thu nhập thấp; Bộ Nông nghiệp và Phát triển nông thôn (cũ) đã phải xây dựng “GAP cơ bản” với sự hỗ trợ của JICA để nông dân quy mô nhỏ có thể bắt đầu áp dụng thực hành nông nghiệp tốt.

- Khó áp dụng tiêu chuẩn vì sản xuất phân tán. Thứ trưởng Bộ NN&PTNT Nguyễn Thị Xuân Thu từng nhấn mạnh việc áp dụng GAP gặp khó khăn về phát triển thị trường, tổ chức và quản lý do sản xuất quy mô nhỏ, phân tán; một số người sản xuất cũng không tuân thủ nghiêm quy định (Hanoi Times).

- Tỷ lệ chứng nhận còn thấp ở một số nhóm sản phẩm. Theo báo cáo của Bộ Nông nghiệp và Môi trường (11/2025), cả nước có hơn 317.000 ha cây trồng được chứng nhận VietGAP tại 7.388 cơ sở, tăng so với cùng kỳ 2024 (khoảng 228.000 ha). Tuy vậy, với rau, lãnh đạo Cục Trồng trọt và Bảo vệ thực vật cho biết dưới 1% diện tích đạt VietGAP (số liệu được HortiDaily dẫn lại), và một số nguồn khác nêu mức 5–6%. Các con số khác nhau do phạm vi thống kê, nhưng đều cho thấy khoảng cách lớn.

- Hệ quả với xuất khẩu. Nghiên cứu của Học viện Nông nghiệp Việt Nam (đăng trên vjol.info.vn) nhận định quy mô sản xuất nhỏ lẻ, chất lượng thấp và không đồng đều khiến tỷ lệ nông sản đạt tiêu chuẩn xuất khẩu chưa cao.

## 2.2. Khoảng trống mà các giải pháp hiện có chưa lấp được

| Giải pháp hiện có | Hạn chế đối với vấn đề của dự án |
| --- | --- |
| Khuyến nông, tập huấn trực tiếp | Phụ thuộc nhân lực và thời gian; khó phủ rộng, khó hỗ trợ kịp thời khi sự cố phát sinh giữa các đợt tập huấn |
| Chatbot AI tổng quát | Không có kho tri thức đã được chuyên gia thẩm định, dễ trả lời sai hoặc thiếu căn cứ; không gắn với trách nhiệm chuyên môn; không kết nối thị trường |
| Ứng dụng nhật ký canh tác, truy xuất nguồn gốc rời rạc | Chủ yếu phục vụ doanh nghiệp lớn; hộ nhỏ ít được hướng dẫn cách làm đúng nên dữ liệu ghi chép không cải thiện chất lượng |
| Sàn thương mại điện tử nông sản | Giải quyết khâu bán hàng, không giải quyết nguyên nhân gốc là chất lượng sản xuất không đồng đều và chưa được kiểm chứng |
| Nền tảng phân phối nông sản tích hợp công nghệ (ví dụ Koina) | Giải quyết tốt khâu đầu ra (gom hàng, phân loại, giao hàng, giá ổn định cho người mua). Theo thông tin công khai, trọng tâm là phân phối, logistics và tài chính; chưa thấy mô tả cụ thể về lộ trình canh tác chuẩn quốc tế hay hồ sơ tuân thủ cho từng hộ nhỏ [9][10] |

Dự án tạo giá trị bằng cách kết hợp trong một nền tảng ba thứ thường tách rời: tri thức canh tác chuẩn (AI có kiểm soát), chuyên gia thật và kênh kết nối doanh nghiệp – kiểm định dựa trên dữ liệu sản xuất.

## 2.3. Minh chứng thực tiễn: mô hình Koina

Koina là doanh nghiệp công nghệ nông nghiệp vận hành hệ sinh thái gồm phân phối, logistics, agritech, tài chính và thương mại nông sản. Theo bài đăng ngày 03/04/2025 trên website của Koina, trong 60 ngày đầu doanh nghiệp đạt 100 tấn nông sản, 60 ngày tiếp theo đạt 1.000 tấn, phục vụ khoảng 1.000 khách hàng tại hơn 60 chợ truyền thống và liên kết độc quyền với 80 hộ nông dân (trên 50 ha) [9].

Điều đáng chú ý là các vấn đề mà Koina nhắm tới trùng với vấn đề dự án xác định. Về phía nông dân, một hộ ở huyện Tam Bình (Cần Thơ) cho biết trước đây phụ thuộc thương lái, giá biến động từ sau dịch và có lúc phải bán lỗ. Về phía người mua, đại diện Koina nêu các rủi ro của kênh truyền thống: hàng cũ, hàng lẫn, chất lượng không đồng đều, giá bất ổn do trung gian chi phối [9]. Để xử lý, Koina số hóa quy trình, phân loại và đánh giá chất lượng tại trung tâm thu gom, đồng thời xây dựng mảng Agritech hỗ trợ kỹ thuật, kết nối mạng lưới chuyên gia theo từng loại nông sản và cam kết đầu ra sau thu hoạch [9][10].

Từ trường hợp này, nhóm rút ra ba nhận định: (1) tình trạng phụ thuộc trung gian và chất lượng không đồng đều là nhu cầu thực tế của cả nông dân lẫn doanh nghiệp; (2) thị trường cần nguồn cung có tiêu chuẩn và được kiểm soát; (3) hướng kết hợp công nghệ, chuyên gia và kết nối đầu ra đã được thị trường đón nhận.

Tuy nhiên, kiểm soát chất lượng của Koina chủ yếu diễn ra ở khâu thu gom và phân phối. Dự án này tập trung vào khâu sản xuất: đưa lộ trình canh tác theo VietGAP, ASEAN GAP, GLOBALG.A.P. đến từng hộ qua trợ lý AI có kiểm soát, ghi nhật ký và tính điểm tuân thủ để hộ nhỏ tự đạt chuẩn trước khi vào chuỗi cung ứng. Vì vậy dự án bổ sung cho các mô hình phân phối như Koina chứ không cạnh tranh trực tiếp.

## 2.4. Sự cần thiết và tính phù hợp

- Trường hợp Koina cho thấy mô hình kết nối nông dân với thị trường dựa trên công nghệ là khả thi; khoảng trống còn lại là chuẩn hóa chất lượng ngay từ khâu sản xuất, đây là phần dự án này đảm nhận.

- Phù hợp định hướng chuyển đổi số trong nông nghiệp, nâng cao chất lượng và an toàn thực phẩm, tăng giá trị gia tăng cho nông sản.

- Phù hợp xu hướng thị trường và quy định pháp lý mới: doanh nghiệp và nhà nhập khẩu ngày càng yêu cầu truy xuất nguồn gốc, tiêu chuẩn thực hành nông nghiệp tốt và dữ liệu sản xuất minh bạch. Việc ghi nhận nhật ký điện tử, quản lý mã số vùng trồng (MSVT/PUC), cơ sở đóng gói (PHC) theo Nghị định 38/2026/NĐ-CP và định danh lô nông sản bằng mã QR trên nền tảng giúp hộ sản xuất nhỏ sẵn sàng đáp ứng quy định về định danh, xác thực và truy xuất nguồn gốc sản phẩm, hàng hóa theo Nghị định 372/2026/NĐ-CP (hiệu lực từ ngày 01/01/2027) cũng như tiêu chuẩn quốc gia TCVN 12850:2019 và TCVN 11892-1:2026.

- Khả thi về công nghệ: các mô hình ngôn ngữ lớn, tìm kiếm tri thức (RAG), web responsive và các công cụ trao đổi trực tuyến qua trình duyệt đã đủ trưởng thành để triển khai ở quy mô thí điểm với chi phí hợp lý.

# 3. GIAI ĐOẠN XÁC ĐỊNH Ý TƯỞNG DỰ ÁN

## 3.1. Ý tưởng và mục tiêu bước đầu

Ý tưởng: xây dựng một website mà nông dân có thể hỏi như hỏi một chuyên gia, nhận lộ trình canh tác chuẩn quốc tế bằng ngôn ngữ dễ hiểu, trao đổi với chuyên gia thật khi cần, đồng thời tạo hồ sơ chất lượng để kết nối với doanh nghiệp và đơn vị kiểm định.

Mục tiêu bước đầu: trong giai đoạn thí điểm (dự kiến 6 tháng), thử nghiệm mô hình với khoảng 300 hộ tại 2 địa bàn, 3 nhóm cây trồng, chứng minh rằng (1) nông dân áp dụng được quy trình chuẩn nhờ nền tảng, (2) chuyên gia hỗ trợ kịp thời, (3) doanh nghiệp và đơn vị kiểm định sẵn sàng kết nối với vùng trồng trên nền tảng.

Cơ sở lựa chọn quy mô thí điểm: Quy mô 300 hộ tại 2 địa bàn (mỗi địa bàn khoảng 150 hộ, chia thành 3 lớp tập huấn 50 hộ/lớp) được xác định vừa sức với khả năng điều phối và hỗ trợ hiện trường của đội ngũ 10 nhân sự dự án trong 6 tháng, đồng thời đủ độ lớn mẫu để đánh giá mức độ áp dụng giữa hai vùng có điều kiện canh tác khác nhau. Ba nhóm cây trồng (rau ăn lá ngắn ngày 25–35 ngày, cà chua/dưa chuột trung ngày 70–95 ngày và một loại cây ăn quả dài ngày chủ lực của địa phương) được chọn để đại diện cho các chu kỳ sinh trưởng và mức độ phức tạp khác nhau trong kiểm soát phân bón, thuốc bảo vệ thực vật và thời gian cách ly (PHI).

## 3.2. Phạm vi dự án

| Thuộc phạm vi | Ngoài phạm vi (giai đoạn này) |
| --- | --- |
| Website responsive tối ưu cho điện thoại, có trợ lý AI tiếng Việt<br>Lộ trình canh tác cho 3 nhóm cây trồng thí điểm<br>Kết nối chuyên gia thật (hỏi đáp, đặt lịch, chat/video)<br>Hồ sơ hộ/vùng trồng, nhật ký canh tác, điểm tuân thủ<br>Cổng doanh nghiệp và quy trình sơ kiểm – kiểm định thí điểm | Tự cấp chứng nhận (việc này do tổ chức chứng nhận được công nhận thực hiện)<br>Bán vật tư nông nghiệp, thanh toán nông sản, logistics<br>Thay thế hoàn toàn chuyên gia hoặc cán bộ khuyến nông<br>Mở rộng toàn quốc, nhiều nhóm cây trồng, chăn nuôi, thủy sản<br>Ứng dụng di động riêng (chỉ làm web/PWA) |

## 3.3. Đánh giá sơ bộ tính khả thi

| Khía cạnh | Đánh giá sơ bộ | Mức |
| --- | --- | --- |
| Kỹ thuật | Công nghệ web, AI (RAG), video call có sẵn; cần chuyên gia thẩm định nội dung để đảm bảo độ chính xác | Khả thi |
| Tài chính | Cần huy động nguồn lực tài chính từ tài trợ khoa học công nghệ, hợp tác doanh nghiệp, đồng tài trợ địa phương | Cần huy động |
| Tổ chức – nhân lực | Cần đội 6–8 người kỹ thuật, nông học và kết nối thị trường; mạng lưới ≥ 20 chuyên gia cộng tác | Khả thi nếu có đối tác |
| Xã hội – người dùng | Nông dân dùng điện thoại thông minh ngày càng phổ biến; cần giao diện đơn giản, hỗ trợ giọng nói, ảnh và cán bộ hiện trường | Khả thi, cần hỗ trợ |
| Pháp lý – đạo đức | Phải tuân thủ quy định về dữ liệu cá nhân, danh mục thuốc BVTV được phép, không tự nhận cấp chứng nhận | Kiểm soát được |

## 3.4. Đánh giá đa chiều theo bốn góc độ (Công nghệ – Kinh tế – Xã hội – Môi trường)

Để bảo đảm giải pháp hướng tới sản xuất hiệu quả, bền vững, an toàn và đáp ứng nhu cầu xã hội (CLO2), nhóm đánh giá dự án trên bốn trụ cột:

| Góc độ đánh giá | Phân tích tác động và sự phù hợp | Mục tiêu hướng tới |
| --- | --- | --- |
| **Công nghệ** | Kết hợp kiến trúc web hiện đại (React/Vite + Node.js REST API + SQLite WAL), AI RAG có kiểm soát trên kho tài liệu thẩm định và mã QR động kèm PIN 6 số chống giả; hỗ trợ lưu tạm ngoại tuyến (`localStorage`), nhập giọng nói tiếng Việt và phân tích ảnh lá bệnh | Vận hành nhẹ, dễ dùng trên điện thoại phổ thông, ngăn AI tư vấn sai và chống làm giả tem truy xuất |
| **Kinh tế** | Nông dân được miễn phí gói Cơ bản để tiếp cận quy trình chuẩn; giảm chi phí trung gian nhờ kết nối trực tiếp doanh nghiệp thu mua; chia sẻ chi phí xét nghiệm Mức 2 theo nhóm hộ/HTX; mô hình gói dịch vụ tạo nguồn thu bền vững | Nâng giá trị gia tăng, ổn định đầu ra và tăng thu nhập cho hộ nhỏ (mục tiêu ≥ 15%) |
| **Xã hội** | Giao diện tối giản ("Hành trình 4 việc hôm nay"), hỗ trợ giọng nói và đồng hành của cán bộ hiện trường giúp nông dân lớn tuổi tiếp cận công nghệ; tạo niềm tin minh bạch cho người tiêu dùng; mở cổng cho thương lái đạt chuẩn cùng tham gia | Công bằng tiếp cận tri thức nông học, bảo vệ sức khỏe người lao động và an toàn thực phẩm cộng đồng |
| **Môi trường** | Lộ trình chuẩn hóa khuyến khích quản lý dịch hại tổng hợp (IPM), chế phẩm sinh học, tưới tiết kiệm (AWD cho lúa, nhỏ giọt cho cà phê/cây ăn quả), cấm phân tươi và thuốc ngoài danh mục, thu gom bao bì BVTV đúng nơi quy định | Giảm phát thải, hạn chế tồn dư hóa chất, bảo vệ đất (QCVN 03:2023) và nguồn nước (QCVN 08:2023) |

# 4. GIAI ĐOẠN PHÂN TÍCH

## 4.1. Phân tích các bên liên quan

Các bên liên quan là cá nhân hoặc tổ chức có thể tác động hoặc bị tác động bởi dự án, trực tiếp hay gián tiếp, tích cực hay tiêu cực.

| Bên liên quan | Vai trò / mối quan tâm | Ảnh hưởng – mức tham gia | Cách huy động |
| --- | --- | --- | --- |
| Nông dân, tổ hợp tác, HTX (nhóm mục tiêu) | Cần kiến thức canh tác, giảm rủi ro, bán được giá cao; lo ngại khó dùng công nghệ, mất thời gian | Quan tâm cao, ảnh hưởng trung bình; tham gia chính | Khảo sát nhu cầu, tập huấn, cán bộ hiện trường, bắt đầu từ HTX/tổ hợp tác có uy tín |
| Chuyên gia (viện, trường, khuyến nông, kỹ sư BVTV) | Chia sẻ chuyên môn, mong muốn tác động xã hội và được ghi nhận | Ảnh hưởng cao tới chất lượng nội dung | Ký cam kết cộng tác, thù lao/ghi nhận, SLA rõ ràng |
| Doanh nghiệp thu mua, chế biến, xuất khẩu | Cần vùng nguyên liệu ổn định, đạt chuẩn, giảm chi phí kiểm soát | Ảnh hưởng cao tới tiêu thụ | Ký biên bản hợp tác sớm, đồng thiết kế tiêu chí chất lượng |
| Đơn vị kiểm định, chứng nhận, phòng thử nghiệm | Cần quy trình rõ, khách hàng đủ điều kiện; giữ tính độc lập | Ảnh hưởng cao tới uy tín chất lượng | Hợp tác theo hình thức đối tác độc lập; dự án không can thiệp kết luận |
| Cơ quan quản lý và khuyến nông địa phương (Sở NN&MT, Chi cục Trồng trọt và BVTV, Trung tâm khuyến nông) | Quản lý an toàn thực phẩm, định hướng sản xuất, giám sát vùng trồng | Ảnh hưởng cao tới tính hợp pháp và nhân rộng | Báo cáo định kỳ, mời tham gia hội đồng tư vấn, phối hợp tổ chức tập huấn |
| Nhà trường, nhà tài trợ | Kết quả học tập, nghiên cứu, hiệu quả sử dụng vốn | Ảnh hưởng cao tới nguồn lực | Báo cáo tiến độ, tài chính theo kỳ |
| Nhà cung cấp công nghệ (cloud, AI API, dịch vụ trực tuyến, SMS) | Cung cấp hạ tầng, dịch vụ | Ảnh hưởng trung bình | Chọn nhà cung cấp tin cậy, có phương án thay thế |
| Người tiêu dùng (người hưởng lợi cuối cùng) | Mong có nông sản an toàn, truy xuất được | Hưởng lợi gián tiếp | Truyền thông, hiển thị thông tin chất lượng khi có thể |
| Thương lái, trung gian (có thể chịu tác động) | Có thể mất lợi thế thông tin khi nông dân kết nối trực tiếp với doanh nghiệp | Có thể phản ứng tiêu cực | Không đối đầu; mở cổng cho thương lái đạt chuẩn tham gia như đối tác thu mua |

Nhóm mục tiêu (trực tiếp sử dụng): hộ nông dân, tổ hợp tác, HTX; chuyên gia; doanh nghiệp. Người hưởng lợi cuối cùng: nông dân (thu nhập, chất lượng), doanh nghiệp (nguyên liệu ổn định) và người tiêu dùng (an toàn thực phẩm).

## 4.2. Phân tích vấn đề – Cây vấn đề

Cây vấn đề dưới đây chỉ tập trung vào những vấn đề mà dự án có thể giải quyết trực tiếp: thiếu tri thức canh tác chuẩn, thiếu chuyên gia hỗ trợ kịp thời, thiếu kết nối và dữ liệu chứng minh chất lượng. Nguyên nhân mang tính cấu trúc (ví dụ phân mảnh đất đai, biến động giá thế giới, chính sách vĩ mô) được ghi nhận là yếu tố bên ngoài trong phần giả thiết và rủi ro, không đưa vào cây.

![image2](assets/image2.png)

Hình 1. Cây vấn đề của dự án

### Diễn giải cây vấn đề

| Cấp độ | Nội dung | Vấn đề liên quan |
| --- | --- | --- |
| Vấn đề chính | Sản xuất nông nghiệp manh mún, chất lượng nông sản không đồng đều và chưa được kiểm chứng | Trung tâm của dự án |
| Nguyên nhân 1 (Tri thức & chuẩn) | Nông dân thiếu tiếp cận quy trình canh tác chuẩn (GAP) phù hợp, dễ hiểu, kịp thời | Khuyến nông thiếu nhân lực; tiêu chuẩn phức tạp; canh tác theo kinh nghiệm, khó kiểm soát vật tư cấm và ngày cách ly (PHI) |
| Nguyên nhân 2 (Chuyên gia) | Nông dân khó tiếp cận và trao đổi trực tiếp với chuyên gia khi phát sinh sự cố trên đồng ruộng | Chuyên gia ở xa vùng sản xuất, chi phí tư vấn cao; khó ghi nhận triệu chứng tức thời tại thực địa để phản hồi nhanh |
| Nguyên nhân 3 (Kết nối & kiểm chứng) | Thiếu kết nối nông dân – doanh nghiệp – đơn vị kiểm định và thiếu dữ liệu chứng minh chất lượng | Thông tin yêu cầu chất lượng không đến nông dân; không ghi chép nhật ký, thiếu xác thực truy xuất chống giả; chi phí kiểm định cao với hộ nhỏ |
| Ảnh hưởng gần | Giá bán thấp, bấp bênh; khó đáp ứng yêu cầu doanh nghiệp/xuất khẩu; doanh nghiệp thiếu vùng nguyên liệu ổn định | Dễ bị ép giá; chi phí tìm kiếm và kiểm soát vùng nguyên liệu của doanh nghiệp cao |
| Hệ quả trực tiếp | Thu nhập nông dân thấp, thiếu vốn và động lực cải tiến kỹ thuật; nhiều nông sản không đạt chuẩn chế biến/xuất khẩu | Giá trị gia tăng nông sản thấp; hạn chế khả năng mở rộng sản xuất an toàn |
| Hệ quả gián tiếp | Góp phần làm giảm sức cạnh tranh của nông sản Việt; nông nghiệp chậm chuyển đổi bền vững | Khoảng trống cần giải quyết đồng bộ bằng chuyển đổi số ở cấp hộ và HTX |

## 4.3. Phân tích mục tiêu – Cây mục tiêu

Cây mục tiêu được xây dựng bằng cách chuyển các vấn đề tiêu cực thành các trạng thái tích cực mong muốn (nguyên nhân thành giải pháp/kết quả, vấn đề chính thành mục đích, hệ quả thành tác động). Để nhất quán với bài toán chuyển đổi số nông nghiệp, Cây mục tiêu bên dưới cụ thể hóa các kết quả đầu ra theo hướng ứng dụng công nghệ số (lộ trình số hóa, trợ lý AI, nhật ký điện tử, truy xuất QR) trước khi thực hiện bước chấm điểm, lựa chọn kiến trúc giải pháp tối ưu ở Mục 4.4.

![image3](assets/image3.png)

Hình 2. Cây mục tiêu của dự án

### Diễn giải cây mục tiêu

| Cấp độ | Nội dung | Hoạt động / kết quả liên quan |
| --- | --- | --- |
| Mục đích dự án | Sản xuất có hướng dẫn chuẩn, chất lượng nông sản đồng đều và được kiểm chứng; nông dân kết nối trực tiếp với chuyên gia và doanh nghiệp | Mục tiêu trung tâm tích hợp đồng bộ ba trụ cột giải pháp của nền tảng AgriMentor |
| Kết quả trực tiếp 1 (Tri thức & chuẩn) | Nông dân tiếp cận và áp dụng lộ trình canh tác chuẩn quốc tế qua trợ lý AI | Số hóa lộ trình canh tác chuẩn (GAP) bằng tiếng Việt do chuyên gia thẩm định; phát triển trợ lý AI RAG, nhật ký điện tử kiểm soát PHI và tập huấn người dùng |
| Kết quả trực tiếp 2 (Chuyên gia) | Nông dân được chuyên gia thật hỗ trợ kịp thời qua nền tảng web | Xây dựng mạng lưới chuyên gia (viện, trường, khuyến nông, doanh nghiệp); phát triển kênh hỏi đáp, đặt lịch tư vấn trực tuyến và chuyển tiếp từ AI sang chuyên gia |
| Kết quả trực tiếp 3 (Kết nối & kiểm chứng) | Nông dân – doanh nghiệp – đơn vị kiểm định được kết nối; chất lượng được ghi nhận, sơ kiểm | Xây dựng cổng doanh nghiệp (đăng nhu cầu, tiêu chuẩn, ghép nối cung – cầu); lập hồ sơ vùng trồng, checklist sơ kiểm 14 tiêu chí, tem QR chống giả PIN 6 số và hợp tác đơn vị kiểm định Mức 2 |
| Kết quả gần | Giá bán ổn định, cao hơn nhờ chất lượng được kiểm chứng; nông sản đáp ứng yêu cầu doanh nghiệp và xuất khẩu; doanh nghiệp có vùng nguyên liệu ổn định | Giảm phụ thuộc thương lái; giảm chi phí tìm kiếm và kiểm soát vùng nguyên liệu cho doanh nghiệp thu mua |
| Tác động trực tiếp | Thu nhập của nông dân tăng, ổn định, có động lực đầu tư cải tiến kỹ thuật; nông sản đáp ứng chuẩn chế biến, xuất khẩu với giá trị gia tăng cao hơn | Tạo động lực tái đầu tư sản xuất an toàn ở cấp hộ nhỏ và HTX; mở rộng nguồn cung đạt chuẩn |
| Tác động dài hạn | Góp phần nâng cao giá trị, sức cạnh tranh của nông sản Việt; thúc đẩy nông nghiệp phát triển bền vững | Đóng góp vào quá trình chuyển đổi số nông nghiệp và nâng chuẩn an toàn thực phẩm quốc gia |

### Bảng chuyển đổi từ vấn đề sang mục tiêu

| Vấn đề (tiêu cực) | Mục tiêu / kết quả (tích cực) | Hoạt động chính |
| --- | --- | --- |
| Nông dân thiếu tiếp cận quy trình canh tác chuẩn và kiểm soát vật tư/PHI | Nông dân tiếp cận và áp dụng lộ trình canh tác chuẩn quốc tế, kiểm soát chặt vật tư cấm và ngày cách ly PHI | Số hóa lộ trình; phát triển trợ lý AI RAG, nhật ký canh tác điện tử (khóa thu hoạch thiếu PHI); tập huấn người dùng |
| Khó tiếp cận chuyên gia hỗ trợ kịp thời tại thực địa | Nông dân được chuyên gia thật hỗ trợ kịp thời qua nền tảng số | Xây dựng mạng lưới chuyên gia; phát triển kênh hỏi đáp kèm ảnh, đặt lịch video trực tuyến, chuyển tiếp AI → chuyên gia |
| Thiếu kết nối và dữ liệu chứng minh chất lượng, truy xuất nguồn gốc | Nông dân – doanh nghiệp – đơn vị kiểm định được kết nối; chất lượng được ghi nhận, sơ kiểm và xác thực | Cổng doanh nghiệp; hồ sơ vùng trồng; checklist sơ kiểm 14 tiêu chí; hợp tác đơn vị kiểm định Mức 2; QR chống giả PIN 6 số |
| Vấn đề chính: sản xuất manh mún, chất lượng không đồng đều, chưa kiểm chứng | Mục đích: sản xuất có hướng dẫn chuẩn, chất lượng đồng đều và được kiểm chứng; kết nối trực tiếp với chuyên gia và doanh nghiệp | Toàn bộ các hoạt động trên |
| Ảnh hưởng gần & hệ quả: giá thấp, thu nhập thấp, sức cạnh tranh thấp | Kết quả gần & mục tiêu tổng quát: giá bán ổn định, thu nhập tăng, nâng cao giá trị và sức cạnh tranh nông sản bền vững | Đạt được qua thí điểm và mở rộng sau dự án |

## 4.4. Phân tích chiến lược

Nhóm cân nhắc bốn phương án để đạt mục đích dự án và chấm điểm theo các tiêu chí có trọng số (thang 1–5, 5 là tốt nhất).

| Phương án | Tác động đến vấn đề cốt lõi (30%) | Tính khả thi (nguồn lực, kỹ thuật) (20%) | Khả năng mở rộng và chi phí (20%) | Mức độ chấp nhận của người dùng (15%) | Tính bền vững (15%) | Điểm có trọng số |
| --- | --- | --- | --- | --- | --- | --- |
| A. Mở rộng khuyến nông, tập huấn trực tiếp | 3 | 4 | 1 | 4 | 2 | 2,80 |
| B. Chỉ làm chatbot AI tư vấn | 2 | 5 | 4 | 3 | 2 | 3,15 |
| C. Nền tảng web tích hợp AI + chuyên gia thật + kết nối doanh nghiệp, kiểm định (lựa chọn) | 5 | 3 | 4 | 4 | 4 | 4,10 |
| D. Chỉ làm sàn giao dịch nông sản | 2 | 3 | 3 | 3 | 3 | 2,70 |

Kết luận: chọn phương án C. Đây là phương án duy nhất tác động cùng lúc lên cả ba nguyên nhân gốc (tri thức, chuyên gia, kết nối và kiểm chứng). Phương án A có tác động nhưng khó mở rộng; phương án B dễ làm nhưng thiếu trách nhiệm chuyên môn và không giải quyết khâu thị trường; phương án D không xử lý nguyên nhân chất lượng. Các điểm số mang tính đánh giá của nhóm, cần thảo luận lại với giảng viên và đối tác.

# 5. MÔ TẢ GIẢI PHÁP

## 5.1. Tổng quan và luồng hoạt động

Nền tảng được thiết kế quanh hành trình của người nông dân: từ đặt câu hỏi, nhận lộ trình, nhờ chuyên gia khi cần, tới tạo hồ sơ chất lượng và kết nối thị trường.

![image4](assets/image4.png)

Hình 3. Luồng hoạt động tổng quát của nền tảng

## 5.2. Các nhóm người dùng

| Nhóm | Quyền và nhu cầu chính |
| --- | --- |
| Nông dân / HTX | Hỏi AI, xem lộ trình, ghi nhật ký, gửi câu hỏi cho chuyên gia, xem điểm tuân thủ, nhận đề nghị từ doanh nghiệp |
| Chuyên gia | Nhận câu hỏi theo lĩnh vực, trả lời, duyệt nội dung tri thức, đánh giá và hiệu chỉnh trợ lý AI |
| Doanh nghiệp | Đăng nhu cầu và tiêu chuẩn, xem vùng trồng phù hợp (theo quyền nông dân cho phép), gửi đề nghị hợp tác |
| Kiểm định viên / đối tác kiểm định | Xem hồ sơ và nhật ký được chia sẻ, ghi nhận kết quả xác minh hiện trường, kết quả xét nghiệm |
| Quản trị viên | Quản lý tài khoản, kho tri thức, phiên bản tiêu chuẩn, báo cáo, nhật ký an toàn |

Trên giao diện thực tế của bản MVP v1.2.0, hệ thống tách thành **03 cổng đăng nhập độc lập** và **01 trang công khai**:
- **Cổng Nông dân / HTX**: Dành cho người canh tác; hỗ trợ cô lập dữ liệu đa hộ (`multi-tenant` theo `user_id`) với hồ sơ vùng trồng, nhật ký và sơ kiểm riêng cho từng tài khoản.
- **Cổng Doanh nghiệp thu mua**: Dành cho đơn vị thu mua; khi đăng ký tài khoản bắt buộc khai báo **Tên doanh nghiệp và Mã số thuế (10–13 chữ số)** để xác minh pháp nhân.
- **Cổng Chuyên gia & Quản trị viên**: Tách làm hai góc nhìn phân quyền rõ ràng — *Góc nhìn Chuyên gia nông học (M4 & M6)* chỉ xử lý hàng đợi câu hỏi, lịch hẹn và đề xuất ghép nối B2B; *Khu vực Quản trị viên (M7)* yêu cầu xác thực 2 lớp (passcode kiểm tra phía server) mới mở được bảng KPI, duyệt kiểm định Mức 2, Nhật ký an toàn AI, quản lý tài khoản và Kho tri thức RAG. Người đăng ký vai trò Chuyên gia không tự cấp mật khẩu trực tiếp mà phải gửi **hồ sơ thẩm định chuyên môn** (đơn vị công tác, lĩnh vực, chứng chỉ) về Ban điều phối xét duyệt.
- **Trang Truy xuất nguồn gốc QR công khai (`/#/trace/:batchCode`)**: Cho phép người tiêu dùng và doanh nghiệp tra cứu lịch sử lô hàng và xác thực tem chống giả 6 số PIN mà không cần đăng nhập.

## 5.3. Các chức năng chính

| Mã | Module | Mô tả thực tế trên MVP v1.2.0 | Người dùng | Ưu tiên |
| --- | --- | --- | --- | --- |
| M1 | Trợ lý AI “chuyên gia số” | Gồm 2 điểm chạm: **Bong bóng chat nhanh** (chế độ Cơ bản miễn phí giới hạn 5 lượt/ngày cho khách/gói Cơ bản, chỉ văn bản, dẫn tới chuyên gia) và **Trợ lý chuyên sâu trong cổng** (Gemini API + RAG trên kho **16 mục tri thức** + fallback cục bộ). Hỗ trợ gắn ngữ cảnh vùng trồng (cây trồng, ngày tuổi, vùng sinh thái, địa thế đất, mức vốn vụ, ngày PHI), nhập giọng nói tiếng Việt (`vi-VN`), phân tích ảnh lá bệnh (gói Pro) và 2 hàng rào an toàn | Nông dân, Khách | Cao |
| M2 | Thư viện lộ trình, hồ sơ vùng trồng & Trung tâm thông báo | Thư viện lộ trình cho **09 nhóm cây trồng chủ lực** (Lúa, Cà phê, Sầu riêng, Thanh long, Hồ tiêu, Điều, Cao su, Chè, Khoai lang) theo **07 khung tiêu chuẩn** (`VietGAP TCVN 11892-1:2026`, `ASEAN GAP`, `GLOBALG.A.P.`, `Hữu cơ VN TCVN 11041-2:2017`, `USDA/EU Organic`, `HACCP/ISO 22000`, `Fairtrade/Rainforest Alliance`). Quản lý nhiều hồ sơ thửa/vùng trồng kèm `MSVT/PUC` và **Trung tâm Thông báo – Lịch thời gian thực** đếm ngược giai đoạn sinh trưởng | Nông dân, chuyên gia | Cao |
| M3 | Nhật ký canh tác điện tử | Biểu mẫu ghi chép giống, phân bón, thuốc BVTV, tưới tiêu, thu hoạch với trường đặc thù theo cây (lượng giống lúa `< 70 kg/ha`, tưới ngập khô xen kẽ AWD, mã lô thu hoạch, ngày xiết nước/xả nhụy); lưu **lịch sử chỉnh sửa (`edit_history`)**; tự động tính số ngày từ lần phun cuối; **khóa ghi thu hoạch nếu chưa đủ PHI**; cảnh báo vật tư cấm; xuất CSV | Nông dân | Cao |
| M4 | Kết nối chuyên gia thật & Cầu nối B2B | Chuyển câu hỏi kèm ngữ cảnh & ảnh từ AI sang chuyên gia theo **07 lĩnh vực chuyên môn** (bổ sung *Truy xuất & MSVT/PUC*, *Kết nối B2B*); SLA 24h; đánh giá 1–5 sao; đặt lịch hẹn tự sinh STT chờ và **phòng Video Jitsi Meet**; tính năng **Cầu nối Chuyên gia – Doanh nghiệp** ghép vùng đạt chuẩn với nhu cầu thu mua | Nông dân, chuyên gia, doanh nghiệp | Cao |
| M5 | Hồ sơ và sơ kiểm chất lượng (14 tiêu chí) | Bộ **14 tiêu chí Sơ kiểm Mức 1** theo `TCVN 11892-1:2026` (**5 tiêu chí điểm liệt = 60%** + **9 tiêu chí thực hành = 40%**); tự động khóa (`autoLocked`) tiêu chí PHI & nhật ký dựa trên dữ liệu `farming_logs`; đính kèm **ảnh minh chứng từng tiêu chí**; kiểm tra **4 điều kiện khóa QR phía server**; bắt buộc hoàn tất M1 mới được gửi **tờ khai Kiểm định đối tác Mức 2** tới 3 đơn vị kiểm nghiệm độc lập | Nông dân, kiểm định viên, quản trị viên | Cao |
| M6 | Cổng doanh nghiệp và truy xuất QR chống giả | Cổng Doanh nghiệp 4 tab (*Đề xuất từ Chuyên gia*, *Tìm & Lọc vùng trồng* kèm modal chi tiết hồ sơ sơ kiểm & cam kết thanh toán khi đạt Mức 2, *Đề nghị hợp tác 2 chiều* gửi/hủy/chấp nhận/từ chối, *Nhu cầu thu mua*). Sinh **mã QR động + mã ẩn 6 số PIN**; trang công khai `/#/trace/:batchCode` cảnh báo **nghi ngờ hàng giả** khi sai PIN và **cảnh báo quét bất thường** khi vượt ngưỡng `> 5` lượt | Doanh nghiệp, nông dân, người tiêu dùng | Cao |
| M7 | Quản trị 2FA, báo cáo, an toàn nội dung | Xác thực 2 lớp bằng passcode kiểm tra phía server; 5 bảng điều hành: **KPI thời gian thực**, **Duyệt phiếu Kiểm định Mức 2**, **Nhật ký an toàn AI** (nút *Ẩn & Chuyển chuyên gia* tự sinh ticket M4 thật), **Quản lý tài khoản người dùng** và **Kho tri thức RAG (16 mục)** cho phép bổ sung tài liệu chuẩn mới ngay trên giao diện | Quản trị viên, ban dự án | Cao |

## 5.4. Cách xây dựng lộ trình trồng trọt chuẩn quốc tế

Lộ trình không do AI tự soạn mà được biên soạn từ các tiêu chuẩn chính thức và chuyên gia thẩm định, sau đó mới số hóa thành kho tri thức cho trợ lý AI.

Nguồn chuẩn: VietGAP (`TCVN 11892-1:2026` kế thừa `TCVN 11892-1:2017` về trồng trọt), ASEAN GAP, GLOBALG.A.P. (IFA – Fruit and Vegetables), Hữu cơ Việt Nam (`TCVN 11041-2:2017`), USDA/EU Organic, HACCP/ISO 22000, Fairtrade/Rainforest Alliance; quy chuẩn kỹ thuật quốc gia về chất lượng đất và nước (`QCVN 03:2023/BTNMT`, `QCVN 08:2023/BTNMT` cùng `QCVN 03-MT:2015/BTNMT`, `QCVN 08-MT:2015/BTNMT`); quy định quản lý MSVT/PHC (`Nghị định 38/2026/NĐ-CP`), truy xuất nguồn gốc (`TCVN 12850:2019`, `Nghị định 372/2026/NĐ-CP`); danh mục thuốc BVTV được phép tại Việt Nam và ngưỡng dư lượng tối đa (MRL) của thị trường đích.

Cấu trúc một lộ trình: (1) chọn đất, giống; (2) chuẩn bị đất; (3) gieo trồng; (4) bón phân; (5) tưới và quản lý nước; (6) quản lý dịch hại tổng hợp (IPM); (7) thu hoạch; (8) sau thu hoạch và bảo quản; (9) ghi chép, truy xuất.

Cách thức số hóa dữ liệu cho AI: Thay vì lưu trữ văn bản thô khiến trợ lý AI chỉ trả lời một chiều, mỗi lộ trình được bóc tách thành các thẻ dữ liệu có cấu trúc (JSON) gắn nhãn theo loại cây trồng, khoảng ngày tuổi sau gieo trồng, tiêu chuẩn áp dụng, vật tư được phép và nội dung nhắc việc. Trên phần mềm MVP v1.2.0, hệ thống đã số hóa **09 nhóm cây trồng chủ lực** (Cây lúa, Cây cà phê, Cây sầu riêng, Cây thanh long, Cây hồ tiêu, Cây điều, Cây cao su, Cây chè, Cây khoai lang) cùng **16 mục tri thức chuẩn hóa** trong `knowledgeBase.json` phục vụ RAG (bao gồm đầy đủ lộ trình rau ăn lá, cà chua/dưa chuột và cây ăn quả cho thí điểm 6 tháng). Bảng dưới đây minh họa cấu trúc lộ trình chuẩn hóa mẫu cho cây cà chua theo VietGAP được nạp vào hệ thống:

| Giai đoạn (ngày tuổi) | Yêu cầu kỹ thuật theo TCVN 11892-1:2017 | Vật tư được phép và thao tác chính | Quy tắc kiểm soát và nhắc lịch tự động |
| --- | --- | --- | --- |
| Giai đoạn 1: Chuẩn bị đất và xuống giống (0–7 ngày) | Đất trồng đạt QCVN 03-MT:2015/BTNMT, cách xa nguồn ô nhiễm; giống có nguồn gốc, hóa đơn rõ ràng (Mục 4.2) | Cày ải phơi đất 7–10 ngày, bón lót vôi bột và phân hữu cơ hoai mục ủ vi sinh Trichoderma; lên luống cao 25–30 cm | Hệ thống nhắc chụp lưu hóa đơn giống và ghi nhận lượng phân bón lót; cảnh báo cấm dùng phân chuồng tươi |
| Giai đoạn 2: Phát triển thân lá và làm giàn (8–30 ngày) | Nước tưới đạt QCVN 08-MT:2015/BTNMT, không dùng nước thải chưa xử lý (Mục 4.4) | Cắm cọc làm giàn chữ A khi cây cao 25–30 cm; tỉa nhánh phụ dưới chùm hoa thứ nhất; bón thúc đợt 1 bằng NPK trong danh mục | Nhắc lịch làm giàn, tỉa nhánh ở tuần thứ 2–3 để ruộng thông thoáng, hạn chế nấm bệnh sương mai |
| Giai đoạn 3: Ra hoa, đậu quả và nuôi quả (31–65 ngày) | Áp dụng quản lý dịch hại tổng hợp (IPM), chỉ dùng thuốc trong Danh mục được phép tại Việt Nam (Mục 4.6) | Treo bẫy dính vàng trừ bọ phấn trắng; bổ sung Canxi – Bo; ưu tiên chế phẩm sinh học (Abamectin, Matrine, Bt) | Tự động kiểm tra tên thuốc nhập vào nhật ký; cảnh báo thời gian cách ly (PHI) từ 5–14 ngày tùy hoạt chất |
| Giai đoạn 4: Thu hoạch và sơ chế (66–95 ngày) | Bắt buộc đảm bảo đủ thời gian cách ly (PHI) trước khi hái (Mục 4.6.5); dụng cụ thu hái sạch, không để quả chạm đất trần | Thu hái vào sáng sớm hoặc chiều mát; phân loại, đóng thùng và gắn mã QR truy xuất theo lô thu hoạch | Hệ thống tự động trừ ngày phun thuốc cuối cùng; nếu đủ ngày cách ly và điểm sơ kiểm đạt ≥ 80% mới mở khóa xuất mã QR đạt chuẩn |

Điều chỉnh theo bối cảnh: địa phương, mùa vụ, giai đoạn sinh trưởng, tiêu chuẩn thị trường mục tiêu (nội địa, doanh nghiệp, xuất khẩu).  
Kiểm soát phiên bản: mỗi lộ trình có người thẩm định, ngày hiệu lực; rà soát khi tiêu chuẩn hoặc quy định thay đổi (tối thiểu mỗi quý).

## 5.5. Nguyên tắc an toàn đối với trợ lý AI

| Nguyên tắc | Cách thực hiện trên hệ thống |
| --- | --- |
| Chỉ trả lời dựa trên nguồn đã duyệt | Dùng kỹ thuật truy xuất tri thức (RAG) trên kho `knowledgeBase.json` (**16 tài liệu** đã thẩm định); trả lời kèm thẻ nguồn trích dẫn; làm sạch ký tự định dạng để dễ đọc trên điện thoại |
| Hàng rào chặn hoạt chất cấm & ngoài phạm vi | Bộ lọc cứng trước khi gọi LLM: chặn ngay các hoạt chất cấm/rủi ro (`Chlorpyrifos`, `Carbofuran`, `Paraquat`, `Glyphosate`, `Fipronil`, phân chuồng tươi…) và từ chối lịch sự mọi yêu cầu ngoài lĩnh vực nông học |
| Gắn ngữ cảnh vùng trồng để tương tác hai chiều | Tự động kết nối dữ liệu từ hồ sơ vùng trồng (loại cây, ngày xuống giống, vùng, địa thế đất, mức vốn vụ) và ngày PHI từ nhật ký gần nhất vào ngữ cảnh hội thoại để AI nhắc việc và hỏi ngược lại triệu chứng |
| Biết khi nào nên nhường cho chuyên gia | Độ tin cậy thấp hoặc chủ đề thuốc/bệnh nặng tự động gắn cờ ghi vào **Nhật ký an toàn AI** (`ai_conversations`) để Quản trị viên ẩn & chuyển chuyên gia; nông dân có thể bấm “Hỏi Chuyên gia thật” bất kỳ lúc nào |
| Minh bạch giới hạn trách nhiệm | Luôn hiển thị cố định dòng cảnh báo dưới khung chat rằng đây là trợ lý AI tham khảo, không phải chuyên gia người thật và không thay thế chứng nhận chính thức |

## 5.6. Kết nối chuyên gia thật

- Nông dân gửi câu hỏi kèm ảnh lá bệnh/ngữ cảnh vườn trồng. AI trả lời trước; nếu cần hoặc nông dân yêu cầu, câu hỏi được chuyển thành ticket cho chuyên gia theo **07 lĩnh vực** (Trồng trọt, Bảo vệ thực vật, Đất – Phân bón, Sau thu hoạch, Tiêu chuẩn chất lượng, Truy xuất nguồn gốc & MSVT/PUC, Kết nối thu mua & B2B).

- Cam kết dịch vụ (SLA) đề xuất: phản hồi ban đầu trong vòng 24 giờ; khẩn cấp (dịch bệnh lan nhanh) ưu tiên trong ngày.

- Nông dân đặt lịch hẹn trực tuyến (tự sinh STT chờ và phòng **Video Jitsi Meet** khi chuyên gia xác nhận lịch), đánh giá 1–5 sao sau tư vấn; ngoài ra chuyên gia còn tham gia **Cầu nối B2B** đề xuất vùng trồng đạt chuẩn cho nhu cầu thu mua của doanh nghiệp.

## 5.7. Kết nối doanh nghiệp và kiểm chứng chất lượng

Nền tảng không tự cấp chứng nhận. Chất lượng được kiểm chứng theo ba mức, từ nhẹ đến nghiêm ngặt, giúp giảm chi phí cho hộ nhỏ:

| Mức | Nội dung | Do ai thực hiện |
| --- | --- | --- |
| Mức 1 – Sơ kiểm trên nền tảng | Hộ hoàn thành checklist **14 tiêu chí** và nhật ký canh tác; hệ thống đối chiếu dữ liệu thực và tính điểm tuân thủ | Nông dân, hệ thống tự động đối chiếu, chuyên gia rà soát |
| Mức 2 – Xác minh hiện trường | Hộ đạt Mức 1 (hoặc doanh nghiệp yêu cầu) gửi tờ khai tới 3 đơn vị kiểm định đối tác chọn mẫu, xét nghiệm dư lượng MRL, đất, nước | Đơn vị kiểm định/phòng thử nghiệm đối tác |
| Mức 3 – Chứng nhận / chấp thuận của doanh nghiệp | Chứng nhận VietGAP, GLOBALG.A.P. hoặc doanh nghiệp xác nhận đạt yêu cầu thu mua (kèm cam kết thanh toán khi đạt test Mức 2) | Tổ chức chứng nhận được công nhận; doanh nghiệp |

**Cơ chế tính Điểm tuân thủ ở Mức 1 (14 tiêu chí):** Hệ thống đối chiếu dữ liệu khai báo vùng trồng (`farms_plots`) và nhật ký canh tác (`farming_logs`) với bộ **14 tiêu chí** theo `TCVN 11892-1:2026`, chia thành **5 tiêu chí bắt buộc — điểm liệt** (chiếm **60%** tổng điểm, mỗi tiêu chí 12 điểm: đất trồng đạt chuẩn không ô nhiễm, nguồn nước tưới hợp chuẩn, không dùng phân chuồng tươi chưa ủ hoai, thuốc BVTV thuộc danh mục được phép, tuân thủ đủ thời gian cách ly PHI) và **9 tiêu chí thực hành** (chiếm **40%** tổng điểm: hóa đơn giống, ghi nhật ký theo tuần, thu gom vỏ bao bì thuốc, vệ sinh dụng cụ thu hoạch, vệ sinh cá nhân, kiểm soát nguồn gốc phân hữu cơ, IPM & hiệu chỉnh bình phun, tách biệt lô sau thu hoạch, phân lô gắn mã QR). Hai tiêu chí liên quan tới PHI và ghi chép nhật ký được hệ thống tự động khóa (`autoLocked`) tính trực tiếp từ bảng nhật ký thực địa; người trồng có thể tải ảnh minh chứng cho từng tiêu chí. Để mở khóa xuất mã QR lô hàng, máy chủ (`POST /api/batches`) kiểm tra lại **4 điều kiện an toàn**: đạt 5/5 tiêu chí bắt buộc, tổng điểm `≥ 80%`, đủ số ngày cách ly PHI, và không tồn tại nhật ký cảnh báo vật tư cấm.

**Quy trình đăng ký kiểm định Mức 2 và xuất mã QR chống giả 2 lớp:** Hộ nông dân bắt buộc phải hoàn tất Sơ kiểm Mức 1 mới được mở form đăng ký Kiểm định Mức 2 (chọn trong 3 đơn vị kiểm định đối tác độc lập, loại mẫu MRL/đất/nước, khối lượng mẫu, hình thức gửi mẫu) để Quản trị viên tiếp nhận, điều phối và cập nhật kết quả. Doanh nghiệp trên cổng B2B cũng có thể chủ động yêu cầu xác minh Mức 2 cho vùng trồng tiềm năng và cam kết thanh toán khi đạt chuẩn. Khi lô hàng đạt điều kiện và xuất QR, hệ thống sinh **mã QR động** gắn **mã ẩn 6 số PIN** dẫn tới trang truy xuất công khai `/#/trace/:batchCode`; người mua quét mã nhập PIN để xác thực hàng chính hãng — nếu sai PIN hệ thống báo *Cảnh báo nghi ngờ hàng giả*, nếu đúng PIN nhưng số lượt quét vượt ngưỡng (`> 5` lần) hệ thống bật *Cảnh báo quét bất thường*. Khuyến khích kiểm định theo nhóm hộ/HTX để chia sẻ chi phí.

## 5.8. Kiến trúc công nghệ đề xuất và hiện thực hóa

| Lớp | Thành phần đã hiện thực hóa (MVP v1.2.0) | Định hướng nâng cấp Production (sau thí điểm) |
| --- | --- | --- |
| Giao diện (Frontend) | React 18, Vite 6, Tailwind CSS v4, Framer Motion, Lucide Icons, `qrcode.react`; mobile-first (`Hành trình 4 việc hôm nay`), nhập giọng nói `vi-VN`, tải ảnh, lưu tạm ngoại tuyến `localStorage` | Đóng gói PWA (Service Worker) đồng bộ tự động khi có mạng 4G/Wi-Fi |
| Dịch vụ (Backend) | REST API thuần Node.js (`node:http`), băm mật khẩu `scrypt`, phiên đăng nhập ký HMAC token, phân quyền RBAC 3 vai trò, xác thực 2 lớp Admin (passcode kiểm tra phía server) | API gateway, rate limiting, xoay khóa bí mật & logging tập trung |
| Dữ liệu | SQLite (`node:sqlite` chế độ WAL) gồm **14 bảng dữ liệu quan hệ** (`users`, `farms_plots`, `farming_logs`, `ai_conversations`, `ai_usage`, `expert_tickets`, `expert_appointments`, `compliance_level2_requests`, `supply_batches_qr`, `farm_listings`, `enterprise_demands`, `enterprise_offers`, `expert_recommendations`, `contact_leads`) | Chuyển sang **PostgreSQL + `pgvector`**; đưa ảnh chụp lá/minh chứng từ base64 sang Object Storage (S3 / Cloudflare R2) |
| AI & RAG | Gemini API (`gemini-3-flash-preview` / fallback chuỗi model + bộ suy luận RAG cục bộ khi offline/thiếu key) kết hợp `knowledgeBase.json` (**16 tài liệu chuẩn**), 2 hàng rào an toàn, kiểm soát hạn mức gói (5 lượt/ngày với Cơ bản) | Tích hợp tìm kiếm vector `pgvector` và mô hình thị giác chuyên sâu phân loại bệnh hại |
| Giao tiếp & Vận hành | Phòng Video trực tuyến **Jitsi Meet** tự sinh theo lịch hẹn; xuất báo cáo nhật ký CSV; kiểm thử tự động bằng `node:test` | Gửi thông báo qua Zalo OA / SMS; triển khai Cloud CI/CD, ẩn `secretPin` khỏi endpoint bootstrap công khai |

## 5.9. Kết quả hiện thực hóa và kiểm thử bản MVP v1.2.0

Nhóm đã hoàn thành xây dựng và kiểm thử toàn bộ 7 module `M1–M7` trong mã nguồn `agrimentor-web/` với các thông số đo thực tế sau:

| Hạng mục kiểm chứng | Phương pháp / Lệnh đo | Kết quả đo thực tế (01/12/2026) |
| --- | --- | --- |
| Biên dịch Frontend Production | `npm run build` (`vite v6.4.6`) | **PASS** trong **5,43 giây** (`2.021` modules; JS bundle `704,26 kB` / gzip `200,96 kB`; CSS `57,90 kB`) |
| Kiểm thử tự động Backend & Nghiệp vụ | `node --test server/verify.test.js` | **PASS 8/8 bài test** (`1.108,81 ms`, 0 lỗi) phủ 9 kịch bản: khóa QR khi rớt điểm liệt/thiếu PHI/vật tư cấm; xác thực PIN 6 số & cảnh báo quét > 5 lần; hàng rào AI & chuyển tiếp Jitsi; cầu nối 2 chiều M6; bảo vệ 2FA M7; cô lập dữ liệu đa hộ; hạn mức gói 5 lượt/ngày & nâng cấp gói |
| Cơ sở dữ liệu & Kho tri thức | Kiểm tra schema `server/db.js` & `knowledgeBase.json` | **14 bảng SQLite (WAL)** và **16 tài liệu chuẩn hóa** không lỗi mã hóa |
| Dữ liệu trải nghiệm sẵn sàng Demo | `npm run reset-db` | Sẵn sàng 3 tài khoản 1 chạm (`nongdan`, `doanhnghiep`, `chuyengia` + 2FA M7) và 3 lô QR mẫu (`AM-TOM-2026-089`, `AM-LEAF-2026-042`, `AM-FRUIT-2026-015`) |

*Giới hạn kỹ thuật ghi nhận ở bản MVP:* để thuận tiện trình diễn tức thì, dữ liệu ảnh minh chứng đang lưu dạng base64 trong SQLite và nút "Cào tem thử" hiển thị công khai trên trang truy xuất mô phỏng lớp phủ cào vật lý; cả hai điểm này đã có phương án tách lưu trữ Object Storage và ẩn `secretPin` hoàn toàn tại backend khi chuyển sang môi trường vận hành thật.

# 6. MA TRẬN KHUNG LOGIC

Ma trận khung logic tóm tắt cấu trúc dự án, chỉ tiêu đo lường, nguồn kiểm chứng và các giả thiết. Các chỉ tiêu định lượng dưới đây là phương án đề xuất của nhóm dựa trên các cơ sở thực tiễn: (1) chỉ tiêu ≥ 200/300 hộ sử dụng thường xuyên (~67%) và ≥ 70% hộ hoạt động đạt ≥ 80% hạng mục checklist GAP cơ bản được xác định dựa trên định hướng phổ cập “GAP cơ bản” cho hộ nhỏ lẻ và tỷ lệ duy trì người dùng khi có cán bộ hiện trường đồng hành; (2) độ chính xác của trợ lý AI ≥ 85% trên bộ 300 câu hỏi kiểm thử và thời gian phản hồi ≤ 10 giây dựa trên ngưỡng kỹ thuật khả thi của kiến trúc RAG khi tra cứu trên kho tài liệu hẹp đã chuẩn hóa; (3) mục tiêu thu nhập từ cây trồng thí điểm tăng ≥ 15% và ≥ 30% hộ có thỏa thuận tiêu thụ dựa trên mức chênh lệch giá bán thực tế giữa nông sản có hồ sơ truy xuất, kiểm chứng chất lượng so với nông sản bán trôi nổi qua thương lái. Các chỉ tiêu này có thể điều chỉnh sau khảo sát địa bàn.

| Cấp độ | Tóm tắt kế hoạch | Chỉ tiêu đo lường (có thể xác minh khách quan) | Nguồn kiểm chứng | Giả thiết / điều kiện bên ngoài |
| --- | --- | --- | --- | --- |
| MỤC TIÊU TỔNG QUÁT (đóng góp vào…) | Góp phần nâng cao chất lượng đồng đều, giá trị gia tăng và khả năng tiếp cận thị trường (doanh nghiệp, xuất khẩu) của nông sản Việt Nam, qua đó cải thiện thu nhập hộ sản xuất nhỏ | Sau khi dự án kết thúc, theo dõi nhóm hộ thí điểm:   - Thu nhập từ cây trồng thí điểm tăng ≥ 15% so với trước dự án   - ≥ 30% hộ có hợp đồng/thỏa thuận tiêu thụ ổn định với doanh nghiệp | Khảo sát đầu kỳ – cuối kỳ   Sổ bán hàng, hợp đồng, xác nhận của doanh nghiệp | Chính sách khuyến khích chuyển đổi số và GAP tiếp tục   Thị trường nông sản không biến động bất thường |
| MỤC ĐÍCH 1 (vươn tới…) | Nông dân tiếp cận và áp dụng được quy trình canh tác chuẩn quốc tế trong sản xuất nhờ nền tảng | - ≥ 200 hộ dùng nền tảng thường xuyên (≥ 2 lần/tháng) trong giai đoạn thí điểm   - ≥ 70% hộ hoạt động đạt ≥ 80% hạng mục checklist GAP cơ bản sau khi áp dụng lộ trình   - Mức hài lòng ≥ 4/5 | Nhật ký hệ thống (log)   Kết quả checklist sơ kiểm   Khảo sát người dùng | Nông dân có điện thoại thông minh và internet   Nông dân sẵn sàng thay đổi tập quán canh tác |
| Kết quả đầu ra 1.1 | Kho tri thức và lộ trình canh tác chuẩn (số hóa) cho 3 nhóm cây trồng | ≥ 3 cây trồng; mỗi cây theo ≥ 2 tiêu chuẩn; mỗi lộ trình được ≥ 2 chuyên gia thẩm định | Tài liệu lộ trình; biên bản thẩm định | Chuyên gia dành đủ thời gian thẩm định; tiêu chuẩn không thay đổi lớn trong kỳ |
| Kết quả đầu ra 1.2 | Trợ lý AI tiếng Việt, có trích nguồn và quy tắc an toàn | Độ chính xác ≥ 85% trên bộ 300 câu hỏi do chuyên gia chấm; 100% câu trả lời có nguồn; thời gian phản hồi ≤ 10 giây | Báo cáo kiểm thử; nhật ký chấm của chuyên gia | Dịch vụ AI API ổn định, chi phí ở mức hợp lý |
| Kết quả đầu ra 1.3 | Nhật ký canh tác điện tử và nhắc lịch mùa vụ | ≥ 200 hộ tạo nhật ký; ≥ 60% hộ ghi chép đủ theo mùa vụ | Cơ sở dữ liệu hệ thống | Nông dân sẵn sàng ghi chép; có hỗ trợ hiện trường |
| Hoạt động 1 | 1.1 Khảo sát nhu cầu, hiện trạng   1.2 Biên soạn, thẩm định lộ trình   1.3 Thiết kế, phát triển web   1.4 Xây dựng, huấn luyện, kiểm thử trợ lý AI   1.5 Tập huấn, hỗ trợ người dùng | Đầu vào: nhóm kỹ thuật, nông học, chuyên gia thẩm định, hạ tầng cloud và AI API, kinh phí khảo sát, tập huấn | Báo cáo hoạt động định kỳ | Tiến độ phát triển đúng kế hoạch; địa phương phối hợp tổ chức tập huấn |
| MỤC ĐÍCH 2 (vươn tới…) | Nông dân được chuyên gia thật hỗ trợ kịp thời để giải quyết vấn đề kỹ thuật | - ≥ 80% câu hỏi chuyển chuyên gia được trả lời trong 24 giờ   - ≥ 85% phiên tư vấn được đánh giá hữu ích (≥ 4/5)   - ≥ 300 phiên tư vấn trong giai đoạn thí điểm | Nhật ký hỏi đáp   Khảo sát đánh giá sau tư vấn | Chuyên gia duy trì cam kết   Nông dân có nhu cầu tư vấn thực tế |
| Kết quả đầu ra 2.1 | Mạng lưới chuyên gia cộng tác | ≥ 20 chuyên gia ở ≥ 5 lĩnh vực đã ký cam kết | Bản cam kết, danh sách chuyên gia | Các đơn vị chủ quản cho phép chuyên gia tham gia |
| Kết quả đầu ra 2.2 | Module hỏi đáp, đặt lịch, trao đổi trực tuyến và cơ chế chuyển tiếp từ AI sang chuyên gia | Module hoạt động ổn định; ≥ 95% thời gian hoạt động (uptime) | Báo cáo giám sát hệ thống | Hạ tầng mạng đủ tốt ở vùng thí điểm |
| Kết quả đầu ra 2.3 | Quy trình và cam kết dịch vụ (SLA) tư vấn | Quy trình được ban hành; 100% chuyên gia được hướng dẫn sử dụng | Văn bản quy trình; biên bản tập huấn | — |
| Hoạt động 2 | 2.1 Tuyển chọn, ký cam kết chuyên gia   2.2 Phát triển module tư vấn   2.3 Xây dựng quy trình, SLA, tập huấn chuyên gia   2.4 Vận hành tư vấn thí điểm, giám sát chất lượng | Đầu vào: điều phối viên chuyên gia, nhóm kỹ thuật, thù lao/ghi nhận chuyên gia | Báo cáo hoạt động định kỳ | Kinh phí thù lao/ghi nhận chuyên gia được bố trí |
| MỤC ĐÍCH 3 (vươn tới…) | Nông dân kết nối được với doanh nghiệp và đơn vị kiểm định; chất lượng được ghi nhận, sơ kiểm và kiểm chứng | - ≥ 10 doanh nghiệp đăng ký sử dụng   - ≥ 100 hộ hoàn tất sơ kiểm Mức 1   - ≥ 5 thỏa thuận/hợp đồng thu mua   - ≥ 30 hộ được đơn vị kiểm định hoặc doanh nghiệp xác nhận đạt yêu cầu | Cơ sở dữ liệu hệ thống   Biên bản hợp tác, hợp đồng   Biên bản/kết quả kiểm định | Doanh nghiệp sẵn sàng cam kết thu mua   Đơn vị kiểm định hợp tác ở mức phí hỗ trợ |
| Kết quả đầu ra 3.1 | Hồ sơ hộ/vùng trồng, checklist tiêu chuẩn, điểm tuân thủ | ≥ 200 hồ sơ; checklist cho 3 cây trồng, ≥ 2 tiêu chuẩn | Cơ sở dữ liệu; tài liệu checklist | Nông dân đồng ý chia sẻ hồ sơ |
| Kết quả đầu ra 3.2 | Cổng doanh nghiệp: đăng nhu cầu, tìm vùng, đề nghị hợp tác | Cổng vận hành; ≥ 10 doanh nghiệp đăng ≥ 20 nhu cầu mua | Cơ sở dữ liệu; nhật ký hệ thống | Doanh nghiệp có nhu cầu thực sự tại địa bàn |
| Kết quả đầu ra 3.3 | Quy trình kiểm chứng 3 mức; hợp tác với đơn vị kiểm định | ≥ 2 tổ chức kiểm định/phòng thử nghiệm ký hợp tác; ≥ 100 mẫu xét nghiệm hỗ trợ thí điểm | Biên bản hợp tác; phiếu kết quả thử nghiệm | Có nguồn kinh phí hỗ trợ xét nghiệm trong giai đoạn thí điểm |
| Hoạt động 3 | 3.1 Khảo sát yêu cầu doanh nghiệp, kiểm định   3.2 Xây dựng checklist, điểm tuân thủ   3.3 Phát triển hồ sơ, cổng doanh nghiệp   3.4 Tổ chức kiểm định thí điểm, hội thảo kết nối   3.5 Hỗ trợ ký kết thu mua, truy xuất cơ bản | Đầu vào: chuyên viên kết nối doanh nghiệp, nhóm kỹ thuật, kinh phí xét nghiệm, hội thảo | Báo cáo hoạt động định kỳ | Doanh nghiệp và kiểm định tham gia đúng kế hoạch |

Dự toán kinh phí đề xuất cho các hoạt động (giai đoạn thí điểm 6 tháng)  
Để bảo đảm tính thống nhất giữa kế hoạch hoạt động, chỉ tiêu đầu ra tại Ma trận khung logic và nguồn lực đầu vào, bảng dưới đây trình bày phương án dự toán kinh phí đề xuất cho 6 tháng triển khai thí điểm:

| Mã hoạt động | Nội dung chi phí | Đơn vị tính | Số lượng | Đơn giá giả định (VNĐ) | Thành tiền (VNĐ) và cơ sở ước tính |
| --- | --- | --- | --- | --- | --- |
| 0.1 – 0.3 | Quản lý dự án, truyền thông, họp rà soát và đánh giá giữa kỳ, cuối kỳ | Tháng | 6 | 3.000.000 | 18.000.000 (chi phí điều phối chung, tài liệu truyền thông và tổ chức họp đánh giá) |
| 1.1 – 1.2 | Khảo sát 2 địa bàn; biên soạn và thù lao chuyên gia thẩm định 6 bộ lộ trình chuẩn | Bộ lộ trình | 6 | 4.000.000 | 24.000.000 (tương ứng 3 nhóm cây × 2 tiêu chuẩn, mỗi lộ trình ≥ 2 chuyên gia thẩm định theo Đầu ra 1.1) |
| 1.3 – 1.4 | Thuê hạ tầng máy chủ Cloud, cơ sở dữ liệu, dịch vụ AI API và thông báo SMS/Zalo | Tháng | 6 | 3.500.000 | 21.000.000 (máy chủ web/PostgreSQL ~1,5 triệu/tháng; AI API cho 300 hộ ~1,5 triệu/tháng; tin nhắn nhắc lịch ~0,5 triệu/tháng) |
| 1.3 – 1.4 | Phụ cấp hỗ trợ nhóm phát triển phần mềm, chuẩn hóa dữ liệu và vận hành kỹ thuật | Tháng | 6 | 12.000.000 | 72.000.000 (tính theo định mức hỗ trợ sinh viên/nhóm nghiên cứu thực hiện đề tài KHCN và phát triển MVP) |
| 1.5 | Tổ chức tập huấn và hỗ trợ hiện trường cho 300 hộ nông dân tại 2 địa bàn | Lớp | 6 | 3.500.000 | 21.000.000 (6 lớp tập huấn quy mô 50 hộ/lớp, in ấn cẩm nang hướng dẫn và xăng xe cán bộ hiện trường) |
| 2.1 – 2.4 | Thù lao hỗ trợ chuyên gia phản hồi tư vấn trực tuyến trong giai đoạn thí điểm | Phiên tư vấn | 300 | 100.000 | 30.000.000 (khớp với chỉ tiêu ≥ 300 phiên tư vấn tại Mục đích 2 trong Ma trận khung logic) |
| 3.1 – 3.4 | Kinh phí hỗ trợ xét nghiệm mẫu nông sản, đất, nước thí điểm (Mức 2) | Mẫu | 100 | 600.000 | 60.000.000 (khớp với chỉ tiêu ≥ 100 mẫu xét nghiệm hỗ trợ thí điểm tại Đầu ra 3.3) |
| 3.4 – 3.5 | Tổ chức 02 hội thảo kết nối doanh nghiệp và cấp phát mã QR truy xuất nguồn gốc | Gói | 1 | 14.000.000 | 14.000.000 (gồm 12 triệu cho 2 buổi hội thảo tại địa bàn và 2 triệu cho ~10.000 mã QR lô hàng, tham chiếu mức giá thị trường từ 23đ–200đ/mã của nền tảng VNCX) |
| Dự phòng | Chi phí dự phòng phát sinh (~10% tổng chi phí trực tiếp) | Gói | 1 | 25.000.000 | 25.000.000 (dự phòng biến động giá dịch vụ API hoặc xét nghiệm bổ sung) |
| Tổng cộng | Tổng kinh phí dự kiến cho giai đoạn thí điểm 6 tháng |  |  |  | 285.000.000 VNĐ (dự kiến huy động từ nguồn tài trợ KHCN/nhà trường ~50%, đồng tài trợ của doanh nghiệp thu mua – kiểm định ~30% và hỗ trợ cơ sở vật chất, tổ chức từ địa phương ~20%) |

# 7. QUY TRÌNH THỰC HIỆN CÁC HOẠT ĐỘNG

Các hoạt động được tổ chức theo ba kết quả đầu ra, cùng nhóm hoạt động quản lý và truyền thông xuyên suốt. Trình tự chung: khảo sát nhu cầu, hiện trạng → biên soạn, số hóa lộ trình và xây dựng mạng lưới chuyên gia, đối tác → phát triển nền tảng → thí điểm với nông dân, chuyên gia, doanh nghiệp → giám sát, đánh giá và kết thúc dự án. Bảng dưới đây nêu từng hoạt động, người phụ trách và sản phẩm đầu ra.

| Mã | Hoạt động | Phụ trách | Sản phẩm đầu ra |
| --- | --- | --- | --- |
| 0 | QUẢN LÝ VÀ TRUYỀN THÔNG (xuyên suốt) | Quản lý dự án |  |
| 0.1 | Thành lập ban dự án, ký thỏa thuận với đối tác, lập kế hoạch chi tiết | Quản lý dự án | Quyết định thành lập; kế hoạch chi tiết |
| 0.2 | Giám sát tiến độ, báo cáo định kỳ; truyền thông dự án | Quản lý dự án | Báo cáo định kỳ; ấn phẩm truyền thông |
| 0.3 | Đánh giá giữa kỳ và cuối kỳ; xây dựng mô hình bền vững; báo cáo kết thúc | Quản lý dự án | Báo cáo đánh giá; kế hoạch duy trì sau dự án |
| 1 | KẾT QUẢ 1: Tiếp cận và áp dụng canh tác chuẩn |  |  |
| 1.1 | Khảo sát nhu cầu, hiện trạng canh tác tại 2 địa bàn | Trưởng nhóm nông học | Báo cáo khảo sát |
| 1.2 | Biên soạn, số hóa và thẩm định lộ trình canh tác chuẩn | Trưởng nhóm nông học | Kho tri thức, lộ trình đã thẩm định |
| 1.3 | Thiết kế giao diện, phát triển web (tài khoản, thư viện lộ trình, nhật ký) | Trưởng nhóm kỹ thuật | Phiên bản MVP |
| 1.4 | Xây dựng, huấn luyện, kiểm thử an toàn trợ lý AI (RAG) | Chuyên viên AI/dữ liệu | Trợ lý AI; báo cáo kiểm thử |
| 1.5 | Tập huấn, hỗ trợ người dùng; thu thập phản hồi | Điều phối hiện trường | Lớp tập huấn; báo cáo phản hồi |
| 2 | KẾT QUẢ 2: Chuyên gia hỗ trợ kịp thời |  |  |
| 2.1 | Tuyển chọn, ký cam kết mạng lưới chuyên gia | Điều phối chuyên gia | ≥ 20 bản cam kết |
| 2.2 | Phát triển module hỏi đáp, đặt lịch, trao đổi trực tuyến, chuyển tiếp AI → chuyên gia | Trưởng nhóm kỹ thuật | Module tư vấn |
| 2.3 | Xây dựng quy trình, SLA; tập huấn chuyên gia sử dụng hệ thống | Điều phối chuyên gia | Quy trình, SLA |
| 2.4 | Vận hành tư vấn thí điểm, giám sát chất lượng tư vấn | Điều phối chuyên gia | Báo cáo vận hành tư vấn |
| 3 | KẾT QUẢ 3: Kết nối doanh nghiệp và kiểm chứng chất lượng |  |  |
| 3.1 | Khảo sát yêu cầu doanh nghiệp, đơn vị kiểm định; ký biên bản hợp tác | Chuyên viên kết nối | Biên bản hợp tác |
| 3.2 | Xây dựng checklist sơ kiểm và điểm tuân thủ theo tiêu chuẩn | Trưởng nhóm nông học | Bộ checklist |
| 3.3 | Phát triển hồ sơ vùng trồng, cổng doanh nghiệp, ghép nối cung – cầu | Trưởng nhóm kỹ thuật | Cổng doanh nghiệp |
| 3.4 | Tổ chức sơ kiểm/kiểm định thí điểm; hội thảo kết nối nông dân – doanh nghiệp | Chuyên viên kết nối | Kết quả kiểm định; hội thảo |
| 3.5 | Hỗ trợ ký thỏa thuận thu mua; truy xuất nguồn gốc cơ bản (QR) | Chuyên viên kết nối | Thỏa thuận thu mua; mã QR |

# 8. TỔ CHỨC THỰC HIỆN VÀ NHÂN LỰC

## 8.1. Cơ cấu và vai trò

| Vai trò | Số lượng | Trách nhiệm chính |
| --- | --- | --- |
| Quản lý dự án (Project Manager) | 1 | Lập kế hoạch, điều phối, giám sát tiến độ và rủi ro, làm việc với đối tác và nhà trường |
| Trưởng nhóm kỹ thuật | 1 | Kiến trúc hệ thống, phát triển backend, tích hợp, bảo mật |
| Lập trình viên full-stack | 2 | Phát triển frontend/backend, kiểm thử |
| Chuyên viên AI/dữ liệu | 1 | Xây dựng kho tri thức, RAG, đánh giá chất lượng trả lời, quy tắc an toàn |
| Thiết kế UI/UX | 1 | Thiết kế giao diện đơn giản cho nông dân; thử nghiệm với người dùng thật |
| Trưởng nhóm nông học | 1 | Biên soạn lộ trình, checklist, phối hợp chuyên gia thẩm định |
| Điều phối chuyên gia và hiện trường | 2 | Tuyển chọn, điều phối chuyên gia; tập huấn, hỗ trợ nông dân tại địa bàn |
| Chuyên viên kết nối doanh nghiệp, kiểm định | 1 | Làm việc với doanh nghiệp, đơn vị kiểm định; tổ chức hội thảo, thỏa thuận thu mua |

## 8.2. Cơ chế điều phối và ra quyết định

- Họp nhóm định kỳ, làm việc theo chu kỳ ngắn cho phần phát triển phần mềm.

- Báo cáo định kỳ gửi giảng viên/nhà tài trợ; họp rà soát định kỳ có đại diện doanh nghiệp, chuyên gia và địa phương.

- Hội đồng tư vấn (giảng viên hướng dẫn, đại diện doanh nghiệp, đại diện cơ quan khuyến nông) góp ý định hướng và nội dung chuyên môn.

# 9. GIÁM SÁT VÀ ĐÁNH GIÁ DỰ ÁN

## 9.1. Kế hoạch giám sát

| Nội dung giám sát | Công cụ / nguồn dữ liệu | Người chịu trách nhiệm |
| --- | --- | --- |
| Tiến độ hoạt động và sản phẩm đầu ra | Bảng công việc (kanban), báo cáo hoạt động | Quản lý dự án |
| Sử dụng nền tảng (người dùng hoạt động, câu hỏi, nhật ký) | Bảng điều khiển (dashboard) từ log hệ thống | Trưởng nhóm kỹ thuật |
| Chất lượng trả lời của AI và chuyên gia | Chấm mẫu của chuyên gia; đánh giá của nông dân | Chuyên viên AI, điều phối chuyên gia |
| Áp dụng canh tác chuẩn (điểm tuân thủ) | Checklist, nhật ký, kiểm tra hiện trường chọn mẫu | Trưởng nhóm nông học |
| Kết nối doanh nghiệp và kiểm định | Bảng theo dõi nhu cầu, thỏa thuận, kết quả kiểm định | Chuyên viên kết nối |
| Rủi ro và giả thiết | Sổ đăng ký rủi ro (Mục 10) | Quản lý dự án |

## 9.2. Kế hoạch đánh giá

Dự án đánh giá giữa kỳ (sau khi hoàn thành phiên bản MVP) và cuối kỳ, có thể mời đánh giá bên ngoài (giảng viên, chuyên gia độc lập). Kết quả đánh giá dùng để hiệu chỉnh kế hoạch và rút bài học. Cấu trúc đánh giá theo các nguyên tắc trong giáo trình:

| Tiêu chí | Câu hỏi đánh giá | Chỉ số / bằng chứng |
| --- | --- | --- |
| Sự liên quan | Dự án có đáp ứng ưu tiên của nông dân, doanh nghiệp và nhà tài trợ, có giải quyết đúng vấn đề manh mún, chất lượng không đồng đều? | Khảo sát nhu cầu; mức độ sử dụng; ý kiến doanh nghiệp |
| Hiệu quả (mức đạt mục tiêu) | Các mục đích 1–3 và logic dự án có đạt không? | Đối chiếu chỉ tiêu ma trận khung logic |
| Năng suất / hiệu suất | Các kết quả đầu ra tạo ra với chi phí, thời gian hợp lý? | Mức độ hoàn thành các hoạt động và sản phẩm so với kế hoạch |
| Tác động | Tác động tích cực, tiêu cực, dự kiến và ngoài dự kiến lên nông dân, doanh nghiệp, thương lái? | Thu nhập, giá bán, thỏa thuận thu mua; phản hồi của các bên |
| Tính bền vững | Lợi ích có tiếp tục sau khi dự án kết thúc không? | Doanh thu dịch vụ; số chuyên gia, doanh nghiệp duy trì; kế hoạch vận hành |
| Tính khả thi | Dự án có thực hiện được (thời gian, con người, nguồn lực, giả thiết, rủi ro)? | Mức độ hoàn thành kế hoạch; rủi ro đã xảy ra và xử lý |

## 9.3. Kiểm toán và bài học kinh nghiệm

- Kiểm toán/kiểm tra tài chính cuối kỳ về việc sử dụng và quản lý kinh phí (do đơn vị độc lập hoặc nhà trường thực hiện).

- Tổng hợp bài học kinh nghiệm về thiết kế, vận hành, mô hình kết nối để áp dụng cho giai đoạn nhân rộng và các dự án sau.

- Báo cáo kết thúc gồm kết quả theo ma trận khung logic, đánh giá theo 6 tiêu chí, tài chính, bài học và đề xuất.

# 10. QUẢN LÝ RỦI RO VÀ GIẢ ĐỊNH

## 10.1. Giả định (điều kiện cần cho thành công)

- Nông dân tại địa bàn có điện thoại thông minh và kết nối internet cơ bản, sẵn sàng thử nghiệm quy trình mới.

- Doanh nghiệp, đơn vị kiểm định và chuyên gia tham gia đúng cam kết hợp tác.

- Các dịch vụ bên ngoài (cloud, mô hình AI, video) hoạt động ổn định và chi phí ở mức hợp lý.

- Chính sách khuyến khích GAP, chuyển đổi số và truy xuất nguồn gốc tiếp tục được duy trì.

- Điều kiện thời tiết và dịch bệnh không gây gián đoạn nghiêm trọng toàn bộ vùng thí điểm.

## 10.2. Sổ đăng ký rủi ro

| STT | Rủi ro | Loại | Tác động bất lợi tiềm ẩn | Mức độ | Chiến lược quản lý | Trách nhiệm |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Trợ lý AI trả lời sai hoặc khuyến cáo không an toàn (ví dụ thuốc BVTV, liều lượng) | Kỹ thuật – an toàn | Thiệt hại mùa vụ, mất uy tín, có thể vi phạm quy định | Cao | RAG chỉ dùng nguồn đã duyệt; chặn liều lượng ngoài danh mục; trích nguồn; chuyển chuyên gia; chuyên gia rà soát định kỳ; ghi rõ giới hạn | Chuyên viên AI |
| 2 | Nông dân ít sử dụng do hạn chế kỹ năng số, ngại thay đổi | Xã hội | Thấp số người dùng, khó đạt chỉ tiêu | Cao | Giao diện đơn giản, nhập giọng nói và ảnh; cán bộ hiện trường; bắt đầu từ HTX/tổ hợp tác uy tín; tập huấn trực tiếp | Điều phối hiện trường |
| 3 | Chuyên gia thiếu thời gian, phản hồi chậm | Nhân lực | Vi phạm SLA, nông dân mất niềm tin | Trung bình | Mạng lưới ≥ 20 chuyên gia, phân ca; AI xử lý câu hỏi thường gặp; cơ chế thù lao, ghi nhận | Điều phối chuyên gia |
| 4 | Doanh nghiệp không cam kết thu mua | Thị trường | Nông dân thiếu động lực; không đạt chỉ tiêu Mục đích 3 | Cao | Ký biên bản hợp tác sớm; ưu tiên doanh nghiệp đã có nhu cầu vùng nguyên liệu; tiêu chí chất lượng minh bạch | Chuyên viên kết nối |
| 5 | Chi phí kiểm định, chứng nhận cao với hộ nhỏ | Tài chính | Nhiều hộ không đạt Mức 2, 3 | Trung bình | Kiểm định theo nhóm; hỗ trợ xét nghiệm giai đoạn thí điểm; sơ kiểm Mức 1 để loại sớm hộ chưa đạt | Chuyên viên kết nối |
| 6 | Nhật ký bị khai báo sai, thiếu trung thực | Tin cậy dữ liệu | Mất độ tin cậy với doanh nghiệp | Trung bình | Ảnh kèm thời gian, vị trí; kiểm tra hiện trường chọn mẫu; xét nghiệm ngẫu nhiên; điểm tin cậy hộ | Trưởng nhóm nông học |
| 7 | Lộ ra dữ liệu cá nhân hoặc sự cố an ninh | Pháp lý – bảo mật | Thiệt hại uy tín, vi phạm pháp luật | Cao | Mã hóa, phân quyền, đồng ý rõ ràng, tối thiểu hóa dữ liệu, kiểm thử bảo mật, sao lưu | Trưởng nhóm kỹ thuật |
| 8 | Tiêu chuẩn, quy định thay đổi làm nội dung lỗi thời | Nội dung | Khuyến cáo không còn đúng | Trung bình | Quản lý phiên bản; rà soát hằng quý; theo dõi văn bản mới | Trưởng nhóm nông học |
| 9 | Thiếu kinh phí hoặc giải ngân chậm | Tài chính | Chậm tiến độ, cắt giảm hoạt động | Trung bình | Ưu tiên MVP; đa dạng nguồn vốn; sắp xếp lại thứ tự ưu tiên hoạt động | Quản lý dự án |
| 10 | Chậm tiến độ phát triển phần mềm | Quản lý | Lùi thời điểm thí điểm | Trung bình | Phát triển theo sprint, backlog ưu tiên, phát hành MVP sớm | Trưởng nhóm kỹ thuật |
| 11 | Thiên tai, dịch bệnh làm gián đoạn thí điểm | Môi trường | Mất mùa, nhiễu dữ liệu đánh giá | Trung bình | Thí điểm ở 2 địa bàn, nhiều loại cây; ghi nhận ảnh hưởng khi đánh giá | Điều phối hiện trường |

## 10.3. Ngưỡng cảnh báo và phương án kích hoạt (Bổ sung nâng cao)

| Tình huống kích hoạt | Ngưỡng cảnh báo đề xuất | Hành động ngay | Người quyết định |
| --- | --- | --- | --- |
| AI có khuyến nghị nguy hiểm | Phát hiện 1 trường hợp nghiêm trọng trong kiểm thử hoặc vận hành. | Ẩn câu trả lời liên quan; tạm khóa chủ đề; chuyển chuyên gia; điều tra log và kiểm thử hồi quy trước khi mở lại. | Quản lý dự án và phụ trách AI, có ý kiến chuyên gia. |
| SLA chuyên gia không đạt | Dưới 80% ticket phản hồi trong 24 giờ trong 2 kỳ báo cáo liên tiếp. | Điều chỉnh phân ca, bổ sung chuyên gia dự phòng, giới hạn nhận ticket theo năng lực. | Điều phối chuyên gia. |
| Nguy cơ rò rỉ dữ liệu | Phát hiện truy cập trái phép hoặc chia sẻ dữ liệu vượt quyền. | Khóa phiên/token liên quan, cô lập sự cố, bảo toàn log, thông báo và xử lý theo quy trình được phê duyệt. | Trưởng nhóm kỹ thuật và quản lý dự án. |
| Vượt ngân sách | Chi phí thực tế vượt kế hoạch của hạng mục trên 10% hoặc tổng ngân sách dự kiến vượt mức được duyệt. | Tạm dừng khoản chưa thiết yếu, rà soát hợp đồng/báo giá, trình phương án điều chỉnh. | Quản lý dự án. |
| Tỷ lệ sử dụng thấp | Dưới 50% số hộ mục tiêu hoạt động trong 2 tháng liên tiếp. | Phỏng vấn nguyên nhân, đơn giản hóa tác vụ, tăng hỗ trợ hiện trường; điều chỉnh KPI nếu có căn cứ. | Quản lý dự án và điều phối hiện trường. |
| Không có đối tác kiểm định | Chưa có ít nhất 1 đơn vị thống nhất kế hoạch lấy mẫu trước khi bắt đầu đợt kiểm nghiệm. | Lùi hoạt động lấy mẫu; tìm đối tác thay thế; không tự thực hiện kết luận thay đơn vị có năng lực. | Chuyên viên kết nối. |

# 11. TÍNH BỀN VỮNG VÀ MÔ HÌNH VẬN HÀNH SAU DỰ ÁN

## 11.1. Mô hình doanh thu và bảng gói dịch vụ đề xuất

Hệ thống cấu hình sẵn 03 gói dịch vụ kèm cơ chế chiết khấu trực tiếp khi sử dụng dịch vụ kiểm định và tem truy xuất:

| Gói / Nguồn thu | Đối tượng trả phí | Mức phí đề xuất | Quyền lợi và cơ sở lựa chọn |
| --- | --- | --- | --- |
| **Gói Nông dân Cơ bản** | Nông dân | **0 VNĐ** (Miễn phí trọn đời) | 5 lượt hỏi AI/ngày (văn bản), lộ trình canh tác thời gian thực, nhật ký điện tử, cảnh báo PHI và Sơ kiểm Mức 1 (giá gốc kiểm nghiệm Mức 2 `1.200.000đ/mẫu` & tem QR `230.000đ/10.000 tem`) |
| **Gói Nông dân Pro** | Nông dân chuyên nghiệp | **149.000 VNĐ/tháng** | AI Pro không giới hạn, phân tích ảnh lá bệnh, nhớ ngữ cảnh hội thoại, **giảm 15%** kiểm nghiệm Mức 2, **giảm 20%** tem QR + tặng 500 tem/vụ, 2 lượt hẹn chuyên gia 1-1/tháng |
| **Gói Doanh nghiệp & HTX** | Doanh nghiệp, HTX | **1.200.000 VNĐ/tháng** | AI không giới hạn cho đội thu mua, lọc vùng đạt M1/M2, xem chi tiết hồ sơ sơ kiểm & PHI, **giảm 25%** kiểm nghiệm Mức 2 & tem QR (`172.500đ/10.000 tem`), kết nối 20 vùng trồng bảo chứng/tháng |
| Phí kết nối kiểm định & cấp tem QR | Doanh nghiệp / nhóm hộ | Từ `230.000đ`/10.000 tem (23đ/tem) & phí dịch vụ Mức 2 | Chia sẻ chi phí xét nghiệm theo nhóm hộ/HTX, hoa hồng giới thiệu hoặc phí điều phối kiểm định Mức 2 từ đơn vị đối tác |
| Tài trợ, chương trình hợp tác | Quỹ, doanh nghiệp (CSR), khuyến nông | Theo thỏa thuận hợp tác | Hỗ trợ kinh phí khi mở rộng mô hình sang các địa bàn mới sau giai đoạn thí điểm |

Giả định tài chính về khả năng tự chủ vận hành: Sau khi kết thúc giai đoạn thí điểm, chi phí duy trì hệ thống tối thiểu ước tính khoảng **15.000.000 VNĐ/tháng** (hạ tầng Cloud/AI API ~4 triệu đồng, nhân sự kỹ thuật – nông học bán thời gian ~8 triệu đồng, điều phối hỗ trợ người dùng ~3 triệu đồng). Với cấu trúc gói thực tế trên sản phẩm, nền tảng chỉ cần duy trì khoảng **08 doanh nghiệp/HTX** dùng gói `1.200.000đ/tháng` (9,6 triệu), **25 hộ Nông dân Pro** gói `149.000đ/tháng` (~3,725 triệu) và doanh thu điều phối kiểm định – tem QR khoảng `2,0 triệu/tháng` (tổng ~15,3 triệu đồng/tháng) là đạt điểm hòa vốn vận hành cơ bản. Đây là phương án ước tính phục vụ lập kế hoạch, sẽ được kiểm chứng bằng số liệu thực tế sau kỳ thí điểm.

## 11.2. Các khía cạnh bền vững, pháp lý và đạo đức nghề nghiệp (CLO6)

- Kỹ thuật: kiến trúc module hóa, kho tri thức `knowledgeBase.json` có phiên bản và người thẩm định; chuyên gia tiếp tục rà soát.

- Tổ chức: chuyển giao vận hành cho một pháp nhân (doanh nghiệp khởi nghiệp, hợp tác xã công nghệ hoặc trung tâm của trường) khi dự án kết thúc.

- Tài chính: mô hình freemium kết hợp gói Pro, Doanh nghiệp & HTX và dịch vụ QR/kiểm định bù dần chi phí vận hành; mục tiêu từng bước tự chủ tài chính.

- Xã hội: niềm tin của nông dân từ kết quả thực tế (giá bán, thu nhập); cộng đồng nông dân hạt nhân lan tỏa.

- Môi trường: lộ trình giúp sử dụng phân bón, thuốc BVTV đúng quy định, ưu tiên IPM và chế phẩm sinh học, giảm lãng phí và phát thải, bảo vệ đất và nước.

- **Tuân thủ pháp luật và đạo đức nghề nghiệp:** Hệ thống tuyệt đối không tự nhận cấp chứng nhận VietGAP/GLOBALG.A.P.; tuân thủ danh mục thuốc BVTV được phép tại Việt Nam, `TCVN 12850:2019`, `Nghị định 38/2026/NĐ-CP` và `Nghị định 372/2026/NĐ-CP`; minh bạch giới hạn của trợ lý AI, bảo vệ dữ liệu cá nhân theo phân quyền RBAC + 2FA và giữ tính độc lập khách quan với đơn vị kiểm định Mức 2.

# 12. KẾT LUẬN VÀ KIẾN NGHỊ

Dự án đề xuất và đã hiện thực hóa một giải pháp công nghệ giải quyết đồng thời ba nguyên nhân gốc của tình trạng sản xuất manh mún, chất lượng không đồng đều và chưa được kiểm chứng: đưa tri thức canh tác chuẩn quốc tế đến tay nông dân dưới dạng dễ dùng, bảo đảm có chuyên gia thật đứng sau, và tạo kênh dựa trên dữ liệu để doanh nghiệp, đơn vị kiểm định kết nối với vùng trồng.

Tính đến thời điểm báo cáo cuối kỳ (12/2026), nhóm đã hoàn thành thiết kế theo phương pháp khung logic (LFA) đồng thời xây dựng thành công sản phẩm phần mềm **AgriMentor MVP v1.2.0** đầy đủ 7 module `M1–M7`, vượt qua toàn bộ **8/8 bài kiểm thử tự động** và biên dịch production sạch sẽ. Khi chuyển sang giai đoạn thí điểm thực địa sau môn học, nhóm kiến nghị:

- Tổ chức tập huấn thí điểm 300 hộ tại 2 địa bàn theo đúng kế hoạch 6 tháng để đo lường thực chứng các chỉ tiêu thu nhập (≥ 15%) và tỷ lệ đạt sơ kiểm (≥ 70%).

- Ký kết biên bản hợp tác sớm với ít nhất một doanh nghiệp thu mua và một phòng thử nghiệm đạt chuẩn để kiểm chứng mô hình kiểm định nhóm hộ và hiệu chỉnh mức phí hòa vốn.

- Chuyển đổi cơ sở dữ liệu sang PostgreSQL + `pgvector`, tách ảnh sang Object Storage và đóng gói PWA khi mở rộng quy mô ngoài giai đoạn thí điểm, luôn giữ vững hai nguyên tắc an toàn: AI không thay thế chuyên gia, nền tảng không tự cấp chứng nhận.

# TÀI LIỆU THAM KHẢO

[1] Bộ Nông nghiệp và Môi trường (27/11/2025). Viet Nam has over 8,300 VietGAP-certified facilities and 2,000 safe agricultural supply chains. https://en.mae.gov.vn/viet-nam-has-over-8300-vietgapcertified-facilities-and-2000-safe-agricultural-supply-chains-9134.htm

[2] HortiDaily / FreshPlaza. Vietnamese vegetables show limited VietGAP certification. https://www.hortidaily.com/article/9768855/vietnamese-vegetables-show-limited-vietgap-certification

[3] Hanoi Times. Challenges to safe vegetable production. https://hanoitimes.vn/challenges-to-safe-vegetable-production-20255.html

[4] Báo Thanh tra. “GAP cơ bản”: Giải pháp khả thi trong sản xuất nông sản an toàn. https://thanhtra.com.vn/dau-tu-72A9E3223/gap-co-ban-giai-phap-kha-thi-trong-san-xuat-nong-san-an-toan-CB25A872.html

[5] Học viện Nông nghiệp Việt Nam. Nghiên cứu về thực trạng sản xuất, tiêu thụ và truy xuất nguồn gốc nông sản Việt Nam. https://vjol.info.vn/most/article/download/121643/101070/

[6] TCVN 11892-1:2017 & TCVN 11892-1:2026. Thực hành nông nghiệp tốt (VietGAP) – Phần 1: Trồng trọt; TCVN 11041-2:2017 (Nông nghiệp hữu cơ).

[7] GLOBALG.A.P. Integrated Farm Assurance (IFA) Standard – Fruit and Vegetables; ASEAN GAP (ASEAN Good Agricultural Practices).

[8] TCVN 12850:2019 (Truy xuất nguồn gốc); QCVN 03:2023/BTNMT & QCVN 08:2023/BTNMT; Nghị định 38/2026/NĐ-CP (Mã số vùng trồng & Cơ sở đóng gói); Nghị định 372/2026/NĐ-CP (Định danh, xác thực và truy xuất nguồn gốc sản phẩm, hàng hóa).

[9] Koina (03/04/2025). By accurately diagnosing market needs, the agricultural startup Koina is experiencing rapid growth. https://koina.vn/blog/news-3/by-accurately-diagnosing-market-needs-the-agricultural-startup-koina-is-experiencing-rapid-growth-10

[10] Koina. Koina Agritech. https://koina.vn/solutions?q=agritech
