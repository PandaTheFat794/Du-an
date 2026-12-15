import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  Send,
  Mic,
  MicOff,
  ImagePlus,
  X,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  QrCode,
  Calendar,
  BookOpen,
  FlaskConical,
  Download,
  Printer,
  Trash2,
  Copy,
  Pencil,
  Search,
  Star,
  UserCheck,
  ExternalLink,
  ShieldCheck,
  Handshake,
  Building2,
  Video,
  RotateCcw,
  Bell,
  MapPin,
  Mountain,
  Wallet,
  Loader2,
  Info,
  Sparkles,
  Sprout,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  PILOT_CROPS,
  COMPLIANCE_CRITERIA,
  BANNED_CHEMICALS_CATALOG,
  BANNED_CHEMICAL_GROUPS,
  BANNED_OR_RISKY_KEYWORDS,
  matchBannedChemical,
  buildBannedRefusalMessage,
  EXPERT_CATEGORIES,
  INSPECTION_PARTNERS,
  STANDARD_GUIDES,
  TARGET_STANDARD_OPTIONS,
  FARM_REGION_OPTIONS,
  FARM_TERRAIN_OPTIONS,
  FARM_CAPITAL_OPTIONS,
  AI_BASIC_DAILY_LIMIT,
  LEVEL2_BASE_FEE,
  QR_STAMP_BASE_PRICE,
  getPlanById,
  applyDiscount,
  formatVnd,
  FARMING_METHOD_GUIDES,
  findMethodGuide,
  extractLogMethod,
} from '../../data/mockData';
import {
  MiniFarmingCalendar,
  getStageCountdown,
  useRealtimeClock,
} from '../FarmerNotificationCenter';
import {
  LOG_TYPE_LABELS,
  calculateDaysBetween,
  getLatestSprayPhiStatus,
  evaluateCompliance,
  detectRiskyMaterial,
  compressImageFile,
  exportLogsToCsv,
  formatViDate,
  getOffsetIsoDate,
  getBatchTraceUrl,
} from '../../utils/demoStore';

export default function FarmerPortal({
  currentUser,
  apiOnline = true,
  farmProfile,
  setFarmProfile,
  savedFarmProfiles = [],
  onSaveNewFarmProfile,
  logs,
  onAddLog,
  onUpdateLog,
  onDeleteLog,
  checkedIds,
  setCheckedIds,
  tickets,
  onEscalateToExpert,
  onRateTicket,
  appointments,
  onCreateAppointment,
  level2Requests,
  onCreateLevel2Request,
  batches,
  onPublishBatch,
  onLogAiSafety,
  onAskAi,
  onOpenPricing,
  onOpenChatbot,
  initialSubTab,
  tabSwitchSeq = 0,
  onOpenNotifications,
  chatMessages = [],
  setChatMessages,
  cooperationOffers = [],
  demands = [],
  expertRecommendations = [],
  onRespondOffer,
  onOpenTrace,
}) {
  const [subTab, setSubTab] = useState(initialSubTab || 'ai'); // ai | logs | compliance | expert | market

  useEffect(() => {
    if (tabSwitchSeq > 0 && initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab, tabSwitchSeq]);

  // M1 AI Chat state
  const [chatInput, setChatInput] = useState('');
  const [chatImage, setChatImage] = useState(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechNotice, setSpeechNotice] = useState('');
  const [escalateNotice, setEscalateNotice] = useState('');
  const [quickLogNotice, setQuickLogNotice] = useState('');
  const [profileSaveNotice, setProfileSaveNotice] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [aiQuota, setAiQuota] = useState({ remaining: AI_BASIC_DAILY_LIMIT, dailyLimit: AI_BASIC_DAILY_LIMIT });
  const [criteriaEvidence, setCriteriaEvidence] = useState({});
  const [activeEvidenceId, setActiveEvidenceId] = useState(null);
  const evidenceFileRef = useRef(null);

  const normalizedFarmName = String(farmProfile.farmName || '').trim().toLowerCase();
  const isDuplicateProfileName =
    Boolean(normalizedFarmName) &&
    savedFarmProfiles.some(
      (p) =>
        p.id !== farmProfile.id &&
        String(p.farmName || '').trim().toLowerCase() === normalizedFarmName
    );
  const [selectedLogFarmId, setSelectedLogFarmId] = useState(
    farmProfile.id || savedFarmProfiles[0]?.id || ''
  );
  useEffect(() => {
    if (farmProfile?.id) {
      setSelectedLogFarmId(farmProfile.id);
    } else if (
      savedFarmProfiles.length > 0 &&
      !savedFarmProfiles.some((p) => p.id === selectedLogFarmId)
    ) {
      setSelectedLogFarmId(savedFarmProfiles[0].id);
    }
  }, [farmProfile?.id, savedFarmProfiles]);
  const [showCalendar, setShowCalendar] = useState(false);
  const clock = useRealtimeClock(subTab === 'ai');
  const chatFileRef = useRef(null);
  const chatEndRef = useRef(null);

  const selectedCrop =
    PILOT_CROPS.find((c) => c.id === farmProfile.cropId) || PILOT_CROPS[0];
  const cropAgeDays = calculateDaysBetween(farmProfile.plantingDate);
  const currentStageIndexRaw = selectedCrop.stages.findIndex(
    (s) => cropAgeDays >= s.dayStart && cropAgeDays <= s.dayEnd
  );
  const currentStageIdx =
    currentStageIndexRaw >= 0 ? currentStageIndexRaw : selectedCrop.stages.length - 1;
  const currentStage = selectedCrop.stages[currentStageIdx];
  const nextStage = selectedCrop.stages[currentStageIdx + 1] || null;
  const daysToNextStage = nextStage
    ? Math.max(1, nextStage.dayStart - cropAgeDays)
    : null;
  const selectedTerrainObj =
    FARM_TERRAIN_OPTIONS.find((t) => t.value === farmProfile.terrain) ||
    FARM_TERRAIN_OPTIONS[0];
  const selectedCapitalObj =
    FARM_CAPITAL_OPTIONS.find((c) => c.value === farmProfile.capitalBudget) ||
    FARM_CAPITAL_OPTIONS[1];

  const phiStatus = getLatestSprayPhiStatus(logs);
  const hasRiskyLog = logs.some((l) => Boolean(l.warning));
  const compliance = evaluateCompliance(
    checkedIds,
    COMPLIANCE_CRITERIA,
    phiStatus.phiValid,
    hasRiskyLog
  );

  const cleanExpertDisplay = (text = '') =>
    String(text || '')
      .replace(/^\s*#{1,6}\s+/gm, '')
      .replace(/^\s*\*\s+/gm, '- ')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*\n]+)\*/g, '$1')
      .replace(/\*/g, '')
      .trim();

  const defaultGreeting = {
    role: 'ai',
    text: `Chào ${farmProfile.farmName}, tôi đang theo dõi vườn ${selectedCrop.name} (${cropAgeDays} ngày tuổi · ${farmProfile.targetStandard}). Bạn cần tôi kiểm tra về phân bón, sâu bệnh hay ngày cách ly PHI hôm nay?`,
    source: `${farmProfile.targetStandard} · ${selectedCrop.versionInfo.version}`,
  };
  const messages = chatMessages.length > 0 ? chatMessages : [defaultGreeting];
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, aiThinking]);
  const setMessages = (updater) => {
    if (!setChatMessages) return;
    setChatMessages((prev) => {
      const base = prev.length > 0 ? prev : [defaultGreeting];
      return typeof updater === 'function' ? updater(base) : updater;
    });
  };
  const standardGuide =
    STANDARD_GUIDES[farmProfile.targetStandard] ||
    STANDARD_GUIDES['VietGAP (TCVN 11892-1:2026)'];
  const [batchError, setBatchError] = useState('');

  // M3 Log Form state
  const [logForm, setLogForm] = useState({
    date: getOffsetIsoDate(0),
    type: 'fertilizer',
    material: '',
    phiDays: 7,
    note: '',
    imageDataUrl: null,
    dosage: '',
    method: '',
    waterSource: '',
    plotCode: farmProfile.pucCode || 'Lô A1',
    operatorName: currentUser?.fullName || 'Hộ nông dân Thí điểm #01',
    pestTarget: '',
    harvestYield: '',
    harvestLot: '',
    riceSeedKg: '',
    awdWaterCm: '',
    flowerOrBagDate: '',
    eudrPolygon: '',
    tappingMode: 'D3',
  });
  const [editingLogId, setEditingLogId] = useState(null);
  const [logEditError, setLogEditError] = useState('');
  const [logSearch, setLogSearch] = useState('');
  const [logTypeFilter, setLogTypeFilter] = useState('all');
  const [logDateFrom, setLogDateFrom] = useState('');
  const [logDateTo, setLogDateTo] = useState('');
  const [gpsLabel, setGpsLabel] = useState('');
  const [methodCategoryTab, setMethodCategoryTab] = useState('fertilizer');
  const [methodDetailModal, setMethodDetailModal] = useState(null);
  const [autoFillNotice, setAutoFillNotice] = useState('');
  const [showBannedModal, setShowBannedModal] = useState(false);
  const [bannedSearch, setBannedSearch] = useState('');
  const [bannedGroupFilter, setBannedGroupFilter] = useState('Tất cả');
  const logFileRef = useRef(null);

  useEffect(() => {
    if (!methodDetailModal && !showBannedModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMethodDetailModal(null);
        setShowBannedModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [methodDetailModal, showBannedModal]);

  useEffect(() => {
    setMethodCategoryTab(logForm.type === 'fertilizer' ? 'fertilizer' : 'cultivation');
  }, [logForm.type]);

  // M5 QR + Level 2 form state
  const [publishedBatch, setPublishedBatch] = useState(batches[0] || null);
  const [l2Form, setL2Form] = useState({
    partnerId: INSPECTION_PARTNERS[0].id,
    sampleTypes: ['Nông sản (dư lượng MRL)'],
    expectedDate: getOffsetIsoDate(-3),
    batchCode: batches[0]?.code || 'AM-RICE-2026-089',
    sampleWeight: '2 kg',
    deliveryMethod: 'Gửi trực tiếp tới phòng Lab',
  });
  const [l2SuccessMsg, setL2SuccessMsg] = useState('');

  // M4 Appointment form state
  const [apptForm, setApptForm] = useState({
    category: EXPERT_CATEGORIES[1],
    date: getOffsetIsoDate(-2),
    timeSlot: '09:00 – 09:30',
    note: '',
  });
  const [apptSuccess, setApptSuccess] = useState('');

  // Speech-to-text (Web Speech API vi-VN)
  const handleVoiceInput = () => {
    setSpeechNotice('');
    const SpeechRec =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechNotice(
        'Trình duyệt hiện tại chưa hỗ trợ Web Speech API (khuyên dùng Chrome/Edge để nhập giọng nói tiếng Việt).'
      );
      return;
    }
    try {
      const recognition = new SpeechRec();
      recognition.lang = 'vi-VN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setIsListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        setChatInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };
      recognition.onerror = () => {
        setSpeechNotice('Không thu được giọng nói. Vui lòng kiểm tra quyền micro hoặc nhập văn bản.');
        setIsListening(false);
      };
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch {
      setIsListening(false);
      setSpeechNotice('Không thể khởi tạo micro trên thiết bị này.');
    }
  };

  const handleChatImagePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setChatImage(compressed);
    } catch {
      setSpeechNotice('Không thể đọc ảnh đã chọn.');
    }
    e.target.value = '';
  };

  const sendQuestion = async (rawText, customImage = null) => {
    const q = String(rawText || '').trim();
    if ((!q && !customImage) || aiThinking) return;

    const queryText = q || 'Nhờ kiểm tra triệu chứng lá cây qua ảnh đính kèm.';
    const attachedImg = customImage;
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: queryText, imageDataUrl: attachedImg },
    ]);
    setChatInput('');
    setChatImage(null);
    setAiThinking(true);
    const startedAt = Date.now();
    const waitMinThinking = async () => {
      const elapsed = Date.now() - startedAt;
      if (elapsed < 650) {
        await new Promise((resolve) => setTimeout(resolve, 650 - elapsed));
      }
    };

    try {
      if (onAskAi) {
        const apiRes = await onAskAi({
          question: queryText,
          cropId: selectedCrop.id,
          cropName: selectedCrop.name,
          cropAgeDays,
          targetStandard: farmProfile.targetStandard,
          region: farmProfile.region,
          terrain: farmProfile.terrain,
          capitalBudget: farmProfile.capitalBudget,
          areaHa: farmProfile.areaHa,
          fertilizerMethod: farmProfile.fertilizerMethod,
          cultivationMethod: farmProfile.cultivationMethod,
          phiStatus,
          imageDataUrl: attachedImg,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        });
        if (apiRes?.remaining !== null && apiRes?.remaining !== undefined) {
          setAiQuota({
            remaining: apiRes.remaining,
            dailyLimit: apiRes.dailyLimit || AI_BASIC_DAILY_LIMIT,
          });
        }
        if (apiRes?.limitReached) {
          await waitMinThinking();
          setMessages((prev) => [
            ...prev,
            {
              role: 'ai',
              text: apiRes.error,
              source: 'Giới hạn gói Nông dân Cơ bản',
              isRisky: false,
              mode: 'basic-limit',
            },
          ]);
          return;
        }
        if (apiRes && apiRes.answer) {
          await waitMinThinking();
          setMessages((prev) => [
            ...prev,
            {
              role: 'ai',
              text: cleanExpertDisplay(apiRes.answer),
              source: apiRes.source,
              isRisky: apiRes.isRisky,
              blocked: Boolean(apiRes.blocked || apiRes.mode === 'safety-guardrail'),
              mode: apiRes.mode,
            },
          ]);
          return;
        }
      }

      const bannedMatch = matchBannedChemical(queryText);
      const lower = queryText.toLowerCase();
      const isOffTopicLocal =
        !attachedImg &&
        (/(viết văn|tả mẹ|tả bố|tả cha|tả người|tả cảnh|làm thơ|kể chuyện|viết truyện|viết code|lập trình|python|javascript|giải toán|bóng đá|nấu ăn|tóm tắt phim|chơi game)/i.test(lower) ||
          !/cây|trồng|vườn|ruộng|luống|đất|nước|tưới|giống|lúa|cà phê|sầu riêng|thanh long|hồ tiêu|tiêu|điều|cao su|chè|khoai lang|lá|rễ|hoa|quả|trái|phân|đạm|urê|npk|vôi|thuốc|bvtv|sâu|bệnh|nấm|đốm|bọ|rầy|rệp|sùng hà|đạo ôn|phi|cách ly|mrl|srp|awd|eudr|puc|phc|cadimi|vàng o|gap|tcvn|qcvn|nhật ký|sơ kiểm|kiểm định|qr|mã lô|thu hoạch|chuyên gia|doanh nghiệp|tuần này|giai đoạn|phun|bón|mặn|ph|chào|cảm ơn/i.test(lower));

      let aiText = '';
      let source = `${farmProfile.targetStandard} · ${currentStage.stage.split(':')[0]}`;
      let riskLevel = 'Thấp';
      let isRisky = false;
      let blocked = false;
      let localMode = 'rag-local';

      if (bannedMatch) {
        aiText = buildBannedRefusalMessage(bannedMatch);
        source = `Danh mục hóa chất cấm (${bannedMatch.item.legalBasis})`;
        riskLevel = 'Cao';
        isRisky = true;
        blocked = true;
        localMode = 'safety-guardrail';
      } else if (isOffTopicLocal) {
        aiText =
          'Tôi chỉ hỗ trợ tư vấn kỹ thuật trồng trọt, chăm sóc cây trồng, phòng trừ sâu bệnh, thời gian cách ly PHI, tiêu chuẩn GAP và truy xuất nguồn gốc nông sản. Bạn hãy đặt câu hỏi liên quan đến vườn trồng hoặc nhật ký canh tác để tôi hỗ trợ nhé.';
        source = 'Phạm vi tư vấn AgriMentor (Chuyên ngành nông học)';
      } else if (
        lower.includes('thuốc') ||
        lower.includes('liều') ||
        lower.includes('sâu') ||
        lower.includes('bệnh') ||
        attachedImg
      ) {
        const phiNote = phiStatus.hasSpray
          ? `Theo nhật ký, lần phun gần nhất đã cách đây ${phiStatus.daysSinceLastSpray} ngày (cần tối thiểu ${phiStatus.requiredPhi} ngày cách ly).`
          : 'Vườn chưa ghi nhận lần phun thuốc BVTV nào gần đây nên thuận lợi cho xử lý sinh học.';
        aiText = `Với ${selectedCrop.name} ở giai đoạn ${cropAgeDays} ngày tuổi, bạn ưu tiên làm theo 2 bước sau:\n1. Tỉa bỏ lá già, lá nhiễm nặng mang ra khỏi luống và treo bẫy dính vàng để giảm áp lực dịch hại.\n2. Nếu cần phun, chỉ dùng chế phẩm sinh học (Bt, Abamectin hoặc dầu Neem) với thời gian cách ly PHI 5–7 ngày. ${phiNote}\n\n${
          attachedImg
            ? 'Tôi đã nhận ảnh lá bạn gửi; nếu vết bệnh lan nhanh quá 10% luống, hãy bấm "Hỏi Chuyên gia thật" để kỹ sư xem ảnh trực tiếp.'
            : 'Nếu bệnh lan nhanh hoặc cần kê đơn chi tiết theo tình trạng luống, bạn bấm "Hỏi Chuyên gia thật" nhé.'
        }`;
        source = 'TCVN 11892-1:2026 · Mục 4.6 & 4.6.5';
        riskLevel = 'Trung bình';
        isRisky = true;
      } else if (queryText.length < 18) {
        aiText = `Để bắt đúng tình trạng của vườn ${selectedCrop.name} (${cropAgeDays} ngày tuổi), bạn kiểm tra giúp tôi 3 điểm sau:\n1. Triệu chứng đang nằm ở lá gốc, ngọn non hay trên quả?\n2. Ba ngày vừa rồi ruộng có mưa ẩm kéo dài hay tưới vào chiều tối không?\n3. Đợt bón phân hoặc phun thuốc gần nhất cách đây mấy ngày?`;
        source = `${farmProfile.targetStandard} · Tư vấn trực tiếp`;
      } else if (lower.includes('phân') || lower.includes('tưới')) {
        aiText = `Ở giai đoạn hiện tại (${currentStage.stage}), bạn chú ý: ${currentStage.action}\n\nYêu cầu kỹ thuật cần giữ là: ${currentStage.tech} Nhớ chụp lại hóa đơn vật tư và ghi vào sổ nhật ký tuần.`;
        source = 'TCVN 11892-1:2026 · Mục 4.4 & QCVN 08-MT';
      } else {
        aiText = `Việc cần ưu tiên trong tuần này (${currentStage.stage}): ${currentStage.action}\n\nĐiểm quan trọng cần giữ chuẩn: ${currentStage.rule}`;
      }

      await waitMinThinking();
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          text: cleanExpertDisplay(aiText),
          source,
          isRisky,
          blocked,
          mode: localMode,
        },
      ]);

      if (riskLevel !== 'Thấp') {
        onLogAiSafety({
          crop: selectedCrop.name,
          question: queryText,
          aiResponse: aiText,
          riskLevel,
          source,
        });
      }
    } finally {
      setAiThinking(false);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    await sendQuestion(chatInput, chatImage);
  };

  const quickQuestions = [
    'Tuần này cần làm gì?',
    'Lá lúa có vết đốm nâu, xử lý sinh học thế nào?',
    'Còn bao nhiêu ngày nữa đủ cách ly PHI?',
    'Có phun được Chlorpyrifos không?',
  ];

  const handleEscalate = () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    onEscalateToExpert({
      farmer: farmProfile.farmName,
      crop: `${selectedCrop.name} (Ngày ${cropAgeDays})`,
      question:
        lastUserMsg?.text ||
        `Yêu cầu tư vấn trực tiếp cho ${selectedCrop.name} ngày ${cropAgeDays}`,
      imageDataUrl: lastUserMsg?.imageDataUrl || null,
    });
    setEscalateNotice('Đã gửi câu hỏi tới Chuyên gia (phản hồi trong 24h).');
  };

  // M3 Log submission
  const liveMaterialWarning = detectRiskyMaterial(
    `${logForm.material} ${logForm.note}`,
    BANNED_OR_RISKY_KEYWORDS
  );

  const stampGpsWatermark = (dataUrl, gpsText) =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const barH = Math.max(28, Math.round(img.height * 0.08));
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.fillRect(0, img.height - barH, img.width, barH);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `600 ${Math.max(12, Math.round(barH * 0.48))}px sans-serif`;
        const now = new Date();
        const stamp = `${gpsText} • ${formatViDate(getOffsetIsoDate(0))} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        ctx.fillText(stamp, 12, img.height - Math.round(barH * 0.32));
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });

  const handleLogImagePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      let coordsText = `GPS: ${farmProfile.region || 'Vùng trồng'}`;
      if (navigator.geolocation) {
        try {
          const pos = await new Promise((res, rej) =>
            navigator.geolocation.getCurrentPosition(res, rej, { timeout: 2500 })
          );
          coordsText = `GPS: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
        } catch {
          // Fallback vùng trồng nếu từ chối GPS
        }
      }
      setGpsLabel(coordsText);
      const watermarked = await stampGpsWatermark(compressed, coordsText);
      setLogForm((prev) => ({ ...prev, imageDataUrl: watermarked }));
    } catch {
      // Bỏ qua nếu ảnh lỗi
    }
    e.target.value = '';
  };

  const resetLogForm = () => {
    setLogForm({
      date: getOffsetIsoDate(0),
      type: 'fertilizer',
      material: '',
      phiDays: 7,
      note: '',
      imageDataUrl: null,
      dosage: '',
      method: '',
      waterSource: '',
      plotCode: farmProfile.pucCode || 'Lô A1',
      operatorName: currentUser?.fullName || 'Hộ nông dân Thí điểm #01',
      pestTarget: '',
      harvestYield: '',
      harvestLot: '',
      riceSeedKg: '',
      awdWaterCm: '',
      flowerOrBagDate: '',
      eudrPolygon: '',
      tappingMode: 'D3',
    });
    setEditingLogId(null);
    setLogEditError('');
    setGpsLabel('');
    setAutoFillNotice('');
  };

  const applyMethodPreset = (guide) => {
    if (!guide) return;
    const nextTypeCandidate = guide.logTypes?.[0];
    const blockedHarvest = nextTypeCandidate === 'harvest' && !phiStatus.phiValid;
    if (blockedHarvest) {
      setLogEditError('Chưa đủ thời gian cách ly PHI — giữ nguyên loại hoạt động hiện tại và điền gợi ý tham khảo.');
    } else {
      setLogEditError('');
    }

    setLogForm((prev) => {
      const shouldSwitchType =
        nextTypeCandidate &&
        !guide.logTypes?.includes(prev.type) &&
        !blockedHarvest;
      const targetType = shouldSwitchType ? nextTypeCandidate : prev.type;
      return {
        ...prev,
        type: targetType,
        method: guide.name,
        material: guide.defaultMaterial || prev.material,
        dosage: guide.defaultDosage || prev.dosage,
        note: guide.defaultNote || prev.note,
        phiDays: guide.id === 'ipm-sinh-hoc' ? 1 : prev.phiDays,
        riceSeedKg: guide.id === 'sa-hang-thua' ? '65' : prev.riceSeedKg,
        awdWaterCm: guide.id === 'awd' ? '-12 cm' : prev.awdWaterCm,
      };
    });
    setMethodCategoryTab(guide.category || 'fertilizer');
    setAutoFillNotice('Đã tự điền mẫu phương pháp — bạn có thể chỉnh sửa lại hoặc lưu ngay.');
    setTimeout(() => setAutoFillNotice(''), 4000);
  };

  const openMethodDetail = (methodName, logItem = null) => {
    const cleanName = String(methodName || '').trim();
    if (!cleanName) return;
    const guide = findMethodGuide(
      cleanName,
      logItem ? `${logItem.material || ''} ${logItem.note || ''}` : `${logForm.material || ''} ${logForm.note || ''}`
    );
    setMethodDetailModal({
      methodName: cleanName,
      guide,
      isCustom: !guide,
      logItem,
    });
  };

  const handleSubmitLog = async (e) => {
    e.preventDefault();
    if (!logForm.material.trim()) return;
    if (logForm.type === 'harvest' && !phiStatus.phiValid) {
      setLogEditError('Chưa đủ thời gian cách ly PHI — hệ thống đang khóa ghi hoạt động Thu hoạch!');
      return;
    }
    const todayIso = getOffsetIsoDate(0);
    if (logForm.date > todayIso) {
      setLogEditError('Không được chọn ngày thực hiện ở tương lai.');
      return;
    }
    const trimmedMethod = logForm.method.trim();
    const hasMethodInNote =
      trimmedMethod && logForm.note.includes(`Phương pháp: ${trimmedMethod}`);
    const extraParts = [
      logForm.plotCode ? `[${logForm.plotCode}]` : '',
      logForm.operatorName ? `Người làm: ${logForm.operatorName}` : '',
      logForm.pestTarget ? `Dịch hại: ${logForm.pestTarget}` : '',
      logForm.dosage ? `Liều lượng: ${logForm.dosage}` : '',
      trimmedMethod && !hasMethodInNote ? `Phương pháp: ${trimmedMethod}` : '',
      logForm.waterSource ? `Nguồn nước: ${logForm.waterSource}` : '',
      logForm.harvestYield ? `Sản lượng: ${logForm.harvestYield}` : '',
      logForm.harvestLot ? `Mã lô thu: ${logForm.harvestLot}` : '',
      logForm.riceSeedKg ? `Lượng giống: ${logForm.riceSeedKg} kg/ha` : '',
      logForm.awdWaterCm ? `Mực nước AWD: ${logForm.awdWaterCm} cm` : '',
      logForm.flowerOrBagDate ? `Ra hoa/Bao trái: ${logForm.flowerOrBagDate}` : '',
      logForm.eudrPolygon ? `EUDR GPS: ${logForm.eudrPolygon}` : '',
      logForm.type === 'harvest' && logForm.tappingMode ? `Cạo mủ: ${logForm.tappingMode}` : '',
    ].filter(Boolean);
    const mergedNote = [extraParts.join(' | '), logForm.note.trim()]
      .filter(Boolean)
      .join(' — ');

    const payload = {
      farmId: selectedLogFarmId || farmProfile.id || null,
      date: logForm.date,
      type: logForm.type,
      material: logForm.material.trim(),
      phiDays: logForm.type === 'pesticide' ? Math.max(0, Number(logForm.phiDays) || 0) : 0,
      note: mergedNote,
      imageDataUrl: logForm.imageDataUrl,
      warning: liveMaterialWarning
        ? `Phát hiện vật tư rủi ro/cấm: ${liveMaterialWarning}`
        : null,
    };

    if (editingLogId && onUpdateLog) {
      const res = await onUpdateLog(editingLogId, payload);
      if (res && !res.ok) {
        setLogEditError(res.error || 'Không thể cập nhật bản ghi.');
        return;
      }
      resetLogForm();
      return;
    }

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    onAddLog({
      ...payload,
      createdAt: `${logForm.date} ${timeStr}`,
    });
    resetLogForm();
  };

  const handleSimulateRecentSpray = () => {
    onAddLog({
      farmId: selectedLogFarmId || farmProfile.id || null,
      date: getOffsetIsoDate(0),
      type: 'pesticide',
      material: 'Chế phẩm thử nghiệm (vừa phun hôm nay)',
      phiDays: 7,
      note: 'Bản ghi test tự động khóa QR khi chưa đủ 7 ngày cách ly PHI.',
      imageDataUrl: null,
      createdAt: `${getOffsetIsoDate(0)} 08:00`,
      warning: null,
    });
  };

  const isAutoCriterion = (c) => {
    const lower = String(c.label || '').toLowerCase();
    return lower.includes('phi') || lower.includes('cách ly') || lower.includes('nhật ký');
  };

  const toggleCriterion = (id) => {
    const crit = COMPLIANCE_CRITERIA.find((c) => c.id === id);
    if (crit && isAutoCriterion(crit)) return;
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleEvidencePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeEvidenceId) return;
    try {
      const compressed = await compressImageFile(file);
      setCriteriaEvidence((prev) => ({ ...prev, [activeEvidenceId]: compressed }));
    } catch {
      // Bỏ qua nếu ảnh lỗi
    }
    setActiveEvidenceId(null);
    e.target.value = '';
  };

  const handleGenerateQrBatch = async () => {
    if (!compliance.qrUnlocked) return;
    setBatchError('');
    const code = `AM-${selectedCrop.id.toUpperCase().slice(0, 4)}-2026-${String(
      Math.floor(100 + Math.random() * 899)
    )}`;
    const secretPin = String(Math.floor(100000 + Math.random() * 899999));
    const newBatch = {
      code,
      secretPin,
      productName: `${selectedCrop.name} (${farmProfile.targetStandard.split(' ')[0]}) — Lô mới`,
      farm: farmProfile.farmName,
      region: farmProfile.region,
      standard: farmProfile.targetStandard,
      harvestDate: formatViDate(getOffsetIsoDate(0)),
      lastSprayDate: phiStatus.lastSprayLog
        ? formatViDate(phiStatus.lastSprayLog.date)
        : 'Không phun thuốc',
      phiDaysRequired: phiStatus.requiredPhi || 7,
      phiDaysActual: phiStatus.daysSinceLastSpray,
      complianceScore: compliance.totalScore,
      labStatus: `Đã hoàn tất Sơ kiểm Mức 1 (${compliance.totalScore}%)`,
      scanCount: 0,
      logs: logs.slice(0, 5).map((l) => ({
        date: formatViDate(l.date),
        event: `${LOG_TYPE_LABELS[l.type] || l.type}: ${l.material}${l.note ? ` — ${l.note}` : ''}`,
        imageDataUrl: l.imageDataUrl,
      })),
    };
    const res = await onPublishBatch(newBatch, {
      cropId: selectedCrop.id,
      cropName: selectedCrop.name,
      areaHa: Number(farmProfile.areaHa) || 0.5,
      complianceScore: compliance.totalScore,
      phiValid: phiStatus.phiValid,
    });
    if (res && !res.ok) {
      setBatchError(res.error || 'Không thể sinh mã QR do chưa đạt điều kiện Sơ kiểm.');
      return;
    }
    setPublishedBatch(newBatch);
    setL2Form((prev) => ({ ...prev, batchCode: code }));
  };

  const toggleSampleType = (label) => {
    setL2Form((prev) => {
      const exists = prev.sampleTypes.includes(label);
      return {
        ...prev,
        sampleTypes: exists
          ? prev.sampleTypes.filter((x) => x !== label)
          : [...prev.sampleTypes, label],
      };
    });
  };

  const handleSubmitLevel2 = (e) => {
    e.preventDefault();
    if (l2Form.sampleTypes.length === 0 || !compliance.qrUnlocked) return;
    const partner =
      INSPECTION_PARTNERS.find((p) => p.id === l2Form.partnerId) ||
      INSPECTION_PARTNERS[0];
    onCreateLevel2Request({
      batchCode: l2Form.batchCode,
      farmName: farmProfile.farmName,
      cropName: selectedCrop.name,
      partnerId: partner.id,
      partnerName: partner.name,
      sampleTypes: l2Form.sampleTypes,
      expectedDate: l2Form.expectedDate,
      sampleWeight: l2Form.sampleWeight,
      deliveryMethod: l2Form.deliveryMethod,
    });
    setL2SuccessMsg(
      `Đã gửi tờ khai kiểm định Mức 2 tới ${partner.name} (qua hàng đợi điều phối Admin).`
    );
  };

  const handleSubmitAppointment = (e) => {
    e.preventDefault();
    const nextNum = appointments.length + 1;
    const queueNumber = `STT #${String(nextNum).padStart(2, '0')}`;
    onCreateAppointment({
      queueNumber,
      farmer: farmProfile.farmName,
      category: apptForm.category,
      date: apptForm.date,
      timeSlot: apptForm.timeSlot,
      note: apptForm.note.trim() || 'Tư vấn kỹ thuật canh tác chuẩn GAP.',
    });
    setApptSuccess(`Đã đặt lịch thành công! Số thứ tự chờ của bạn là ${queueNumber}.`);
    setApptForm((prev) => ({ ...prev, note: '' }));
  };

  const activeQrBatch = publishedBatch || batches[0];
  const pendingOffersCount = cooperationOffers.filter(
    (o) => o.status === 'Chờ nông dân phản hồi'
  ).length;

  const handleQuickLog = (preset) => {
    const now = new Date();
    const today = getOffsetIsoDate(0);
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    onAddLog({
      farmId: selectedLogFarmId || farmProfile.id || null,
      date: today,
      type: preset.type,
      material: preset.material,
      phiDays: preset.phiDays || 0,
      note: preset.note,
      imageDataUrl: null,
      createdAt: `${today} ${timeStr}`,
      warning: null,
    });
    setQuickLogNotice(`Đã ghi nhanh: ${preset.label} (${formatViDate(today)}).`);
    setTimeout(() => setQuickLogNotice(''), 3500);
  };

  return (
    <div className="space-y-5">
      {!apiOnline && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            Đang ở chế độ ngoại tuyến (mất kết nối máy chủ) — nhật ký và hồ sơ vườn đang được lưu tạm trên máy.
          </span>
        </div>
      )}
      {/* Guided 4-step farmer journey bar */}
      <div className="rounded-xl border border-[var(--hairline)] bg-[#EFF7F0]/75 p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wide text-emerald-900">
            Hành trình 4 việc hôm nay · {selectedCrop.name} ({cropAgeDays} ngày)
          </span>
          <span className="text-xs font-semibold text-slate-600">
            Chạm từng bước để đi thẳng tới mục cần làm
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {[
            {
              step: 'Bước 1',
              title: 'Hỏi AI & Xem việc tuần',
              status: currentStage.stage.split(':')[0],
              tab: 'ai',
              ok: true,
            },
            {
              step: 'Bước 2',
              title: 'Ghi Nhật ký & Cách ly PHI',
              status: phiStatus.phiValid
                ? `${logs.length} dòng · PHI Đạt`
                : `Chưa đủ PHI (${phiStatus.daysSinceLastSpray}/${phiStatus.requiredPhi} ngày)`,
              tab: 'logs',
              ok: phiStatus.phiValid && !hasRiskyLog,
            },
            {
              step: 'Bước 3',
              title: 'Sơ kiểm & Xuất mã QR',
              status: compliance.qrUnlocked
                ? `${compliance.totalScore}% · QR Đã mở`
                : `${compliance.totalScore}% · QR Đang khóa`,
              tab: 'compliance',
              ok: compliance.qrUnlocked,
            },
            {
              step: 'Bước 4',
              title: 'Chuyên gia & Doanh nghiệp',
              status:
                pendingOffersCount > 0
                  ? `${pendingOffersCount} đề nghị thu mua mới`
                  : `${tickets.length} câu hỏi · ${cooperationOffers.length} kết nối`,
              tab: pendingOffersCount > 0 ? 'market' : 'expert',
              ok: true,
            },
          ].map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={() => setSubTab(item.tab)}
              className={`rounded-xl border p-3 text-left transition ${
                subTab === item.tab
                  ? 'border-emerald-600 bg-white ring-1 ring-emerald-500 shadow-sm'
                  : 'border-slate-200 bg-white/80 hover:border-emerald-300 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-extrabold uppercase text-emerald-700">
                  {item.step}
                </span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    item.ok ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
              </div>
              <div className="mt-0.5 text-sm font-bold text-slate-900">
                {item.title}
              </div>
              <div
                className={`mt-0.5 text-xs font-semibold ${
                  item.ok ? 'text-slate-600' : 'text-rose-700'
                }`}
              >
                {item.status}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div
        role="tablist"
        aria-label="Các phân hệ Người canh tác"
        className="flex gap-2 overflow-x-auto no-scrollbar pb-1 sm:grid sm:grid-cols-5 sm:gap-2.5 sm:overflow-visible sm:pb-0"
      >
        {[
          { id: 'ai', label: '1. Hỏi AI & Lộ trình', icon: Bot },
          { id: 'logs', label: `2. Ghi Nhật ký (${logs.length})`, icon: BookOpen },
          { id: 'compliance', label: `3. Sơ kiểm & QR (${compliance.totalScore}%)`, icon: ClipboardCheck },
          { id: 'expert', label: `4. Chuyên gia (${tickets.length})`, icon: UserCheck },
          { id: 'market', label: `5. Doanh nghiệp (${cooperationOffers.length})`, icon: Handshake },
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(t.id)}
              className={`relative flex shrink-0 items-center justify-center gap-2 rounded-xl border px-3.5 py-3 text-sm font-bold transition sm:shrink ${
                active
                  ? 'border-emerald-600 text-emerald-900 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="farmer-tab-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-emerald-50 ring-1 ring-emerald-500"
                />
              )}
              <Icon className="relative z-10 h-4 w-4 shrink-0" />
              <span className="relative z-10 truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={subTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >

      {/* TAB 1: M1 AI + M2 ROADMAP */}
      {subTab === 'ai' && (
        <div className="space-y-6">
          {/* Today's Highlight Banner */}
          <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-[#EFF7F0] via-white to-[#EFF7F0] p-5 shadow-soft space-y-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1B873F] px-3 py-1 text-xs font-bold text-white">
                    <Calendar className="h-3.5 w-3.5" />
                    Hôm nay: {clock.dateLabel} · <span className="font-mono tabular-nums">{clock.timeLabel}</span>
                  </span>
                  <span className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-bold text-emerald-900">
                    Ngày thứ {cropAgeDays} sau xuống giống
                  </span>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 font-mono tabular-nums">
                    {daysToNextStage !== null
                      ? `Còn ${
                          getStageCountdown(clock.now, farmProfile?.plantingDate, nextStage.dayStart)?.label ||
                          `${daysToNextStage} ngày`
                        } sang ${nextStage.stage.split(':')[0]}`
                      : `Còn ${clock.remainingTodayLabel} hết ngày`}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#132A1C]">
                  Đang ở {currentStage.stage}
                </h2>
                <p className="text-xs sm:text-sm text-[#2D4739]">
                  <strong>Phương pháp:</strong> {currentStage.method || currentStage.tech}
                </p>
                <p className="text-xs sm:text-sm text-[#132A1C]">
                  <strong>Làm gì tiếp theo:</strong> {currentStage.action}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSubTab('logs')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B873F] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#156B32]"
                >
                  <BookOpen className="h-4 w-4" />
                  Ghi nhật ký hôm nay
                </button>
                <button
                  type="button"
                  onClick={() => setShowCalendar((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-bold text-[#1B873F] hover:bg-emerald-50"
                >
                  <Calendar className="h-4 w-4" />
                  {showCalendar ? 'Ẩn lịch tháng' : 'Xem lịch tháng'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenNotifications?.()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-bold text-[#1B873F] hover:bg-emerald-50"
                >
                  <Bell className="h-4 w-4" />
                  Thông báo từng ngày
                </button>
              </div>
            </div>
            {showCalendar && (
              <div className="max-w-md">
                <MiniFarmingCalendar
                  plantingDate={farmProfile?.plantingDate}
                  logs={logs}
                />
              </div>
            )}
          </div>

          {/* Horizontal Stages Row */}
          <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Lộ trình các giai đoạn · {selectedCrop.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Phiên bản {selectedCrop.versionInfo.version} · Thẩm định: {selectedCrop.versionInfo.reviewers} · Hiệu lực {selectedCrop.versionInfo.effectiveDate}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#1B873F]">
                Giai đoạn {currentStageIdx + 1}/{selectedCrop.stages.length}
              </span>
            </div>

            <div
              className={`flex gap-3 overflow-x-auto pb-2 snap-x sm:grid sm:overflow-visible sm:pb-0 ${
                selectedCrop.stages.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4'
              }`}
            >
              {selectedCrop.stages.map((st, idx) => {
                const isPast = idx < currentStageIdx;
                const isCurrent = idx === currentStageIdx;
                const stageParts = st.stage.split(': ');
                const stageShort = stageParts[0] || st.stage;
                const stageTitle = stageParts[1] || '';
                return (
                  <div
                    key={idx}
                    className={`min-w-[260px] sm:min-w-0 snap-start rounded-xl border p-3.5 text-xs flex flex-col justify-between gap-2 transition ${
                      isCurrent
                        ? 'border-2 border-[#1B873F] bg-[#EFF7F0] shadow-sm'
                        : isPast
                          ? 'border-emerald-200 bg-emerald-50/35'
                          : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-mono text-[11px] font-bold text-slate-600">
                          Ngày {st.dayStart}–{st.dayEnd}
                        </span>
                        {isCurrent ? (
                          <span className="rounded-full bg-[#1B873F] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                            Đang ở giai đoạn này
                          </span>
                        ) : isPast ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" /> Đã qua
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            Sắp tới
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-bold text-[#132A1C] leading-snug">
                        {stageShort}
                        {stageTitle ? `: ${stageTitle}` : ''}
                      </div>
                      <div className="rounded-lg bg-white/85 px-2.5 py-1.5 border border-black/5 text-[11px] text-teal-800">
                        <strong>Phương pháp:</strong> {st.method || st.tech}
                      </div>
                      <p className="text-slate-700 leading-relaxed">
                        <strong>Cần làm:</strong> {st.action}
                      </p>
                    </div>
                    <div className="border-t border-black/5 pt-1.5 text-[11px] font-medium text-slate-600">
                      {st.tech}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* M2 Farm Profile (Terrain, Region, Capital) & Standards */}
            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      M2. Hồ sơ vườn trồng (Địa hình, Vùng, Vốn) & Tiêu chuẩn
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Hệ thống tự điều chỉnh khuyến nghị kỹ thuật theo địa thế đất và ngân sách vụ
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    Cây {cropAgeDays} ngày tuổi
                  </span>
                </div>

                {savedFarmProfiles.length > 0 && (
                  <div className="rounded-xl border border-emerald-200 bg-[#EFF7F0]/70 p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold text-[#132A1C]">
                        Chọn hồ sơ vườn đã lưu ({savedFarmProfiles.length})
                      </label>
                      <span className="text-[11px] font-semibold text-[#1B873F]">
                        Đồng bộ Chuyên gia & Doanh nghiệp
                      </span>
                    </div>
                    <select
                      value={farmProfile.id || savedFarmProfiles[0]?.id || ''}
                      onChange={(e) => {
                        const found = savedFarmProfiles.find((p) => p.id === e.target.value);
                        if (found) {
                          setFarmProfile(found);
                          setProfileSaveNotice(`Đã chuyển sang hồ sơ: ${found.farmName}`);
                          setTimeout(() => setProfileSaveNotice(''), 3000);
                        }
                      }}
                      className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-[#132A1C] focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                    >
                      {savedFarmProfiles.map((p, idx) => {
                        const cropObj = PILOT_CROPS.find((c) => c.id === p.cropId);
                        return (
                          <option key={p.id || idx} value={p.id || ''}>
                            {p.farmName} — {cropObj?.name || p.cropId} ({p.region})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A6355] mb-1">
                      Loại cây trồng đang canh tác
                    </label>
                    <select
                      value={farmProfile.cropId}
                      onChange={(e) => {
                        const nextCrop = PILOT_CROPS.find((c) => c.id === e.target.value);
                        setFarmProfile((prev) => ({
                          ...prev,
                          cropId: e.target.value,
                          exportStandard: nextCrop?.exportStandards?.[0] || prev.exportStandard,
                          targetStandard: prev.targetStandard || TARGET_STANDARD_OPTIONS[0],
                        }));
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-emerald-900 focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                    >
                      {PILOT_CROPS.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A6355] mb-1">
                      Tiêu chuẩn thương mại & Xuất khẩu
                    </label>
                    <select
                      value={
                        selectedCrop.exportStandards?.includes(farmProfile.exportStandard)
                          ? farmProfile.exportStandard
                          : selectedCrop.exportStandards?.[0] || ''
                      }
                      onChange={(e) =>
                        setFarmProfile((prev) => ({ ...prev, exportStandard: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                    >
                      {(selectedCrop.exportStandards || []).map((std) => (
                        <option key={std} value={std}>{std}</option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#4A6355] mb-1">
                      Tiêu chuẩn canh tác mục tiêu
                    </label>
                    <select
                      value={
                        TARGET_STANDARD_OPTIONS.includes(farmProfile.targetStandard)
                          ? farmProfile.targetStandard
                          : TARGET_STANDARD_OPTIONS[0]
                      }
                      onChange={(e) =>
                        setFarmProfile((prev) => ({ ...prev, targetStandard: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                    >
                      {TARGET_STANDARD_OPTIONS.map((std) => (
                        <option key={std} value={std}>{std}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center gap-1 text-xs font-semibold text-[#4A6355] mb-1">
                      <MapPin className="h-3.5 w-3.5 text-[#1B873F]" />
                      Vùng canh tác
                    </label>
                    <select
                      value={farmProfile.region || FARM_REGION_OPTIONS[0]}
                      onChange={(e) =>
                        setFarmProfile((prev) => ({ ...prev, region: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                    >
                      {FARM_REGION_OPTIONS.map((reg) => (
                        <option key={reg} value={reg}>{reg}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="flex items-center gap-1 text-xs font-semibold text-[#4A6355] mb-1">
                      <Mountain className="h-3.5 w-3.5 text-[#1B873F]" />
                      Địa hình / Địa thế đất
                    </label>
                    <select
                      value={farmProfile.terrain || FARM_TERRAIN_OPTIONS[0].value}
                      onChange={(e) =>
                        setFarmProfile((prev) => ({ ...prev, terrain: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                    >
                      {FARM_TERRAIN_OPTIONS.map((t) => (
                        <option key={t.value} value={t.value}>{t.value}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center gap-1 text-xs font-semibold text-[#4A6355] mb-1">
                      <Wallet className="h-3.5 w-3.5 text-[#1B873F]" />
                      Vốn đầu tư dự kiến
                    </label>
                    <select
                      value={farmProfile.capitalBudget || FARM_CAPITAL_OPTIONS[1].value}
                      onChange={(e) =>
                        setFarmProfile((prev) => ({ ...prev, capitalBudget: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                    >
                      {FARM_CAPITAL_OPTIONS.map((cap) => (
                        <option key={cap.value} value={cap.value}>{cap.value}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A6355] mb-1">
                      Diện tích canh tác (ha)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={farmProfile.areaHa ?? 0.5}
                      onChange={(e) =>
                        setFarmProfile((prev) => ({
                          ...prev,
                          areaHa: Number(e.target.value) || 0.5,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="flex items-center gap-1 text-xs font-semibold text-[#4A6355] mb-1">
                      <Calendar className="h-3.5 w-3.5 text-[#1B873F]" />
                      Ngày xuống giống thực tế (tự động tính tuổi cây & giai đoạn)
                    </label>
                    <input
                      type="date"
                      max={getOffsetIsoDate(0)}
                      value={farmProfile.plantingDate || getOffsetIsoDate(42)}
                      onChange={(e) => {
                        if (!e.target.value) return;
                        setFarmProfile((prev) => ({
                          ...prev,
                          plantingDate: e.target.value,
                        }));
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#4A6355] mb-1">
                      Mã số vùng trồng (MSVT / PUC) — phục vụ Sơ kiểm &amp; Xuất khẩu
                    </label>
                    <input
                      type="text"
                      value={farmProfile.pucCode || ''}
                      onChange={(e) =>
                        setFarmProfile((prev) => ({
                          ...prev,
                          pucCode: e.target.value,
                        }))
                      }
                      placeholder="Vd: VN-HN-0124-001"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#4A6355] mb-1">
                      Tên hồ sơ / Lô vườn (hiển thị cho Chuyên gia & Doanh nghiệp)
                    </label>
                    <input
                      type="text"
                      value={farmProfile.farmName || ''}
                      onChange={(e) =>
                        setFarmProfile((prev) => ({
                          ...prev,
                          farmName: e.target.value,
                        }))
                      }
                      placeholder="Vd: Vườn Lúa SRP — ĐBSH Lô A1"
                      className={`w-full rounded-xl border px-3 py-2 text-sm font-semibold text-slate-800 focus:ring-2 focus:outline-none ${
                        isDuplicateProfileName
                          ? 'border-amber-400 bg-amber-50/40 focus:border-amber-500 focus:ring-amber-300/30'
                          : 'border-slate-200 focus:border-[#1B873F] focus:ring-[#1B873F]/20'
                      }`}
                    />
                    {isDuplicateProfileName && (
                      <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-amber-700">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        Tên hồ sơ này đã tồn tại. Hãy đổi tên khác (vd: thêm tên lô/vụ) để lưu hồ sơ mới.
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2 rounded-xl border border-teal-200 bg-teal-50/40 p-3.5 space-y-3">
                    <div className="space-y-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-teal-900">
                        <Sparkles className="h-3.5 w-3.5 text-teal-700" />
                        <span>Hình thức bón phân (Chọn tự điền hoặc tự ghi)</span>
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {FARMING_METHOD_GUIDES.filter((g) => g.category === 'fertilizer').map(
                          (guide) => {
                            const active =
                              String(farmProfile.fertilizerMethod || '').trim().toLowerCase() ===
                              guide.name.toLowerCase();
                            return (
                              <button
                                key={guide.id}
                                type="button"
                                onClick={() =>
                                  setFarmProfile((prev) => ({
                                    ...prev,
                                    fertilizerMethod: guide.name,
                                  }))
                                }
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold text-left transition ${
                                  active
                                    ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                                    : 'border-teal-200 bg-white text-teal-900 hover:bg-teal-50'
                                }`}
                              >
                                {guide.name}
                              </button>
                            );
                          }
                        )}
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={farmProfile.fertilizerMethod || ''}
                          onChange={(e) =>
                            setFarmProfile((prev) => ({
                              ...prev,
                              fertilizerMethod: e.target.value,
                            }))
                          }
                          placeholder="Tự ghi hình thức bón phân hoặc chọn gợi ý ở trên..."
                          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                        />
                        {String(farmProfile.fertilizerMethod || '').trim() && (
                          <button
                            type="button"
                            onClick={() => openMethodDetail(farmProfile.fertilizerMethod)}
                            className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-teal-300 bg-white px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
                          >
                            <Info className="h-3.5 w-3.5" />
                            <span>Xem cách thức chi tiết</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t border-teal-200/70 pt-3">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-teal-900">
                        <Sprout className="h-3.5 w-3.5 text-teal-700" />
                        <span>Phương pháp canh tác (Chọn tự điền hoặc tự ghi)</span>
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {FARMING_METHOD_GUIDES.filter((g) => g.category === 'cultivation').map(
                          (guide) => {
                            const active =
                              String(farmProfile.cultivationMethod || '').trim().toLowerCase() ===
                              guide.name.toLowerCase();
                            return (
                              <button
                                key={guide.id}
                                type="button"
                                onClick={() =>
                                  setFarmProfile((prev) => ({
                                    ...prev,
                                    cultivationMethod: guide.name,
                                  }))
                                }
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold text-left transition ${
                                  active
                                    ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                                    : 'border-teal-200 bg-white text-teal-900 hover:bg-teal-50'
                                }`}
                              >
                                {guide.name}
                              </button>
                            );
                          }
                        )}
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={farmProfile.cultivationMethod || ''}
                          onChange={(e) =>
                            setFarmProfile((prev) => ({
                              ...prev,
                              cultivationMethod: e.target.value,
                            }))
                          }
                          placeholder="Tự ghi phương pháp canh tác hoặc chọn gợi ý ở trên..."
                          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                        />
                        {String(farmProfile.cultivationMethod || '').trim() && (
                          <button
                            type="button"
                            onClick={() => openMethodDetail(farmProfile.cultivationMethod)}
                            className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-teal-300 bg-white px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
                          >
                            <Info className="h-3.5 w-3.5" />
                            <span>Xem cách thức chi tiết</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={savingProfile || isDuplicateProfileName || !normalizedFarmName}
                    onClick={async () => {
                      if (!onSaveNewFarmProfile || savingProfile || isDuplicateProfileName) return;
                      setSavingProfile(true);
                      const startedAt = Date.now();
                      try {
                        const res = await onSaveNewFarmProfile(farmProfile, selectedCrop.name);
                        const elapsed = Date.now() - startedAt;
                        if (elapsed < 450) {
                          await new Promise((r) => setTimeout(r, 450 - elapsed));
                        }
                        if (res?.ok) {
                          setProfileSaveNotice(
                            'Đã lưu thành hồ sơ vườn mới và đồng bộ cho Chuyên gia & Doanh nghiệp.'
                          );
                        } else {
                          setProfileSaveNotice(res?.error || 'Không thể lưu hồ sơ mới.');
                        }
                        setTimeout(() => setProfileSaveNotice(''), 4000);
                      } finally {
                        setSavingProfile(false);
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1B873F] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#156B32] disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {savingProfile ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    {savingProfile ? 'Đang lưu hồ sơ...' : 'Lưu thành hồ sơ vườn mới'}
                  </button>
                  {profileSaveNotice && (
                    <span className="text-xs font-semibold text-[#1B873F]">
                      {profileSaveNotice}
                    </span>
                  )}
                </div>

                {/* Terrain & Capital technical recommendation */}
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950 space-y-1.5">
                  <div className="font-bold text-[#1B873F]">
                    Khuyến nghị theo địa hình & vốn ({farmProfile.region || FARM_REGION_OPTIONS[0]}):
                  </div>
                  <p>
                    <strong>Địa thế ({selectedTerrainObj.value}):</strong> {selectedTerrainObj.advice}
                  </p>
                  <p>
                    <strong>Mức vốn ({selectedCapitalObj.value}):</strong> {selectedCapitalObj.advice}
                  </p>
                  {(farmProfile.fertilizerMethod || farmProfile.cultivationMethod) && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {farmProfile.fertilizerMethod && (
                        <button
                          type="button"
                          onClick={() => openMethodDetail(farmProfile.fertilizerMethod)}
                          className="inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-white px-2.5 py-1 text-[11px] font-bold text-teal-800 hover:bg-teal-50"
                        >
                          <Info className="h-3 w-3" />
                          Bón phân: {farmProfile.fertilizerMethod}
                        </button>
                      )}
                      {farmProfile.cultivationMethod && (
                        <button
                          type="button"
                          onClick={() => openMethodDetail(farmProfile.cultivationMethod)}
                          className="inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-white px-2.5 py-1 text-[11px] font-bold text-teal-800 hover:bg-teal-50"
                        >
                          <Info className="h-3 w-3" />
                          Canh tác: {farmProfile.cultivationMethod}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Crop-specific Export & Technical Standards */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs space-y-2">
                  <div>
                    <div className="font-bold text-amber-900 mb-1">
                      Tiêu chuẩn thương mại & Xuất khẩu (Khung chung · {selectedCrop.name}):
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                      {(selectedCrop.exportStandards || []).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t border-amber-200/80 pt-2">
                    <div className="font-bold text-[#132A1C] mb-1">
                      Tiêu chuẩn kỹ thuật & Quy trình riêng (TCVN / QCVN / Quy trình chuyên biệt):
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                      {(selectedCrop.technicalStandards || []).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Standard-specific requirements box */}
                <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-sm space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-bold text-teal-900">
                      Yêu cầu riêng: {farmProfile.targetStandard}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-teal-800 border border-teal-200">
                      {standardGuide.badge}
                    </span>
                  </div>
                  <p className="text-slate-700">{standardGuide.focus}</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {standardGuide.requirements.map((req, rIdx) => (
                      <li key={rIdx}>{req}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

          {/* M1 AI Assistant */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft flex flex-col h-full">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-emerald-600" />
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      M1. Trợ lý AI "Chuyên gia số"
                    </h2>
                    <div className="text-[11px] text-emerald-700">
                      Ngữ cảnh: {selectedCrop.name} · {cropAgeDays} ngày · PHI {phiStatus.phiValid ? 'Đạt' : 'Chưa đủ'}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowBannedModal(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>Danh mục chất cấm ({BANNED_CHEMICALS_CATALOG.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setChatMessages && setChatMessages([defaultGreeting])}
                    title="Làm mới hội thoại AI"
                    aria-label="Làm mới hội thoại AI"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Mới
                  </button>
                  <button
                    type="button"
                    onClick={handleEscalate}
                    className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100"
                  >
                    Hỏi Chuyên gia thật →
                  </button>
                </div>
              </div>

              {escalateNotice && (
                <div className="mt-2 flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900 border border-amber-200">
                  <span>{escalateNotice}</span>
                  <button
                    onClick={() => setSubTab('expert')}
                    className="font-bold underline ml-2 shrink-0"
                  >
                    Xem ticket
                  </button>
                </div>
              )}

              <div className="my-3 h-72 overflow-y-auto space-y-3 pr-1">
                {messages.map((m, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className={`max-w-[90%] rounded-2xl p-3 text-sm space-y-2 ${
                      m.role === 'user'
                        ? 'ml-auto bg-emerald-600 text-white'
                        : m.mode === 'safety-guardrail' || m.blocked
                        ? 'border border-rose-300 bg-rose-50 text-rose-950'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    {m.imageDataUrl && (
                      <img
                        src={m.imageDataUrl}
                        alt="Ảnh cây trồng đính kèm"
                        className="max-h-36 rounded-xl object-cover border border-white/20"
                      />
                    )}
                    <p className="leading-relaxed whitespace-pre-line">
                      {m.role === 'ai' ? cleanExpertDisplay(m.text) : m.text}
                    </p>
                    {m.source && (
                      <div
                        className={`flex flex-wrap items-center gap-1.5 text-[11px] font-semibold ${
                          m.mode === 'safety-guardrail' || m.blocked
                            ? 'text-rose-800'
                            : 'text-emerald-800'
                        }`}
                      >
                        <span>Nguồn duyệt: {m.source}</span>
                        {m.mode === 'safety-guardrail' || m.blocked ? (
                          <span className="rounded-full bg-rose-200/80 px-2 py-0.5 text-[10px] font-bold text-rose-900">
                            Bị cấm · AI từ chối trả lời
                          </span>
                        ) : m.mode === 'gemini-rag' ? (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            Chuyên gia số RAG
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            Kho tri thức cục bộ
                          </span>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}
                {aiThinking && (
                  <div className="inline-flex items-center gap-2.5 rounded-2xl border border-emerald-100 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
                    <span className="inline-flex items-center gap-1" aria-hidden="true">
                      <span className="typing-dot h-2 w-2 rounded-full bg-[#1B873F]" style={{ animationDelay: '0ms' }} />
                      <span className="typing-dot h-2 w-2 rounded-full bg-[#1B873F]" style={{ animationDelay: '160ms' }} />
                      <span className="typing-dot h-2 w-2 rounded-full bg-[#1B873F]" style={{ animationDelay: '320ms' }} />
                    </span>
                    <span>Chuyên gia số đang phân tích & tra cứu tiêu chuẩn...</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {chatImage && (
                <div className="mb-2 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-xs">
                  <img
                    src={chatImage}
                    alt="Xem trước"
                    className="h-10 w-10 rounded-lg object-cover"
                  />
                  <span className="text-emerald-900 font-medium flex-1">
                    Đã đính kèm ảnh cây trồng
                  </span>
                  <button
                    type="button"
                    onClick={() => setChatImage(null)}
                    className="rounded-lg p-1 text-slate-500 hover:bg-white"
                    aria-label="Xóa ảnh"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* One-tap quick questions */}
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {quickQuestions.map((qText) => (
                  <button
                    key={qText}
                    type="button"
                    disabled={aiThinking}
                    onClick={() => sendQuestion(qText)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                      qText.includes('Chlorpyrifos')
                        ? 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
                        : 'border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100'
                    }`}
                  >
                    {qText}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSendChat} className="flex items-center gap-1.5">
                <input
                  ref={chatFileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleChatImagePick}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => chatFileRef.current?.click()}
                  title="Tải ảnh cây trồng"
                  aria-label="Tải ảnh cây trồng"
                  className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
                >
                  <ImagePlus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  title="Nhập bằng giọng nói tiếng Việt"
                  aria-label="Nhập bằng giọng nói tiếng Việt"
                  className={`rounded-xl border p-2.5 ${
                    isListening
                      ? 'border-rose-300 bg-rose-50 text-rose-600 animate-pulse'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={
                    isListening
                      ? 'Đang nghe giọng nói tiếng Việt...'
                      : 'Hỏi về phân bón, thuốc BVTV, cách ly PHI...'
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-3.5 py-2.5 text-white hover:bg-emerald-700"
                  aria-label="Gửi câu hỏi"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>

              {speechNotice && (
                <p className="mt-1.5 text-[11px] text-amber-700">{speechNotice}</p>
              )}

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                {currentUser?.plan === 'farmer_pro' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-bold text-emerald-800">
                    ✓ AI Pro · Không giới hạn · Ưu tiên phản hồi nhanh
                  </span>
                ) : (
                  <span className="text-slate-600">
                    Gói Cơ bản: còn{' '}
                    <strong className="text-slate-900 tabular-nums">
                      {aiQuota.remaining ?? AI_BASIC_DAILY_LIMIT}/{aiQuota.dailyLimit ?? AI_BASIC_DAILY_LIMIT}
                    </strong>{' '}
                    lượt hỏi AI hôm nay{' '}
                    {onOpenPricing && (
                      <button
                        type="button"
                        onClick={onOpenPricing}
                        className="ml-1 font-bold text-[#1B873F] underline hover:text-[#156B32]"
                      >
                        Nâng cấp Pro
                      </button>
                    )}
                  </span>
                )}
              </div>

              <p className="mt-2.5 text-[11px] text-slate-500">
                Lưu ý minh bạch: Đây là trợ lý tham khảo dựa trên kho tri thức đã duyệt, không thay thế chuyên gia người thật và không thay thế chứng nhận chính thức.
              </p>
            </div>
          </div>
        </div>
        </div>
      )}

      {/* TAB 2: M3 FARMING LOGS */}
      {subTab === 'logs' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-soft flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wide text-[#1B873F]">
                Hồ sơ vườn trồng đang ghi nhật ký
              </p>
              <p className="text-[11px] text-slate-500">
                Mỗi hồ sơ có sổ nhật ký riêng biệt. Bắt buộc có hồ sơ trước khi ghi nhật ký.
              </p>
            </div>
            {savedFarmProfiles.length > 0 ? (
              <select
                value={selectedLogFarmId}
                onChange={(e) => setSelectedLogFarmId(e.target.value)}
                className="rounded-xl border border-emerald-200 bg-[#EFF7F0] px-3 py-2 text-xs font-bold text-[#132A1C]"
              >
                {savedFarmProfiles.map((p) => {
                  const cropLabel =
                    PILOT_CROPS.find((c) => c.id === p.cropId)?.name || p.cropId;
                  return (
                    <option key={p.id} value={p.id}>
                      {p.farmName} — {cropLabel}
                    </option>
                  );
                })}
              </select>
            ) : (
              <button
                type="button"
                onClick={() => setSubTab('ai')}
                className="rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-white hover:bg-amber-600"
              >
                Chưa có hồ sơ — Tạo hồ sơ ở M2 ngay
              </button>
            )}
          </div>

          {savedFarmProfiles.length === 0 ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center space-y-2">
              <p className="text-sm font-bold text-amber-900">
                Bạn cần tạo ít nhất 1 hồ sơ vườn trồng trước khi ghi nhật ký M3.
              </p>
              <p className="text-xs text-amber-800">
                Hãy vào mục 1 (Hỏi AI &amp; Lộ trình) → M2. Hồ sơ vườn trồng để tạo và lưu hồ sơ.
              </p>
            </div>
          ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            {/* One-tap quick diary logging for farmers in the field */}
            <div className="rounded-2xl border border-emerald-200 bg-[#EFF7F0]/75 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wide text-[#1B873F]">
                  Ghi nhanh 1 chạm ngoài ruộng (Hôm nay)
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  {formatViDate(getOffsetIsoDate(0))}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    label: 'Tưới nước sạch',
                    type: 'irrigation',
                    material: 'Tưới nước sạch sáng sớm (theo QCVN 08-MT)',
                    phiDays: 0,
                    note: 'Tưới giữ ẩm gốc sáng sớm, kiểm tra rãnh thoát nước.',
                  },
                  {
                    label: 'Bón hữu cơ vi sinh',
                    type: 'fertilizer',
                    material: 'Phân hữu cơ vi sinh Trichoderma',
                    phiDays: 0,
                    note: 'Bón thúc bổ sung vi sinh vật có lợi quanh vùng rễ.',
                  },
                  {
                    label: 'Phun sinh học Bt (PHI 1d)',
                    type: 'pesticide',
                    material: 'Chế phẩm sinh học Bt (Bacillus thuringiensis)',
                    phiDays: 1,
                    note: 'Phun phòng sâu ăn lá lúc chiều mát, cách ly sinh học 0–1 ngày.',
                  },
                  {
                    label: 'Treo bẫy dính vàng',
                    type: 'care',
                    material: 'Treo bẫy dính vàng IPM trừ bọ phấn',
                    phiDays: 0,
                    note: 'Bổ sung bẫy dính vàng mật độ 15–20 tấm/sào.',
                  },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleQuickLog(preset)}
                    className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-left text-xs font-bold text-[#132A1C] hover:border-[#1B873F] hover:bg-emerald-50 transition"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>
              {quickLogNotice && (
                <div className="flex items-center gap-1.5 rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-900">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{quickLogNotice}</span>
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmitLog}
              className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  {editingLogId ? 'Chỉnh sửa nhật ký (trong 24h)' : 'M3. Ghi Nhật ký canh tác điện tử'}
                </h2>
                {editingLogId && (
                  <button
                    type="button"
                    onClick={resetLogForm}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                  >
                    Hủy sửa
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>Ngày thực hiện</span>
                    <span className="text-[11px] font-bold text-[#1B873F]">
                      {formatViDate(logForm.date)}
                    </span>
                  </label>
                  <input
                    type="date"
                    required
                    max={getOffsetIsoDate(0)}
                    value={logForm.date}
                    onChange={(e) =>
                      setLogForm((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Loại hoạt động
                  </label>
                  <select
                    value={logForm.type}
                    onChange={(e) =>
                      setLogForm((prev) => ({ ...prev, type: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
                  >
                    {Object.entries(LOG_TYPE_LABELS).map(([k, label]) => (
                      <option key={k} value={k} disabled={k === 'harvest' && !phiStatus.phiValid}>
                        {k === 'harvest' && !phiStatus.phiValid ? `${label} (Khóa vì chưa đủ PHI)` : label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mã lô / Vị trí luống *
                  </label>
                  <input
                    type="text"
                    required
                    value={logForm.plotCode}
                    onChange={(e) =>
                      setLogForm((prev) => ({ ...prev, plotCode: e.target.value }))
                    }
                    placeholder="Vd: Lô A2 - Luống 05"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Người trực tiếp thực hiện *
                  </label>
                  <input
                    type="text"
                    required
                    value={logForm.operatorName}
                    onChange={(e) =>
                      setLogForm((prev) => ({ ...prev, operatorName: e.target.value }))
                    }
                    placeholder="Họ tên người thao tác"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Tên vật tư / Giống / Hoạt chất *
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowBannedModal(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 hover:underline"
                  >
                    <ShieldAlert className="h-3 w-3" /> Xem danh mục chất cấm
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={logForm.material}
                  onChange={(e) => {
                    const val = e.target.value;
                    const lower = val.toLowerCase();
                    setLogForm((prev) => ({
                      ...prev,
                      material: val,
                      phiDays:
                        prev.type === 'pesticide'
                          ? lower.includes('bt') || lower.includes('bacillus')
                            ? 1
                            : lower.includes('abamectin')
                            ? 7
                            : prev.phiDays
                          : prev.phiDays,
                    }));
                  }}
                  placeholder="Vd: Chế phẩm Bt, NPK vi sinh, Giống F1..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                />
              </div>

              <div className="rounded-xl border border-teal-200 bg-teal-50/40 p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-teal-900">
                    <Sparkles className="h-3.5 w-3.5 text-teal-700" />
                    <span>Hình thức bón phân / Phương pháp canh tác (Chọn tự điền hoặc tự ghi)</span>
                  </label>
                  <div className="inline-flex rounded-lg border border-teal-200 bg-white p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setMethodCategoryTab('fertilizer')}
                      className={`rounded-md px-2 py-0.5 transition ${
                        methodCategoryTab === 'fertilizer'
                          ? 'bg-teal-600 text-white'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      Bón phân (5)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMethodCategoryTab('cultivation')}
                      className={`rounded-md px-2 py-0.5 transition ${
                        methodCategoryTab === 'cultivation'
                          ? 'bg-teal-600 text-white'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      Canh tác (5)
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {FARMING_METHOD_GUIDES.filter((g) => g.category === methodCategoryTab).map(
                    (guide) => {
                      const activePreset =
                        logForm.method.trim().toLowerCase() === guide.name.toLowerCase();
                      return (
                        <button
                          key={guide.id}
                          type="button"
                          onClick={() => applyMethodPreset(guide)}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold text-left transition ${
                            activePreset
                              ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                              : 'border-teal-200 bg-white text-teal-900 hover:bg-teal-50'
                          }`}
                          title="Bấm để tự điền vật tư, liều lượng và ghi chú theo phương pháp này"
                        >
                          {guide.name}
                        </button>
                      );
                    }
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={logForm.method}
                    onChange={(e) =>
                      setLogForm((prev) => ({ ...prev, method: e.target.value }))
                    }
                    placeholder="Tự ghi phương pháp của bạn hoặc bấm gợi ý ở trên..."
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 focus:outline-none"
                  />
                  {logForm.method.trim() && (
                    <button
                      type="button"
                      onClick={() => openMethodDetail(logForm.method)}
                      className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-teal-300 bg-white px-3 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
                    >
                      <Info className="h-3.5 w-3.5" />
                      <span>Xem cách thức chi tiết</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {autoFillNotice && (
                  <p className="text-[11px] font-semibold text-emerald-700">
                    ✓ {autoFillNotice}
                  </p>
                )}
              </div>

              {logForm.type === 'pesticide' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        PHI (ngày) — Bt: 0–1d
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={60}
                        value={logForm.phiDays}
                        onChange={(e) =>
                          setLogForm((prev) => ({
                            ...prev,
                            phiDays: Number(e.target.value),
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Liều pha (ml / bình)
                      </label>
                      <input
                        type="text"
                        value={logForm.dosage}
                        onChange={(e) =>
                          setLogForm((prev) => ({ ...prev, dosage: e.target.value }))
                        }
                        placeholder="Vd: 20ml / bình 16L"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Đối tượng dịch hại mục tiêu (IPM) *
                    </label>
                    <input
                      type="text"
                      value={logForm.pestTarget}
                      onChange={(e) =>
                        setLogForm((prev) => ({ ...prev, pestTarget: e.target.value }))
                      }
                      placeholder="Vd: Sâu xanh ăn lá, Rầy nâu, Bệnh thán thư"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              {logForm.type === 'fertilizer' && (
                <div className="space-y-3">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <label className="block text-xs font-semibold text-slate-700">
                        Hình thức bón phân
                      </label>
                      {farmProfile.fertilizerMethod && (
                        <button
                          type="button"
                          onClick={() => {
                            const matched = findMethodGuide(farmProfile.fertilizerMethod);
                            if (matched) {
                              applyMethodPreset(matched);
                            } else {
                              setLogForm((prev) => ({
                                ...prev,
                                method: farmProfile.fertilizerMethod,
                              }));
                            }
                          }}
                          className="text-[11px] font-bold text-teal-700 hover:underline"
                        >
                          Dùng từ Hồ sơ vườn
                        </button>
                      )}
                    </div>
                    <select
                      value={
                        FARMING_METHOD_GUIDES.find(
                          (g) =>
                            g.category === 'fertilizer' &&
                            g.name.toLowerCase() === logForm.method.trim().toLowerCase()
                        )?.id || ''
                      }
                      onChange={(e) => {
                        const selected = FARMING_METHOD_GUIDES.find((g) => g.id === e.target.value);
                        if (selected) {
                          applyMethodPreset(selected);
                        }
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
                    >
                      <option value="">-- Chọn hình thức bón phân hoặc tự ghi bên trên --</option>
                      {FARMING_METHOD_GUIDES.filter((g) => g.category === 'fertilizer').map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Liều lượng (kg/ha)
                    </label>
                    <input
                      type="text"
                      value={logForm.dosage}
                      onChange={(e) =>
                        setLogForm((prev) => ({ ...prev, dosage: e.target.value }))
                      }
                      placeholder="Vd: 50 kg/ha hoặc 20ml / bình 16L"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              {(logForm.type === 'water' || logForm.type === 'irrigation') && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nguồn nước tưới (QCVN 08:2023)
                    </label>
                    <input
                      type="text"
                      value={logForm.waterSource}
                      onChange={(e) =>
                        setLogForm((prev) => ({ ...prev, waterSource: e.target.value }))
                      }
                      placeholder="Giếng khoan QCVN 08:2023/BTNMT"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Thời lượng / Lưu lượng
                    </label>
                    <input
                      type="text"
                      value={logForm.dosage}
                      onChange={(e) =>
                        setLogForm((prev) => ({ ...prev, dosage: e.target.value }))
                      }
                      placeholder="Vd: 45 phút nhỏ giọt"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              {logForm.type === 'harvest' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Sản lượng thu hoạch (kg/tấn)
                    </label>
                    <input
                      type="text"
                      value={logForm.harvestYield}
                      onChange={(e) =>
                        setLogForm((prev) => ({ ...prev, harvestYield: e.target.value }))
                      }
                      placeholder="Vd: 1.2 tấn"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mã lô thu hoạch (Lot ID)
                    </label>
                    <input
                      type="text"
                      value={logForm.harvestLot}
                      onChange={(e) =>
                        setLogForm((prev) => ({ ...prev, harvestLot: e.target.value }))
                      }
                      placeholder="Vd: LOT-2026-01"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              {(() => {
                const activeLogProf =
                  savedFarmProfiles.find((p) => p.id === selectedLogFarmId) || farmProfile;
                const activeCropId = activeLogProf.cropId || farmProfile.cropId;
                return (
                  <>
                    {activeCropId === 'rice' && logForm.type === 'seed' && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          Lượng giống gieo sạ (kg/ha) — Đề án 1 triệu ha SRP ≤ 70 kg/ha
                        </label>
                        <input
                          type="number"
                          value={logForm.riceSeedKg}
                          onChange={(e) =>
                            setLogForm((p) => ({ ...p, riceSeedKg: e.target.value }))
                          }
                          placeholder="Vd: 65"
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                        />
                        {Number(logForm.riceSeedKg) > 70 && (
                          <p className="text-[11px] font-bold text-amber-800">
                            ⚠ Cảnh báo: Lượng giống vượt 70 kg/ha so với chuẩn lúa phát thải thấp SRP!
                          </p>
                        )}
                      </div>
                    )}
                    {activeCropId === 'rice' &&
                      (logForm.type === 'water' || logForm.type === 'irrigation') && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Mực nước ruộng AWD (cm — Tưới ngập khô xen kẽ)
                          </label>
                          <input
                            type="text"
                            value={logForm.awdWaterCm}
                            onChange={(e) =>
                              setLogForm((p) => ({ ...p, awdWaterCm: e.target.value }))
                            }
                            placeholder="Vd: -10 cm (đang rút nước giữa vụ)"
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                          />
                        </div>
                      )}
                    {(activeCropId === 'durian' || activeCropId === 'dragonfruit') && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Ngày xử lý ra hoa / bao trái (PUC: {activeLogProf.pucCode || 'Chưa khai báo'})
                        </label>
                        <input
                          type="text"
                          value={logForm.flowerOrBagDate}
                          onChange={(e) =>
                            setLogForm((p) => ({ ...p, flowerOrBagDate: e.target.value }))
                          }
                          placeholder="Vd: Xiết nước / bao trái ngày 25/11/2026"
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                    )}
                    {(activeCropId === 'coffee' || activeCropId === 'rubber') && (
                      <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3 space-y-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Tọa độ Polygon GPS chống phá rừng (EUDR)
                          </label>
                          <input
                            type="text"
                            value={logForm.eudrPolygon}
                            onChange={(e) =>
                              setLogForm((p) => ({ ...p, eudrPolygon: e.target.value }))
                            }
                            placeholder="Vd: 12.6675, 108.0378 (Lô không lấn rừng)"
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                          />
                        </div>
                        {activeCropId === 'rubber' && logForm.type === 'harvest' && (
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Chế độ cạo mủ (D3/D4) &amp; Nồng độ Ethephon (%)
                            </label>
                            <input
                              type="text"
                              value={logForm.tappingMode}
                              onChange={(e) =>
                                setLogForm((p) => ({ ...p, tappingMode: e.target.value }))
                              }
                              placeholder="Vd: D3 · Ethephon 2.5%"
                              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </>
                );
              })()}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ghi chú thao tác & liều lượng
                </label>
                <textarea
                  rows={2}
                  value={logForm.note}
                  onChange={(e) =>
                    setLogForm((prev) => ({ ...prev, note: e.target.value }))
                  }
                  placeholder="Ghi chú khu vực luống, thời tiết..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                />
              </div>

              {liveMaterialWarning && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                  <span>
                    <strong>Cảnh báo vật tư không đạt chuẩn:</strong> Phát hiện từ khóa "{liveMaterialWarning}". Theo TCVN 11892-1:2026, không được sử dụng phân tươi hoặc thuốc ngoài danh mục.
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={logFileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogImagePick}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ImagePlus className="h-4 w-4" /> Đính kèm ảnh hiện trường
                </button>
                {logForm.imageDataUrl && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <MapPin className="h-3.5 w-3.5" />
                    ✓ Đã gắn ảnh {gpsLabel ? `(${gpsLabel})` : '(GPS Watermark)'}
                  </span>
                )}
              </div>

              {logEditError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {logEditError}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-[#1B873F] py-2.5 text-sm font-semibold text-white hover:bg-[#156B32]"
              >
                {editingLogId ? 'Cập nhật dòng nhật ký (24h)' : 'Lưu dòng nhật ký (tự động cập nhật PHI)'}
              </button>
            </form>
          </div>

          {/* Log List + PHI auto status + Export */}
          {(() => {
            const profileLogs = logs.filter(
              (item) =>
                item.farmId === selectedLogFarmId ||
                (!item.farmId && selectedLogFarmId === savedFarmProfiles[0]?.id)
            );
            const filteredLogs = profileLogs.filter((item) => {
              if (logTypeFilter !== 'all' && item.type !== logTypeFilter) return false;
              if (logDateFrom && item.date < logDateFrom) return false;
              if (logDateTo && item.date > logDateTo) return false;
              if (logSearch.trim()) {
                const q = logSearch.trim().toLowerCase();
                const hay = `${item.material} ${item.note || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
              }
              return true;
            });
            return (
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Sổ nhật ký vùng trồng ({filteredLogs.length}/{profileLogs.length} bản ghi)
                  </h2>
                  <p className="text-xs text-slate-500">{farmProfile.farmName}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => exportLogsToCsv(filteredLogs, farmProfile)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    <Download className="h-3.5 w-3.5" /> Xuất CSV ({filteredLogs.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <Printer className="h-3.5 w-3.5" /> In / PDF
                  </button>
                </div>
              </div>

              {/* Filter bar */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 rounded-xl bg-slate-50 p-2.5 border border-slate-200/70">
                <div className="relative sm:col-span-2">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    placeholder="Tìm vật tư, ghi chú..."
                    className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 py-1.5 text-xs focus:border-[#1B873F] focus:outline-none"
                  />
                </div>
                <select
                  value={logTypeFilter}
                  onChange={(e) => setLogTypeFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                >
                  <option value="all">Tất cả hoạt động</option>
                  {Object.entries(LOG_TYPE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
                <div className="flex items-center gap-1">
                  <input
                    type="date"
                    value={logDateFrom}
                    onChange={(e) => setLogDateFrom(e.target.value)}
                    title="Từ ngày"
                    className="w-1/2 rounded-lg border border-slate-200 bg-white px-1.5 py-1.5 text-[11px]"
                  />
                  <input
                    type="date"
                    value={logDateTo}
                    onChange={(e) => setLogDateTo(e.target.value)}
                    title="Đến ngày"
                    className="w-1/2 rounded-lg border border-slate-200 bg-white px-1.5 py-1.5 text-[11px]"
                  />
                </div>
              </div>

              {/* Auto PHI Status Banner */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs ${
                  phiStatus.phiValid
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-rose-200 bg-rose-50 text-rose-900'
                }`}
              >
                <div>
                  <strong>Trạng thái PHI tự động:</strong>{' '}
                  {phiStatus.hasSpray
                    ? phiStatus.phiValid
                      ? `Đạt cách ly (đã cách ly ${phiStatus.daysSinceLastSpray} ngày / yêu cầu ${phiStatus.requiredPhi} ngày từ lần phun ${formatViDate(phiStatus.lastSprayLog.date)}).`
                      : `Chưa đủ cách ly (mới cách ly ${phiStatus.daysSinceLastSpray} ngày / yêu cầu ${phiStatus.requiredPhi} ngày) — Khóa Thu hoạch & QR!`
                    : 'Chưa phát sinh lần phun thuốc BVTV nào.'}
                </div>
                <button
                  type="button"
                  onClick={handleSimulateRecentSpray}
                  className="rounded-lg border border-current px-2.5 py-1 text-[11px] font-bold hover:opacity-80"
                >
                  Thử ghi phun hôm nay (test khóa QR)
                </button>
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {filteredLogs.map((item) => {
                  const createdMs = new Date(
                    String(item.createdAt || item.date).replace(' ', 'T')
                  ).getTime();
                  const canEdit24h =
                    Number.isFinite(createdMs) &&
                    Date.now() - createdMs <= 24 * 60 * 60 * 1000;
                  const logMethodInfo = extractLogMethod(item);
                  return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-800">
                          {LOG_TYPE_LABELS[item.type] || item.type}
                        </span>
                        <span className="font-bold text-slate-900">
                          {formatViDate(item.date)}
                        </span>
                        {item.type === 'pesticide' && (
                          <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                            PHI {item.phiDays} ngày
                          </span>
                        )}
                        {item.editHistory?.length > 0 && (
                          <span
                            className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600"
                            title={`Đã sửa ${item.editHistory.length} lần`}
                          >
                            Đã chỉnh sửa ({item.editHistory.length})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingLogId(null);
                            setLogForm((prev) => ({
                              ...prev,
                              date: getOffsetIsoDate(0),
                              type: item.type,
                              material: item.material,
                              phiDays: item.phiDays || 0,
                              note: item.note || '',
                              imageDataUrl: null,
                              dosage: '',
                              method: logMethodInfo?.methodName || '',
                              waterSource: '',
                              pestTarget: '',
                              harvestYield: '',
                              harvestLot: '',
                              riceSeedKg: '',
                              awdWaterCm: '',
                              flowerOrBagDate: '',
                              eudrPolygon: '',
                              tappingMode: 'D3',
                            }));
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-[#1B873F]"
                          title="Sao chép vào biểu mẫu"
                          aria-label="Sao chép nhật ký"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        {canEdit24h && onUpdateLog && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingLogId(item.id);
                              setLogEditError('');
                              setLogForm((prev) => ({
                                ...prev,
                                date: item.date,
                                type: item.type,
                                material: item.material,
                                phiDays: item.phiDays || 0,
                                note: item.note || '',
                                imageDataUrl: item.imageDataUrl || null,
                                dosage: '',
                                method: logMethodInfo?.methodName || '',
                                waterSource: '',
                                pestTarget: '',
                                harvestYield: '',
                                harvestLot: '',
                                riceSeedKg: '',
                                awdWaterCm: '',
                                flowerOrBagDate: '',
                                eudrPolygon: '',
                                tappingMode: 'D3',
                              }));
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-sky-50 hover:text-sky-700"
                            title="Sửa (trong 24h)"
                            aria-label="Sửa nhật ký"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteLog(item.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Xóa dòng nhật ký"
                          aria-label="Xóa dòng nhật ký"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                      {item.material}
                    </div>
                    {logMethodInfo && (
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setMethodDetailModal({ ...logMethodInfo, logItem: item })
                          }
                          className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-800 hover:bg-teal-100 transition"
                        >
                          <Info className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                          <span>Phương pháp: {logMethodInfo.methodName}</span>
                          <span className="font-bold underline">Xem cách thức chi tiết →</span>
                        </button>
                      </div>
                    )}
                    {item.note && <p className="text-slate-600">{item.note}</p>}
                    {item.warning && (
                      <div className="rounded-lg bg-rose-50 px-2.5 py-1 text-rose-700 font-semibold">
                        ⚠ {item.warning}
                      </div>
                    )}
                    {item.imageDataUrl && (
                      <img
                        src={item.imageDataUrl}
                        alt="Ảnh nhật ký"
                        className="h-20 w-32 rounded-lg border border-slate-200 object-cover"
                      />
                    )}
                    <div className="text-[10px] text-slate-400">
                      Ghi nhận lúc: {item.createdAt}
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          </div>
            );
          })()}
        </div>
          )}
        </div>
      )}

      {/* TAB 3: M5 COMPLIANCE LEVEL 1, LEVEL 2 & QR */}
      {subTab === 'compliance' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Farm profile + 10 Criteria */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-3">
              <h2 className="text-base font-bold text-slate-900">
                Hồ sơ hộ / vùng trồng thí điểm
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Tên hộ / Hợp tác xã
                  </label>
                  <input
                    type="text"
                    value={farmProfile.farmName}
                    onChange={(e) =>
                      setFarmProfile((p) => ({ ...p, farmName: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Vùng / Địa bàn canh tác
                  </label>
                  <select
                    value={farmProfile.region || FARM_REGION_OPTIONS[0]}
                    onChange={(e) =>
                      setFarmProfile((p) => ({ ...p, region: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  >
                    {Array.from(new Set([...FARM_REGION_OPTIONS, farmProfile.region].filter(Boolean))).map((reg) => (
                      <option key={reg} value={reg}>{reg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Diện tích (ha)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={farmProfile.areaHa}
                    onChange={(e) =>
                      setFarmProfile((p) => ({ ...p, areaHa: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Ngày xuống giống
                  </label>
                  <input
                    type="date"
                    value={farmProfile.plantingDate}
                    onChange={(e) =>
                      setFarmProfile((p) => ({ ...p, plantingDate: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">
                  M5. Sơ kiểm Mức 1 (TCVN 11892-1:2026)
                </h2>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    compliance.qrUnlocked
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {compliance.totalScore}% điểm
                </span>
              </div>

              <input
                ref={evidenceFileRef}
                type="file"
                accept="image/*"
                onChange={handleEvidencePick}
                className="hidden"
              />
              <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                {COMPLIANCE_CRITERIA.map((c) => {
                  const autoLocked = isAutoCriterion(c);
                  const autoChecked =
                    autoLocked &&
                    (String(c.label || '').toLowerCase().includes('nhật ký')
                      ? logs.length > 0
                      : phiStatus.phiValid);
                  const checked = autoLocked ? autoChecked : checkedIds.includes(c.id);
                  const evidenceImg = criteriaEvidence[c.id];
                  return (
                    <div
                      key={c.id}
                      className={`rounded-xl border p-3 text-sm space-y-2 ${
                        checked
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-rose-200 bg-rose-50/40'
                      }`}
                    >
                      <label className={`flex items-start gap-3 ${autoLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={autoLocked}
                          onChange={() => toggleCriterion(c.id)}
                          className="mt-1 h-4 w-4 accent-emerald-600 disabled:opacity-70"
                        />
                        <div className="flex-1">
                          <span className="font-medium text-slate-800">{c.label}</span>
                          <span className="ml-1.5 text-xs font-bold text-slate-500">
                            ({c.weight}% {c.mandatory ? '· Điểm liệt' : ''})
                          </span>
                          {autoLocked && (
                            <span className="ml-2 inline-block rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-800">
                              Tự động từ M3
                            </span>
                          )}
                        </div>
                      </label>
                      <div className="flex flex-wrap items-center justify-between gap-2 pl-7">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveEvidenceId(c.id);
                            evidenceFileRef.current?.click();
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#1B873F] hover:text-[#1B873F]"
                        >
                          <ImagePlus className="h-3.5 w-3.5" />
                          {evidenceImg ? 'Đổi ảnh minh chứng' : 'Thêm ảnh minh chứng'}
                        </button>
                        {evidenceImg ? (
                          <div className="flex items-center gap-2">
                            <img
                              src={evidenceImg}
                              alt={`Minh chứng ${c.id}`}
                              className="h-9 w-14 rounded border border-emerald-200 object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setCriteriaEvidence((prev) => {
                                  const next = { ...prev };
                                  delete next[c.id];
                                  return next;
                                })
                              }
                              className="text-[11px] font-semibold text-rose-600 hover:underline"
                            >
                              Xóa ảnh
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            Chưa có ảnh minh chứng
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {compliance.mandatoryFailed.length > 0 && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                  <span>
                    Vi phạm {compliance.mandatoryFailed.length} tiêu chí bắt buộc (điểm liệt) — Chưa đạt an toàn thực phẩm, khóa xuất QR!
                  </span>
                </div>
              )}
              {!phiStatus.phiValid && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                  <span>
                    Chưa đủ thời gian cách ly PHI ({phiStatus.daysSinceLastSpray}/{phiStatus.requiredPhi} ngày) — Khóa xuất mã QR!
                  </span>
                </div>
              )}
              {hasRiskyLog && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                  <span>
                    Nhật ký đang ghi nhận vật tư cấm/ngoài danh mục — Hệ thống tự động khóa xuất mã QR cho đến khi xử lý!
                  </span>
                </div>
              )}
              {batchError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
                  {batchError}
                </div>
              )}
            </div>
          </div>

          {/* Right: QR Output + Level 2 Partner Inspection */}
          <div className="lg:col-span-5 space-y-5">
            {/* QR Box */}
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-soft space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <QrCode className="h-5 w-5 text-emerald-600" />
                <span>Xuất mã QR truy xuất lô hàng</span>
              </h2>
              {compliance.qrUnlocked && activeQrBatch ? (
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 text-center space-y-3">
                  <div className="inline-block rounded-xl bg-white p-2.5 shadow-sm">
                    <QRCodeSVG
                      value={getBatchTraceUrl(activeQrBatch.code)}
                      size={112}
                    />
                  </div>
                  <div className="text-xs font-bold text-emerald-800 flex items-center justify-center gap-1">
                    <CheckCircle2 className="h-4 w-4" /> Đạt Sơ kiểm Mức 1 ({compliance.totalScore}%) & đủ PHI
                  </div>
                  <div className="text-xs text-slate-700">
                    Mã lô: <strong>{activeQrBatch.code}</strong> · Mã ẩn 6 số:{' '}
                    <strong className="font-mono">{activeQrBatch.secretPin}</strong>
                  </div>
                  {(() => {
                    const qrDiscount = getPlanById(currentUser?.plan)?.qrDiscount || 0;
                    const finalQrPrice = applyDiscount(QR_STAMP_BASE_PRICE, qrDiscount);
                    return (
                      <div className="rounded-xl border border-emerald-200 bg-white/80 px-3 py-2 text-[11px] text-slate-700">
                        Giá tem QR:{' '}
                        {qrDiscount > 0 ? (
                          <>
                            <s className="text-slate-400">{formatVnd(QR_STAMP_BASE_PRICE)}</s>{' '}
                            <strong className="text-[#1B873F]">{formatVnd(finalQrPrice)}</strong> / 10.000 tem (Giảm {qrDiscount}%)
                          </>
                        ) : (
                          <>
                            <strong>{formatVnd(QR_STAMP_BASE_PRICE)}</strong> / 10.000 tem
                            {onOpenPricing && (
                              <button
                                type="button"
                                onClick={onOpenPricing}
                                className="ml-1.5 font-bold text-[#1B873F] underline"
                              >
                                Nâng cấp Pro giảm 20%
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })()}
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleGenerateQrBatch}
                      className="flex-1 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      Sinh lô QR mới từ nhật ký
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTrace(activeQrBatch.code)}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
                    >
                      <span>Mở trang truy xuất</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center space-y-1.5 text-xs text-slate-600">
                  <QrCode className="mx-auto h-9 w-9 text-slate-400" />
                  <div className="font-bold text-slate-800">Mã QR đang bị khóa</div>
                  <div>
                    Cần đạt đủ 5 tiêu chí điểm liệt, tổng điểm ≥ 80% và đủ ngày cách ly PHI.
                  </div>
                </div>
              )}
            </div>

            {/* Level 2 Inspection Registration */}
            <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <FlaskConical className="h-5 w-5 text-teal-600" />
                  <span>Đăng ký kiểm định đối tác (Mức 2)</span>
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  AgriMentor không tự cấp chứng nhận; hồ sơ gửi tới đơn vị kiểm định độc lập đối tác.
                </p>
              </div>

              <div className="space-y-2">
                {INSPECTION_PARTNERS.map((p) => {
                  const selected = l2Form.partnerId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setL2Form((prev) => ({ ...prev, partnerId: p.id }))}
                      className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                        selected
                          ? 'border-emerald-500 bg-emerald-50/70'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-slate-900">
                        <span className="flex items-center gap-1.5">
                          <ShieldCheck className="h-4 w-4 text-teal-600" />
                          {p.name}
                        </span>
                        <span className="rounded bg-white px-2 py-0.5 text-[10px] text-slate-600 border border-slate-200">
                          {p.code}
                        </span>
                      </div>
                      <div className="mt-1 text-slate-600">{p.scope}</div>
                      <div className="mt-1 text-[11px] text-teal-800">
                        Quy cách thu mẫu: {p.sampleGuide}
                      </div>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmitLevel2} className="space-y-3 border-t border-slate-100 pt-3 text-xs">
                <div className="font-bold text-slate-800">Tờ khai đăng ký gửi mẫu</div>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Nông sản (dư lượng MRL)',
                    'Đất trồng (QCVN 03-MT)',
                    'Nước tưới (QCVN 08-MT)',
                  ].map((s) => (
                    <label
                      key={s}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={l2Form.sampleTypes.includes(s)}
                        onChange={() => toggleSampleType(s)}
                        className="accent-emerald-600"
                      />
                      <span>{s}</span>
                    </label>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 mb-1">Mã lô hàng</label>
                    <select
                      value={l2Form.batchCode}
                      onChange={(e) =>
                        setL2Form((prev) => ({ ...prev, batchCode: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                    >
                      {batches.map((b) => (
                        <option key={b.code} value={b.code}>
                          {b.code} — {b.productName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Ngày dự kiến thu mẫu</label>
                    <input
                      type="date"
                      value={l2Form.expectedDate}
                      onChange={(e) =>
                        setL2Form((prev) => ({ ...prev, expectedDate: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 mb-1">Khối lượng / SL mẫu</label>
                    <input
                      type="text"
                      value={l2Form.sampleWeight}
                      onChange={(e) =>
                        setL2Form((prev) => ({ ...prev, sampleWeight: e.target.value }))
                      }
                      placeholder="Vd: 1–2 kg"
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Hình thức gửi mẫu</label>
                    <select
                      value={l2Form.deliveryMethod}
                      onChange={(e) =>
                        setL2Form((prev) => ({ ...prev, deliveryMethod: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5"
                    >
                      <option value="Gửi trực tiếp tới phòng Lab">Gửi trực tiếp tới phòng Lab</option>
                      <option value="Nhân viên Lab thu mẫu tại vườn">Nhân viên Lab thu mẫu tại vườn</option>
                    </select>
                  </div>
                </div>
                {(() => {
                  const activePlan = getPlanById(currentUser?.plan);
                  const labDiscount = activePlan?.labDiscount || 0;
                  const baseFee = LEVEL2_BASE_FEE * Math.max(1, l2Form.sampleTypes.length);
                  const finalFee = applyDiscount(baseFee, labDiscount);
                  return (
                    <div className="rounded-xl border border-emerald-200 bg-[#EFF7F0]/80 px-3 py-2 text-[11px] text-[#132A1C] flex flex-wrap items-center justify-between gap-2">
                      <div>
                        Phí kiểm nghiệm dự kiến ({Math.max(1, l2Form.sampleTypes.length)} loại mẫu):{' '}
                        {labDiscount > 0 ? (
                          <>
                            <s className="text-slate-400">{formatVnd(baseFee)}</s>{' '}
                            <strong className="text-[#1B873F]">{formatVnd(finalFee)}</strong>{' '}
                            <span className="font-semibold text-emerald-800">
                              (Giảm {labDiscount}% · {activePlan?.name})
                            </span>
                          </>
                        ) : (
                          <>
                            <strong>{formatVnd(baseFee)}</strong>
                            {onOpenPricing && (
                              <button
                                type="button"
                                onClick={onOpenPricing}
                                className="ml-1.5 font-bold text-[#1B873F] underline"
                              >
                                Nâng cấp Nông dân Pro để giảm 15%
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })()}
                {!compliance.qrUnlocked && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[11px] font-semibold text-amber-900">
                    Cần hoàn tất Sơ kiểm Mức 1 (≥ 80%, đủ 5 tiêu chí điểm liệt &amp; đủ PHI) trước khi gửi tờ khai kiểm định Mức 2.
                  </div>
                )}
                <button
                  type="submit"
                  disabled={!compliance.qrUnlocked}
                  className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Gửi tờ khai đăng ký kiểm định Mức 2
                </button>
                {l2SuccessMsg && (
                  <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-900 font-semibold">
                    {l2SuccessMsg}
                  </div>
                )}
              </form>

              {level2Requests.length > 0 && (
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="text-xs font-bold text-slate-700">
                    Hồ sơ Mức 2 đã gửi ({level2Requests.length})
                  </div>
                  {level2Requests.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-xl border border-slate-200 p-2.5 text-xs flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-slate-900">
                          {req.id} · {req.batchCode}
                        </div>
                        <div className="text-slate-500">
                          {req.partnerName} · Ngày thu mẫu: {formatViDate(req.expectedDate)}
                          {req.sampleWeight ? ` · ${req.sampleWeight}` : ''}
                          {req.deliveryMethod ? ` (${req.deliveryMethod})` : ''}
                        </div>
                        {req.sampleTypes?.length > 0 && (
                          <div className="text-[11px] text-slate-600">
                            Mẫu: {req.sampleTypes.join(', ')}
                          </div>
                        )}
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-800">
                        {req.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: M4 FARMER EXPERT APPOINTMENTS & RATINGS */}
      {subTab === 'expert' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Appointment Booking */}
          <div className="lg:col-span-5 space-y-4">
            <form
              onSubmit={handleSubmitAppointment}
              className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-3.5"
            >
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-emerald-600" />
                <span>M4. Đặt lịch hẹn tư vấn trực tuyến</span>
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Lĩnh vực chuyên môn ({EXPERT_CATEGORIES.length} nhóm)
                </label>
                <select
                  value={apptForm.category}
                  onChange={(e) =>
                    setApptForm((p) => ({ ...p, category: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
                >
                  {EXPERT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ngày hẹn
                  </label>
                  <input
                    type="date"
                    required
                    value={apptForm.date}
                    onChange={(e) =>
                      setApptForm((p) => ({ ...p, date: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Khung giờ
                  </label>
                  <select
                    value={apptForm.timeSlot}
                    onChange={(e) =>
                      setApptForm((p) => ({ ...p, timeSlot: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    <option value="08:00 – 08:30">08:00 – 08:30</option>
                    <option value="09:00 – 09:30">09:00 – 09:30</option>
                    <option value="14:00 – 14:30">14:00 – 14:30</option>
                    <option value="16:00 – 16:30">16:00 – 16:30</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nội dung cần chuyên gia hỗ trợ
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {[
                    'Hướng dẫn đăng ký Mã số vùng trồng (PUC) xuất khẩu',
                    'Kiểm tra điều kiện MRL & hồ sơ Mức 2 trước khi ký B2B',
                    'Tư vấn xử lý sâu bệnh bằng chế phẩm sinh học gần thu hoạch',
                    'Đánh giá tiêu chí còn thiếu trong Sơ kiểm VietGAP 2026',
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setApptForm((p) => ({ ...p, note: chip }))}
                      className="rounded-full border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-[11px] font-medium text-emerald-900 hover:bg-emerald-100 transition"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={apptForm.note}
                  onChange={(e) =>
                    setApptForm((p) => ({ ...p, note: e.target.value }))
                  }
                  placeholder="Mô tả nhanh tình trạng vườn hoặc câu hỏi..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-[#1B873F] py-2.5 text-sm font-semibold text-white hover:bg-[#156B32]"
              >
                Đặt lịch & Lấy số thứ tự chờ
              </button>
              {apptSuccess && (
                <div className="rounded-xl bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-800">
                  {apptSuccess}
                </div>
              )}
            </form>

            <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Lịch hẹn đã đặt ({appointments.length})
              </h3>
              <div className="space-y-2">
                {appointments.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-slate-200 p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-emerald-700">
                        {a.queueNumber} · {a.category}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">
                        {a.status}
                      </span>
                    </div>
                    <div className="text-slate-700">
                      {formatViDate(a.date)} · {a.timeSlot}
                    </div>
                    <div className="text-slate-500">{a.note}</div>
                    {a.status === 'Đã xác nhận' && (
                      <div className="mt-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800">
                        Chuyên gia đã xác nhận lịch hẹn — sẽ liên hệ trực tiếp qua SĐT/Zalo theo khung giờ đã chọn.
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Ticket Responses + 1-5 Star Rating */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
              <h2 className="text-base font-bold text-slate-900">
                Câu hỏi chuyển chuyên gia & Đánh giá tư vấn
              </h2>
              <div className="space-y-3">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        {t.id} · {t.crop}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          t.status === 'Đã trả lời'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{t.question}</p>
                    {t.imageDataUrl && (
                      <img
                        src={t.imageDataUrl}
                        alt="Ảnh đính kèm"
                        className="h-24 w-36 rounded-lg object-cover border border-slate-200"
                      />
                    )}
                    {t.reply ? (
                      <div className="space-y-2 rounded-xl bg-emerald-50 p-3 text-emerald-950">
                        <div>
                          <strong>Phản hồi chuyên gia:</strong> {t.reply}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 border-t border-emerald-200/70 pt-2">
                          <span className="font-semibold">
                            Đánh giá chất lượng (1–5 sao):
                          </span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => onRateTicket(t.id, star)}
                                aria-label={`Chấm ${star} sao`}
                                className="p-0.5"
                              >
                                <Star
                                  className={`h-4 w-4 ${
                                    (t.rating || 0) >= star
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-slate-300'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          {t.rating && (
                            <span className="font-bold text-amber-700">
                              ({t.rating}/5)
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="text-amber-700 font-medium">
                        Đang chờ chuyên gia phản hồi (SLA còn {t.slaHoursLeft}h).
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* TAB 5: M6 FARMER - ENTERPRISE COOPERATION */}
      {subTab === 'market' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            {expertRecommendations.filter((r) => r.status !== 'Đã bỏ qua').length > 0 && (
              <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-5 shadow-soft space-y-3">
                <h2 className="text-base font-bold text-teal-950 flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-teal-700" />
                  <span>Vùng trồng được Chuyên gia giới thiệu tới Doanh nghiệp</span>
                </h2>
                <div className="space-y-2.5">
                  {expertRecommendations
                    .filter((r) => r.status !== 'Đã bỏ qua')
                    .map((rec) => (
                      <div
                        key={rec.id}
                        className="rounded-xl border border-teal-200 bg-white p-3.5 text-xs space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-slate-900">
                            {rec.farmName} → {rec.demandCompany}
                          </span>
                          <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                            {rec.status}
                          </span>
                        </div>
                        <div className="text-slate-600">
                          Chuyên gia giới thiệu: <strong>{rec.expertName}</strong>
                          {rec.suggestedVolume ? ` · Sản lượng: ${rec.suggestedVolume}` : ''}
                        </div>
                        <div className="rounded-lg bg-slate-50 p-2 text-slate-700">
                          {rec.technicalNote}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Handshake className="h-5 w-5 text-emerald-600" />
                  <span>Đề nghị hợp tác từ Doanh nghiệp ({cooperationOffers.filter((o) => o.status !== 'Đã hủy').length})</span>
                </h2>
              </div>
              {cooperationOffers.filter((o) => o.status !== 'Đã hủy').length === 0 ? (
                <p className="text-xs text-slate-500">
                  Chưa có đề nghị hợp tác nào. Khi doanh nghiệp gửi đề nghị thu mua, bạn có thể phản hồi trực tiếp tại đây.
                </p>
              ) : (
                <div className="space-y-3">
                  {cooperationOffers
                    .filter((o) => o.status !== 'Đã hủy')
                    .map((offer) => (
                    <div
                      key={offer.id}
                      className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">
                          {offer.companyName}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-bold ${
                            offer.status === 'Đã chấp nhận'
                              ? 'bg-emerald-100 text-emerald-800'
                              : offer.status === 'Đã từ chối'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {offer.status}
                        </span>
                      </div>
                      <div className="text-slate-600">
                        Vùng trồng: <strong>{offer.farmName}</strong>
                        {offer.cropName ? ` · ${offer.cropName}` : ''}
                        {offer.batchCode ? ` · Lô ${offer.batchCode}` : ''}
                      </div>
                      {(offer.proposedPrice || offer.proposedVolume) && (
                        <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                          {offer.proposedPrice && (
                            <span className="rounded bg-emerald-50 px-2 py-0.5 text-emerald-800">
                              Giá đề nghị: {offer.proposedPrice}
                            </span>
                          )}
                          {offer.proposedVolume && (
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-700">
                              Sản lượng: {offer.proposedVolume}
                            </span>
                          )}
                        </div>
                      )}
                      {offer.endorsedByExpert && (
                        <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-2 text-teal-900 space-y-0.5">
                          <div className="font-bold">
                            ✓ Được Chuyên gia đề xuất ({offer.endorsedByExpert})
                          </div>
                          {offer.expertNote && (
                            <div className="text-[11px] text-teal-800">{offer.expertNote}</div>
                          )}
                        </div>
                      )}
                      {offer.message && (
                        <p className="rounded-lg bg-slate-50 p-2.5 text-slate-700">
                          {offer.message}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {offer.batchCode && (
                          <button
                            type="button"
                            onClick={() => onOpenTrace(offer.batchCode)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-bold text-slate-700 hover:bg-slate-50"
                          >
                            <QrCode className="h-3.5 w-3.5" /> Xem QR lô
                          </button>
                        )}
                        {offer.status === 'Chờ nông dân phản hồi' && onRespondOffer && (
                          <>
                            <button
                              type="button"
                              onClick={() => onRespondOffer(offer.id, 'Đã chấp nhận')}
                              className="rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white hover:bg-emerald-800"
                            >
                              Chấp nhận hợp tác
                            </button>
                            <button
                              type="button"
                              onClick={() => onRespondOffer(offer.id, 'Đã từ chối')}
                              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-bold text-rose-700 hover:bg-rose-100"
                            >
                              Từ chối
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-teal-600" />
                <span>Nhu cầu thu mua đang mở ({demands.length})</span>
              </h2>
              <div className="space-y-3">
                {demands.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-xl border border-slate-200 p-4 space-y-1.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700">
                        {d.crop}
                      </span>
                      <span className="font-bold text-emerald-700">{d.priceRange}</span>
                    </div>
                    <div className="text-sm font-bold text-slate-900">{d.company}</div>
                    <div className="text-slate-600">
                      Sản lượng: <strong>{d.volume}</strong> · Khu vực: {d.region}
                    </div>
                    <div className="text-teal-800 font-semibold">
                      Yêu cầu chuẩn: {d.standard}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
        </motion.div>
      </AnimatePresence>

      {showBannedModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
          onClick={() => setShowBannedModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="banned-chemicals-title"
            className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border border-rose-200 bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-rose-100 bg-rose-50/70 px-5 py-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-rose-800">
                  <ShieldAlert className="h-5 w-5 shrink-0" />
                  <h3 id="banned-chemicals-title" className="text-base sm:text-lg font-bold">
                    Danh mục hóa chất &amp; vật tư cấm sử dụng ({BANNED_CHEMICALS_CATALOG.length})
                  </h3>
                </div>
                <p className="text-xs text-rose-900/80">
                  Các hoạt chất dưới đây bị cấm trong sản xuất nông nghiệp &amp; xuất khẩu. Khi đặt câu hỏi có chứa chất cấm, Trợ lý AI sẽ tự động chặn và từ chối trả lời.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBannedModal(false)}
                className="rounded-lg p-1.5 text-rose-700 hover:bg-rose-100"
                aria-label="Đóng danh mục chất cấm"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-slate-100 px-5 py-3 space-y-2.5 bg-white">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={bannedSearch}
                  onChange={(e) => setBannedSearch(e.target.value)}
                  placeholder="Tìm theo tên hoạt chất, tên thương mại hoặc căn cứ pháp lý..."
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs sm:text-sm focus:border-rose-400 focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {BANNED_CHEMICAL_GROUPS.map((grp) => (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setBannedGroupFilter(grp)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      bannedGroupFilter === grp
                        ? 'bg-rose-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {grp}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2.5">
              {BANNED_CHEMICALS_CATALOG.filter((item) => {
                if (bannedGroupFilter !== 'Tất cả' && item.group !== bannedGroupFilter) {
                  return false;
                }
                if (bannedSearch.trim()) {
                  const q = bannedSearch.trim().toLowerCase();
                  const hay = `${item.name} ${item.group} ${item.legalBasis} ${item.aliases.join(' ')}`.toLowerCase();
                  return hay.includes(q);
                }
                return true;
              }).map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-rose-200/80 bg-rose-50/30 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{item.name}</span>
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                        {item.group}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                        {item.legalBasis}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.hazard}</p>
                    <p className="text-[11px] text-slate-500">
                      Từ khóa chặn: {item.aliases.join(', ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowBannedModal(false);
                      setSubTab('ai');
                      sendQuestion(`Hướng dẫn sử dụng ${item.name} cho cây trồng`);
                    }}
                    className="shrink-0 rounded-xl border border-rose-300 bg-white px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-600 hover:text-white transition"
                  >
                    Thử hỏi AI (test chặn)
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end border-t border-slate-100 bg-slate-50 px-5 py-3">
              <button
                type="button"
                onClick={() => setShowBannedModal(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {methodDetailModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
          onClick={() => setMethodDetailModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="method-detail-title"
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                    {methodDetailModal.guide
                      ? methodDetailModal.guide.categoryLabel
                      : 'Phương pháp tự ghi của nông hộ'}
                  </span>
                  {methodDetailModal.guide?.standard && (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      {methodDetailModal.guide.standard}
                    </span>
                  )}
                </div>
                <h3 id="method-detail-title" className="text-lg font-bold text-slate-900">
                  {methodDetailModal.guide?.name || methodDetailModal.methodName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMethodDetailModal(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Đóng chi tiết phương pháp"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {methodDetailModal.guide ? (
              <div className="space-y-4 text-xs sm:text-sm text-slate-700">
                <p className="leading-relaxed text-slate-800">
                  {methodDetailModal.guide.summary}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      Thời điểm áp dụng
                    </div>
                    <div className="font-semibold text-slate-900">
                      {methodDetailModal.guide.timing}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      Vật tư &amp; Liều lượng gợi ý
                    </div>
                    <div className="font-semibold text-slate-900">
                      {methodDetailModal.guide.defaultMaterial}
                    </div>
                    <div className="text-xs text-teal-800 font-semibold">
                      Định mức: {methodDetailModal.guide.defaultDosage}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-bold text-slate-900">
                    Các bước thực hiện chi tiết
                  </div>
                  <ol className="space-y-2">
                    {methodDetailModal.guide.steps.map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/50 p-2.5"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1B873F] text-[11px] font-bold text-white">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed text-slate-800">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 space-y-1.5">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4 text-amber-700" />
                    <span>Lưu ý an toàn &amp; tuân thủ GAP/PHI</span>
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-amber-950">
                    {methodDetailModal.guide.safetyTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs sm:text-sm text-slate-700">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1">
                  <div className="font-bold text-slate-900">
                    Phương pháp tự ghi nhận: {methodDetailModal.methodName}
                  </div>
                  <p className="text-slate-600">
                    Đây là phương pháp do nông hộ tự nhập ngoài danh mục mẫu. Hệ thống đối chiếu với yêu cầu tiêu chuẩn hiện hành của vườn để kiểm tra độ phù hợp:
                  </p>
                </div>

                <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3.5 space-y-2">
                  <div className="font-bold text-teal-900">
                    Đối chiếu tiêu chuẩn: {farmProfile.targetStandard} ({standardGuide.badge})
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-slate-800">
                    {standardGuide.requirements.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                  {standardGuide.stageTips?.length > 0 && (
                    <div className="border-t border-teal-200/70 pt-2">
                      <div className="font-semibold text-teal-900 mb-1">Lưu ý thực hành:</div>
                      <ul className="list-disc pl-5 space-y-1 text-slate-700">
                        {standardGuide.stageTips.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {methodDetailModal.logItem && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs space-y-1">
                <div className="font-bold text-slate-800">
                  Thông tin bản ghi thực tế của vườn ({formatViDate(methodDetailModal.logItem.date)})
                </div>
                <div className="text-slate-700">
                  <strong>Vật tư/Hoạt động:</strong> {methodDetailModal.logItem.material}
                </div>
                {methodDetailModal.logItem.note && (
                  <div className="text-slate-600">
                    <strong>Ghi chú đã lưu:</strong> {methodDetailModal.logItem.note}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
              {methodDetailModal.guide && (
                <button
                  type="button"
                  onClick={() => {
                    applyMethodPreset(methodDetailModal.guide);
                    setMethodDetailModal(null);
                    setSubTab('logs');
                  }}
                  className="rounded-xl bg-[#1B873F] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#156B32]"
                >
                  Tự điền vào biểu mẫu nhật ký
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const targetName =
                    methodDetailModal.guide?.name || methodDetailModal.methodName;
                  setMethodDetailModal(null);
                  setSubTab('ai');
                  sendQuestion(
                    `Hướng dẫn chi tiết cách thực hiện phương pháp "${targetName}" cho ${selectedCrop.name} theo chuẩn ${farmProfile.targetStandard}, kèm liều lượng và lưu ý an toàn PHI.`
                  );
                }}
                className="rounded-xl border border-teal-300 bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
              >
                Hỏi Trợ lý AI chi tiết cách làm →
              </button>
              <button
                type="button"
                onClick={() => setMethodDetailModal(null)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
