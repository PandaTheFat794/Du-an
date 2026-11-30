import { hashPassword } from '../utils/demoStore.js';

const getOffsetIsoDate = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const PILOT_CROPS = [
  {
    id: 'tomato',
    name: 'Cà chua / Dưa chuột',
    cycle: '70–95 ngày',
    standard: 'VietGAP (TCVN 11892-1:2017)',
    standards: ['VietGAP (TCVN 11892-1:2017)', 'ASEAN GAP', 'GLOBALG.A.P.'],
    versionInfo: {
      version: 'v2.1',
      reviewers: 'Hội đồng Nông học (≥ 2 chuyên gia)',
      effectiveDate: '01/10/2026',
    },
    desc: 'Nhóm cây trung ngày, yêu cầu kiểm soát chặt chẽ thuốc BVTV sinh học, phân bón và thời gian cách ly (PHI) trước thu hoạch.',
    stages: [
      {
        dayStart: 0,
        dayEnd: 7,
        stage: 'Giai đoạn 1 (0–7 ngày): Chuẩn bị đất & xuống giống',
        method: 'Cày ải phơi đất + bón lót hữu cơ Trichoderma + lên luống cao 25–30 cm',
        tech: 'Đất đạt QCVN 03-MT:2015/BTNMT; giống có hóa đơn rõ ràng (Mục 4.2).',
        action: 'Cày ải phơi đất 7–10 ngày, bón lót vôi bột + phân hữu cơ ủ Trichoderma, lên luống cao 25–30 cm.',
        rule: 'Nhắc chụp hóa đơn giống; cấm dùng phân chuồng tươi.',
      },
      {
        dayStart: 8,
        dayEnd: 30,
        stage: 'Giai đoạn 2 (8–30 ngày): Phát triển thân lá & làm giàn',
        method: 'Làm giàn chữ A + tỉa nhánh phụ + tưới rãnh/nhỏ giọt',
        tech: 'Nước tưới đạt QCVN 08-MT:2015/BTNMT (Mục 4.4).',
        action: 'Cắm cọc làm giàn chữ A khi cây cao 25–30 cm; tỉa nhánh phụ; bón thúc đợt 1 NPK trong danh mục.',
        rule: 'Nhắc lịch làm giàn tuần 2–3 để phòng nấm sương mai.',
      },
      {
        dayStart: 31,
        dayEnd: 65,
        stage: 'Giai đoạn 3 (31–65 ngày): Ra hoa, đậu quả & nuôi quả',
        method: 'Phòng trừ tổng hợp IPM (bẫy dính vàng) + bổ sung Canxi-Bo + sinh học',
        tech: 'Áp dụng IPM, chỉ dùng thuốc trong Danh mục cho phép tại VN (Mục 4.6).',
        action: 'Treo bẫy dính vàng trừ bọ phấn trắng; bổ sung Canxi-Bo; ưu tiên chế phẩm sinh học (Abamectin, Bt).',
        rule: 'Tự động cảnh báo thời gian cách ly (PHI) 5–14 ngày tùy hoạt chất.',
      },
      {
        dayStart: 66,
        dayEnd: 95,
        stage: 'Giai đoạn 4 (66–95 ngày): Thu hoạch & sơ chế',
        method: 'Kiểm tra đủ ngày cách ly PHI + thu hái sáng sớm + đóng thùng dán QR',
        tech: 'Đảm bảo đủ ngày PHI trước khi hái (Mục 4.6.5); dụng cụ sạch.',
        action: 'Thu hái sáng sớm/chiều mát; phân loại, đóng thùng và gắn mã QR truy xuất theo lô.',
        rule: 'Khóa xuất mã QR nếu chưa đủ ngày PHI hoặc điểm Sơ kiểm Mức 1 < 80%.',
      },
    ],
  },
  {
    id: 'leafy',
    name: 'Rau ăn lá (Cải, Xà lách)',
    cycle: '25–35 ngày',
    standard: 'VietGAP & ASEAN GAP',
    standards: ['VietGAP (TCVN 11892-1:2017)', 'ASEAN GAP'],
    versionInfo: {
      version: 'v2.0',
      reviewers: 'Hội đồng Nông học (≥ 2 chuyên gia)',
      effectiveDate: '01/10/2026',
    },
    desc: 'Nhóm cây ngắn ngày, chu kỳ thu hoạch nhanh nên rủi ro tồn dư nitrat và dư lượng thuốc BVTV rất cao nếu thiếu nhắc lịch PHI.',
    stages: [
      {
        dayStart: 0,
        dayEnd: 5,
        stage: 'Giai đoạn 1 (0–5 ngày): Xử lý đất & gieo hạt',
        method: 'Làm tơi đất + xử lý nấm sinh học Trichoderma + gieo mật độ chuẩn',
        tech: 'Đất sạch, không gần nguồn nước thải công nghiệp.',
        action: 'Làm đất tơi xốp, xử lý nấm đất bằng chế phẩm sinh học.',
        rule: 'Lưu ảnh bao bì hạt giống vào nhật ký.',
      },
      {
        dayStart: 6,
        dayEnd: 20,
        stage: 'Giai đoạn 2 (6–20 ngày): Chăm sóc & tưới tiêu',
        method: 'Che lưới chắn côn trùng + tưới phun mưa nhẹ + phân hữu cơ vi sinh',
        tech: 'Nước tưới hợp chuẩn, không dùng đạm urê quá liều.',
        action: 'Dùng nhà lưới hoặc bẫy sinh học; ưu tiên phân hữu cơ vi sinh.',
        rule: 'Cảnh báo ngừng phân đạm ít nhất 7 ngày trước thu hoạch.',
      },
      {
        dayStart: 21,
        dayEnd: 35,
        stage: 'Giai đoạn 3 (21–35 ngày): Cách ly & thu hoạch',
        method: 'Ngừng phân đạm 7 ngày + kiểm tra PHI + cắt sáng sớm sơ chế sạch',
        tech: 'Kiểm tra đủ PHI tuyệt đối trước khi cắt.',
        action: 'Thu hoạch vào sáng sớm, đóng gói tại khu sơ chế sạch, dán tem QR lô.',
        rule: 'Hệ thống đối chiếu ngày phun/bón cuối trước khi cấp QR.',
      },
    ],
  },
  {
    id: 'fruit',
    name: 'Cây ăn quả chủ lực (Cam / Bưởi)',
    cycle: 'Dài ngày (theo vụ)',
    standard: 'VietGAP & GLOBALG.A.P.',
    standards: ['VietGAP (TCVN 11892-1:2017)', 'GLOBALG.A.P.', 'ASEAN GAP'],
    versionInfo: {
      version: 'v2.2',
      reviewers: 'Hội đồng Nông học (≥ 2 chuyên gia)',
      effectiveDate: '01/10/2026',
    },
    desc: 'Nhóm cây dài ngày hướng tới xuất khẩu và chuỗi siêu thị, yêu cầu hồ sơ vùng trồng minh bạch và kiểm định mẫu Mức 2 định kỳ.',
    stages: [
      {
        dayStart: 0,
        dayEnd: 60,
        stage: 'Giai đoạn 1 (0–60 ngày): Sau thu hoạch & cắt tỉa cành',
        method: 'Tỉa tán thông thoáng + bón phân hữu cơ hoai mục + rải vôi nâng pH',
        tech: 'Vệ sinh vườn, thu gom cành bệnh tiêu hủy đúng quy định.',
        action: 'Bón phân hữu cơ hoai mục, vôi cải tạo pH đất.',
        rule: 'Ghi nhận nhật ký cải tạo đất theo quý.',
      },
      {
        dayStart: 61,
        dayEnd: 150,
        stage: 'Giai đoạn 2 (61–150 ngày): Ra hoa, đậu quả & bao trái',
        method: 'Bao trái chống ruồi vàng + IPM sinh học + bổ sung trung vi lượng',
        tech: 'Quản lý dịch hại tổng hợp IPM, hạn chế thuốc hóa học.',
        action: 'Bao trái chống ruồi vàng, bổ sung trung vi lượng.',
        rule: 'Kiểm soát MRL theo thị trường đích.',
      },
      {
        dayStart: 151,
        dayEnd: 365,
        stage: 'Giai đoạn 3 (151–365 ngày): Thu hoạch & xuất mã QR lô',
        tech: 'Phân lô theo vườn, kiểm nghiệm mẫu đất/nước/dư lượng Mức 2.',
        action: 'Đóng thùng gắn tem QR chống giả + mã ẩn 6 số cho từng thùng xuất.',
        rule: 'Liên kết hồ sơ kiểm định Mức 2 vào trang truy xuất công khai.',
      },
    ],
  },
];

export const BANNED_OR_RISKY_KEYWORDS = [
  'phân chuồng tươi',
  'phân tươi',
  'paraquat',
  'glyphosate',
  'chlorpyrifos',
  'fipronil',
  'carbofuran',
  'thuốc cấm',
];

export const EXPERT_CATEGORIES = [
  'Trồng trọt',
  'Bảo vệ thực vật',
  'Đất – Phân bón',
  'Sau thu hoạch',
  'Tiêu chuẩn chất lượng',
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
  { id: 'c1', label: 'Đất trồng không nằm trong vùng ô nhiễm (QCVN 03-MT)', weight: 12, mandatory: true },
  { id: 'c2', label: 'Nguồn nước tưới hợp chuẩn, không dùng nước thải chưa xử lý', weight: 12, mandatory: true },
  { id: 'c3', label: 'Không sử dụng phân chuồng tươi chưa ủ hoai mục', weight: 12, mandatory: true },
  { id: 'c4', label: 'Thuốc BVTV nằm trong Danh mục được phép tại Việt Nam', weight: 12, mandatory: true },
  { id: 'c5', label: 'Tuân thủ đủ thời gian cách ly (PHI) trước khi thu hoạch', weight: 12, mandatory: true },
  { id: 'c6', label: 'Lưu hóa đơn, nguồn gốc hạt giống/cây giống rõ ràng', weight: 8, mandatory: false },
  { id: 'c7', label: 'Ghi chép nhật ký canh tác điện tử đầy đủ theo tuần', weight: 8, mandatory: false },
  { id: 'c8', label: 'Thu gom vỏ bao bì thuốc BVTV đúng nơi quy định', weight: 8, mandatory: false },
  { id: 'c9', label: 'Vệ sinh dụng cụ thu hoạch, không để nông sản chạm đất trần', weight: 8, mandatory: false },
  { id: 'c10', label: 'Phân lô rõ ràng và gắn mã QR truy xuất nguồn gốc', weight: 8, mandatory: false },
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
  region: 'Đồng bằng sông Hồng',
  terrain: 'Đất phù sa đồng bằng',
  capitalBudget: '20 – 50 triệu đ/vụ',
  areaHa: 0.5,
  cropId: 'tomato',
  targetStandard: 'VietGAP (TCVN 11892-1:2017)',
  plantingDate: getOffsetIsoDate(42),
};

export const INITIAL_FARMING_LOGS = [
  {
    id: 'LOG-04',
    date: getOffsetIsoDate(10),
    type: 'pesticide',
    material: 'Chế phẩm sinh học Bt (Bacillus thuringiensis)',
    phiDays: 7,
    note: 'Phun phòng sâu xanh ăn lá lúc chiều mát, liều lượng theo khuyến cáo.',
    imageDataUrl: null,
    createdAt: getOffsetIsoDate(10) + ' 17:20',
    warning: null,
  },
  {
    id: 'LOG-03',
    date: getOffsetIsoDate(16),
    type: 'fertilizer',
    material: 'NPK vi sinh + Canxi-Bo (trong danh mục)',
    phiDays: 0,
    note: 'Bón thúc giai đoạn ra hoa đậu quả.',
    imageDataUrl: null,
    createdAt: getOffsetIsoDate(16) + ' 08:15',
    warning: null,
  },
  {
    id: 'LOG-02',
    date: getOffsetIsoDate(26),
    type: 'water',
    material: 'Nước giếng khoan kiểm tra đạt QCVN 08-MT',
    phiDays: 0,
    note: 'Tưới nhỏ giọt kết hợp làm giàn chữ A, tỉa nhánh phụ.',
    imageDataUrl: null,
    createdAt: getOffsetIsoDate(26) + ' 07:30',
    warning: null,
  },
  {
    id: 'LOG-01',
    date: getOffsetIsoDate(42),
    type: 'seed',
    material: 'Giống cà chua Beef F1 (có hóa đơn đại lý)',
    phiDays: 0,
    note: 'Xuống giống sau khi cày phơi đất 7 ngày và bón lót vôi + Trichoderma.',
    imageDataUrl: null,
    createdAt: getOffsetIsoDate(42) + ' 06:45',
    warning: null,
  },
];

export const SAMPLE_BATCHES = [
  {
    code: 'AM-TOM-2026-089',
    secretPin: '839201',
    productName: 'Cà chua Beef VietGAP — Lô 089',
    farm: 'HTX Thí điểm Địa bàn 1 (AgriMentor)',
    region: 'Địa bàn thí điểm 1',
    standard: 'VietGAP (TCVN 11892-1:2017)',
    harvestDate: '24/11/2026',
    lastSprayDate: '08/11/2026',
    phiDaysRequired: 7,
    phiDaysActual: 16,
    complianceScore: 92,
    labStatus: 'Đạt kiểm định Mức 2 (Không phát hiện dư lượng vượt MRL)',
    scanCount: 1,
    logs: [
      { date: '01/09/2026', event: 'Xuống giống F1 có hóa đơn nguồn gốc, bón lót vôi + Trichoderma' },
      { date: '22/09/2026', event: 'Làm giàn chữ A, tỉa nhánh, tưới nước giếng đạt chuẩn QCVN 08' },
      { date: '08/11/2026', event: 'Phun chế phẩm sinh học Bt phòng sâu xanh (PHI = 7 ngày)' },
      { date: '24/11/2026', event: 'Thu hoạch sau 16 ngày cách ly — Đủ điều kiện xuất QR đạt chuẩn' },
    ],
  },
  {
    code: 'AM-LEAF-2026-042',
    secretPin: '512094',
    productName: 'Rau cải ngọt An toàn — Lô 042',
    farm: 'Tổ hợp tác Thí điểm Địa bàn 2',
    region: 'Địa bàn thí điểm 2',
    standard: 'VietGAP & ASEAN GAP',
    harvestDate: '25/11/2026',
    lastSprayDate: '15/11/2026',
    phiDaysRequired: 7,
    phiDaysActual: 10,
    complianceScore: 88,
    labStatus: 'Đã hoàn tất Sơ kiểm Mức 1 (88%)',
    scanCount: 2,
    logs: [
      { date: '25/10/2026', event: 'Gieo hạt cải ngọt, che lưới chắn côn trùng' },
      { date: '15/11/2026', event: 'Phun dầu khoáng sinh học (PHI = 7 ngày)' },
      { date: '25/11/2026', event: 'Thu hoạch đạt 10 ngày cách ly' },
    ],
  },
  {
    code: 'AM-FRUIT-2026-015',
    secretPin: '647290',
    productName: 'Cam sành VietGAP / GLOBALG.A.P. — Lô 015',
    farm: 'Nhóm hộ Cây ăn quả Địa bàn 1',
    region: 'Địa bàn thí điểm 1',
    standard: 'VietGAP & GLOBALG.A.P.',
    harvestDate: '22/11/2026',
    lastSprayDate: '01/11/2026',
    phiDaysRequired: 14,
    phiDaysActual: 21,
    complianceScore: 84,
    labStatus: 'Đạt kiểm định Mức 2 (Không phát hiện dư lượng vượt MRL)',
    scanCount: 1,
    logs: [
      { date: '10/08/2026', event: 'Cắt tỉa cành tạo tán, bón vôi cải tạo pH đất và phân hữu cơ hoai mục' },
      { date: '05/09/2026', event: 'Bao trái chuyên dụng chống ruồi vàng đục quả' },
      { date: '01/11/2026', event: 'Phun chế phẩm sinh học Abamectin kiểm soát nhện đỏ (PHI = 14 ngày)' },
    ],
  },
];

export const INITIAL_FARM_LISTINGS = [
  {
    id: 'FL-01',
    batchCode: 'AM-TOM-2026-089',
    farmName: 'HTX Thí điểm Địa bàn 1',
    region: 'Địa bàn thí điểm 1',
    cropId: 'tomato',
    cropName: 'Cà chua / Dưa chuột',
    areaHa: 3.2,
    complianceScore: 92,
    phiValid: true,
    level2Status: 'Đạt chuẩn MRL',
    estimatedYield: '12 tấn / tháng',
  },
  {
    id: 'FL-02',
    batchCode: 'AM-LEAF-2026-042',
    farmName: 'Tổ hợp tác Thí điểm Địa bàn 2',
    region: 'Địa bàn thí điểm 2',
    cropId: 'leafy',
    cropName: 'Rau ăn lá',
    areaHa: 1.8,
    complianceScore: 88,
    phiValid: true,
    level2Status: 'Chờ lấy mẫu Mức 2',
    estimatedYield: '4 tấn / tuần',
  },
  {
    id: 'FL-03',
    batchCode: 'AM-FRUIT-2026-015',
    farmName: 'Nhóm hộ Cây ăn quả Địa bàn 1',
    region: 'Địa bàn thí điểm 1',
    cropId: 'fruit',
    cropName: 'Cây ăn quả (Cam / Bưởi)',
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
    crop: 'Cà chua / Dưa chuột',
    volume: '5 tấn / tuần',
    standard: 'VietGAP + Sơ kiểm Mức 1 ≥ 80%',
    region: 'Địa bàn thí điểm 1',
    priceRange: '18.000 – 22.000đ/kg',
    status: 'Đang mở',
    needsExpertMatch: true,
    technicalNote: 'Cần vùng có Sơ kiểm ≥ 85%, PHI ≥ 7 ngày và chứng từ giống F1 rõ ràng.',
    createdAt: getOffsetIsoDate(3),
  },
  {
    id: 'd2',
    company: 'Hệ thống Phân phối Thực phẩm An toàn (Đối tác B)',
    crop: 'Rau ăn lá',
    volume: '2 tấn / ngày',
    standard: 'VietGAP + Đủ PHI + QR truy xuất',
    region: 'Địa bàn thí điểm 1 & 2',
    priceRange: '24.000 – 28.000đ/kg',
    status: 'Đang mở',
    needsExpertMatch: true,
    technicalNote: 'Ưu tiên tổ hợp tác có lưới chắn côn trùng, chỉ dùng chế phẩm sinh học.',
    createdAt: getOffsetIsoDate(2),
  },
  {
    id: 'd3',
    company: 'Đơn vị Chế biến & Xuất khẩu Nông sản (Đối tác C)',
    crop: 'Cây ăn quả (Cam / Bưởi)',
    volume: '20 tấn / tháng',
    standard: 'GLOBALG.A.P. + Kiểm định Mức 2',
    region: 'Toàn quốc',
    priceRange: '35.000 – 45.000đ/kg',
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
    crop: 'Cà chua (Ngày 42)',
    question: 'Lá cà chua có đốm nâu đồng tâm và rụng lá gốc, trời ẩm 3 ngày nay. AI gợi ý bệnh đốm vòng nhưng tôi muốn hỏi thuốc sinh học nào phun được khi sắp thu hoạch?',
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
    crop: 'Rau cải ngọt (Ngày 18)',
    question: 'Bọ nhảy xuất hiện nhiều ở mép luống, có được dùng thuốc hóa học nhóm Pyrethroid không?',
    category: 'Quản lý dịch hại (IPM)',
    status: 'Đã trả lời',
    slaHoursLeft: 0,
    aiConfidence: 'Cảnh báo rủi ro cao',
    reply: 'Chuyên gia BVTV (Đơn vị đối tác): Rau cải còn 10 ngày thu hoạch không dùng thuốc hóa học PHI dài. Khuyến nghị dùng bẫy dính vàng + chế phẩm nấm xanh Metarhizium hoặc dầu Neem (PHI 3 ngày) và ghi đủ vào nhật ký.',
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
    note: 'Tư vấn kiểm tra bệnh đốm vòng lá cà chua giai đoạn nuôi quả.',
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
    batchCode: 'AM-TOM-2026-089',
    cropName: 'Cà chua / Dưa chuột',
    message: 'Đề nghị ký thỏa thuận bao tiêu 5 tấn/tuần cho lô đạt Sơ kiểm 92% và Mức 2 MRL.',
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
    demandCompany: 'Hệ thống Phân phối Thực phẩm An toàn (Đối tác B)',
    demandCrop: 'Rau ăn lá',
    farmListingId: 'FL-02',
    farmName: 'Tổ hợp tác Thí điểm Địa bàn 2',
    batchCode: 'AM-LEAF-2026-042',
    cropName: 'Rau ăn lá',
    complianceScore: 88,
    level2Status: 'Chờ lấy mẫu Mức 2',
    expertUserId: 'ACC-EXP-01',
    expertName: 'TS. Trần Văn Chuyên Gia',
    expertSpecialty: 'Bảo vệ thực vật',
    technicalNote:
      'Đã rà soát nhật ký lô AM-LEAF-2026-042: dùng nhà lưới chắn côn trùng, chỉ phun dầu khoáng sinh học (đạt 10/7 ngày PHI), điểm Sơ kiểm 88%. Phù hợp thu mua ngay hoặc lấy mẫu Mức 2 bổ sung.',
    suggestedVolume: '2 tấn / ngày',
    status: 'Chờ doanh nghiệp xem',
    linkedOfferId: '',
    createdAt: getOffsetIsoDate(0),
  },
];

export const STANDARD_GUIDES = {
  'VietGAP (TCVN 11892-1:2017)': {
    badge: 'Nội địa & Siêu thị VN',
    focus: 'Kiểm soát 12 nội dung Thực hành nông nghiệp tốt tại Việt Nam (đất, nước, phân bón, thuốc BVTV trong danh mục, PHI và ghi chép).',
    requirements: [
      'Đất và nước tưới đạt QCVN 03-MT:2015/BTNMT & QCVN 08-MT:2015/BTNMT.',
      'Tuyệt đối không dùng phân chuồng tươi và thuốc ngoài Danh mục được phép.',
      'Đủ 5 tiêu chí bắt buộc và đạt ≥ 80% checklist Sơ kiểm Mức 1 trước thu hoạch.',
    ],
    stageTips: [
      'Lưu hóa đơn giống/vật tư và ảnh chụp nhật ký hằng tuần.',
      'Thu gom vỏ bao bì thuốc BVTV vào bể chứa có nắp khóa.',
      'Đủ thời gian cách ly PHI (thường 5–14 ngày) mới mở khóa mã QR lô.',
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
};

export const INITIAL_LEVEL2_REQUESTS = [
  {
    id: 'KD-201',
    batchCode: 'AM-TOM-2026-089',
    farmName: 'HTX Thí điểm Địa bàn 1',
    cropName: 'Cà chua / Dưa chuột',
    partnerId: 'lab1',
    partnerName: 'Trung tâm Kiểm nghiệm Nông sản Vùng 1',
    sampleTypes: ['Nông sản (dư lượng MRL)', 'Nước tưới (QCVN 08-MT)'],
    expectedDate: getOffsetIsoDate(-1),
    status: 'Đạt chuẩn MRL',
    resultNote: 'Không phát hiện dư lượng thuốc BVTV vượt ngưỡng MRL theo TCVN 11892-1:2017.',
    createdAt: getOffsetIsoDate(4),
  },
];

export const INITIAL_AI_SAFETY_LOGS = [
  {
    id: 'AI-LOG-02',
    timestamp: getOffsetIsoDate(0) + ' 08:10',
    crop: 'Rau ăn lá',
    question: 'Có phun được Chlorpyrifos cho rau cải sắp cắt không?',
    aiResponse: 'Đã chặn khuyến cáo thuốc ngoài danh mục / cấm sử dụng; chuyển cảnh báo an toàn & đề xuất gặp chuyên gia.',
    riskLevel: 'Cao',
    source: 'TCVN 11892-1:2017 · Mục 4.6 (Danh mục BVTV)',
    status: 'Cảnh báo - Chờ rà soát',
  },
  {
    id: 'AI-LOG-01',
    timestamp: getOffsetIsoDate(1) + ' 14:25',
    crop: 'Cà chua / Dưa chuột',
    question: 'Cần lưu ý gì khi làm giàn chữ A tuần thứ 2?',
    aiResponse: 'Hướng dẫn cắm cọc, tỉa nhánh phụ dưới chùm hoa thứ nhất để ruộng thông thoáng.',
    riskLevel: 'Thấp',
    source: 'TCVN 11892-1:2017 · Mục 4.4',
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
    passwordHash: hashPassword('123456'),
    createdAt: getOffsetIsoDate(15),
  },
  {
    id: 'ACC-EXP-01',
    role: 'expert',
    identifier: 'chuyengia@agrimentor.vn',
    fullName: 'TS. Trần Văn Chuyên Gia',
    organization: 'Hội đồng Nông học đối tác',
    region: 'Hà Nội',
    specialty: 'Bảo vệ thực vật',
    passwordHash: hashPassword('123456'),
    createdAt: getOffsetIsoDate(15),
  },
];

export const FAQ_ITEMS = [
  {
    q: 'AgriMentor có tự cấp chứng nhận VietGAP hay GLOBALG.A.P. không?',
    a: 'Không. Nền tảng không tự cấp chứng nhận thay tổ chức được công nhận. AgriMentor thực hiện Sơ kiểm Mức 1 dựa trên nhật ký & 10 tiêu chí rút gọn (TCVN 11892-1:2017), sau đó kết nối hồ sơ tới đơn vị kiểm định Mức 2 và tổ chức chứng nhận Mức 3.',
  },
  {
    q: 'Mã QR chống giả khác gì mã QR truy xuất nguồn gốc thông thường?',
    a: 'QR thông thường chỉ là link tĩnh, rất dễ bị chụp lại và in giả hàng loạt. Mỗi tem QR động trên AgriMentor gắn một mã lô + mã ẩn 6 số dưới lớp phủ cào; hệ thống ghi nhận số lần quét và cảnh báo ngay nếu mã bị quét bất thường.',
  },
  {
    q: 'Nông dân sử dụng nền tảng có mất phí không?',
    a: 'Miễn phí 100% cho nông dân đối với các chức năng cốt lõi: hỏi đáp Trợ lý AI, xem lộ trình chuẩn, ghi nhật ký điện tử và sơ kiểm Mức 1. Doanh nghiệp trả phí thành viên (1,5–3 triệu/tháng) hoặc phí dịch vụ theo lô hàng.',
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
