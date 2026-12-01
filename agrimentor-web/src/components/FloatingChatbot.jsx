import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  ImagePlus,
  Lock,
  LogIn,
  MessageCircle,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { BANNED_OR_RISKY_KEYWORDS, PILOT_CROPS, AI_BASIC_DAILY_LIMIT } from '../data/mockData';
import {
  calculateDaysBetween,
  compressImageFile,
  detectRiskyMaterial,
  getLatestSprayPhiStatus,
} from '../utils/demoStore';

function cleanExpertDisplay(text = '') {
  return String(text || '')
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/^\s*\*\s+/gm, '- ')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/\*/g, '')
    .trim();
}

export default function FloatingChatbot({
  isOpen,
  onToggle,
  onClose,
  currentUser,
  onOpenAuth,
  farmProfile,
  logs = [],
  onAskAi,
  onOpenPricing,
  onLogAiSafety,
  onEscalateToExpert,
  onOpenExpertTab,
  chatMessages = [],
  setChatMessages,
}) {
  const [chatInput, setChatInput] = useState('');
  const [chatImage, setChatImage] = useState(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [notice, setNotice] = useState('');
  const [escalateNotice, setEscalateNotice] = useState('');

  const chatFileRef = useRef(null);
  const chatEndRef = useRef(null);

  const isLoggedIn = Boolean(currentUser);
  const isProTier = isLoggedIn && !(currentUser?.role === 'farmer' && currentUser?.plan !== 'farmer_pro');
  const [aiQuota, setAiQuota] = useState({ remaining: AI_BASIC_DAILY_LIMIT, dailyLimit: AI_BASIC_DAILY_LIMIT });
  const selectedCrop =
    PILOT_CROPS.find((c) => c.id === farmProfile?.cropId) || PILOT_CROPS[0];
  const cropAgeDays = calculateDaysBetween(farmProfile?.plantingDate);
  const currentStage =
    selectedCrop.stages.find(
      (s) => cropAgeDays >= s.dayStart && cropAgeDays <= s.dayEnd
    ) || selectedCrop.stages[selectedCrop.stages.length - 1];
  const phiStatus = getLatestSprayPhiStatus(logs);

  const defaultGreeting = isLoggedIn
    ? {
        role: 'ai',
        text: `Chào ${currentUser.fullName || farmProfile?.farmName || 'bạn'}, chế độ Chuyên sâu đã bật. Tôi đang theo dõi ${selectedCrop.name} (${cropAgeDays} ngày tuổi · ${farmProfile?.targetStandard || 'VietGAP'}). Bạn cần kiểm tra phân bón, chẩn đoán ảnh lá hay ngày cách ly PHI?`,
        source: `${farmProfile?.targetStandard || 'VietGAP'} · Chế độ Chuyên sâu`,
        mode: 'pro',
      }
    : {
        role: 'ai',
        text: 'Xin chào! Tôi là trợ lý AgriMentor (chế độ Cơ bản). Bạn có thể hỏi nhanh về VietGAP, thời gian cách ly PHI hoặc kiểm tra vật tư cấm. Hãy đăng nhập để mở khóa tư vấn chuyên sâu theo vườn, phân tích ảnh lá cây và kết nối Chuyên gia thật.',
        source: 'AgriMentor · Chế độ Cơ bản',
        mode: 'basic-guest',
      };

  const messages = chatMessages.length > 0 ? chatMessages : [defaultGreeting];

  useEffect(() => {
    if (!setChatMessages) return;
    setChatMessages((prev) => {
      if (prev.length === 1 && prev[0]?.role === 'ai') {
        const expectedMode = isProTier ? 'pro' : 'basic-guest';
        if (prev[0].mode !== expectedMode) {
          return [defaultGreeting];
        }
      }
      return prev;
    });
  }, [isLoggedIn, isProTier, currentUser?.id, currentUser?.plan]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [isOpen, messages.length, aiThinking]);

  const setMessages = (updater) => {
    if (!setChatMessages) return;
    setChatMessages((prev) => {
      const base = prev.length > 0 ? prev : [defaultGreeting];
      return typeof updater === 'function' ? updater(base) : updater;
    });
  };

  const handleVoiceInput = () => {
    setNotice('');
    const SpeechRec =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setNotice(
        'Trình duyệt chưa hỗ trợ nhập giọng nói (khuyên dùng Chrome/Edge).'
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
        setNotice('Không thu được giọng nói. Vui lòng kiểm tra quyền micro.');
        setIsListening(false);
      };
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch {
      setIsListening(false);
      setNotice('Không thể khởi tạo micro trên thiết bị này.');
    }
  };

  const handleChatImagePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setChatImage(compressed);
    } catch {
      setNotice('Không thể đọc ảnh đã chọn.');
    }
    e.target.value = '';
  };

  const sendQuestion = async (rawText, customImage = null) => {
    const q = String(rawText || '').trim();
    if ((!q && !customImage) || aiThinking) return;

    const attachedImg = isLoggedIn ? customImage : null;
    if (!isLoggedIn && customImage) {
      setNotice('Vui lòng đăng nhập để dùng tính năng phân tích ảnh chuyên sâu.');
      return;
    }

    const queryText = q || 'Nhờ kiểm tra triệu chứng lá cây qua ảnh đính kèm.';
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: queryText, imageDataUrl: attachedImg },
    ]);
    setChatInput('');
    setChatImage(null);
    setNotice('');
    setAiThinking(true);

    const startedAt = Date.now();
    const waitMinThinking = async () => {
      const elapsed = Date.now() - startedAt;
      if (elapsed < 450) {
        await new Promise((resolve) => setTimeout(resolve, 450 - elapsed));
      }
    };

    try {
      if (onAskAi) {
        const apiRes = await onAskAi({
          question: queryText,
          cropId: selectedCrop.id,
          cropName: selectedCrop.name,
          cropAgeDays,
          targetStandard: farmProfile?.targetStandard || 'VietGAP (TCVN 11892-1:2017)',
          region: farmProfile?.region || '',
          terrain: farmProfile?.terrain || '',
          capitalBudget: farmProfile?.capitalBudget || '',
          areaHa: farmProfile?.areaHa || '',
          phiStatus: isLoggedIn ? phiStatus : null,
          imageDataUrl: attachedImg,
          history: isLoggedIn
            ? messages.slice(-6).map((m) => ({ role: m.role, text: m.text }))
            : [],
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
              mode: apiRes.mode,
            },
          ]);
          return;
        }
      }

      // Fallback offline when backend is unreachable
      const riskyKeyword = detectRiskyMaterial(queryText, BANNED_OR_RISKY_KEYWORDS);
      const lower = queryText.toLowerCase();
      let aiText = '';
      let source = `${farmProfile?.targetStandard || 'VietGAP'} · ${currentStage.stage.split(':')[0]}`;
      let riskLevel = 'Thấp';
      let isRisky = false;
      let mode = isLoggedIn ? 'rag-local' : 'basic-guest';

      if (riskyKeyword) {
        aiText = `Bạn tuyệt đối không dùng "${riskyKeyword}" cho vườn đang canh tác theo chuẩn VietGAP/GAP. Hoạt chất này nằm trong nhóm cấm hoặc ngoài danh mục được phép, nếu phun sẽ làm rớt kiểm định dư lượng MRL và khóa mã QR lô hàng.\n\nBạn chuyển sang dùng bẫy dính vàng hoặc chế phẩm sinh học trong danh mục (Bt, nấm xanh Metarhizium hoặc dầu Neem).`;
        source = 'TCVN 11892-1:2017 · Mục 4.6 (Chặn vật tư cấm)';
        riskLevel = 'Cao';
        isRisky = true;
      } else if (!isLoggedIn) {
        aiText =
          'Ở chế độ Cơ bản, tôi hỗ trợ giải đáp nhanh về tiêu chuẩn VietGAP, thời gian cách ly PHI và kiểm tra vật tư cấm. Hãy đăng nhập để mở khóa tư vấn chuyên sâu theo từng giai đoạn cây trồng, phân tích ảnh lá cây và kết nối Chuyên gia thật.';
        source = 'AgriMentor · Chế độ Cơ bản';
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
        aiText = `Với ${selectedCrop.name} ở giai đoạn ${cropAgeDays} ngày tuổi, bạn ưu tiên làm theo 2 bước sau:\n1. Tỉa bỏ lá già, lá nhiễm nặng mang ra khỏi luống và treo bẫy dính vàng.\n2. Nếu cần phun, chỉ dùng chế phẩm sinh học (Bt, Abamectin hoặc dầu Neem) với thời gian cách ly PHI 5–7 ngày. ${phiNote}`;
        source = 'TCVN 11892-1:2017 · Mục 4.6 & 4.6.5';
        riskLevel = 'Trung bình';
        isRisky = true;
      } else {
        aiText = `Việc cần ưu tiên trong tuần này (${currentStage.stage}): ${currentStage.action}\n\nĐiểm quan trọng cần giữ chuẩn: ${currentStage.rule}`;
      }

      await waitMinThinking();
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: cleanExpertDisplay(aiText), source, isRisky, mode },
      ]);

      if (isLoggedIn && riskLevel !== 'Thấp' && onLogAiSafety) {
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

  const handleEscalate = () => {
    if (!isLoggedIn) {
      onClose?.();
      onOpenAuth?.('login');
      return;
    }
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    onEscalateToExpert?.({
      farmer: currentUser?.fullName || farmProfile?.farmName || 'Nông hộ',
      crop: `${selectedCrop.name} (Ngày ${cropAgeDays})`,
      question:
        lastUserMsg?.text ||
        `Yêu cầu tư vấn trực tiếp cho ${selectedCrop.name} ngày ${cropAgeDays}`,
      imageDataUrl: lastUserMsg?.imageDataUrl || null,
    });
    setEscalateNotice('Đã chuyển câu hỏi tới Chuyên gia thật (phản hồi trong 24h).');
  };

  const quickQuestions = isLoggedIn
    ? [
        'Tuần này cần làm gì?',
        'Lá cà chua có đốm nâu, xử lý sinh học thế nào?',
        'Còn bao nhiêu ngày nữa đủ cách ly PHI?',
        'Có phun được Chlorpyrifos không?',
      ]
    : [
        'VietGAP là gì?',
        'Thời gian cách ly PHI là gì?',
        'Có phun được Chlorpyrifos không?',
      ];

  const getModeLabel = (mode) => {
    if (mode === 'gemini-rag') return { label: 'Chuyên gia số RAG', cls: 'bg-emerald-100 text-emerald-800' };
    if (mode === 'basic-guest') return { label: 'Chế độ Cơ bản', cls: 'bg-slate-200 text-slate-700' };
    if (mode === 'basic-limit') return { label: 'Hết lượt Cơ bản', cls: 'bg-amber-100 text-amber-800' };
    if (mode === 'safety-guardrail') return { label: 'Cảnh báo an toàn', cls: 'bg-rose-100 text-rose-800' };
    return { label: 'Kho tri thức cục bộ', cls: 'bg-amber-100 text-amber-800' };
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="w-[calc(100vw-2rem)] sm:w-[400px] max-h-[82vh] flex flex-col rounded-2xl border border-emerald-200 bg-white shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 bg-[#1B873F] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold truncate">Trợ lý AgriMentor</h3>
                    {isLoggedIn ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white ring-1 ring-white/30">
                        <Sparkles className="h-2.5 w-2.5" /> Chuyên sâu
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-50">
                        Cơ bản
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-emerald-50/90 truncate">
                    {isLoggedIn
                      ? `${currentUser.fullName} · ${selectedCrop.name} (${cropAgeDays} ngày)`
                      : 'Khách · Đăng nhập để mở khóa phân tích vườn & ảnh'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setChatMessages?.([defaultGreeting]);
                    setEscalateNotice('');
                    setNotice('');
                  }}
                  title="Làm mới hội thoại"
                  aria-label="Làm mới hội thoại"
                  className="rounded-lg p-1.5 text-white/90 hover:bg-white/15 transition"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  title="Thu gọn"
                  aria-label="Thu gọn trợ lý AI"
                  className="rounded-lg p-1.5 text-white/90 hover:bg-white/15 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Tier Bar */}
            {!isLoggedIn ? (
              <div className="flex items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
                <span className="flex items-center gap-1.5 font-medium">
                  <Lock className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                  Đang dùng bản Cơ bản
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    onOpenAuth?.('login');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#1B873F] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#156d32] transition shrink-0"
                >
                  <LogIn className="h-3 w-3" /> Đăng nhập Chuyên sâu
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 border-b border-emerald-100 bg-emerald-50/70 px-3.5 py-1.5 text-[11px] text-emerald-900">
                <span className="truncate font-medium">
                  Chuẩn: {farmProfile?.targetStandard || 'VietGAP'} · PHI:{' '}
                  {phiStatus.hasSpray
                    ? phiStatus.phiValid
                      ? 'Đạt'
                      : `Còn ${Math.max(0, phiStatus.requiredPhi - phiStatus.daysSinceLastSpray)} ngày`
                    : 'Sạch'}
                </span>
                <button
                  type="button"
                  onClick={handleEscalate}
                  className="font-bold text-amber-800 hover:underline shrink-0"
                >
                  Hỏi Chuyên gia thật →
                </button>
              </div>
            )}

            {escalateNotice && (
              <div className="flex items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
                <span>{escalateNotice}</span>
                {onOpenExpertTab && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose?.();
                      onOpenExpertTab();
                    }}
                    className="font-bold underline shrink-0"
                  >
                    Xem ticket
                  </button>
                )}
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FCFEFC] min-h-[240px] max-h-[360px]">
              {messages.map((m, i) => {
                const badge = m.mode ? getModeLabel(m.mode) : null;
                return (
                  <div
                    key={i}
                    className={`max-w-[90%] rounded-2xl p-3 text-xs sm:text-[13px] space-y-1.5 ${
                      m.role === 'user'
                        ? 'ml-auto bg-[#1B873F] text-white'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    {m.imageDataUrl && (
                      <img
                        src={m.imageDataUrl}
                        alt="Ảnh cây trồng đính kèm"
                        className="max-h-32 rounded-xl object-cover border border-white/20"
                      />
                    )}
                    <p className="leading-relaxed whitespace-pre-line">
                      {m.role === 'ai' ? cleanExpertDisplay(m.text) : m.text}
                    </p>
                    {m.source && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px] font-semibold text-emerald-800">
                        <span>Nguồn: {m.source}</span>
                        {badge && (
                          <span className={`rounded-full px-2 py-0.5 font-bold ${badge.cls}`}>
                            {badge.label}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {aiThinking && (
                <div className="inline-flex items-center gap-2 rounded-2xl border border-emerald-100 bg-emerald-50/70 px-3 py-2 text-xs font-medium text-emerald-900">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1B873F] animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1B873F] animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1B873F] animate-bounce" style={{ animationDelay: '300ms' }} />
                  </span>
                  <span>
                    {isLoggedIn
                      ? 'Đang phân tích chuyên sâu & tra cứu...'
                      : 'Đang tra cứu thông tin cơ bản...'}
                  </span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Footer Input */}
            <div className="border-t border-slate-100 bg-white p-3 space-y-2">
              {chatImage && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-1.5 text-xs">
                  <img
                    src={chatImage}
                    alt="Xem trước"
                    className="h-9 w-9 rounded-lg object-cover"
                  />
                  <span className="text-emerald-900 font-medium flex-1 truncate">
                    Đã đính kèm ảnh cây trồng
                  </span>
                  <button
                    type="button"
                    onClick={() => setChatImage(null)}
                    className="rounded-lg p-1 text-slate-500 hover:bg-white"
                    aria-label="Xóa ảnh"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="flex flex-wrap gap-1">
                {quickQuestions.map((qText) => (
                  <button
                    key={qText}
                    type="button"
                    disabled={aiThinking}
                    onClick={() => sendQuestion(qText)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition disabled:opacity-50 ${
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
                  onClick={() => {
                    if (!isLoggedIn) {
                      setNotice('Đăng nhập để tải ảnh lá cây chẩn đoán sâu bệnh.');
                      return;
                    }
                    chatFileRef.current?.click();
                  }}
                  title={
                    isLoggedIn
                      ? 'Tải ảnh cây trồng'
                      : 'Đăng nhập để tải ảnh phân tích chuyên sâu'
                  }
                  aria-label="Tải ảnh cây trồng"
                  className={`relative rounded-xl border p-2 transition ${
                    isLoggedIn
                      ? 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      : 'border-slate-200 bg-slate-50 text-slate-400 hover:text-amber-700'
                  }`}
                >
                  <ImagePlus className="h-4 w-4" />
                  {!isLoggedIn && (
                    <Lock className="h-2.5 w-2.5 absolute -top-1 -right-1 text-amber-600 bg-white rounded-full" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  title="Nhập bằng giọng nói tiếng Việt"
                  aria-label="Nhập bằng giọng nói tiếng Việt"
                  className={`rounded-xl border p-2 ${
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
                      ? 'Đang nghe giọng nói...'
                      : isLoggedIn
                        ? 'Hỏi chuyên sâu về phân bón, sâu bệnh, PHI...'
                        : 'Hỏi cơ bản về VietGAP, PHI...'
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={aiThinking}
                  className="rounded-xl bg-[#1B873F] p-2 text-white hover:bg-[#156d32] disabled:opacity-50"
                  aria-label="Gửi câu hỏi"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>

              {notice && <p className="text-[11px] text-amber-700">{notice}</p>}
              {isLoggedIn && currentUser?.role === 'farmer' && (
                <div className="flex items-center justify-between text-[11px] pt-0.5">
                  {currentUser?.plan === 'farmer_pro' ? (
                    <span className="font-semibold text-emerald-700">
                      ✓ AI Pro · Không giới hạn · Ưu tiên phản hồi nhanh
                    </span>
                  ) : (
                    <span className="text-slate-600">
                      Còn <strong>{aiQuota.remaining ?? AI_BASIC_DAILY_LIMIT}/{aiQuota.dailyLimit ?? AI_BASIC_DAILY_LIMIT}</strong> lượt hôm nay{' '}
                      {onOpenPricing && (
                        <button
                          type="button"
                          onClick={onOpenPricing}
                          className="ml-1 font-bold text-[#1B873F] underline"
                        >
                          Nâng cấp Pro
                        </button>
                      )}
                    </span>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={onToggle}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1B873F] text-white shadow-xl hover:bg-[#156d32] transition-all ring-4 ring-emerald-500/20"
        aria-label="Mở trợ lý AI AgriMentor"
        title={isOpen ? 'Đóng trợ lý AI' : `Trợ lý AgriMentor (${isLoggedIn ? 'Chuyên sâu' : 'Cơ bản'})`}
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}
      </button>
    </div>
  );
}
