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
import {
  PILOT_CROPS,
  matchBannedChemical,
  buildBannedRefusalMessage,
} from '../data/mockData';
import {
  calculateDaysBetween,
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
  onEscalateToExpert,
  onOpenExpertTab,
  chatMessages = [],
  setChatMessages,
}) {
  const [chatInput, setChatInput] = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [notice, setNotice] = useState('');
  const [escalateNotice, setEscalateNotice] = useState('');

  const chatEndRef = useRef(null);

  const isLoggedIn = Boolean(currentUser);
  const selectedCrop =
    PILOT_CROPS.find((c) => c.id === farmProfile?.cropId) || PILOT_CROPS[0];
  const cropAgeDays = calculateDaysBetween(farmProfile?.plantingDate);
  const currentStage =
    selectedCrop.stages.find(
      (s) => cropAgeDays >= s.dayStart && cropAgeDays <= s.dayEnd
    ) || selectedCrop.stages[selectedCrop.stages.length - 1];
  const phiStatus = getLatestSprayPhiStatus(logs);

  const defaultGreeting = {
    role: 'ai',
    text: 'Xin chào! Bong bóng chat nhanh chỉ hỗ trợ hỏi đáp cơ bản về VietGAP, thời gian cách ly PHI và kiểm tra vật tư cấm. Để tư vấn chuyên sâu theo vườn, phân tích ảnh lá bệnh và kết nối Chuyên gia thật, hãy đăng nhập và sử dụng mục Tư vấn chuyên gia.',
    source: 'AgriMentor · Hỏi đáp Cơ bản',
    mode: 'basic-guest',
  };

  const messages = chatMessages.length > 0 ? chatMessages : [defaultGreeting];

  useEffect(() => {
    if (!setChatMessages) return;
    setChatMessages((prev) => {
      if (prev.length === 1 && prev[0]?.role === 'ai' && prev[0].mode !== 'basic-guest') {
        return [defaultGreeting];
      }
      return prev;
    });
  }, [isLoggedIn, currentUser?.id, currentUser?.plan]);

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

  const sendQuestion = async (rawText) => {
    const q = String(rawText || '').trim();
    if (!q || aiThinking) return;

    const queryText = q;
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: queryText },
    ]);
    setChatInput('');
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
          targetStandard: farmProfile?.targetStandard || 'VietGAP (TCVN 11892-1:2026)',
          region: farmProfile?.region || '',
          terrain: farmProfile?.terrain || '',
          capitalBudget: farmProfile?.capitalBudget || '',
          areaHa: farmProfile?.areaHa || '',
          phiStatus: null,
          imageDataUrl: null,
          history: [],
          basicOnly: true,
        });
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

      // Fallback offline when backend is unreachable
      const bannedMatch = matchBannedChemical(queryText);
      let aiText = '';
      let source = 'AgriMentor · Hỏi đáp Cơ bản';
      let isRisky = false;
      let blocked = false;
      const mode = bannedMatch ? 'safety-guardrail' : 'basic-guest';

      if (bannedMatch) {
        aiText = buildBannedRefusalMessage(bannedMatch);
        source = `Danh mục hóa chất cấm (${bannedMatch.item.legalBasis})`;
        isRisky = true;
        blocked = true;
      } else {
        aiText =
          'Ở chế độ Cơ bản, tôi hỗ trợ giải đáp nhanh về tiêu chuẩn VietGAP 2026, thời gian cách ly PHI và kiểm tra vật tư cấm. Hãy mở mục Tư vấn chuyên sâu (M1/M4) để được tư vấn theo tuổi cây, phân tích ảnh lá bệnh và kết nối Chuyên gia thật.';
      }

      await waitMinThinking();
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: cleanExpertDisplay(aiText), source, isRisky, blocked, mode },
      ]);
    } finally {
      setAiThinking(false);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    await sendQuestion(chatInput);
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

  const quickQuestions = [
    'VietGAP 2026 là gì?',
    'Thời gian cách ly PHI là gì?',
    'Chế phẩm sinh học Bt cách ly mấy ngày?',
    'Có phun được Chlorpyrifos không?',
  ];

  const getModeLabel = (mode) => {
    if (mode === 'gemini-rag') return { label: 'Chuyên gia số RAG', cls: 'bg-emerald-100 text-emerald-800' };
    if (mode === 'basic-guest') return { label: 'Chế độ Cơ bản', cls: 'bg-slate-200 text-slate-700' };
    if (mode === 'basic-limit') return { label: 'Hết lượt Cơ bản', cls: 'bg-amber-100 text-amber-800' };
    if (mode === 'safety-guardrail') return { label: 'Bị cấm · Từ chối trả lời', cls: 'bg-rose-200/80 text-rose-900' };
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
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-50">
                      Cơ bản
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-50/90 truncate">
                    {isLoggedIn
                      ? `${currentUser.fullName} · Hỏi đáp cơ bản (vào M1/M4 để tư vấn chuyên sâu)`
                      : 'Khách · Đăng nhập & vào Tư vấn chuyên gia để phân tích sâu'}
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
                        : m.mode === 'safety-guardrail' || m.blocked
                        ? 'border border-rose-300 bg-rose-50 text-rose-950'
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
                      <div
                        className={`flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px] font-semibold ${
                          m.mode === 'safety-guardrail' || m.blocked
                            ? 'text-rose-800'
                            : 'text-emerald-800'
                        }`}
                      >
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
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#1B873F]" style={{ animationDelay: '0ms' }} />
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#1B873F]" style={{ animationDelay: '160ms' }} />
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[#1B873F]" style={{ animationDelay: '320ms' }} />
                  </span>
                  <span>Đang tra cứu thông tin cơ bản...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Footer Input */}
            <div className="border-t border-slate-100 bg-white p-3 space-y-2">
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
                <button
                  type="button"
                  onClick={() => {
                    setNotice(
                      isLoggedIn
                        ? 'Phân tích ảnh chỉ hỗ trợ trong mục Tư vấn chuyên sâu (M1/M4).'
                        : 'Đăng nhập và vào mục Tư vấn chuyên sâu để tải ảnh phân tích.'
                    );
                  }}
                  title="Phân tích ảnh chỉ có trong Tư vấn chuyên sâu"
                  aria-label="Phân tích ảnh trong Tư vấn chuyên sâu"
                  className="relative rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-400 hover:text-amber-700 transition"
                >
                  <ImagePlus className="h-4 w-4" />
                  <Lock className="h-2.5 w-2.5 absolute -top-1 -right-1 text-amber-600 bg-white rounded-full" />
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
              <div className="flex items-center justify-between text-[11px] pt-0.5 text-slate-600">
                <span>Bong bóng chỉ hỗ trợ hỏi cơ bản</span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (isLoggedIn) {
                      onOpenExpertTab?.();
                    } else {
                      onOpenAuth?.('login', 'farmer');
                    }
                  }}
                  className="font-bold text-[#1B873F] underline hover:text-[#156B32]"
                >
                  {isLoggedIn ? 'Mở Tư vấn chuyên sâu →' : 'Đăng nhập Tư vấn →'}
                </button>
              </div>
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
        title={isOpen ? 'Đóng trợ lý AI' : 'Trợ lý AgriMentor (Hỏi đáp Cơ bản)'}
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
