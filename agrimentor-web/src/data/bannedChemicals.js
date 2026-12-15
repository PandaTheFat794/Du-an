export const BANNED_CHEMICAL_GROUPS = [
  'Tất cả',
  'Thuốc trừ sâu cấm',
  'Thuốc trừ cỏ cấm',
  'Thuốc trừ bệnh cấm',
  'Phụ gia & Vật tư cấm',
];

export const BANNED_CHEMICALS_CATALOG = [
  {
    id: 'chlorpyrifos',
    name: 'Chlorpyrifos-ethyl',
    group: 'Thuốc trừ sâu cấm',
    legalBasis: 'QĐ 501/QĐ-BNN-BVTV & TT 10/2020/TT-BNNPTNT',
    hazard: 'Độc thần kinh cấp tính, tồn dư lâu trong đất/nông sản và gây trượt kiểm định MRL xuất khẩu.',
    aliases: ['chlorpyrifos', 'chlorpyrifos-ethyl', 'chlorpyrifos ethyl', 'clopyrifos', 'lorsban'],
  },
  {
    id: 'fipronil',
    name: 'Fipronil',
    group: 'Thuốc trừ sâu cấm',
    legalBasis: 'QĐ 501/QĐ-BNN-BVTV & TT 10/2020/TT-BNNPTNT',
    hazard: 'Độc hại nghiêm trọng đối với ong mật, thủy sinh và hệ sinh thái đồng ruộng.',
    aliases: ['fipronil', 'regent'],
  },
  {
    id: 'carbofuran',
    name: 'Carbofuran',
    group: 'Thuốc trừ sâu cấm',
    legalBasis: 'TT 03/2018/TT-BNNPTNT',
    hazard: 'Thuốc nhóm carbamate cực độc, có nguy cơ gây ngộ độc cấp tính và ô nhiễm nguồn nước ngầm.',
    aliases: ['carbofuran', 'furadan'],
  },
  {
    id: 'endosulfan',
    name: 'Endosulfan',
    group: 'Thuốc trừ sâu cấm',
    legalBasis: 'Công ước Stockholm / Danh mục cấm VN',
    hazard: 'Chất ô nhiễm hữu cơ khó phân hủy (POP), tích tụ sinh học và rối loạn nội tiết.',
    aliases: ['endosulfan', 'thiodan'],
  },
  {
    id: 'methamidophos',
    name: 'Methamidophos',
    group: 'Thuốc trừ sâu cấm',
    legalBasis: 'Danh mục thuốc BVTV cấm tại VN',
    hazard: 'Thuốc lân hữu cơ cực độc nhóm I, gây ức chế men cholinesterase và ngộ độc thần kinh.',
    aliases: ['methamidophos', 'monitor'],
  },
  {
    id: 'monocrotophos',
    name: 'Monocrotophos',
    group: 'Thuốc trừ sâu cấm',
    legalBasis: 'Danh mục thuốc BVTV cấm tại VN',
    hazard: 'Cực độc qua da và đường hô hấp đối với người phun, gây chết chim và thiên địch.',
    aliases: ['monocrotophos', 'azodrin'],
  },
  {
    id: 'ddt',
    name: 'DDT',
    group: 'Thuốc trừ sâu cấm',
    legalBasis: 'Công ước Stockholm POP — cấm tuyệt đối',
    hazard: 'Tồn lưu hàng chục năm trong môi trường đất, nước và mô mỡ, bị cấm tuyệt đối toàn cầu.',
    aliases: ['ddt', 'dichlorodiphenyltrichloroethane'],
  },
  {
    id: 'acephate',
    name: 'Acephate',
    group: 'Thuốc trừ sâu cấm',
    legalBasis: 'TT 10/2020/TT-BNNPTNT',
    hazard: 'Bị loại khỏi danh mục được phép sử dụng do chuyển hóa thành Methamidophos gây tồn dư độc hại.',
    aliases: ['acephate', 'orthene'],
  },
  {
    id: 'paraquat',
    name: 'Paraquat',
    group: 'Thuốc trừ cỏ cấm',
    legalBasis: 'QĐ 278/QĐ-BNN-BVTV',
    hazard: 'Cực độc không có thuốc giải đặc hiệu, gây tổn thương phổi và suy đa tạng không hồi phục.',
    aliases: ['paraquat', 'gramoxone', 'thuốc diệt cỏ cháy'],
  },
  {
    id: 'glyphosate',
    name: 'Glyphosate',
    group: 'Thuốc trừ cỏ cấm',
    legalBasis: 'QĐ 1186/QĐ-BNN-BVTV',
    hazard: 'Bị loại khỏi danh mục được phép tại Việt Nam do nguy cơ tồn dư và ảnh hưởng sức khỏe lâu dài.',
    aliases: ['glyphosate', 'roundup'],
  },
  {
    id: '24d',
    name: '2,4-D',
    group: 'Thuốc trừ cỏ cấm',
    legalBasis: 'QĐ 278/QĐ-BNN-BVTV',
    hazard: 'Thuốc trừ cỏ nội hấp có độc tính cao với hệ sinh thái thủy sinh và sức khỏe người tiếp xúc.',
    aliases: ['2,4-d', '2,4d', '2.4-d', '2,4-dichlorophenoxyacetic'],
  },
  {
    id: 'carbendazim',
    name: 'Carbendazim',
    group: 'Thuốc trừ bệnh cấm',
    legalBasis: 'QĐ 03/QĐ-BNN-BVTV',
    hazard: 'Nguy cơ gây đột biến tế bào, ảnh hưởng sinh sản và bị kiểm soát nghiêm ngặt ngưỡng MRL.',
    aliases: ['carbendazim', 'bavistin'],
  },
  {
    id: 'benomyl',
    name: 'Benomyl',
    group: 'Thuốc trừ bệnh cấm',
    legalBasis: 'QĐ 03/QĐ-BNN-BVTV',
    hazard: 'Chuyển hóa thành Carbendazim trong môi trường và nông sản, gây độc sinh sản và thai nhi.',
    aliases: ['benomyl', 'benlate'],
  },
  {
    id: 'thiophanate-methyl',
    name: 'Thiophanate-methyl',
    group: 'Thuốc trừ bệnh cấm',
    legalBasis: 'TT 10/2020/TT-BNNPTNT',
    hazard: 'Thuốc trừ nấm bị loại khỏi danh mục được phép tại Việt Nam do nguy cơ tồn dư vượt MRL.',
    aliases: ['thiophanate-methyl', 'thiophanate methyl', 'topsin'],
  },
  {
    id: 'auramine-o',
    name: 'Chất Vàng O (Auramine O) & Hóa chất bảo quản cấm',
    group: 'Phụ gia & Vật tư cấm',
    legalBasis: 'Luật ATTP & yêu cầu xuất khẩu',
    hazard: 'Phẩm màu công nghiệp/chất bảo quản độc hại gây ung thư, làm rớt thông quan xuất khẩu ngay lập tức.',
    aliases: [
      'vàng o',
      'auramine o',
      'auramine',
      'nhúng vàng o',
      'formol',
      'formaldehyde',
      'hàn the',
      'borax',
      'thuốc cấm',
    ],
  },
  {
    id: 'fresh-manure',
    name: 'Phân chuồng tươi chưa ủ hoai',
    group: 'Phụ gia & Vật tư cấm',
    legalBasis: 'TCVN 11892-1:2026 VietGAP',
    hazard: 'Chứa vi khuẩn E. coli, Salmonella, trứng giun sán và mầm bệnh gây ô nhiễm đất/nước nông sản.',
    aliases: ['phân chuồng tươi', 'phân tươi', 'phân bắc tươi', 'phân sống'],
  },
];

export const BANNED_OR_RISKY_KEYWORDS = BANNED_CHEMICALS_CATALOG.flatMap((item) => item.aliases);

function stripVietnameseDiacritics(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

function normalizeSearchText(str = '') {
  return String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function escapeRegExp(str = '') {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const WORD_BOUNDARY_ALIASES = new Set(['ddt', '2,4d', '2,4-d', '2.4-d', 'monitor']);

function matchesAlias(haystack, normalizedNoAccent, rawAlias) {
  const alias = normalizeSearchText(rawAlias);
  if (!alias) return false;
  const aliasNoAccent = normalizeSearchText(stripVietnameseDiacritics(alias));
  const useBoundary = aliasNoAccent.length <= 4 || WORD_BOUNDARY_ALIASES.has(aliasNoAccent);

  if (useBoundary) {
    const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(aliasNoAccent)}([^a-z0-9]|$)`, 'i');
    return pattern.test(haystack) || pattern.test(normalizedNoAccent);
  }
  return haystack.includes(alias) || normalizedNoAccent.includes(aliasNoAccent);
}

export function matchBannedChemical(text = '') {
  const haystack = normalizeSearchText(text);
  if (!haystack) return null;
  const normalizedNoAccent = normalizeSearchText(stripVietnameseDiacritics(haystack));

  for (const item of BANNED_CHEMICALS_CATALOG) {
    for (const alias of item.aliases) {
      if (matchesAlias(haystack, normalizedNoAccent, alias)) {
        return { item, matchedKeyword: alias };
      }
    }
  }
  return null;
}

export function buildBannedRefusalMessage(match) {
  if (!match || !match.item) return '';
  const { item } = match;
  return `[BỊ CẤM — TỪ CHỐI TRẢ LỜI] Câu hỏi có đề cập đến "${item.name}" (${item.group}) thuộc Danh mục hóa chất / vật tư cấm sử dụng trong nông nghiệp (${item.legalBasis}). Hệ thống Trợ lý AI từ chối cung cấp hướng dẫn, liều lượng hoặc bất kỳ nội dung nào liên quan đến chất cấm này. Yêu cầu đã được ghi nhận vào Nhật ký an toàn AI (M7).`;
}
