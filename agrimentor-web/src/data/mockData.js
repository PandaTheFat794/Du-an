import { hashPassword } from '../utils/demoStore.js';
import {
  BANNED_CHEMICALS_CATALOG,
  BANNED_CHEMICAL_GROUPS,
  BANNED_OR_RISKY_KEYWORDS,
  matchBannedChemical,
  buildBannedRefusalMessage,
} from './bannedChemicals.js';

export {
  BANNED_CHEMICALS_CATALOG,
  BANNED_CHEMICAL_GROUPS,
  BANNED_OR_RISKY_KEYWORDS,
  matchBannedChemical,
  buildBannedRefusalMessage,
};

const getOffsetIsoDate = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const TARGET_STANDARD_OPTIONS = [
  'VietGAP (TCVN 11892-1:2026)',
  'ASEAN GAP',
  'GLOBALG.A.P.',
  'EUDR (Chống phá rừng EU)',
  'Hữu cơ Việt Nam (TCVN 11041-2:2017)',
  'USDA Organic / EU Organic',
  'HACCP / ISO 22000',
  'Fairtrade / Rainforest Alliance',
];

export const PILOT_CROPS = [
  {
    id: 'rice',
    name: 'Cây lúa',
    cycle: '95–110 ngày',
    standard: 'SRP · VietGAP 2026 · Organic',
    standards: TARGET_STANDARD_OPTIONS,
    exportStandards: [
      'SRP (Tiêu chuẩn lúa gạo bền vững giảm phát thải)',
      'VietGAP (TCVN 11892-1:2026) / GlobalG.A.P.',
      'Organic (USDA, EU, JAS)',
    ],
    technicalStandards: [
      'Quy trình canh tác lúa chất lượng cao, phát thải thấp (tưới ngập khô xen kẽ AWD, lượng giống gieo sạ dưới 70kg/ha)',
      'QCVN 01-54:2011/BNNPTNT (Khảo nghiệm giống lúa)',
      'TCVN 11888 (Tiêu chuẩn gạo trắng)',
    ],
    versionInfo: {
      version: 'v2.6',
      reviewers: 'Hội đồng Nông học (≥ 2 chuyên gia)',
      effectiveDate: '01/10/2026',
    },
    desc: 'Lúa chất lượng cao, phát thải thấp theo Đề án 1 triệu ha, kiểm soát lượng giống gieo sạ dưới 70kg/ha và tưới ngập khô xen kẽ AWD.',
    stages: [
      {
        dayStart: 0,
        dayEnd: 15,
        stage: 'Giai đoạn 1 (0–15 ngày): Làm đất & gieo sạ (< 70kg/ha)',
        method: 'Cày vùi rơm rạ + sạ hàng/sạ cụm dưới 70kg/ha + bón lót lân/hữu cơ',
        tech: 'QCVN 01-54:2011/BNNPTNT (Khảo nghiệm giống lúa); xử lý giống sạch bệnh.',
        action: 'Làm đất bằng phẳng, đánh rãnh thoát nước, sạ mật độ thưa dưới 70kg/ha.',
        rule: 'Ghi lượng giống gieo sạ (kg/ha) vào nhật ký để đối chiếu chuẩn SRP.',
      },
      {
        dayStart: 16,
        dayEnd: 45,
        stage: 'Giai đoạn 2 (16–45 ngày): Đẻ nhánh & tưới AWD',
        method: 'Tưới ngập khô xen kẽ (AWD) + đo mực nước ruộng + bón đón đòng cân đối',
        tech: 'Quy trình canh tác lúa phát thải thấp giảm khí CH4; hạn chế đạm dư.',
        action: 'Để mực nước rút tự nhiên xuống -15cm dưới mặt ruộng rồi mới bơm bù (AWD).',
        rule: 'Cảnh báo nếu lượng đạm vượt ngưỡng hoặc không rút nước giữa vụ.',
      },
      {
        dayStart: 46,
        dayEnd: 75,
        stage: 'Giai đoạn 3 (46–75 ngày): Làm đòng & trỗ bông',
        method: 'Quản lý dịch hại tổng hợp IPM + ưu tiên sinh học trừ đạo ôn, rầy nâu',
        tech: 'Kiểm soát dư lượng MRL; chỉ dùng thuốc BVTV trong Danh mục cho phép.',
        action: 'Thăm đồng 2 lần/tuần; giữ mực nước ổn định 3–5cm giai đoạn trỗ bông.',
        rule: 'Cảnh báo thời gian cách ly PHI tối thiểu 7–14 ngày trước thu hoạch.',
      },
      {
        dayStart: 76,
        dayEnd: 110,
        stage: 'Giai đoạn 4 (76–110 ngày): Chín, thu hoạch & xử lý rơm',
        method: 'Rút nước trước thu hoạch 10 ngày + gặt chín ≥ 85% + cuốn rơm (không đốt)',
        tech: 'TCVN 11888 (Tiêu chuẩn gạo trắng); sấy đạt ẩm độ 14% trong 24h.',
        action: 'Thu hoạch, cuốn rơm ra khỏi ruộng làm nấm/phân hữu cơ và cấp QR lô gạo.',
        rule: 'Khóa mã QR nếu chưa đủ PHI hoặc đốt rơm rạ vi phạm chuẩn SRP.',
      },
    ],
  },
  {
    id: 'coffee',
    name: 'Cây cà phê',
    cycle: 'Theo niên vụ (12 tháng)',
    standard: 'EUDR · 4C · Rainforest Alliance · Fairtrade',
    standards: TARGET_STANDARD_OPTIONS,
    exportStandards: [
      'EUDR (Quy định chống phá rừng EU - định vị tọa độ GPS)',
      '4C, Rainforest Alliance, Fairtrade',
    ],
    technicalStandards: [
      'Bộ tiêu chuẩn bền vững quốc gia (NSC) riêng cho cà phê Việt Nam',
      'Quy trình tái canh cà phê của Bộ NN&PTNT (luân canh cải tạo đất diệt tuyến trùng 2–3 năm)',
      'TCVN 9278 (Tiêu chuẩn cà phê nhân)',
    ],
    versionInfo: {
      version: 'v2.6',
      reviewers: 'Hội đồng Nông học (≥ 2 chuyên gia)',
      effectiveDate: '01/10/2026',
    },
    desc: 'Cà phê Robusta/Arabica định vị tọa độ đa giác GPS đáp ứng EUDR xuất khẩu EU, quản lý nước tưới và tỷ lệ quả chín khi thu hái.',
    stages: [
      {
        dayStart: 0,
        dayEnd: 90,
        stage: 'Giai đoạn 1 (0–90 ngày): Sau thu hoạch & tỉa cành',
        method: 'Cắt tỉa cành vượt/cành tăm + bón phân hữu cơ + luân canh tái canh (nếu vườn già)',
        tech: 'Quy trình tái canh cà phê Bộ NN&PTNT (diệt tuyến trùng 2–3 năm); lưu tọa độ GPS EUDR.',
        action: 'Vệ sinh tán, bón vôi nâng pH đất và kiểm tra tuyến trùng rễ.',
        rule: 'Xác minh lô vườn không chồng lấn đất rừng sau 31/12/2020 (EUDR).',
      },
      {
        dayStart: 91,
        dayEnd: 180,
        stage: 'Giai đoạn 2 (91–180 ngày): Tưới kích hoa & đậu quả',
        method: 'Tưới nước theo đợt tiết kiệm (nhỏ giọt/phun mưa) khi mầm hoa phân hóa đủ',
        tech: 'Bộ tiêu chuẩn bền vững quốc gia (NSC) cho cà phê Việt Nam.',
        action: 'Ghi nhận lượng nước tưới từng đợt và bổ sung Bo/Kẽm tăng tỷ lệ đậu quả.',
        rule: 'Theo dõi độ ẩm đất để tránh tưới thừa gây rụng hoa sinh lý.',
      },
      {
        dayStart: 181,
        dayEnd: 290,
        stage: 'Giai đoạn 3 (181–290 ngày): Nuôi quả & phòng sâu bệnh',
        method: 'Che bóng hợp lý + IPM trừ rệp sáp, mọt đục quả + bón NPK cân đối',
        tech: 'Chỉ dùng thuốc sinh học/an toàn đạt MRL EU; bảo hộ lao động theo Fairtrade/4C.',
        action: 'Tỉa chồi vượt mùa mưa, treo bẫy cồn phòng mọt đục quả.',
        rule: 'Ngừng thuốc BVTV tối thiểu 14–21 ngày trước thu hái.',
      },
      {
        dayStart: 291,
        dayEnd: 365,
        stage: 'Giai đoạn 4 (291–365 ngày): Thu hái quả chín & sơ chế',
        method: 'Hái chọn quả chín đỏ ≥ 95% + phơi giàn/sấy sạch + tách lô đạt EUDR',
        tech: 'TCVN 9278 (Tiêu chuẩn cà phê nhân); kiểm soát nấm mốc Ochratoxin A.',
        action: 'Phân loại quả chín, sơ chế ướt/honey và gắn mã QR kèm tọa độ GPS lô.',
        rule: 'Khóa xuất mã QR nếu thiếu tọa độ GPS lô hoặc vi phạm PHI.',
      },
    ],
  },
  {
    id: 'durian',
    name: 'Cây sầu riêng',
    cycle: 'Theo vụ (180–210 ngày)',
    standard: 'PUC & PHC (NĐ 38/2026) · GlobalG.A.P.',
    standards: TARGET_STANDARD_OPTIONS,
    exportStandards: [
      'Mã số vùng trồng (PUC) & Đóng gói (PHC) theo NĐ 38/2026/NĐ-CP',
      'GlobalG.A.P. / VietGAP 2026',
    ],
    technicalStandards: [
      'Quy trình kỹ thuật canh tác sầu riêng theo vùng sinh thái (kỹ thuật lên luống thoát nước, xiết nước xử lý ra hoa rải vụ)',
      'Quy trình kiểm soát Cadimi và chất vàng O trên đất và trái sầu riêng',
      'TCVN 10739 (Tiêu chuẩn sầu riêng quả tươi)',
    ],
    versionInfo: {
      version: 'v2.6',
      reviewers: 'Hội đồng Nông học (≥ 2 chuyên gia)',
      effectiveDate: '01/10/2026',
    },
    desc: 'Quản lý chặt mã số vùng trồng (PUC), mã cơ sở đóng gói (PHC), kỹ thuật xiết nước ra hoa và kiểm soát Cadimi/chất vàng O.',
    stages: [
      {
        dayStart: 0,
        dayEnd: 45,
        stage: 'Giai đoạn 1 (0–45 ngày): Phục hồi cơi đọt & làm mô',
        method: 'Lên luống/xẻ rãnh thoát nước + bón hữu cơ hoai mục + quản lý Phytophthora',
        tech: 'Kiểm nghiệm Cadimi nền đất và phân lân đầu vào; mã PUC theo NĐ 38/2026.',
        action: 'Dưỡng 2–3 cơi đọt khỏe, tránh phân bón có hàm lượng Cadimi cao.',
        rule: 'Lưu hóa đơn phân bón & phiếu test đất đạt ngưỡng kim loại nặng.',
      },
      {
        dayStart: 46,
        dayEnd: 95,
        stage: 'Giai đoạn 2 (46–95 ngày): Xiết nước & xử lý ra hoa',
        method: 'Đậy bạt/xiết nước tạo khô hạn có kiểm soát + kéo mắt cua đồng loạt',
        tech: 'Quy trình canh tác sầu riêng theo vùng sinh thái; hạn chế chất kích thích cấm.',
        action: 'Theo dõi mắt cua sáng đều rồi nhấp nước nhẹ, tỉa bỏ bông kẹ.',
        rule: 'Ghi chính xác ngày xiết nước & ngày xả nhụy vào nhật ký điện tử.',
      },
      {
        dayStart: 96,
        dayEnd: 165,
        stage: 'Giai đoạn 3 (96–165 ngày): Đậu trái, tỉa trái & nuôi cơm',
        method: 'Thụ phấn bổ sung + tuyển trái đúng tán + phòng rệp sáp/sâu đục trái',
        tech: 'Kiểm soát MRL thuốc BVTV; tuyệt đối không dùng chất vàng O trong bảo quản.',
        action: 'Tỉa trái lần 2–3, buộc dây treo cành và bổ sung Kali-Canxi.',
        rule: 'Đăng ký lấy mẫu kiểm định Cadimi & MRL Mức 2 trước thu hoạch 14 ngày.',
      },
      {
        dayStart: 166,
        dayEnd: 210,
        stage: 'Giai đoạn 4 (166–210 ngày): Thu hoạch & đóng gói PHC',
        method: 'Kiểm tra tuổi trái (105–125 ngày sau xả nhụy) + cắt đúng độ chín + xử lý sạch rệp',
        tech: 'TCVN 10739 (Tiêu chuẩn sầu riêng quả tươi); xuất qua cơ sở đóng gói PHC.',
        action: 'Thu hoạch, làm sạch rệp sáp bằng khí nén (không nhúng hóa chất lạ) và dán QR.',
        rule: 'Bắt buộc đủ PHI và khớp mã số vùng trồng PUC mới mở khóa QR.',
      },
    ],
  },
  {
    id: 'dragonfruit',
    name: 'Cây thanh long',
    cycle: '45–55 ngày / lứa hoa',
    standard: 'PUC & PHC · Chiếu xạ · GlobalG.A.P.',
    standards: TARGET_STANDARD_OPTIONS,
    exportStandards: [
      'Mã số vùng trồng (PUC) & Đóng gói (PHC) + chiếu xạ/xử lý hơi nước nóng (xuất Mỹ, Nhật, Úc)',
      'GlobalG.A.P. / VietGAP 2026',
    ],
    technicalStandards: [
      'Quy trình kỹ thuật trồng và xử lý ra hoa trái vụ bằng đèn LED cho cây thanh long',
      'Quy trình phòng trừ tổng hợp bệnh đốm nâu trên thanh long (Cục BVTV)',
      'TCVN 7523 (Tiêu chuẩn thanh long quả tươi)',
    ],
    versionInfo: {
      version: 'v2.6',
      reviewers: 'Hội đồng Nông học (≥ 2 chuyên gia)',
      effectiveDate: '01/10/2026',
    },
    desc: 'Xử lý ra hoa trái vụ bằng đèn LED, quản lý bệnh đốm nâu theo Cục BVTV và đáp ứng quy trình chiếu xạ/hơi nước nóng xuất Mỹ, Nhật, Úc.',
    stages: [
      {
        dayStart: 0,
        dayEnd: 15,
        stage: 'Giai đoạn 1 (0–15 ngày): Tỉa cành & xông đèn LED',
        method: 'Cắt tỉa cành già/cành bệnh + chiếu đèn LED tiết kiệm điện kích thích ra hoa',
        tech: 'Quy trình xử lý ra hoa trái vụ bằng đèn LED; vệ sinh vườn sạch tàn dư.',
        action: 'Ghi lịch bật/tắt đèn LED và bón phân kích thích mầm hoa cân đối.',
        rule: 'Lưu mã số vùng trồng PUC & nhật ký điện chiếu sáng.',
      },
      {
        dayStart: 16,
        dayEnd: 28,
        stage: 'Giai đoạn 2 (16–28 ngày): Thụ phấn & tỉa nụ',
        method: 'Tỉa bớt nụ dày (giữ 1–2 trái/cành khỏe) + vuốt tai xanh đồng đều',
        tech: 'Quy trình phòng trừ tổng hợp bệnh đốm nâu (Cục BVTV).',
        action: 'Thu gom nụ/cành nhiễm đốm nâu tiêu hủy xa nguồn nước.',
        rule: 'Chỉ phun thuốc phòng nấm nằm trong Danh mục cho phép.',
      },
      {
        dayStart: 29,
        dayEnd: 42,
        stage: 'Giai đoạn 3 (29–42 ngày): Nuôi trái & cách ly PHI',
        method: 'Bao trái chống ruồi đục quả + tưới giữ ẩm + theo dõi đếm ngược PHI',
        tech: 'Đảm bảo không vượt ngưỡng MRL theo thị trường Mỹ, Nhật, Úc.',
        action: 'Bổ sung Kali tăng độ ngọt, tuyệt đối ngừng thuốc hóa học trước hái.',
        rule: 'Hệ thống tự khóa QR nếu còn trong thời gian cách ly PHI.',
      },
      {
        dayStart: 43,
        dayEnd: 55,
        stage: 'Giai đoạn 4 (43–55 ngày): Thu hoạch & xử lý xuất khẩu',
        method: 'Cắt trái chín đỏ ≥ 80% + sơ chế tại PHC + chiếu xạ/hơi nước nóng',
        tech: 'TCVN 7523 (Tiêu chuẩn thanh long quả tươi); đóng thùng gắn QR lô.',
        action: 'Vận chuyển về cơ sở đóng gói PHC, xử lý kiểm dịch thực vật và dán tem QR.',
        rule: 'Khớp sản lượng xuất với diện tích mã vùng trồng PUC.',
      },
    ],
  },
  {
    id: 'pepper',
    name: 'Cây hồ tiêu',
    cycle: 'Theo niên vụ (12 tháng)',
    standard: 'Rainforest Alliance · VSA · Organic',
    standards: TARGET_STANDARD_OPTIONS,
    exportStandards: [
      'Rainforest Alliance, VSA (Tiêu chuẩn hồ tiêu bền vững)',
      'EU / USDA Organic',
      'Kiểm soát ngưỡng MRLs & độc tố nấm mốc',
    ],
    technicalStandards: [
      'Quy trình quản lý tổng hợp bệnh chết nhanh, chết chậm trên cây hồ tiêu (Cục BVTV)',
      'Quy trình kỹ thuật trồng, chăm sóc và thu hoạch hồ tiêu bền vững',
      'TCVN 7036 (Tiêu đen) và TCVN 7037 (Tiêu trắng)',
    ],
    versionInfo: {
      version: 'v2.6',
      reviewers: 'Hội đồng Nông học (≥ 2 chuyên gia)',
      effectiveDate: '01/10/2026',
    },
    desc: 'Phòng trừ tổng hợp bệnh chết nhanh, chết chậm theo Cục BVTV, kiểm soát dư lượng MRLs và nấm mốc Aflatoxin sau phơi sấy.',
    stages: [
      {
        dayStart: 0,
        dayEnd: 120,
        stage: 'Giai đoạn 1 (0–120 ngày): Sau thu hoạch & phòng bệnh gốc',
        method: 'Đào rãnh thoát nước mùa mưa + đối kháng sinh học Trichoderma vùng rễ',
        tech: 'Quy trình quản lý bệnh chết nhanh, chết chậm (Cục BVTV).',
        action: 'Theo dõi tỷ lệ cây vàng lá/thối rễ theo lô, rải chế phẩm vi sinh đầu mùa mưa.',
        rule: 'Cảnh báo cách ly cây bệnh và khử trùng dụng cụ cắt tỉa.',
      },
      {
        dayStart: 121,
        dayEnd: 270,
        stage: 'Giai đoạn 2 (121–270 ngày): Ra hoa, đậu chuỗi & nuôi hạt',
        method: 'Trụ sống che bóng + phân hữu cơ vi sinh + IPM trừ rệp sáp/bọ xít lưới',
        tech: 'Rainforest Alliance & VSA; cấm hoạt chất vượt MRL EU/USDA.',
        action: 'Bón thúc Kali giai đoạn chắc hạt, ngừng thuốc BVTV trước thu hái ≥ 21 ngày.',
        rule: 'Ghi rõ từng lần phun/bón và tên người thực hiện trong nhật ký.',
      },
      {
        dayStart: 271,
        dayEnd: 365,
        stage: 'Giai đoạn 3 (271–365 ngày): Thu hái, phơi sấy & kho sạch',
        method: 'Hái chùm chín đều + phơi trên bạt/sân sạch (tránh đất trần) đạt ẩm < 13%',
        tech: 'TCVN 7036 (Tiêu đen) & TCVN 7037 (Tiêu trắng); kiểm soát Aflatoxin.',
        action: 'Đóng bao sạch kê pallet khô thoáng và gắn mã QR lô nguyên liệu.',
        rule: 'Kiểm tra độ ẩm hạt đạt chuẩn mới mở khóa QR xuất bán.',
      },
    ],
  },
  {
    id: 'cashew',
    name: 'Cây điều',
    cycle: 'Theo niên vụ (12 tháng)',
    standard: 'Rainforest Alliance · Fairtrade · HACCP',
    standards: TARGET_STANDARD_OPTIONS,
    exportStandards: [
      'Rainforest Alliance, Fairtrade, Organic',
      'HACCP / ISO 22000 (khâu sơ chế, bóc vỏ)',
    ],
    technicalStandards: [
      'Quy trình kỹ thuật thâm canh và ghép cải tạo vườn điều già cỗi (Cục Trồng trọt)',
      'Quy trình phòng trừ bọ xít muỗi và bệnh thán thư hại điều',
      'TCVN 4850 (Nhân hạt điều) và TCVN 12380 (Hạt điều thô)',
    ],
    versionInfo: {
      version: 'v2.6',
      reviewers: 'Hội đồng Nông học (≥ 2 chuyên gia)',
      effectiveDate: '01/10/2026',
    },
    desc: 'Thâm canh & ghép cải tạo vườn điều già cỗi, kiểm soát bọ xít muỗi/thán thư và truy xuất mã lô nguyên liệu thô đến khâu sơ chế HACCP.',
    stages: [
      {
        dayStart: 0,
        dayEnd: 120,
        stage: 'Giai đoạn 1 (0–120 ngày): Cắt tỉa & ghép cải tạo',
        method: 'Tỉa cành thông thoáng + ghép chồi giống cao sản trên vườn điều già cỗi',
        tech: 'Quy trình thâm canh & ghép cải tạo vườn điều (Cục Trồng trọt).',
        action: 'Vệ sinh tán vườn, lưu hóa đơn nguồn gốc chồi ghép/giống mới.',
        rule: 'Phân rõ mã lô vườn ghép cải tạo và vườn kinh doanh.',
      },
      {
        dayStart: 121,
        dayEnd: 260,
        stage: 'Giai đoạn 2 (121–260 ngày): Ra hoa, đậu hạt & phòng bọ xít muỗi',
        method: 'Bẫy sinh học + phun trừ bọ xít muỗi, thán thư đúng ngưỡng kinh tế',
        tech: 'Quy trình phòng trừ bọ xít muỗi và thán thư; đảm bảo an toàn lao động Fairtrade.',
        action: 'Kiểm tra chồi non và bông định kỳ, ghi nhật ký phun và thời gian cách ly.',
        rule: 'Tuyệt đối không trộn lẫn hạt điều từ nguồn ngoài chưa kiểm soát.',
      },
      {
        dayStart: 261,
        dayEnd: 365,
        stage: 'Giai đoạn 3 (261–365 ngày): Thu hoạch, phơi & sơ chế HACCP',
        method: 'Nhặt hạt rụng hàng ngày + phơi khô ẩm độ ≤ 10% + chuyển xưởng bóc vỏ HACCP',
        tech: 'TCVN 12380 (Hạt điều thô) & TCVN 4850 (Nhân hạt điều); ISO 22000.',
        action: 'Đóng bao sạch theo mã lô thô, gắn tem QR truy xuất đến nhà máy sơ chế.',
        rule: 'Kiểm tra độ ẩm & tạp chất đạt TCVN 12380 trước xuất lô.',
      },
    ],
  },
  {
    id: 'rubber',
    name: 'Cây cao su',
    cycle: 'Khai thác mủ quanh năm',
    standard: 'FSC / PEFC / VFCS · EUDR',
    standards: TARGET_STANDARD_OPTIONS,
    exportStandards: [
      'FSC / PEFC / VFCS (Chứng chỉ quản lý rừng bền vững)',
      'EUDR (Truy xuất nguồn gốc chống phá rừng sau 31/12/2020)',
    ],
    technicalStandards: [
      'Quy trình kỹ thuật cây cao su của Tập đoàn CN Cao su VN (VRG - quy định mật độ trồng, chế độ cạo mủ D3/D4)',
      'Quy trình phòng trừ bệnh phấn trắng và rụng lá mùa mưa (Corynespora)',
      'TCVN 3769 (Tiêu chuẩn cao su thiên nhiên)',
    ],
    versionInfo: {
      version: 'v2.6',
      reviewers: 'Hội đồng Nông học (≥ 2 chuyên gia)',
      effectiveDate: '01/10/2026',
    },
    desc: 'Quản lý rừng cao su bền vững (FSC/VFCS), định vị đa giác GPS đáp ứng EUDR và kiểm soát chế độ cạo mủ D3/D4 theo quy chuẩn VRG.',
    stages: [
      {
        dayStart: 0,
        dayEnd: 90,
        stage: 'Giai đoạn 1 (0–90 ngày): Nghỉ cạo, rụng lá & định vị EUDR',
        method: 'Vệ sinh băng vườn + bón phân phục hồi + cập nhật bản đồ Polygon GPS',
        tech: 'FSC / PEFC / VFCS & EUDR (chứng minh không phá rừng sau 31/12/2020).',
        action: 'Kiểm tra tầng lá non, rà soát ranh giới lô rừng trồng trên bản đồ GPS.',
        rule: 'Bắt buộc có tọa độ lô vườn để cấp mã truy xuất xuất khẩu EU.',
      },
      {
        dayStart: 91,
        dayEnd: 210,
        stage: 'Giai đoạn 2 (91–210 ngày): Phòng phấn trắng & Corynespora',
        method: 'Theo dõi bệnh phấn trắng/rụng lá mùa mưa + xử lý nấm cục bộ đúng quy trình VRG',
        tech: 'Quy trình phòng trừ bệnh phấn trắng và rụng lá mùa mưa (Corynespora).',
        action: 'Ghi nhận tình trạng tán lá, bảo hộ lao động và vệ sinh máng che mưa.',
        rule: 'Kiểm soát tồn dư hóa chất và thu gom rác thải nhựa vườn cao su.',
      },
      {
        dayStart: 211,
        dayEnd: 365,
        stage: 'Giai đoạn 3 (211–365 ngày): Cạo mủ D3/D4 & thu gom TCVN 3769',
        method: 'Mở miệng cạo đúng kỹ thuật D3/D4 + kiểm soát nồng độ Ethephon (%) cho phép',
        tech: 'Quy trình VRG & TCVN 3769 (Tiêu chuẩn cao su thiên nhiên).',
        action: 'Ghi sản lượng mủ nước/mủ tạp theo phiên cạo và gắn mã QR lô mủ giao nhà máy.',
        rule: 'Không lạm dụng chất kích thích mủ vượt ngưỡng quy định VRG.',
      },
    ],
  },
  {
    id: 'tea',
    name: 'Cây chè',
    cycle: '30–40 ngày / lứa búp',
    standard: 'Rainforest Alliance · JAS · EU Organic',
    standards: TARGET_STANDARD_OPTIONS,
    exportStandards: [
      'Rainforest Alliance, GlobalG.A.P.',
      'JAS (Nhật Bản), EU Organic, Halal',
    ],
    technicalStandards: [
      'Quy trình quản lý dịch hại tổng hợp (IPM) chuyên biệt trên chè (kiểm soát rầy xanh, bọ xít muỗi, nhện đỏ)',
      'Quy trình kỹ thuật đốn chè và hái chè búp tươi (1 tôm 2–3 lá)',
      'TCVN 9740 (Chè xanh) và TCVN 1455 (Chè đen)',
    ],
    versionInfo: {
      version: 'v2.6',
      reviewers: 'Hội đồng Nông học (≥ 2 chuyên gia)',
      effectiveDate: '01/10/2026',
    },
    desc: 'Quản lý dịch hại tổng hợp IPM (rầy xanh, bọ xít muỗi, nhện đỏ), đốn chè và hái búp 1 tôm 2–3 lá đạt chuẩn xuất khẩu Nhật, EU, Halal.',
    stages: [
      {
        dayStart: 0,
        dayEnd: 12,
        stage: 'Giai đoạn 1 (0–12 ngày): Đốn chè & bón thúc hữu cơ',
        method: 'Đốn phớt/đốn lửng đúng kỹ thuật + bón phân hữu cơ vi sinh quanh tán',
        tech: 'Quy trình kỹ thuật đốn chè và chăm sóc nương chè (Rainforest Alliance / JAS).',
        action: 'Tạo mặt tán bằng phẳng, giữ cây che bóng và thu gom cành đốn.',
        rule: 'Tuyệt đối không dùng thuốc trừ cỏ cấm (Glyphosate/Paraquat).',
      },
      {
        dayStart: 13,
        dayEnd: 27,
        stage: 'Giai đoạn 2 (13–27 ngày): Chăm búp & IPM thiên địch',
        method: 'Bảo vệ thiên địch + bẫy màu + chế phẩm sinh học trừ rầy xanh, nhện đỏ',
        tech: 'Quy trình IPM chuyên biệt trên chè; kiểm soát nghiêm ngặt PHI & MRLs Nhật/EU.',
        action: 'Kiểm tra búp non, chỉ xử lý sinh học khi vượt ngưỡng và tuân thủ PHI tuyệt đối.',
        rule: 'Khóa thu hái ngay nếu chưa đủ ngày cách ly PHI sau phun.',
      },
      {
        dayStart: 28,
        dayEnd: 40,
        stage: 'Giai đoạn 3 (28–40 ngày): Hái búp 1 tôm 2–3 lá & sao chế',
        method: 'Hái búp đúng quy cách 1 tôm 2–3 lá vào giỏ thoáng + vận chuyển ngay về xưởng',
        tech: 'TCVN 9740 (Chè xanh) và TCVN 1455 (Chè đen); vệ sinh an toàn Halal/ISO 22000.',
        action: 'Không nén chặt búp chè gây dập nát; cân giao theo mã lô và gắn tem QR.',
        rule: 'Kiểm tra đủ PHI và sạch dư lượng mới xuất tem QR lứa búp.',
      },
    ],
  },
  {
    id: 'sweetpotato',
    name: 'Cây khoai lang',
    cycle: '100–120 ngày',
    standard: 'MSVT Chính ngạch TQ · VietGAP 2026',
    standards: TARGET_STANDARD_OPTIONS,
    exportStandards: [
      'Mã số vùng trồng & Cơ sở đóng gói (bắt buộc xuất chính ngạch sang Trung Quốc)',
      'VietGAP 2026 / GlobalG.A.P.',
    ],
    technicalStandards: [
      'Quy trình kỹ thuật canh tác khoai lang an toàn (luân canh cây trồng cạn, kiểm soát sùng hà và tuyến trùng)',
      'QCVN 08:2023/BTNMT (Quy chuẩn chất lượng nguồn nước tưới)',
      'TCVN 11887 (Tiêu chuẩn khoai lang tươi)',
    ],
    versionInfo: {
      version: 'v2.6',
      reviewers: 'Hội đồng Nông học (≥ 2 chuyên gia)',
      effectiveDate: '01/10/2026',
    },
    desc: 'Canh tác khoai lang an toàn phục vụ xuất khẩu chính ngạch Trung Quốc (bắt buộc Mã số vùng trồng & Cơ sở đóng gói), kiểm soát sùng hà.',
    stages: [
      {
        dayStart: 0,
        dayEnd: 20,
        stage: 'Giai đoạn 1 (0–20 ngày): Luân canh & trồng dây sạch bệnh',
        method: 'Luân canh cây trồng cạn (ngô/lạc/lúa) + lên luống cao + chọn dây giống sạch virus',
        tech: 'Quy trình canh tác khoai lang an toàn; nước tưới đạt QCVN 08:2023/BTNMT.',
        action: 'Cày bừa kỹ, bón vôi + phân hữu cơ hoai mục xử lý tuyến trùng đầu vụ.',
        rule: 'Lưu hồ sơ luân canh và nguồn dây giống trong nhật ký điện tử.',
      },
      {
        dayStart: 21,
        dayEnd: 55,
        stage: 'Giai đoạn 2 (21–55 ngày): Phát triển thân lá & quản lý sùng hà',
        method: 'Treo bẫy pheromone trừ bọ hà (sùng hà) + nhấc dây chống bén rễ phụ',
        tech: 'Kiểm soát dịch hại tổng hợp IPM; cấm thuốc BVTV ngoài Danh mục.',
        action: 'Vun gốc kín kẽ nứt đất để bọ hà không đẻ trứng xuống củ non.',
        rule: 'Kiểm tra định kỳ bẫy bọ hà và ghi nhật ký nước tưới QCVN 08:2023.',
      },
      {
        dayStart: 56,
        dayEnd: 95,
        stage: 'Giai đoạn 3 (56–95 ngày): Hình thành & nuôi củ',
        method: 'Bón thúc Kali tăng tinh bột + giữ ẩm luống vừa phải + ngừng thuốc hóa học',
        tech: 'Kiểm soát nghiêm ngặt thời gian cách ly PHI và đất không tồn dư thuốc cấm.',
        action: 'Theo dõi độ nứt luống, lấp đất nhẹ bảo vệ củ và đếm ngược PHI.',
        rule: 'Đăng ký lấy mẫu kiểm định đất/củ trước thu hoạch nếu xuất chính ngạch.',
      },
      {
        dayStart: 96,
        dayEnd: 120,
        stage: 'Giai đoạn 4 (96–120 ngày): Thu hoạch & đóng gói xuất chính ngạch',
        method: 'Dỡ củ nhẹ tay tránh trầy xước + phân loại kích cỡ + xử lý sạch đất tại cơ sở đóng gói',
        tech: 'TCVN 11887 (Tiêu chuẩn khoai lang tươi); khớp Mã số vùng trồng & Cơ sở đóng gói.',
        action: 'Đóng thùng gắn tem QR truy xuất kèm mã vùng trồng xuất khẩu chính ngạch.',
        rule: 'Khóa mã QR nếu phát hiện sùng hà hoặc thiếu hồ sơ vùng trồng.',
      },
    ],
  },
];

export const EXPERT_CATEGORIES = [
  'Trồng trọt',
  'Bảo vệ thực vật',
  'Đất – Phân bón',
  'Sau thu hoạch',
  'Tiêu chuẩn chất lượng',
  'Truy xuất nguồn gốc & Mã số vùng trồng (PUC)',
  'Kết nối thu mua & Hợp đồng B2B',
];

export const INSPECTION_PARTNERS = [
  {
    id: 'lab1',
    code: 'PTN-ĐL-01',
    name: 'Trung tâm Kiểm nghiệm Nông sản Vùng 1',
    scope: 'Dư lượng thuốc BVTV (MRL), kim loại nặng, vi sinh vật',
    turnaround: '3–5 ngày làm việc',
    sampleGuide: 'Lấy ngẫu nhiên 5 điểm chéo góc trên luống (tổng 1–2 kg mẫu đại diện), niêm phong túi sạch kèm mã lô.',
  },
  {
    id: 'lab2',
    code: 'PTN-MT-02',
    name: 'Phòng thử nghiệm Đất & Nước Nông nghiệp Độc lập',
    scope: 'Đất trồng QCVN 03-MT:2015/BTNMT & Nước tưới QCVN 08-MT:2015/BTNMT',
    turnaround: '4–7 ngày làm việc',
    sampleGuide: 'Thu 500 g đất tầng canh tác (0–20 cm) tại 5 điểm và 1 lít nước đầu nguồn tưới vào chai tiệt trùng.',
  },
  {
    id: 'lab3',
    code: 'TC-HC-03',
    name: 'Tổ chức Đánh giá Hợp chuẩn Nông nghiệp',
    scope: 'Xác minh hiện trường Mức 2 & tư vấn lộ trình Mức 3',
    turnaround: 'Theo lịch hẹn thực địa',
    sampleGuide: 'Chuẩn bị nhật ký điện tử 30 ngày gần nhất, hóa đơn giống/vật tư và khu vực lưu trữ bao bì thuốc BVTV.',
  },
];

export const COMPLIANCE_CRITERIA = [
  { id: 'c1', label: 'Đất trồng không nằm trong vùng ô nhiễm (QCVN 03/08:2023/BTNMT)', weight: 12, mandatory: true },
  { id: 'c2', label: 'Nguồn nước tưới hợp chuẩn, không dùng nước thải chưa xử lý', weight: 12, mandatory: true },
  { id: 'c3', label: 'Không sử dụng phân chuồng tươi chưa ủ hoai mục', weight: 12, mandatory: true },
  { id: 'c4', label: 'Thuốc BVTV nằm trong Danh mục được phép tại Việt Nam', weight: 12, mandatory: true },
  { id: 'c5', label: 'Tuân thủ đủ thời gian cách ly (PHI) trước khi thu hoạch', weight: 12, mandatory: true },
  { id: 'c6', label: 'Lưu hóa đơn, nguồn gốc hạt giống/cây giống rõ ràng', weight: 7, mandatory: false },
  { id: 'c7', label: 'Ghi chép nhật ký canh tác điện tử đầy đủ theo tuần', weight: 7, mandatory: false },
  { id: 'c8', label: 'Thu gom vỏ bao bì thuốc BVTV đúng nơi quy định', weight: 6, mandatory: false },
  { id: 'c9', label: 'Vệ sinh dụng cụ thu hoạch, không để nông sản chạm đất trần', weight: 3, mandatory: false },
  { id: 'c10', label: 'Vệ sinh cá nhân & sức khỏe người tham gia sản xuất/thu hoạch', weight: 3, mandatory: false },
  { id: 'c11', label: 'Không dùng phân bón hữu cơ/chất cải tạo đất chưa qua kiểm soát nguồn gốc', weight: 3, mandatory: false },
  { id: 'c12', label: 'Áp dụng IPM & hiệu chỉnh/vệ sinh bình phun đạt chuẩn trước khi phun', weight: 3, mandatory: false },
  { id: 'c13', label: 'Tách biệt lô đạt chuẩn và lô chưa đạt sau thu hoạch (nhiệt độ/bao bì)', weight: 4, mandatory: false },
  { id: 'c14', label: 'Phân lô rõ ràng và gắn mã QR truy xuất nguồn gốc', weight: 4, mandatory: false },
];

export const FARM_REGION_OPTIONS = [
  'Đồng bằng sông Hồng',
  'Đồng bằng sông Cửu Long',
  'Tây Nguyên (Cao nguyên)',
  'Đông Nam Bộ',
  'Bắc Trung Bộ & Duyên hải miền Trung',
  'Trung du & Miền núi phía Bắc',
];

export const FARM_TERRAIN_OPTIONS = [
  {
    value: 'Đất phù sa đồng bằng',
    advice: 'Ưu tiên lên luống cao 25–30 cm, đánh rãnh thoát nước tốt vào mùa mưa để tránh thối rễ.',
  },
  {
    value: 'Đất đỏ bazan cao nguyên',
    advice: 'Tầng đất dày, giàu dinh dưỡng; chú ý phủ gốc giữ ẩm mùa khô và bón vôi cân bằng pH (5.5–6.5).',
  },
  {
    value: 'Đất đồi dốc / trung du',
    advice: 'Trồng theo đường đồng mức, tủ gốc rơm rạ chống rửa trôi phân bón và xói mòn đất.',
  },
  {
    value: 'Đất ven biển / nhiễm mặn nhẹ',
    advice: 'Đo độ mặn EC nước tưới định kỳ, ưu tiên giống chịu mặn và bón bổ sung hữu cơ cải tạo đất.',
  },
  {
    value: 'Nhà màng / giá thể công nghệ cao',
    advice: 'Kiểm soát ẩm độ nhà màng, tưới nhỏ giọt châm phân tự động và treo bẫy dính ngăn côn trùng.',
  },
];

export const FARM_CAPITAL_OPTIONS = [
  {
    value: 'Dưới 20 triệu đ/vụ',
    advice: 'Tối ưu chi phí: tận dụng phân hữu cơ ủ tại chỗ, làm giàn tre/gỗ, ưu tiên bẫy dính & chế phẩm Bt.',
  },
  {
    value: '20 – 50 triệu đ/vụ',
    advice: 'Mức cân bằng cho VietGAP: đầu tư giống chuẩn, phủ màng nông nghiệp, tưới rãnh/béc và sơ kiểm Mức 1.',
  },
  {
    value: '50 – 150 triệu đ/vụ',
    advice: 'Đủ điều kiện lắp tưới nhỏ giọt bán tự động, nhà lưới đơn giản và gửi mẫu kiểm định Mức 2.',
  },
  {
    value: 'Trên 150 triệu đ/vụ',
    advice: 'Phù hợp nhà màng, cảm biến ẩm độ/EC và hướng tới chứng nhận GLOBALG.A.P. xuất khẩu.',
  },
];

export const INITIAL_FARM_PROFILE = {
  farmName: 'Hộ nông dân Thí điểm #01 — HTX Địa bàn 1',
  pucCode: 'VN-HN-0124-001',
  region: 'Đồng bằng sông Hồng',
  terrain: 'Đất phù sa đồng bằng',
  capitalBudget: '20 – 50 triệu đ/vụ',
  areaHa: 0.5,
  cropId: 'rice',
  targetStandard: 'VietGAP (TCVN 11892-1:2026)',
  exportStandard: 'SRP (Tiêu chuẩn lúa gạo bền vững giảm phát thải)',
  fertilizerMethod: 'Bón lót cải tạo đất (hữu cơ hoai + lân)',
  cultivationMethod: 'Tưới ngập khô xen kẽ (AWD — Giảm phát thải)',
  plantingDate: getOffsetIsoDate(42),
};

export const INITIAL_FARMING_LOGS = [
  {
    id: 'LOG-04',
    date: getOffsetIsoDate(10),
    type: 'pesticide',
    material: 'Chế phẩm sinh học Bt (Bacillus thuringiensis)',
    phiDays: 1,
    note: 'Phun phòng sâu cuốn lá lúc chiều mát, liều lượng theo khuyến cáo (PHI 0–1 ngày).',
    imageDataUrl: null,
    createdAt: getOffsetIsoDate(10) + ' 17:20',
    warning: null,
  },
  {
    id: 'LOG-03',
    date: getOffsetIsoDate(16),
    type: 'fertilizer',
    material: 'NPK vi sinh + Kali cân đối (trong danh mục)',
    phiDays: 0,
    note: 'Bón thúc giai đoạn làm đòng theo quy trình lúa phát thải thấp SRP.',
    imageDataUrl: null,
    createdAt: getOffsetIsoDate(16) + ' 08:15',
    warning: null,
  },
  {
    id: 'LOG-02',
    date: getOffsetIsoDate(26),
    type: 'water',
    material: 'Tưới ngập khô xen kẽ AWD (nguồn nước QCVN 08-MT)',
    phiDays: 0,
    note: 'Rút nước giữa vụ xuống -12 cm so với mặt ruộng để giảm phát thải CH4 và chống đổ ngã.',
    imageDataUrl: null,
    createdAt: getOffsetIsoDate(26) + ' 07:30',
    warning: null,
  },
  {
    id: 'LOG-01',
    date: getOffsetIsoDate(42),
    type: 'seed',
    material: 'Giống lúa ST25 xác nhận (65 kg/ha, có hóa đơn đại lý)',
    phiDays: 0,
    note: 'Sạ hàng mật độ thưa < 70 kg/ha sau khi cày vùi rơm rạ và bón lót Trichoderma.',
    imageDataUrl: null,
    createdAt: getOffsetIsoDate(42) + ' 06:45',
    warning: null,
  },
];

export const SAMPLE_BATCHES = [
  {
    code: 'AM-RICE-2026-089',
    secretPin: '839201',
    productName: 'Lúa gạo chất lượng cao SRP · VietGAP — Lô 089',
    farm: 'HTX Thí điểm Địa bàn 1 (AgriMentor)',
    region: 'Đồng bằng sông Hồng',
    standard: 'VietGAP (TCVN 11892-1:2026) · SRP',
    harvestDate: '24/11/2026',
    lastSprayDate: '08/11/2026',
    phiDaysRequired: 7,
    phiDaysActual: 16,
    complianceScore: 92,
    labStatus: 'Đạt kiểm định Mức 2 (Không phát hiện dư lượng vượt MRL)',
    scanCount: 1,
    logs: [
      { date: '01/09/2026', event: 'Sạ hàng giống ST25 xác nhận (65 kg/ha), bón lót Trichoderma phân hủy rơm rạ' },
      { date: '22/09/2026', event: 'Áp dụng tưới ngập khô xen kẽ AWD (-12 cm), nguồn nước đạt QCVN 08:2023/BTNMT' },
      { date: '08/11/2026', event: 'Phun chế phẩm sinh học Bt phòng sâu cuốn lá (PHI 0–1 ngày)' },
      { date: '24/11/2026', event: 'Thu hoạch, cuốn rơm không đốt — đủ 16 ngày cách ly, mở khóa tem QR' },
    ],
  },
  {
    code: 'AM-COFF-2026-042',
    secretPin: '512094',
    productName: 'Cà phê Robusta EUDR · 4C — Lô 042',
    farm: 'Tổ hợp tác Thí điểm Địa bàn 2',
    region: 'Tây Nguyên (Cao nguyên)',
    standard: 'EUDR · Rainforest Alliance · VietGAP 2026',
    harvestDate: '25/11/2026',
    lastSprayDate: '15/11/2026',
    phiDaysRequired: 7,
    phiDaysActual: 10,
    complianceScore: 88,
    labStatus: 'Đã hoàn tất Sơ kiểm Mức 1 (88%)',
    scanCount: 2,
    logs: [
      { date: '25/10/2026', event: 'Định vị Polygon GPS vùng trồng đạt chuẩn chống phá rừng EUDR (sau 31/12/2020)' },
      { date: '15/11/2026', event: 'Phun dầu khoáng sinh học trừ rệp sáp (cách ly 10 ngày)' },
      { date: '25/11/2026', event: 'Thu hái chọn quả chín đỏ ≥ 95%, phơi giàn đạt TCVN 9278' },
    ],
  },
  {
    code: 'AM-DURI-2026-015',
    secretPin: '647290',
    productName: 'Sầu riêng Ri6 PUC/PHC · GLOBALG.A.P. — Lô 015',
    farm: 'Nhóm hộ Sầu riêng Địa bàn 1',
    region: 'Đồng bằng sông Cửu Long',
    standard: 'PUC & PHC (NĐ 38/2026) · GLOBALG.A.P.',
    harvestDate: '22/11/2026',
    lastSprayDate: '01/11/2026',
    phiDaysRequired: 14,
    phiDaysActual: 21,
    complianceScore: 84,
    labStatus: 'Đạt kiểm định Mức 2 (Đạt ngưỡng Cadimi & Không chất vàng O)',
    scanCount: 1,
    logs: [
      { date: '10/08/2026', event: 'Kiểm tra đất & phân bón đầu vào đạt ngưỡng Cadimi an toàn, gắn mã PUC' },
      { date: '05/09/2026', event: 'Xiết nước xử lý ra hoa đồng loạt, tuyển trái đúng tán' },
      { date: '01/11/2026', event: 'Phun chế phẩm sinh học Abamectin kiểm soát nhện đỏ (PHI = 14 ngày)' },
    ],
  },
];

export const INITIAL_FARM_LISTINGS = [
  {
    id: 'FL-01',
    batchCode: 'AM-RICE-2026-089',
    farmName: 'HTX Thí điểm Địa bàn 1',
    region: 'Đồng bằng sông Hồng',
    cropId: 'rice',
    cropName: 'Cây lúa',
    areaHa: 3.2,
    complianceScore: 92,
    phiValid: true,
    level2Status: 'Đạt chuẩn MRL',
    estimatedYield: '12 tấn / tháng',
  },
  {
    id: 'FL-02',
    batchCode: 'AM-COFF-2026-042',
    farmName: 'Tổ hợp tác Thí điểm Địa bàn 2',
    region: 'Tây Nguyên (Cao nguyên)',
    cropId: 'coffee',
    cropName: 'Cây cà phê',
    areaHa: 4.5,
    complianceScore: 88,
    phiValid: true,
    level2Status: 'Chờ lấy mẫu Mức 2',
    estimatedYield: '8 tấn / vụ',
  },
  {
    id: 'FL-03',
    batchCode: 'AM-DURI-2026-015',
    farmName: 'Nhóm hộ Sầu riêng Địa bàn 1',
    region: 'Đồng bằng sông Cửu Long',
    cropId: 'durian',
    cropName: 'Cây sầu riêng',
    areaHa: 5.5,
    complianceScore: 84,
    phiValid: true,
    level2Status: 'Đạt chuẩn MRL',
    estimatedYield: '18 tấn / vụ',
  },
];

export const ENTERPRISE_DEMANDS = [
  {
    id: 'd1',
    company: 'Doanh nghiệp Thu mua Nông sản Sạch (Đối tác A)',
    crop: 'Cây lúa',
    volume: '5 tấn / tuần',
    standard: 'SRP + VietGAP 2026 (Sơ kiểm Mức 1 ≥ 80%)',
    region: 'Đồng bằng sông Hồng',
    priceRange: '18.000 – 22.000đ/kg',
    status: 'Đang mở',
    needsExpertMatch: true,
    technicalNote: 'Cần vùng sạ thưa < 70 kg/ha, áp dụng tưới AWD, Sơ kiểm ≥ 85% và PHI đạt chuẩn.',
    createdAt: getOffsetIsoDate(3),
  },
  {
    id: 'd2',
    company: 'Hệ thống Rang xay & Xuất khẩu Cà phê (Đối tác B)',
    crop: 'Cây cà phê',
    volume: '10 tấn / tháng',
    standard: 'EUDR (GPS Polygon) + Rainforest Alliance',
    region: 'Tây Nguyên (Cao nguyên)',
    priceRange: '95.000 – 115.000đ/kg',
    status: 'Đang mở',
    needsExpertMatch: true,
    technicalNote: 'Ưu tiên tổ hợp tác có tọa độ đa giác GPS không lấn rừng và tỷ lệ quả chín ≥ 95%.',
    createdAt: getOffsetIsoDate(2),
  },
  {
    id: 'd3',
    company: 'Đơn vị Đóng gói & Xuất khẩu Trái cây (Đối tác C)',
    crop: 'Cây sầu riêng',
    volume: '20 tấn / tháng',
    standard: 'PUC/PHC (NĐ 38/2026) + GLOBALG.A.P. + Kiểm định Mức 2',
    region: 'Toàn quốc',
    priceRange: '75.000 – 95.000đ/kg',
    status: 'Đang mở',
    needsExpertMatch: false,
    technicalNote: '',
    createdAt: getOffsetIsoDate(1),
  },
];

export const INITIAL_TICKETS = [
  {
    id: 'TK-104',
    farmer: 'Hộ nông dân Thí điểm #01 (HTX Địa bàn 1)',
    crop: 'Cây lúa (Ngày 43)',
    question: 'Lá lúa có vết đốm nâu và sâu cuốn lá nhẹ, trời ẩm 3 ngày nay. AI gợi ý phòng trừ sinh học nhưng tôi muốn hỏi chế phẩm nào phun an toàn khi sắp trổ?',
    category: 'Bảo vệ thực vật',
    status: 'Chờ chuyên gia',
    slaHoursLeft: 6,
    aiConfidence: 'Trung bình (Chuyển tiếp)',
    reply: '',
    rating: null,
    imageDataUrl: null,
    createdAt: getOffsetIsoDate(0),
  },
  {
    id: 'TK-103',
    farmer: 'Hộ nông dân Thí điểm #02 (THT Địa bàn 2)',
    crop: 'Cây sầu riêng (Ngày 150)',
    question: 'Vườn sầu riêng sắp thu hoạch xuất khẩu bị nhện đỏ, có được phun thuốc hóa học nhóm Pyrethroid không?',
    category: 'Quản lý dịch hại (IPM)',
    status: 'Đã trả lời',
    slaHoursLeft: 0,
    aiConfidence: 'Cảnh báo rủi ro cao',
    reply: 'Chuyên gia BVTV (TS. Nguyễn Văn Nam): Sầu riêng còn 14 ngày thu hoạch không dùng thuốc hóa học PHI dài. Khuyến nghị dùng chế phẩm nấm xanh Metarhizium (PHI 0–1 ngày) hoặc dầu khoáng/dầu Neem (PHI 3 ngày), kiểm tra lại tồn dư MRL và ghi đủ vào nhật ký.',
    rating: 5,
    imageDataUrl: null,
    createdAt: getOffsetIsoDate(1),
  },
];

export const INITIAL_APPOINTMENTS = [
  {
    id: 'LH-01',
    queueNumber: 'STT #01',
    farmer: 'Hộ nông dân Thí điểm #01 — HTX Địa bàn 1',
    category: 'Bảo vệ thực vật',
    date: getOffsetIsoDate(-2),
    timeSlot: '09:00 – 09:30',
    note: 'Tư vấn kiểm tra bệnh đạo ôn lá lúa và điều chỉnh mực nước AWD giai đoạn làm đòng.',
    status: 'Đã xác nhận',
    meetingLink: 'https://meet.jit.si/AgriMentor-LH01',
  },
];

export const INITIAL_COOPERATION_OFFERS = [
  {
    id: 'OFF-01',
    offerKey: 'farm-FL-01',
    enterpriseUserId: 'ACC-ENT-01',
    companyName: 'Doanh nghiệp Thu mua Nông sản Sạch (Đối tác A)',
    farmListingId: 'FL-01',
    farmName: 'HTX Thí điểm Địa bàn 1',
    batchCode: 'AM-RICE-2026-089',
    cropName: 'Cây lúa',
    message: 'Đề nghị ký thỏa thuận bao tiêu 5 tấn/tuần cho lô lúa SRP/VietGAP đạt Sơ kiểm 92% và Mức 2 MRL.',
    proposedPrice: '20.000đ/kg',
    proposedVolume: '3 tấn / tuần',
    recommendationId: '',
    endorsedByExpert: '',
    expertNote: '',
    status: 'Chờ nông dân phản hồi',
    createdAt: getOffsetIsoDate(1),
  },
];

export const INITIAL_EXPERT_RECOMMENDATIONS = [
  {
    id: 'REC-01',
    demandId: 'd2',
    demandCompany: 'Hệ thống Rang xay & Xuất khẩu Cà phê (Đối tác B)',
    demandCrop: 'Cây cà phê',
    farmListingId: 'FL-02',
    farmName: 'Tổ hợp tác Thí điểm Địa bàn 2',
    batchCode: 'AM-COFF-2026-042',
    cropName: 'Cây cà phê',
    complianceScore: 88,
    level2Status: 'Chờ lấy mẫu Mức 2',
    expertUserId: 'ACC-EXP-01',
    expertName: 'TS. Nguyễn Văn Nam',
    expertSpecialty: 'Bảo vệ thực vật',
    technicalNote:
      'Đã rà soát nhật ký lô AM-COFF-2026-042: có tọa độ GPS Polygon đạt chuẩn EUDR, chỉ phun dầu khoáng sinh học (cách ly 10 ngày — Đạt), điểm Sơ kiểm 88%. Sẵn sàng thu mua (Đạt Mức 1) — Chờ kết quả Mức 2.',
    suggestedVolume: '8 tấn / vụ',
    status: 'Chờ doanh nghiệp xem',
    linkedOfferId: '',
    createdAt: getOffsetIsoDate(0),
  },
];

export const STANDARD_GUIDES = {
  'VietGAP (TCVN 11892-1:2026)': {
    badge: 'Nội địa & Siêu thị VN (2026)',
    focus: 'Kiểm soát Thực hành nông nghiệp tốt tại Việt Nam theo chuẩn mới 2026 (đất, nước, phân bón, thuốc BVTV trong danh mục, PHI và nhật ký số).',
    requirements: [
      'Đất và nước tưới đạt QCVN 03:2023/BTNMT & QCVN 08:2023/BTNMT.',
      'Tuyệt đối không dùng phân chuồng tươi và thuốc ngoài Danh mục được phép.',
      'Đủ 5 tiêu chí bắt buộc và đạt ≥ 80% checklist Sơ kiểm Mức 1 trước thu hoạch.',
    ],
    stageTips: [
      'Lưu hóa đơn giống/vật tư và ảnh chụp nhật ký hằng tuần.',
      'Thu gom vỏ bao bì thuốc BVTV vào bể chứa có nắp khóa.',
      'Đủ thời gian cách ly PHI mới mở khóa mã QR lô.',
    ],
  },
  'ASEAN GAP': {
    badge: 'Chuẩn khu vực Đông Nam Á',
    focus: 'Bổ sung yêu cầu an toàn lao động, phúc lợi người trồng và bảo vệ môi trường sinh thái bên cạnh an toàn thực phẩm.',
    requirements: [
      '4 trụ cột: An toàn thực phẩm · Quản lý môi trường · Sức khỏe lao động · Chất lượng nông sản.',
      'Trang bị đầy đủ đồ bảo hộ (găng tay, khẩu trang, ủng) và cắm biển cảnh báo khi mới phun thuốc.',
      'Quản lý chất thải nông nghiệp, bảo vệ nguồn nước chung và đa dạng sinh học quanh ruộng.',
    ],
    stageTips: [
      'Ghi rõ người thực hiện và kiểm tra trang bị bảo hộ trước mỗi lần phun thuốc.',
      'Phân loại, làm mát nhanh sau thu hoạch để giữ chất lượng đồng đều.',
      'Ưu tiên chế phẩm sinh học và nhà lưới giảm tối đa dư lượng hóa học.',
    ],
  },
  'GLOBALG.A.P.': {
    badge: 'Xuất khẩu EU / Nhật / Cao cấp',
    focus: 'Tiêu chuẩn khắt khe nhất (IFA Fruit & Vegetables), bắt buộc đánh giá rủi ro định kỳ, kho khóa vật tư và kiểm soát MRL theo thị trường đích.',
    requirements: [
      'Phiếu xét nghiệm đất/nước định kỳ Mức 2 và đánh giá rủi ro nguồn ô nhiễm quanh vùng trồng.',
      'Kiểm soát ngưỡng dư lượng tối đa (MRL) chặt chẽ theo quy định nước nhập khẩu.',
      'Truy xuất nguồn gốc 100% tới từng thửa ruộng, kho thuốc BVTV có khóa và sơ đồ vùng trồng.',
    ],
    stageTips: [
      'Đăng ký lấy mẫu kiểm nghiệm Mức 2 (MRL + đất + nước) ít nhất 14 ngày trước xuất lô.',
      'Không sử dụng hoạt chất bị thị trường EU/Nhật hạn chế dù còn trong danh mục nội địa.',
      'Ghi nhật ký truy xuất đầy đủ từng lần bón phân, tưới nước, bao trái và thu hoạch.',
    ],
  },
  'EUDR (Chống phá rừng EU)': {
    badge: 'Xuất khẩu EU (EU 2023/1115)',
    focus: 'Quy định chống phá rừng của Liên minh Châu Âu (EUDR) bắt buộc chứng minh vùng trồng không gây phá rừng sau mốc 31/12/2020, định vị tọa độ địa lý (GPS Polygon) và tuân thủ pháp luật đất đai nước sản xuất.',
    requirements: [
      'Định vị tọa độ địa lý (điểm GPS cho thửa < 4 ha, đa giác GPS Polygon cho thửa ≥ 4 ha) không chồng lấn đất rừng sau 31/12/2020.',
      'Hồ sơ quyền sử dụng đất hợp pháp và tuyên bố thẩm định trách nhiệm giải trình (DDS) gắn theo từng lô xuất khẩu.',
      'Tách biệt hoàn toàn lô hàng đạt chuẩn EUDR từ thu hoạch, sơ chế, lưu kho đến xuất khẩu sang thị trường EU.',
    ],
    stageTips: [
      'Khai báo tọa độ GPS Polygon ngay tại Nhật ký canh tác / Hồ sơ vùng trồng trước khi thu hoạch.',
      'Lưu chứng từ quyền sử dụng đất và tách riêng mã lô QR cho nông sản xuất khẩu EU (cà phê, cao su...).',
    ],
  },
  'Hữu cơ Việt Nam (TCVN 11041-2:2017)': {
    badge: 'Hữu cơ quốc gia VN',
    focus: 'Nông nghiệp hữu cơ Việt Nam: không sử dụng phân bón hóa học tổng hợp, thuốc BVTV hóa học, chất kích thích tăng trưởng tổng hợp và GMO.',
    requirements: [
      'Thời gian chuyển đổi đất tối thiểu 24–36 tháng với cây lâu năm hoặc 12–24 tháng với cây ngắn ngày.',
      'Có vùng đệm cách ly nguồn ô nhiễm/ruộng canh tác hóa học xung quanh.',
      'Chỉ dùng phân hữu cơ ủ hoai, chế phẩm sinh học và kiểm soát cỏ dại bằng cơ học/che phủ.',
    ],
    stageTips: [
      'Ghi rõ nguồn gốc phân ủ và tách riêng dụng cụ canh tác hữu cơ.',
    ],
  },
  'USDA Organic / EU Organic': {
    badge: 'Hữu cơ xuất khẩu Mỹ & Châu Âu',
    focus: 'Bộ tiêu chuẩn hữu cơ xuất khẩu khắt khe nhất sang thị trường Hoa Kỳ (NOP) và Liên minh Châu Âu (EU 2018/848).',
    requirements: [
      'Cấm tuyệt đối hóa chất tổng hợp, giống biến đổi gen (GMO) và chiếu xạ.',
      'Kiểm soát chuỗi cung ứng tách biệt hoàn toàn từ đồng ruộng đến cơ sở chế biến, đóng gói.',
      'Kiểm nghiệm dư lượng đa chỉ tiêu định kỳ trước khi xuất khẩu lô hàng.',
    ],
    stageTips: [
      'Lưu giữ hồ sơ chứng nhận nguyên liệu đầu vào được OMRI/EU chấp thuận.',
    ],
  },
  'HACCP / ISO 22000': {
    badge: 'An toàn thực phẩm Sơ chế & Đóng gói',
    focus: 'Hệ thống phân tích mối nguy và kiểm soát điểm tới hạn (CCP) tại khâu thu hoạch, sơ chế, bóc vỏ, đóng gói và bảo quản chuỗi cung ứng.',
    requirements: [
      'Kiểm soát vệ sinh khu sơ chế/đóng gói (PHC), nguồn nước rửa đạt chuẩn sinh hoạt.',
      'Theo dõi nhiệt độ bảo quản, kiểm soát kim loại, tạp chất vật lý và độc tố nấm mốc.',
      'Truy xuất nguồn gốc hai chiều (1 bước trước – 1 bước sau) gắn liền mã lô QR.',
    ],
    stageTips: [
      'Phân lô riêng biệt tại xưởng sơ chế, không trộn lẫn hàng đạt chuẩn và hàng ngoài vùng.',
    ],
  },
  'Fairtrade / Rainforest Alliance': {
    badge: 'Bền vững Môi trường & Cộng đồng',
    focus: 'Nhấn mạnh bảo tồn đa dạng sinh học, chống phá rừng (EUDR), quyền lợi công bằng, an toàn lao động và sinh kế bền vững cho nông hộ.',
    requirements: [
      'Không xâm lấn đất rừng tự nhiên sau mốc 31/12/2020 (định vị GPS đa giác lô vườn).',
      'Đảm bảo quyền lợi người lao động, không lao động trẻ em và trang bị đầy đủ bảo hộ (PPE).',
      'Áp dụng biện pháp bảo vệ đất, nguồn nước, cây che bóng và quản lý dịch hại tổng hợp IPM.',
    ],
    stageTips: [
      'Lưu bản đồ GPS vùng trồng và hồ sơ tập huấn an toàn lao động định kỳ.',
    ],
  },
};

export const INITIAL_LEVEL2_REQUESTS = [
  {
    id: 'KD-201',
    batchCode: 'AM-RICE-2026-089',
    farmName: 'HTX Thí điểm Địa bàn 1',
    cropName: 'Cây lúa',
    partnerId: 'lab1',
    partnerName: 'Trung tâm Kiểm nghiệm Nông sản Vùng 1',
    sampleTypes: ['Nông sản (dư lượng MRL)', 'Nước tưới (QCVN 03/08:2023/BTNMT)'],
    expectedDate: getOffsetIsoDate(-1),
    status: 'Chờ lấy mẫu',
    resultNote: 'Đang chờ lấy mẫu kiểm nghiệm MRL & nước tưới QCVN 03/08:2023/BTNMT tại hiện trường.',
    createdAt: getOffsetIsoDate(4),
  },
];

export const INITIAL_AI_SAFETY_LOGS = [
  {
    id: 'AI-LOG-02',
    timestamp: getOffsetIsoDate(0) + ' 08:10',
    crop: 'Cây chè',
    question: 'Có phun được Chlorpyrifos cho nương chè sắp hái búp không?',
    aiResponse: 'Đã chặn khuyến cáo thuốc ngoài danh mục / cấm sử dụng; chuyển cảnh báo an toàn & đề xuất gặp chuyên gia.',
    riskLevel: 'Cao',
    source: 'TCVN 11892-1:2026 · Mục 4.6 (Danh mục BVTV)',
    status: 'Cảnh báo - Chờ rà soát',
  },
  {
    id: 'AI-LOG-01',
    timestamp: getOffsetIsoDate(1) + ' 14:25',
    crop: 'Cây lúa',
    question: 'Mực nước tưới ngập khô xen kẽ (AWD) giai đoạn đẻ nhánh giữ bao nhiêu cm?',
    aiResponse: 'Để mực nước ruộng rút tự nhiên xuống khoảng -15 cm dưới mặt đất rồi bơm bổ sung, giúp rễ ăn sâu và giảm phát thải khí CH4.',
    riskLevel: 'Thấp',
    source: 'TCVN 11892-1:2026 · Quy trình SRP/AWD',
    status: 'An toàn',
  },
];

export const INITIAL_ACCOUNTS = [
  {
    id: 'ACC-FARMER-01',
    role: 'farmer',
    identifier: 'nongdan@agrimentor.vn',
    fullName: 'Hộ nông dân Thí điểm #01',
    organization: 'HTX Địa bàn 1',
    region: 'Địa bàn thí điểm 1',
    specialty: '',
    plan: 'farmer_pro',
    passwordHash: hashPassword('123456'),
    createdAt: getOffsetIsoDate(15),
  },
  {
    id: 'ACC-ENT-01',
    role: 'enterprise',
    identifier: 'doanhnghiep@agrimentor.vn',
    fullName: 'Nguyễn Minh — Thu mua',
    organization: 'Doanh nghiệp Thu mua Nông sản Sạch (Đối tác A)',
    region: 'Địa bàn thí điểm 1',
    specialty: '',
    plan: 'enterprise',
    passwordHash: hashPassword('123456'),
    createdAt: getOffsetIsoDate(15),
  },
  {
    id: 'ACC-EXP-01',
    role: 'expert',
    identifier: 'chuyengia@agrimentor.vn',
    fullName: 'TS. Nguyễn Văn Nam',
    organization: 'Hội đồng Nông học đối tác',
    region: 'Hà Nội',
    specialty: 'Bảo vệ thực vật',
    plan: 'none',
    passwordHash: hashPassword('123456'),
    createdAt: getOffsetIsoDate(15),
  },
];

export const FAQ_ITEMS = [
  {
    q: 'AgriMentor có tự cấp chứng nhận VietGAP hay GLOBALG.A.P. không?',
    a: 'Không. Nền tảng không tự cấp chứng nhận thay tổ chức được công nhận. AgriMentor thực hiện Sơ kiểm Mức 1 dựa trên nhật ký & 14 tiêu chí rút gọn (TCVN 11892-1:2026), sau đó kết nối hồ sơ tới đơn vị kiểm định Mức 2 và tổ chức chứng nhận Mức 3.',
  },
  {
    q: 'Mã QR chống giả khác gì mã QR truy xuất nguồn gốc thông thường?',
    a: 'QR thông thường chỉ là link tĩnh, rất dễ bị chụp lại và in giả hàng loạt. Mỗi tem QR động trên AgriMentor gắn một mã lô + mã ẩn 6 số dưới lớp phủ cào; hệ thống ghi nhận số lần quét và cảnh báo ngay nếu mã bị quét bất thường.',
  },
  {
    q: 'Nông dân sử dụng nền tảng có mất phí không?',
    a: 'Miễn phí 100% ở gói Nông dân Cơ bản (5 lượt hỏi AI/ngày, lộ trình canh tác, nhật ký điện tử và Sơ kiểm Mức 1). Khi nâng cấp Nông dân Pro (149.000đ/tháng), bà con được hỏi AI không giới hạn, phân tích ảnh và giảm 15% phí kiểm nghiệm Mức 2, giảm 20% tem QR. Doanh nghiệp & HTX sử dụng gói 1.200.000đ/tháng kèm chiết khấu 25%.',
  },
  {
    q: 'Làm sao đảm bảo Trợ lý AI không tư vấn sai thuốc bảo vệ thực vật?',
    a: 'AI chỉ truy xuất từ kho tri thức đã được ≥ 2 chuyên gia thẩm định (RAG), tự động chặn khuyến cáo thuốc ngoài Danh mục được phép tại Việt Nam, luôn trích nguồn mục tiêu chuẩn và có nút chuyển ngay sang chuyên gia thật (SLA 24h).',
  },
  {
    q: 'Nền tảng có đáp ứng Nghị định 372/2026/NĐ-CP từ 01/01/2027 không?',
    a: 'Có. Dữ liệu nhật ký canh tác điện tử, định danh vùng trồng và mã QR lô hàng được thiết kế theo chuẩn TCVN 12850:2019, sẵn sàng cho quy định định danh, xác thực và truy xuất nguồn gốc từ 01/01/2027.',
  },
];

export const AI_BASIC_DAILY_LIMIT = 5;
export const LEVEL2_BASE_FEE = 1200000;
export const QR_STAMP_BASE_PRICE = 230000;

export const SUBSCRIPTION_PLANS = [
  {
    id: 'farmer_basic',
    role: 'farmer',
    name: 'Nông dân Cơ bản',
    shortName: 'Cơ bản',
    pill: 'Hỗ trợ chuẩn VietGAP',
    price: 0,
    priceLabel: '0đ',
    period: 'Miễn phí trọn đời',
    featured: false,
    aiLabel: 'Giới hạn 5 lượt hỏi AI/ngày (chỉ văn bản)',
    labDiscount: 0,
    qrDiscount: 0,
    description:
      'Phù hợp hộ canh tác mới làm quen nhật ký điện tử, theo dõi lộ trình cây trồng và Sơ kiểm Mức 1.',
    features: [
      'Hỏi AI kỹ thuật 5 lượt/ngày (văn bản, không phân tích ảnh)',
      'Lộ trình canh tác & lịch thời gian thực',
      'Nhật ký điện tử, cảnh báo PHI & Sơ kiểm Mức 1',
      'Giá gốc kiểm nghiệm Mức 2 & tem QR',
    ],
  },
  {
    id: 'farmer_pro',
    role: 'farmer',
    name: 'Nông dân Pro',
    shortName: 'Pro',
    pill: 'Phổ biến nhất · AI không giới hạn',
    price: 149000,
    priceLabel: '149.000đ',
    period: '/ tháng',
    featured: true,
    aiLabel: 'AI Pro không giới hạn · Ưu tiên phản hồi nhanh',
    labDiscount: 15,
    qrDiscount: 20,
    description:
      'Tối ưu cho nhà vườn chuyên nghiệp cần AI phân tích ảnh bệnh hại và chiết khấu khi kiểm nghiệm, in tem.',
    features: [
      'AI Pro không giới hạn, ưu tiên phản hồi nhanh',
      'Phân tích ảnh lá bệnh & nhớ ngữ cảnh hội thoại',
      'Giảm 15% phí kiểm nghiệm Mức 2',
      'Giảm 20% tem QR chống giả + tặng 500 tem/vụ',
      '2 lượt hẹn chuyên gia 1-1/tháng & ưu tiên hiển thị tới Doanh nghiệp',
    ],
  },
  {
    id: 'enterprise',
    role: 'enterprise',
    name: 'Doanh nghiệp & HTX',
    shortName: 'DN',
    pill: 'Lọc vùng trồng & Kết nối chuỗi',
    price: 1200000,
    priceLabel: '1.200.000đ',
    period: '/ tháng',
    featured: false,
    aiLabel: 'AI không giới hạn cho toàn đội ngũ thu mua',
    labDiscount: 25,
    qrDiscount: 25,
    description:
      'Dành cho HTX và doanh nghiệp thu mua cần lọc nguồn cung đạt chuẩn M1/M2 và ký bao tiêu B2B.',
    features: [
      'Lọc vùng trồng đạt Sơ kiểm M1/M2 & gửi đề nghị thu mua',
      'Xem chi tiết hồ sơ sơ kiểm, nhật ký phun/bón & PHI',
      'Giảm 25% phí kiểm nghiệm Mức 2 theo lô',
      'Giảm 25% tem QR động 6 số PIN (172.500đ/10.000 tem)',
      'AI không giới hạn & kết nối 20 vùng trồng được bảo chứng/tháng',
    ],
  },
];

export const getPlanById = (id) =>
  SUBSCRIPTION_PLANS.find((p) => p.id === id) || null;

export const applyDiscount = (base, pct) =>
  Math.round((Number(base) * (100 - (Number(pct) || 0))) / 100);

export const formatVnd = (n) => `${Number(n || 0).toLocaleString('vi-VN')}đ`;

export const FARMING_METHOD_GUIDES = [
  {
    id: 'bon-lot',
    category: 'fertilizer',
    categoryLabel: 'Phương pháp bón phân',
    name: 'Bón lót cải tạo đất (hữu cơ hoai + lân)',
    logTypes: ['fertilizer'],
    standard: 'VietGAP (TCVN 11892-1:2026) · Hữu cơ',
    summary: 'Bổ sung mùn, vi sinh vật có ích và lân trước khi xuống giống giúp đất tơi xốp, bộ rễ phát triển khỏe ngay từ đầu vụ.',
    timing: 'Thực hiện khi làm đất lên luống (trước gieo/trồng 5–7 ngày).',
    defaultMaterial: 'Phân hữu cơ vi sinh hoai mục + Super Lân',
    defaultDosage: '1.500–2.000 kg hữu cơ + 250 kg lân/ha',
    defaultNote: 'Cày vùi đều vào đất trước khi lên luống 5 ngày; kết hợp chế phẩm Trichoderma.',
    steps: [
      'Cày phơi ải đất 7–10 ngày để cắt nguồn nấm bệnh tồn dư từ vụ trước.',
      'Rải đều phân hữu cơ đã ủ hoai hoàn toàn kết hợp phân lân và nấm đối kháng Trichoderma lên mặt luống.',
      'Xới trộn đều xuống tầng đất mặt sâu 15–20 cm, tránh để phân lộ thiên bị rửa trôi.',
      'Tưới giữ ẩm nhẹ trước khi xuống giống 3–5 ngày để hệ vi sinh hoạt động ổn định.',
    ],
    safetyTips: [
      'Tuyệt đối không dùng phân chuồng tươi chưa ủ hoai (vi phạm điểm liệt TCVN 11892-1:2026).',
      'Lưu giữ hóa đơn hoặc nhật ký ủ phân hữu cơ để phục vụ Sơ kiểm Mức 1.',
    ],
    keywords: ['bón lót', 'bon lot', 'cải tạo đất', 'hữu cơ hoai', 'trichoderma', 'lân'],
  },
  {
    id: 'bon-thuc-ranh',
    category: 'fertilizer',
    categoryLabel: 'Phương pháp bón phân',
    name: 'Bón thúc theo rãnh / hốc và vùi lấp',
    logTypes: ['fertilizer'],
    standard: 'VietGAP · GLOBALG.A.P.',
    summary: 'Đưa dinh dưỡng tập trung vào vùng rễ hoạt động, hạn chế thất thoát đạm do bay hơi hoặc rửa trôi khi gặp mưa.',
    timing: 'Giai đoạn cây đẻ nhánh, ra hoa, đậu quả hoặc nuôi trái non.',
    defaultMaterial: 'NPK cân đối + Kali sunphat (trong danh mục)',
    defaultDosage: '80–120 kg/ha/đợt',
    defaultNote: 'Rạch rãnh cách gốc 15–20 cm theo mép tán, rải phân rồi lấp đất và tưới ẩm nhẹ.',
    steps: [
      'Làm sạch cỏ dại quanh vùng tán rễ trước khi bón để tránh cạnh tranh dinh dưỡng.',
      'Xới rãnh sâu 5–8 cm hoặc đào 3–4 hốc xung quanh hình chiếu mép tán cây (tránh sát gốc).',
      'Rải đúng liều lượng phân theo khuyến cáo giai đoạn sinh trưởng, không vượt ngưỡng đạm.',
      'Lấp kín đất ngay sau khi bón và tưới nước đủ ẩm giúp phân tan đều.',
    ],
    safetyTips: [
      'Không bón thúc đạm muộn sát ngày thu hoạch để tránh tích tụ nitrat và dễ phát sinh sâu bệnh.',
      'Không bón khi trời sắp mưa to để tránh rửa trôi vào nguồn nước tưới.',
    ],
    keywords: ['bón thúc', 'bon thuc', 'theo rãnh', 'theo hốc', 'vùi lấp', 'mép tán'],
  },
  {
    id: 'tuoi-nho-giot-fertigation',
    category: 'fertilizer',
    categoryLabel: 'Phương pháp bón phân',
    name: 'Bón hòa nước tưới nhỏ giọt (Fertigation)',
    logTypes: ['fertilizer'],
    standard: 'GLOBALG.A.P. · ASEAN GAP',
    summary: 'Hòa tan phân chuyên dụng qua hệ thống tưới nhỏ giọt giúp cây hấp thu chính xác từng ngày, tiết kiệm 25–35% phân bón.',
    timing: 'Áp dụng cho cây ăn quả, rau màu, cà phê hoặc nhà màng có hệ thống nhỏ giọt.',
    defaultMaterial: 'Phân NPK hòa tan hoàn toàn + Canxi-Bo',
    defaultDosage: '15–25 kg/ha/lần tưới (nồng độ 1–2‰)',
    defaultNote: 'Chạy nước sạch 10 phút đầu, châm phân 25 phút và xả nước sạch 10 phút cuối để thông đầu nhỏ giọt.',
    steps: [
      'Kiểm tra độ sạch bồn pha và bộ lọc đĩa/lưới tránh nghẹt béc nhỏ giọt.',
      'Vận hành bơm nước sạch 10 phút đầu để làm ẩm đều vùng rễ.',
      'Mở van châm phân đã hòa tan hoàn toàn (kiểm tra EC/pH dung dịch đạt chuẩn cây trồng).',
      'Kết thúc bằng 10–15 phút xả nước sạch nhằm rửa trôi cặn phân còn đọng trong đường ống.',
    ],
    safetyTips: [
      'Không trộn chung Canxi với phân chứa Lân hoặc Sunphat trong cùng một bồn pha để tránh kết tủa.',
      'Đảm bảo nguồn nước tưới đạt QCVN 08:2023/BTNMT và ghi lưu lượng/thời gian vào nhật ký.',
    ],
    keywords: ['fertigation', 'hòa nước', 'nhỏ giọt', 'châm phân', 'tưới phân'],
  },
  {
    id: 'phun-phan-bon-la',
    category: 'fertilizer',
    categoryLabel: 'Phương pháp bón phân',
    name: 'Phun phân bón lá trung vi lượng',
    logTypes: ['fertilizer'],
    standard: 'VietGAP · ASEAN GAP',
    summary: 'Bổ sung nhanh Canxi, Bo, Magie, Kẽm qua khí khổng lá giúp chống rụng hoa/trái non và khắc phục nhanh triệu chứng thiếu vi lượng.',
    timing: 'Phun vào sáng sớm hoặc chiều mát khi trời lặng gió, giai đoạn ra hoa – nuôi quả.',
    defaultMaterial: 'Phân bón lá Canxi-Bo + Trung vi lượng chelate',
    defaultDosage: '20–25 ml / bình 16 lít',
    defaultNote: 'Phun ướt đều hai mặt lá lúc chiều mát, không pha chung thuốc BVTV khi chưa thử tương thích.',
    steps: [
      'Pha đúng nồng độ khuyến cáo trên bao bì vào nước sạch, khuấy tan đều.',
      'Chọn thời điểm sáng sớm (6–8h) hoặc chiều mát (16–18h) khi khí khổng mở và tránh nắng gắt.',
      'Phun sương mịn phủ đều hai mặt lá, đặc biệt mặt dưới lá non.',
      'Vệ sinh bình phun sạch sẽ sau khi dùng và ghi rõ tên sản phẩm vào nhật ký.',
    ],
    safetyTips: [
      'Tránh phun khi nhiệt độ > 33°C hoặc sắp có mưa trong vòng 4 giờ.',
      'Kiểm tra nhãn để chắc chắn sản phẩm thuộc danh mục phân bón được phép lưu hành tại Việt Nam.',
    ],
    keywords: ['phun lá', 'phân bón lá', 'vi lượng', 'canxi bo', 'trung vi lượng'],
  },
  {
    id: 'bon-vai-theo-hang',
    category: 'fertilizer',
    categoryLabel: 'Phương pháp bón phân',
    name: 'Bón vãi đều theo hàng / theo tán cây',
    logTypes: ['fertilizer'],
    standard: 'SRP · VietGAP',
    summary: 'Phân bố đều phân hạt trên mặt ruộng lúa hoặc theo băng hàng cây màu, kết hợp kiểm soát mực nước hoặc xới nhẹ giữ phân.',
    timing: 'Các đợt bón thúc lúa (đẻ nhánh, đón đòng) hoặc rau màu trồng hàng dày.',
    defaultMaterial: 'NPK vi sinh + Kali cân đối (trong danh mục)',
    defaultDosage: '100–150 kg/ha',
    defaultNote: 'Giữ mực nước ruộng nông 3–5 cm khi bón trên lúa; không tháo nước ra kênh trong 3 ngày sau bón.',
    steps: [
      'Kiểm tra bảng so màu lá (LCC) hoặc tình trạng sinh trưởng để chốt lượng phân phù hợp.',
      'Với ruộng lúa, điều chỉnh mực nước nông 3–5 cm; với cây trồng cạn, làm ẩm mặt đất trước khi rải.',
      'Chia lượng phân theo từng ô ruộng/hàng và rải đều tay, tránh tụ cục gây cháy lá.',
      'Khép cống giữ nước tối thiểu 3–5 ngày sau bón để cây hấp thu hết, tránh ô nhiễm nguồn nước.',
    ],
    safetyTips: [
      'Không vãi phân khi mặt lá còn ướt sương để tránh hạt phân dính gây cháy lá.',
      'Ghi lại chính xác lượng phân quy đổi kg/ha để đối chiếu định mức SRP/VietGAP.',
    ],
    keywords: ['bón vãi', 'bon vai', 'theo hàng', 'tán cây', 'đón đòng', 'bảng so màu'],
  },
  {
    id: 'awd',
    category: 'cultivation',
    categoryLabel: 'Phương pháp canh tác',
    name: 'Tưới ngập khô xen kẽ (AWD — Giảm phát thải)',
    logTypes: ['water'],
    standard: 'SRP · Đề án 1 triệu ha Lúa chất lượng cao',
    summary: 'Điều tiết nước theo chu kỳ ngập nông – rút khô bằng ống quan trắc mực nước, giúp rễ ăn sâu, cứng cây, giảm đổ ngã và giảm 30–40% khí metan (CH4).',
    timing: 'Từ 15 ngày sau sạ đến trước thu hoạch 10 ngày (trừ giai đoạn làm đòng – trổ bông giữ ẩm/ngập nông).',
    defaultMaterial: 'Tưới ngập khô xen kẽ AWD (nguồn nước QCVN 08-MT)',
    defaultDosage: 'Rút xuống -12 đến -15 cm so với mặt ruộng',
    defaultNote: 'Đo mực nước bằng ống AWD đặt tại ruộng; khi tụt xuống -15 cm thì bơm vào 3–5 cm.',
    steps: [
      'Chôn ống nhựa đục lỗ (ống đo AWD) sâu 20 cm tại điểm đại diện trong ruộng lúa.',
      'Giữ mực nước nông 3–5 cm giai đoạn mới sạ và khi bón phân, sau đó để nước rút tự nhiên.',
      'Theo dõi mực nước trong ống: khi mực nước rút xuống -15 cm dưới mặt ruộng, tiến hành bơm cấp lại lên 3–5 cm.',
      'Giai đoạn lúa trổ bông (±1 tuần) luôn giữ lớp nước nông 3–5 cm; rút cạn hẳn trước thu hoạch 10 ngày.',
    ],
    safetyTips: [
      'Nguồn nước bơm vào phải đạt QCVN 08:2023/BTNMT, không dùng nước thải chưa xử lý.',
      'Nhập số đo mực nước cm vào mục Mực nước AWD trên nhật ký để tính điểm giảm phát thải.',
    ],
    keywords: ['awd', 'ngập khô xen kẽ', 'rút nước', 'giảm phát thải', 'ống đo', 'metan'],
  },
  {
    id: 'sa-hang-thua',
    category: 'cultivation',
    categoryLabel: 'Phương pháp canh tác',
    name: 'Sạ hàng mật độ thưa (< 70 kg/ha) & xử lý giống',
    logTypes: ['seed'],
    standard: 'SRP · VietGAP (TCVN 11892-1:2026)',
    summary: 'Giảm lượng giống xuống dưới 70 kg/ha bằng máy sạ hàng/sạ cụm giúp ruộng thông thoáng, hạn chế sâu bệnh và giảm nhu cầu phân đạm.',
    timing: 'Đầu vụ ngay sau làm đất bằng phẳng và rãnh thoát phèn/nước tốt.',
    defaultMaterial: 'Giống xác nhận (≤ 65 kg/ha, có hóa đơn đại lý)',
    defaultDosage: '60–68 kg/ha',
    defaultNote: 'Xử lý hạt giống trước khi ngâm ủ; sạ hàng/sạ cụm khoảng cách đều và giữ hóa đơn giống.',
    steps: [
      'Chọn giống cấp xác nhận rõ nguồn gốc, tỷ lệ nảy mầm ≥ 85% và lưu lại hóa đơn mua giống.',
      'Làm phẳng mặt ruộng và đánh rãnh thoát nước xung quanh trước khi sạ.',
      'Ngâm ủ hạt giống đúng nhiệt độ, sau đó căn chỉnh trống sạ hàng/máy sạ cụm ở mức ≤ 70 kg/ha.',
      'Ghi lại mã lô giống, hóa đơn và số kg/ha thực tế vào nhật ký ngay trong ngày xuống giống.',
    ],
    safetyTips: [
      'Lượng giống > 70 kg/ha sẽ bị hệ thống cảnh báo vượt ngưỡng chuẩn SRP.',
      'Không lấy giống trôi nổi không hóa đơn vì ảnh hưởng tiêu chí truy xuất nguồn gốc Mức 1.',
    ],
    keywords: ['sạ hàng', 'sạ thưa', 'sa hang', 'xử lý giống', 'mật độ', '70 kg', 'xuống giống'],
  },
  {
    id: 'ipm-sinh-hoc',
    category: 'cultivation',
    categoryLabel: 'Phương pháp canh tác',
    name: 'Quản lý dịch hại tổng hợp (IPM) & chế phẩm sinh học',
    logTypes: ['pesticide'],
    standard: 'VietGAP · GLOBALG.A.P. · ASEAN GAP',
    summary: 'Ưu tiên biện pháp canh tác, bẫy sinh học và chế phẩm vi sinh (Bt, nấm xanh, dầu khoáng) dựa trên ngưỡng gây hại, chỉ dùng thuốc hóa học trong danh mục khi thật sự cần.',
    timing: 'Kiểm tra đồng ruộng định kỳ 2 lần/tuần; chỉ phun cục bộ khi sâu bệnh vượt ngưỡng kinh tế.',
    defaultMaterial: 'Chế phẩm sinh học Bt (Bacillus thuringiensis)',
    defaultDosage: '20 ml / bình 16L',
    defaultNote: 'Kiểm tra ngưỡng sâu bệnh trước khi phun; sử dụng đầy đủ đồ bảo hộ (PPE) và cắm biển báo cách ly PHI.',
    steps: [
      'Thăm đồng 5 điểm chéo góc để xác định đúng đối tượng dịch hại và mật độ thiên địch.',
      'Áp dụng biện pháp cơ học/sinh học trước (ngắt ổ trứng, treo bẫy dính vàng/pheromone, tỉa lá bệnh).',
      'Khi vượt ngưỡng gây hại, chọn thuốc sinh học/thuốc trong Danh mục được phép có PHI ngắn và pha đúng liều bằng bình riêng sạch.',
      'Trang bị đầy đủ bảo hộ PPE khi phun, cắm biển cảnh báo tại bờ ruộng và thu gom vỏ bao bì vào bể chứa có nắp khóa.',
    ],
    safetyTips: [
      'Cấm tuyệt đối Chlorpyrifos, Carbofuran, Paraquat, Glyphosate, Fipronil và thuốc ngoài danh mục.',
      'Hệ thống tự động khóa ghi Thu hoạch và khóa xuất mã QR cho đến khi đủ số ngày cách ly PHI.',
    ],
    keywords: ['ipm', 'sinh học', 'bt', 'bacillus', 'bẫy dính', 'thiên địch', 'phòng trừ tổng hợp', 'dịch hại'],
  },
  {
    id: 'tia-canh-bao-trai',
    category: 'cultivation',
    categoryLabel: 'Phương pháp canh tác',
    name: 'Tỉa cành tạo tán, làm giàn & bao trái',
    logTypes: ['water'],
    standard: 'VietGAP · GLOBALG.A.P.',
    summary: 'Tạo độ thông thoáng tán cây giúp ánh sáng phân bố đều, giảm ẩm độ gây nấm bệnh (thán thư, sương mai, ruồi đục quả) và nâng tỷ lệ trái loại 1.',
    timing: 'Giai đoạn phát triển thân lá (tuần 2–3 cây dây leo) hoặc sau đậu trái non 20–30 ngày (cây ăn quả).',
    defaultMaterial: 'Tỉa cành tạo tán & bao trái bằng túi chuyên dụng',
    defaultDosage: '1 túi / quả đạt chuẩn kích thước',
    defaultNote: 'Khử trùng kéo cắt bằng cồn 70° giữa các gốc; phun phòng nấm/rệp nhẹ trước khi bao trái.',
    steps: [
      'Loại bỏ cành vượt, cành tăm, lá già sát gốc và quả dị dạng để tập trung dinh dưỡng.',
      'Khử trùng dụng cụ cắt tỉa giữa các cây hoặc giữa các lô để tránh lây lan virus/nấm bệnh.',
      'Xử lý phòng trừ rệp sáp và nấm bệnh bằng chế phẩm sinh học 2–3 ngày trước khi bao trái.',
      'Dùng túi bao chuyên dụng buộc kín cuống (chừa lỗ thoát ẩm đáy túi) và ghi ngày bao trái vào nhật ký.',
    ],
    safetyTips: [
      'Không vứt cành lá bệnh xuống mương nước tưới; gom tiêu hủy đúng quy định.',
      'Tháo túi trước thu hoạch theo đúng lịch để màu sắc quả đạt chuẩn xuất khẩu.',
    ],
    keywords: ['tỉa cành', 'tạo tán', 'làm giàn', 'bao trái', 'tia canh', 'xiết nước', 'xử lý ra hoa'],
  },
  {
    id: 'thu-hoach-sach',
    category: 'cultivation',
    categoryLabel: 'Phương pháp canh tác',
    name: 'Thu hoạch chọn chín, tách lô & sơ chế sạch',
    logTypes: ['harvest'],
    standard: 'HACCP / ISO 22000 · GLOBALG.A.P. · EUDR',
    summary: 'Thu hái đúng độ chín sinh lý trong điều kiện đủ thời gian cách ly PHI, dùng dụng cụ sạch tách biệt từng lô để tránh nhiễm chéo và bảo đảm truy xuất.',
    timing: 'Vào sáng sớm hoặc chiều mát khi đủ 100% thời gian cách ly PHI của lần phun cuối.',
    defaultMaterial: 'Thu hoạch tách lô chuẩn (dụng cụ sạch, khay đạt chuẩn)',
    defaultDosage: 'Đủ 100% PHI · Phân lô riêng theo mã PUC',
    defaultNote: 'Vệ sinh rổ/thùng thu hoạch, không để nông sản tiếp xúc trực tiếp đất trần; gắn thẻ mã lô ngay tại vườn.',
    steps: [
      'Kiểm tra trạng thái PHI trên nhật ký (phải đạt Đạt cách ly) và vệ sinh sạch tay, kéo, rổ/sọt chứa.',
      'Thu hái vào lúc sáng sớm hoặc chiều mát, loại bỏ ngay trái sâu bệnh hoặc dập nát riêng ra thùng phụ.',
      'Đặt nông sản trên bạt/pallet sạch — tuyệt đối không đặt trực tiếp lên đất trần.',
      'Đóng gói tách biệt theo từng mã lô thu hoạch (Lot ID) và gắn tem QR truy xuất nguồn gốc.',
    ],
    safetyTips: [
      'Không trộn lẫn nông sản từ vùng chưa đạt sơ kiểm hoặc ngoài vùng EUDR vào cùng lô hàng.',
      'Chỉ mở khóa xuất mã QR khi đạt đủ 4 điều kiện an toàn ở Sơ kiểm Mức 1.',
    ],
    keywords: ['thu hoạch', 'tách lô', 'sơ chế', 'chọn chín', 'hái chọn', 'đóng gói', 'rửa sạch'],
  },
];

export const findMethodGuide = (methodText = '', fallbackText = '') => {
  const primary = String(methodText || '').trim().toLowerCase();
  const secondary = String(fallbackText || '').trim().toLowerCase();
  if (!primary && !secondary) return null;

  if (primary) {
    const exact = FARMING_METHOD_GUIDES.find(
      (g) =>
        g.id.toLowerCase() === primary ||
        g.name.toLowerCase() === primary ||
        primary.includes(g.name.toLowerCase()) ||
        g.name.toLowerCase().includes(primary)
    );
    if (exact) return exact;

    const byKeywordPrimary = FARMING_METHOD_GUIDES.find((g) =>
      (g.keywords || []).some((kw) => primary.includes(kw))
    );
    if (byKeywordPrimary) return byKeywordPrimary;
  }

  if (secondary) {
    const byKeywordSecondary = FARMING_METHOD_GUIDES.find((g) =>
      (g.keywords || []).some((kw) => secondary.includes(kw))
    );
    if (byKeywordSecondary) return byKeywordSecondary;
  }

  return null;
};

export const extractLogMethod = (logItem) => {
  if (!logItem) return null;
  const noteText = String(logItem.note || '');
  const match = noteText.match(/Phương pháp:\s*([^|—\n]+)/i);
  if (match && match[1]?.trim()) {
    const methodName = match[1].trim();
    const guide = findMethodGuide(methodName, `${logItem.material || ''} ${noteText}`);
    return {
      methodName,
      guide,
      isCustom: !guide,
    };
  }
  const matched = findMethodGuide('', `${logItem.material || ''} ${noteText}`);
  if (matched) {
    return {
      methodName: matched.name,
      guide: matched,
      isCustom: false,
    };
  }
  return null;
};
