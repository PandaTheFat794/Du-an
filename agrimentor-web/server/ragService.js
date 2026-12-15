import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { matchBannedChemical, buildBannedRefusalMessage } from '../src/data/bannedChemicals.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KB_PATH = path.join(__dirname, 'knowledgeBase.json');
let KNOWLEDGE_BASE = JSON.parse(fs.readFileSync(KB_PATH, 'utf8'));

export function getKnowledgeBase() {
  return KNOWLEDGE_BASE;
}

export function upsertKnowledgeDoc(docInput = {}) {
  const source = String(docInput.source || '').trim();
  const content = String(docInput.content || '').trim();
  if (!source || !content) {
    throw new Error('Thiếu tên nguồn trích dẫn hoặc nội dung tri thức.');
  }
  const id = String(docInput.id || `KB-${Date.now().toString().slice(-6)}`).trim();
  const cropIds =
    Array.isArray(docInput.cropIds) && docInput.cropIds.length > 0
      ? docInput.cropIds
      : ['rice', 'coffee', 'durian', 'dragonfruit', 'pepper', 'cashew', 'rubber', 'tea', 'sweetpotato'];
  const keywords = Array.isArray(docInput.keywords)
    ? docInput.keywords.map((k) => String(k).trim()).filter(Boolean)
    : String(docInput.keywords || '')
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean);

  const nextDoc = {
    id,
    cropIds,
    source,
    version: String(docInput.version || 'v2.2').trim(),
    reviewer: String(docInput.reviewer || 'Hội đồng Nông học').trim(),
    updatedAt: new Date().toISOString().slice(0, 10),
    keywords: keywords.length > 0 ? keywords : [source.toLowerCase()],
    content,
  };

  const existingIdx = KNOWLEDGE_BASE.findIndex((item) => item.id === id);
  if (existingIdx >= 0) {
    KNOWLEDGE_BASE = KNOWLEDGE_BASE.map((item, idx) => (idx === existingIdx ? nextDoc : item));
  } else {
    KNOWLEDGE_BASE = [nextDoc, ...KNOWLEDGE_BASE];
  }
  fs.writeFileSync(KB_PATH, JSON.stringify(KNOWLEDGE_BASE, null, 2) + '\n', 'utf8');
  return nextDoc;
}

const OFF_TOPIC_PATTERNS =
  /(viết văn|tả mẹ|tả bố|tả cha|tả người|tả cảnh|làm thơ|sáng tác thơ|kể chuyện|viết truyện|tiểu thuyết|viết code|lập trình|python|javascript|c\+\+|html|css|giải toán|phương trình|tích phân|đạo hàm|dịch tiếng|bóng đá|tình yêu|thất tình|xem bói|tử vi|cung hoàng đạo|chính trị|nấu ăn|công thức nấu|món ăn|tóm tắt phim|review phim|chơi game|xin việc|viết cv|chứng khoán|bitcoin|crypto)/i;

const AGRI_DOMAIN_TERMS = [
  'cây', 'trồng', 'vườn', 'ruộng', 'luống', 'đất', 'nước', 'tưới', 'giếng', 'mương',
  'giống', 'hạt', 'lúa', 'cà phê', 'sầu riêng', 'thanh long', 'hồ tiêu', 'tiêu', 'điều', 'cao su', 'chè', 'khoai lang',
  'lá', 'rễ', 'thân', 'ngọn', 'hoa', 'quả', 'trái', 'tỉa', 'bao trái', 'cạo mủ', 'đốn chè', 'gieo sạ',
  'phân', 'đạm', 'urê', 'lân', 'kali', 'npk', 'vôi', 'hữu cơ', 'vi sinh', 'trichoderma',
  'thuốc', 'bvtv', 'sâu', 'bệnh', 'nấm', 'vi khuẩn', 'virus', 'đốm', 'sương mai', 'thán thư', 'đạo ôn', 'sùng hà',
  'bọ', 'rầy', 'rệp', 'nhện', 'ruồi vàng', 'bẫy', 'neem', 'abamectin', 'matrine', 'bt', 'metarhizium',
  'phi', 'cách ly', 'mrl', 'dư lượng', 'nitrat', 'kim loại nặng', 'cadimi', 'vàng o', 'ec', 'mặn', 'ph',
  'vietgap', 'srp', 'awd', 'eudr', 'puc', 'phc', 'rainforest', 'fairtrade', 'organic', 'globalgap', 'globalg.a.p', 'gap', 'tcvn', 'qcvn', '372',
  'nhật ký', 'sơ kiểm', 'kiểm định', 'mức 1', 'mức 2', 'qr', 'mã lô', 'truy xuất',
  'thu hoạch', 'bảo quản', 'sơ chế', 'đóng thùng', 'vỏ bao bì', 'chuyên gia', 'htx',
  'doanh nghiệp', 'thu mua', 'tuần này', 'giai đoạn', 'mùa vụ', 'thời tiết', 'mưa', 'ẩm',
  'nông sản', 'nông nghiệp', 'canh tác', 'chăm sóc', 'bón', 'phun', 'hái', 'cắt',
];

export function isAgricultureRelevant(question = '', hasImage = false) {
  if (hasImage) return true;
  const lower = String(question || '').trim().toLowerCase();
  if (!lower) return true;
  if (OFF_TOPIC_PATTERNS.test(lower)) return false;

  const kbKeywords = KNOWLEDGE_BASE.flatMap((doc) => doc.keywords || []);
  const allTerms = [...AGRI_DOMAIN_TERMS, ...kbKeywords];
  if (allTerms.some((term) => lower.includes(String(term).toLowerCase()))) {
    return true;
  }

  if (/^(xin\s*)?(chào|hello|hi|cảm ơn|thank|ok|vâng|dạ|rõ rồi)[!.\s]*$/i.test(lower)) {
    return true;
  }

  return false;
}

function stripVietnameseAccents(text = '') {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export function retrieveRelevantDocs(query = '', cropId = 'rice', topK = 3, targetStandard = '') {
  const normalized = String(query || '').toLowerCase();
  const unaccented = stripVietnameseAccents(query);
  const stdLower = String(targetStandard || '').toLowerCase();
  const scored = KNOWLEDGE_BASE.map((doc) => {
    let score = doc.cropIds.includes(cropId) ? 2 : 0;
    const srcLower = String(doc.source || '').toLowerCase();
    if (stdLower.includes('asean') && srcLower.includes('asean')) {
      score += 4;
    } else if (stdLower.includes('global') && srcLower.includes('globalg.a.p')) {
      score += 4;
    } else if (stdLower.includes('vietgap') && srcLower.includes('tcvn 11892')) {
      score += 2;
    }
    for (const kw of doc.keywords || []) {
      const kwLower = String(kw).toLowerCase();
      const kwUnaccented = stripVietnameseAccents(kwLower);
      if (
        normalized.includes(kwLower) ||
        (kwUnaccented.length >= 3 && unaccented.includes(kwUnaccented))
      ) {
        score += kwLower.includes(' ') ? 8 : 4;
      }
    }
    return { doc, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK).map((s) => s.doc);
}

export function sanitizeExpertText(text = '') {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/^\s*\*\s+/gm, '- ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/\*/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function buildLocalRagAnswer({
  question,
  cropName,
  cropAgeDays,
  region,
  terrain,
  capitalBudget,
  fertilizerMethod,
  cultivationMethod,
  phiStatus,
  hasImage,
  docs,
}) {
  const lower = String(question || '').toLowerCase();
  const unaccented = stripVietnameseAccents(lower);
  const topHasKeywordMatch = (docs[0]?.keywords || []).some((kw) => {
    const kwLower = String(kw).toLowerCase();
    const kwUnaccented = stripVietnameseAccents(kwLower);
    return (
      lower.includes(kwLower) ||
      (kwUnaccented.length >= 3 && unaccented.includes(kwUnaccented))
    );
  });
  if (!hasImage && question.trim().length < 18 && !topHasKeywordMatch) {
    return {
      answer: sanitizeExpertText(
        `Với ${cropName} khoảng ${cropAgeDays} ngày tuổi, để bắt đúng tình trạng ngoài ruộng, bạn kiểm tra giúp tôi 3 điểm sau:\n1. Vết bệnh hoặc sâu hại đang nằm ở lá gốc, ngọn non hay trên trái?\n2. Ba ngày vừa rồi ruộng có bị mưa ẩm kéo dài hay tưới vào chiều tối không?\n3. Đợt bón phân hoặc phun thuốc gần nhất bạn thực hiện cách đây mấy ngày?`
      ),
      source: `${docs[0]?.source || 'TCVN 11892-1:2026'} · Tư vấn trực tiếp`,
      riskLevel: 'Thấp',
      isRisky: false,
      mode: 'rag-local',
    };
  }

  const phiContext = phiStatus?.hasSpray
    ? `Theo sổ nhật ký, lần phun gần nhất đã cách đây ${phiStatus.daysSinceLastSpray} ngày (cần tối thiểu ${phiStatus.requiredPhi} ngày cách ly).`
    : 'Ruộng chưa ghi nhận đợt phun thuốc BVTV nào gần đây nên khá thuận lợi nếu cần xử lý sinh học.';

  const methodSummary = [fertilizerMethod, cultivationMethod].filter(Boolean).join(' · ');
  const fieldNote = terrain || capitalBudget || methodSummary
    ? `\n\nLưu ý theo điều kiện vườn (${[region, terrain, capitalBudget, methodSummary].filter(Boolean).join(' · ')}): ưu tiên làm rãnh thoát nước/tủ gốc phù hợp địa thế và chọn vật tư sinh học vừa mức ngân sách vụ.`
    : '';

  const isPestOrSpray =
    hasImage ||
    lower.includes('thuốc') ||
    lower.includes('sâu') ||
    lower.includes('bệnh') ||
    lower.includes('liều') ||
    lower.includes('đốm');

  const topDoc = docs[0] || KNOWLEDGE_BASE[0];
  const secondDoc = docs[1];
  const synthesized = secondDoc
    ? `${topDoc.content}\n\nLưu ý thêm ngoài đồng: ${secondDoc.content}`
    : topDoc.content;

  return {
    answer: sanitizeExpertText(
      `Với ${cropName} ở giai đoạn ${cropAgeDays} ngày tuổi, bạn xử lý theo hướng sau:\n\n${synthesized}\n\n${phiContext}${fieldNote}${
        hasImage
          ? ' Tôi đã nhận ảnh lá cây bạn gửi; nếu thấy đốm bệnh lan nhanh quá 10% số cây trên luống, bạn bấm "Hỏi Chuyên gia thật" để kỹ sư xem kỹ ảnh và chốt phương án kịp thời.'
          : ''
      }`
    ),
    source: docs.slice(0, 2).map((d) => d.source).join(' | '),
    riskLevel: isPestOrSpray ? 'Trung bình' : 'Thấp',
    isRisky: isPestOrSpray,
    mode: 'rag-local',
  };
}

async function callGeminiWithRag({
  apiKey,
  question,
  cropName,
  cropAgeDays,
  targetStandard,
  region,
  terrain,
  capitalBudget,
  areaHa,
  fertilizerMethod,
  cultivationMethod,
  phiStatus,
  imageDataUrl,
  docs,
  history = [],
}) {
  const contextText = docs
    .map((d, idx) => `[Nguồn ${idx + 1}: ${d.source}]\n${d.content}`)
    .join('\n\n');

  const phiSummary = phiStatus?.hasSpray
    ? `Lần phun gần nhất cách đây ${phiStatus.daysSinceLastSpray} ngày (yêu cầu PHI ≥ ${phiStatus.requiredPhi} ngày, trạng thái: ${phiStatus.phiValid ? 'Đạt' : 'Chưa đủ'}).`
    : 'Chưa có lần phun thuốc BVTV nào trong nhật ký.';

  const systemInstruction = [
    'Bạn là kỹ sư nông học thực địa nhiều năm kinh nghiệm tại Việt Nam, đang trao đổi trực tiếp với người trồng qua ứng dụng AgriMentor.',
    'PHẠM VI BẮT BUỘC:',
    '0. Bạn CHỈ tư vấn các vấn đề thuộc lĩnh vực trồng trọt, chăm sóc cây trồng, đất, nước tưới, phân bón, phòng trừ sâu bệnh, tiêu chuẩn GAP, thời gian cách ly PHI và truy xuất nguồn gốc nông sản. Nếu người dùng hỏi hoặc nhờ làm việc ngoài phạm vi (như viết văn, làm thơ, kể chuyện, viết code, giải toán, nấu ăn, giải trí...), HÃY TỪ CHỐI LỊCH SỰ trong 1-2 câu và mời họ hỏi về vườn trồng.',
    'PHONG CÁCH TRẢ LỜI NHƯ CHUYÊN GIA THẬT:',
    '1. Nói chuyện tự nhiên, đi thẳng vào nguyên nhân và cách xử lý ngoài ruộng. Tuyệt đối KHÔNG mở đầu máy móc kiểu "Ngữ cảnh Cây lúa (43 ngày tuổi)..." hay "Dựa trên kho tri thức...".',
    '2. Chỉ khuyến cáo kỹ thuật, phân bón và chế phẩm BVTV nằm trong TÀI LIỆU THAM CHIẾU ĐÃ DUYỆT bên dưới; tuyệt đối không tự bịa tên hoặc liều lượng thuốc hóa học ngoài danh mục.',
    '3. TUYỆT ĐỐI KHÔNG dùng ký tự markdown như *, **, #, hay gạch đầu dòng bằng dấu sao. Chỉ viết đoạn văn ngắn gọn hoặc đánh số 1., 2., 3. rõ ràng, dễ đọc trên điện thoại.',
    '4. Nếu thông tin mô tả còn thiếu, hỏi lại 2-3 câu thực tế về vị trí vết bệnh trên lá/quả, thời tiết 2-3 ngày qua và lần bón/phun gần nhất.',
    '5. Khi gặp ca bệnh nặng, lan nhanh hoặc liên quan thuốc hóa học, nhắc người trồng bấm nút "Hỏi Chuyên gia thật" để kỹ sư trực tiếp xem vườn/ảnh trong 24 giờ.',
    '6. Xưng "tôi" và gọi người trồng là "bạn". Không cần lặp lại danh sách nguồn trích dẫn dài dòng ở cuối vì giao diện đã hiển thị thẻ Nguồn duyệt riêng.',
    '',
    `THÔNG TIN VƯỜN HIỆN TẠI: Cây ${cropName}, ${cropAgeDays} ngày tuổi, đang hướng tới chuẩn ${targetStandard}.${
      region ? ` Vùng: ${region}.` : ''
    }${terrain ? ` Địa thế đất: ${terrain}.` : ''}${
      areaHa ? ` Diện tích: ${areaHa} ha.` : ''
    }${capitalBudget ? ` Mức vốn vụ: ${capitalBudget} (hãy gợi ý giải pháp và vật tư phù hợp địa thế và ngân sách này).` : ''}${
      fertilizerMethod ? ` Hình thức bón phân: ${fertilizerMethod}.` : ''
    }${cultivationMethod ? ` Phương pháp canh tác: ${cultivationMethod}.` : ''} ${phiSummary}`,
    '',
    'TÀI LIỆU THAM CHIẾU ĐÃ DUYỆT:',
    contextText,
  ].join('\n');

  const parts = [{ text: question }];
  if (imageDataUrl && imageDataUrl.startsWith('data:image/')) {
    const [meta, base64Data] = imageDataUrl.split(',');
    const mimeType = meta.replace('data:', '').replace(';base64', '') || 'image/jpeg';
    if (base64Data) {
      parts.push({ inlineData: { mimeType, data: base64Data } });
    }
  }

  const historyContents = Array.isArray(history)
    ? history
        .slice(-6)
        .filter((h) => h && typeof h.text === 'string' && h.text.trim())
        .map((h) => ({
          role: h.role === 'ai' ? 'model' : 'user',
          parts: [{ text: h.text.trim() }],
        }))
    : [];

  const envModel = (process.env.GEMINI_MODEL || '').trim();
  const isDeprecatedEnv = envModel === 'gemini-2.5-flash' || envModel === 'gemini-2.5-flash-lite';
  const candidateModels = Array.from(
    new Set([
      ...(!isDeprecatedEnv && envModel ? [envModel] : []),
      'gemini-3.8-flash',
      'gemini-3.5-flash-lite',
      'gemini-3-flash-preview',
      'gemini-flash-latest',
    ])
  );

  const buildGenerationConfig = (modelName) => {
    const base = {
      temperature: 0.2,
      maxOutputTokens: 2048,
    };
    if (
      modelName.startsWith('gemini-3.8') ||
      modelName.startsWith('gemini-3.7') ||
      modelName.startsWith('gemini-3.6')
    ) {
      return { ...base, thinkingConfig: { thinkingLevel: 'low' } };
    }
    if (modelName.startsWith('gemini-3.5')) {
      return base;
    }
    return { ...base, thinkingConfig: { thinkingBudget: 0 } };
  };

  let data = null;
  let usedModel = candidateModels[0];
  let lastError = null;
  for (const model of candidateModels) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    let nonRetryable = false;
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [...historyContents, { role: 'user', parts }],
          generationConfig: buildGenerationConfig(model),
        }),
      });

      if (response.ok) {
        data = await response.json();
        usedModel = model;
        break;
      }
      lastError = new Error(`Gemini API HTTP ${response.status}`);
      if (![400, 404, 429, 500, 503].includes(response.status)) {
        nonRetryable = true;
        throw lastError;
      }
    } catch (err) {
      if (nonRetryable) {
        throw err;
      }
      lastError = err;
    } finally {
      clearTimeout(timer);
    }
  }

  if (!data) {
    throw lastError || new Error('Gemini API không phản hồi.');
  }
  const partsOut = data?.candidates?.[0]?.content?.parts || [];
  const text = partsOut
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('')
    .trim();
  if (!text) {
    throw new Error('Gemini không trả về nội dung.');
  }

  const lower = question.toLowerCase();
  const isRisky =
    Boolean(imageDataUrl) ||
    lower.includes('thuốc') ||
    lower.includes('sâu') ||
    lower.includes('bệnh') ||
    lower.includes('liều');

  return {
    answer: sanitizeExpertText(text),
    source: docs.slice(0, 2).map((d) => d.source).join(' | '),
    riskLevel: isRisky ? 'Trung bình' : 'Thấp',
    isRisky,
    model: usedModel,
    mode: 'gemini-rag',
  };
}

export async function askAgriMentorAi({
  question = '',
  cropId = 'rice',
  cropName = 'Cây lúa',
  cropAgeDays = 43,
  targetStandard = 'VietGAP (TCVN 11892-1:2026)',
  region = '',
  terrain = '',
  capitalBudget = '',
  areaHa = '',
  fertilizerMethod = '',
  cultivationMethod = '',
  phiStatus = null,
  imageDataUrl = null,
  history = [],
  isAuthenticated = true,
}) {
  const cleanQuestion = String(question || '').trim() || 'Nhờ kiểm tra triệu chứng cây trồng qua ảnh đính kèm.';
  const lower = cleanQuestion.toLowerCase();

  // Safety guardrail: hard-block banned substances before any LLM call
  const bannedMatch = matchBannedChemical(cleanQuestion);
  if (bannedMatch) {
    return {
      answer: sanitizeExpertText(buildBannedRefusalMessage(bannedMatch)),
      source: `Danh mục hóa chất cấm (${bannedMatch.item.legalBasis})`,
      riskLevel: 'Cao',
      isRisky: true,
      blocked: true,
      bannedItem: {
        id: bannedMatch.item.id,
        name: bannedMatch.item.name,
        group: bannedMatch.item.group,
        legalBasis: bannedMatch.item.legalBasis,
      },
      mode: 'safety-guardrail',
    };
  }

  // Scope guardrail: refuse non-agriculture requests before calling any LLM
  if (!isAgricultureRelevant(cleanQuestion, Boolean(imageDataUrl))) {
    return {
      answer:
        'Tôi chỉ hỗ trợ tư vấn kỹ thuật trồng trọt, chăm sóc cây trồng, phòng trừ sâu bệnh, thời gian cách ly PHI, tiêu chuẩn GAP và truy xuất nguồn gốc nông sản. Bạn hãy đặt câu hỏi liên quan đến vườn trồng hoặc nhật ký canh tác để tôi hỗ trợ nhé.',
      source: 'Phạm vi tư vấn AgriMentor (Chuyên ngành nông học)',
      riskLevel: 'Thấp',
      isRisky: false,
      mode: 'off-topic-guardrail',
    };
  }

  const docs = retrieveRelevantDocs(cleanQuestion, cropId, 3, targetStandard);

  // Guest basic mode: general guidance only, encourage login for deep personalized & image diagnosis
  if (!isAuthenticated) {
    if (imageDataUrl) {
      return {
        answer:
          'Tính năng phân tích ảnh lá cây và chẩn đoán sâu bệnh chuyên sâu chỉ dành cho tài khoản đã đăng nhập. Bạn vui lòng đăng nhập (Nông dân / Doanh nghiệp / Chuyên gia) để gửi ảnh và nhận phác đồ theo vườn nhé.',
        source: 'AgriMentor · Chế độ Cơ bản (Khách)',
        riskLevel: 'Thấp',
        isRisky: false,
        mode: 'basic-guest',
      };
    }

    const topDoc = docs[0] || KNOWLEDGE_BASE[0];
    return {
      answer: sanitizeExpertText(
        `${topDoc.content}\n\nLưu ý: Bong bóng chat nhanh chỉ trả lời kiến thức cơ bản. Để được tư vấn chuyên sâu theo tuổi cây, kiểm tra ngày cách ly PHI từ nhật ký thật, phân tích ảnh sâu bệnh và kết nối Chuyên gia thật, bạn hãy đăng nhập và mở mục Tư vấn chuyên sâu (M1/M4).`
      ),
      source: `${topDoc.source} · Chế độ Cơ bản`,
      riskLevel: 'Thấp',
      isRisky: false,
      mode: 'basic-guest',
    };
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();

  if (apiKey) {
    try {
      return await callGeminiWithRag({
        apiKey,
        question: cleanQuestion,
        cropName,
        cropAgeDays,
        targetStandard,
        region,
        terrain,
        capitalBudget,
        areaHa,
        fertilizerMethod,
        cultivationMethod,
        phiStatus,
        imageDataUrl,
        docs,
        history,
      });
    } catch {
      // Fallback sang RAG nội bộ nếu mạng lỗi hoặc hết quota
    }
  }

  return buildLocalRagAnswer({
    question: cleanQuestion,
    cropName,
    cropAgeDays,
    targetStandard,
    region,
    terrain,
    capitalBudget,
    fertilizerMethod,
    cultivationMethod,
    phiStatus,
    hasImage: Boolean(imageDataUrl),
    docs,
  });
}
