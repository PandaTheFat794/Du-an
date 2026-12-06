import React, { useState } from 'react';
import {
  UserCheck,
  Shield,
  Calendar,
  FlaskConical,
  ShieldAlert,
  Lock,
  Unlock,
  Star,
  Video,
  Users,
  BookMarked,
  Plus,
  Handshake,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { formatViDate } from '../../utils/demoStore';
import { ROLE_LABELS } from '../../utils/demoStore';

export default function ExpertAdminPortal({
  currentUser,
  logs = [],
  tickets,
  onReplyTicket,
  appointments,
  onConfirmAppointment,
  level2Requests,
  onUpdateLevel2Status,
  aiSafetyLogs,
  onUpdateAiSafetyLog,
  onVerifyAdminPasscode,
  batches,
  farmListings,
  demands = [],
  expertRecommendations = [],
  onCreateRecommendation,
  adminUsers = [],
  onLoadAdminUsers,
  knowledgeDocs = [],
  onAddKnowledgeDoc,
}) {
  const [replyDrafts, setReplyDrafts] = useState({});
  const [gapProductDrafts, setGapProductDrafts] = useState({});
  const [gapDosageDrafts, setGapDosageDrafts] = useState({});
  const [ticketContextOpen, setTicketContextOpen] = useState({});
  const [ticketStatusFilter, setTicketStatusFilter] = useState('all');
  const [ticketRiskFilter, setTicketRiskFilter] = useState('all');
  const [portalMode, setPortalMode] = useState('expert'); // expert (M4/M6) | admin (M7)
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState('');
  const [kbForm, setKbForm] = useState({
    source: '',
    version: 'v2.2',
    keywords: '',
    content: '',
  });
  const [kbNotice, setKbNotice] = useState('');
  const [bridgeForm, setBridgeForm] = useState({
    demandId: demands[0]?.id || '',
    farmListingId: farmListings[0]?.id || '',
    suggestedVolume: '',
    technicalNote: '',
  });
  const [bridgeNotice, setBridgeNotice] = useState('');

  const handleUnlock = async (e) => {
    e.preventDefault();
    setPasscodeError('');
    if (onVerifyAdminPasscode) {
      const res = await onVerifyAdminPasscode(passcode.trim());
      if (res.ok) {
        setAdminUnlocked(true);
      } else {
        setPasscodeError(res.error || 'Mã xác thực 2FA không đúng.');
      }
      return;
    }
    if (passcode.trim() === '2026') {
      setAdminUnlocked(true);
    } else {
      setPasscodeError('Mã xác thực 2FA không đúng.');
    }
  };

  // Dynamic KPIs for M7
  const answeredCount = tickets.filter((t) => t.status === 'Đã trả lời').length;
  const slaPercent =
    tickets.length > 0 ? Math.round((answeredCount / tickets.length) * 100) : 100;
  const ratedTickets = tickets.filter((t) => typeof t.rating === 'number');
  const avgRating =
    ratedTickets.length > 0
      ? (
          ratedTickets.reduce((s, t) => s + t.rating, 0) / ratedTickets.length
        ).toFixed(1)
      : '5.0';
  const totalQrScans = batches.reduce((s, b) => s + (b.scanCount || 0), 0);
  const compliantFarms = farmListings.filter((f) => f.complianceScore >= 80).length;

  const GAP_MED_OPTIONS = [
    { name: 'Chế phẩm sinh học Bt (Bacillus thuringiensis)', phi: '0–1 ngày' },
    { name: 'Chế phẩm nấm xanh Metarhizium', phi: '0–1 ngày' },
    { name: 'Dầu Neem sinh học', phi: '3 ngày' },
    { name: 'Abamectin (liều chuẩn)', phi: '7 ngày' },
    { name: 'Bẫy dính vàng IPM (không dùng thuốc)', phi: '0 ngày' },
  ];

  const filteredTickets = [...tickets]
    .filter((t) => {
      if (ticketStatusFilter === 'pending' && t.status === 'Đã trả lời') return false;
      if (ticketStatusFilter === 'answered' && t.status !== 'Đã trả lời') return false;
      if (ticketRiskFilter === 'high' && !String(t.aiConfidence || '').toLowerCase().includes('cao')) {
        return false;
      }
      if (ticketRiskFilter === 'medium' && !String(t.aiConfidence || '').toLowerCase().includes('trung bình')) {
        return false;
      }
      return true;
    })
    .sort((a, b) => (b.slaHoursLeft || 0) - (a.slaHoursLeft || 0));

  return (
    <div className="space-y-4">
      {/* Role separation switcher: Chuyên gia (M4/M6) vs Quản trị viên (M7) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/5 bg-white p-3 shadow-soft">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPortalMode('expert')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              portalMode === 'expert'
                ? 'bg-[#1B873F] text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Góc nhìn Chuyên gia nông học (M4 &amp; M6)
          </button>
          <button
            type="button"
            onClick={() => setPortalMode('admin')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              portalMode === 'admin'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>Khu vực Quản trị viên (M7 · 2FA)</span>
          </button>
        </div>
        <span className="text-[11px] text-slate-500">
          {portalMode === 'expert'
            ? 'Chuyên gia chỉ xem & xử lý hàng đợi M4, lịch hẹn và đề xuất B2B M6.'
            : 'Chỉ Quản trị viên đã xác thực 2FA mới mở được KPI, duyệt Mức 2 và log AI.'}
        </span>
      </div>

    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {portalMode === 'expert' && (
      <div className="lg:col-span-12 space-y-6">
        {/* M4 Ticket Queue */}
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-emerald-600" />
              <span>M4. Hàng đợi câu hỏi chuyển tiếp từ AI (SLA 24h)</span>
            </h2>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              {tickets.filter((t) => t.status !== 'Đã trả lời').length} chờ xử lý
            </span>
          </div>

          {/* SLA & Status Filter Bar */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-2.5 border border-slate-200/70 text-xs">
            <select
              value={ticketStatusFilter}
              onChange={(e) => setTicketStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="pending">Chờ chuyên gia</option>
              <option value="answered">Đã trả lời</option>
            </select>
            <select
              value={ticketRiskFilter}
              onChange={(e) => setTicketRiskFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
            >
              <option value="all">Tất cả mức rủi ro</option>
              <option value="high">Rủi ro Cao</option>
              <option value="medium">Rủi ro Trung bình</option>
            </select>
            <span className="ml-auto text-[11px] font-semibold text-slate-500">
              Hiển thị {filteredTickets.length}/{tickets.length} phiếu (ưu tiên theo SLA)
            </span>
          </div>

          <div className="space-y-3">
            {filteredTickets.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-slate-200 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900">
                    {t.id} · {t.farmer}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setTicketContextOpen((p) => ({ ...p, [t.id]: !p[t.id] }))
                      }
                      className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      {ticketContextOpen[t.id] ? 'Ẩn nhật ký & PHI' : 'Xem nhật ký & PHI hộ'}
                    </button>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        t.status === 'Đã trả lời'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {t.status} {t.slaHoursLeft > 0 ? `(Còn ${t.slaHoursLeft}h SLA)` : ''}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-teal-700 font-semibold">
                  {t.crop} · {t.aiConfidence}
                </div>
                <p className="text-sm text-slate-700">{t.question}</p>
                {t.imageDataUrl && (
                  <img
                    src={t.imageDataUrl}
                    alt="Ảnh cây trồng nông dân gửi"
                    className="h-28 w-40 rounded-xl border border-slate-200 object-cover"
                  />
                )}
                {ticketContextOpen[t.id] && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
                    <div className="font-bold text-slate-800">
                      Nhật ký phun/bón gần nhất (đối chiếu trước khi kê đơn):
                    </div>
                    {logs.slice(0, 3).map((l) => (
                      <div key={l.id} className="text-slate-600">
                        • <strong>{l.date}</strong> [{l.type}]: {l.material}{' '}
                        {l.phiDays > 0 ? `(PHI ${l.phiDays} ngày)` : ''}
                      </div>
                    ))}
                  </div>
                )}

                {t.reply ? (
                  <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900 space-y-1">
                    <div>
                      <strong>Phản hồi chuyên gia:</strong> {t.reply}
                    </div>
                    {t.rating && (
                      <div className="inline-flex items-center gap-1 font-bold text-amber-700">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        Nông dân đánh giá: {t.rating}/5 sao
                      </div>
                    )}
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const text = (replyDrafts[t.id] || '').trim();
                      if (!text) return;
                      const chosenMed = gapProductDrafts[t.id] || '';
                      const dosage = (gapDosageDrafts[t.id] || '').trim();
                      const expertLabel = currentUser?.fullName
                        ? `${currentUser.fullName}${currentUser.specialty ? ` (${currentUser.specialty})` : ''}: `
                        : '';
                      const gapParts = [
                        chosenMed ? `Khuyến nghị: ${chosenMed}` : '',
                        dosage ? `Liều lượng/cách phun: ${dosage}` : '',
                        text,
                      ]
                        .filter(Boolean)
                        .join(' | ');
                      onReplyTicket(t.id, `${expertLabel}${gapParts}`);
                      setReplyDrafts((prev) => ({ ...prev, [t.id]: '' }));
                    }}
                    className="space-y-2 rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3 pt-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <select
                        value={gapProductDrafts[t.id] || ''}
                        onChange={(e) =>
                          setGapProductDrafts((p) => ({ ...p, [t.id]: e.target.value }))
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium"
                      >
                        <option value="">-- Chọn thuốc/chế phẩm chuẩn GAP (tùy chọn) --</option>
                        {GAP_MED_OPTIONS.map((m) => (
                          <option key={m.name} value={`${m.name} (PHI ${m.phi})`}>
                            {m.name} · PHI {m.phi}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={gapDosageDrafts[t.id] || ''}
                        onChange={(e) =>
                          setGapDosageDrafts((p) => ({ ...p, [t.id]: e.target.value }))
                        }
                        placeholder="Liều lượng & cách phun (vd: 20ml/16L lúc chiều mát)"
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={replyDrafts[t.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [t.id]: e.target.value,
                          }))
                        }
                        placeholder="Lời khuyên kỹ thuật chuẩn GAP cho nông dân..."
                        aria-label={`Phản hồi câu hỏi ${t.id}`}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="shrink-0 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                      >
                        Gửi phản hồi GAP
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Appointment Schedule */}
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-emerald-600" />
            <span>Lịch hẹn tư vấn trực tuyến ({appointments.length})</span>
          </h2>
          <div className="space-y-2.5">
            {appointments.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="font-bold text-slate-900">
                    {a.queueNumber} · {a.category} — {a.farmer}
                  </div>
                  <div className="text-slate-600">
                    {formatViDate(a.date)} ({a.timeSlot}) · {a.note}
                  </div>
                </div>
                {a.status === 'Đã xác nhận' ? (
                  <div className="flex flex-col items-end gap-1">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 font-bold text-emerald-800">
                      Đã xác nhận
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Liên hệ SĐT/Zalo theo giờ hẹn
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onConfirmAppointment(a.id)}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 font-bold text-white hover:bg-slate-800"
                  >
                    Xác nhận lịch
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Expert-Enterprise Bridge: Match & Recommend Farm Regions */}
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Handshake className="h-5 w-5 text-emerald-600" />
                <span>Cầu nối Chuyên gia – Doanh nghiệp (Đề xuất vùng trồng)</span>
              </h2>
              <p className="text-xs text-slate-500">
                Chọn nhu cầu thu mua từ Doanh nghiệp và ghép nối vùng trồng đạt chuẩn kèm nhận định kỹ thuật.
              </p>
            </div>
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800">
              {demands.filter((d) => d.needsExpertMatch && (d.status || 'Đang mở') === 'Đang mở').length} nhu cầu cần gợi ý
            </span>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!onCreateRecommendation) return;
              const farmId = bridgeForm.farmListingId || farmListings[0]?.id || '';
              if (!farmId || !bridgeForm.technicalNote.trim()) return;
              const res = await onCreateRecommendation({
                demandId: bridgeForm.demandId,
                farmListingId: farmId,
                suggestedVolume: bridgeForm.suggestedVolume.trim(),
                technicalNote: bridgeForm.technicalNote.trim(),
              });
              if (res?.ok) {
                setBridgeForm((p) => ({
                  ...p,
                  suggestedVolume: '',
                  technicalNote: '',
                }));
                setBridgeNotice('Đã gửi đề xuất ghép nối tới Doanh nghiệp.');
              } else if (res?.error) {
                setBridgeNotice(res.error);
              }
            }}
            className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 space-y-3 text-xs"
          >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Nhu cầu thu mua cần ghép nối
                </label>
                <select
                  value={bridgeForm.demandId}
                  onChange={(e) =>
                    setBridgeForm((p) => ({ ...p, demandId: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold"
                >
                  <option value="">Đề xuất chủ động (không gắn nhu cầu cụ thể)</option>
                  {demands
                    .filter((d) => (d.status || 'Đang mở') === 'Đang mở')
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.needsExpertMatch ? '★ [Cần gợi ý] ' : ''}
                        {d.company} — {d.crop} ({d.volume})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Vùng trồng đạt chuẩn đề xuất
                </label>
                <select
                  value={bridgeForm.farmListingId || farmListings[0]?.id || ''}
                  onChange={(e) =>
                    setBridgeForm((p) => ({ ...p, farmListingId: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold"
                >
                  {farmListings.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.farmName} · {f.cropName} (Sơ kiểm {f.complianceScore}%)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {(() => {
              const selectedDemand = demands.find((d) => d.id === bridgeForm.demandId);
              if (!selectedDemand?.technicalNote) return null;
              return (
                <div className="rounded-lg border border-teal-200 bg-white px-3 py-2 text-teal-900">
                  <strong>Yêu cầu kỹ thuật từ Doanh nghiệp:</strong>{' '}
                  {selectedDemand.technicalNote}
                </div>
              );
            })()}

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                value={bridgeForm.suggestedVolume}
                onChange={(e) =>
                  setBridgeForm((p) => ({ ...p, suggestedVolume: e.target.value }))
                }
                placeholder="Sản lượng đáp ứng (vd: 2 tấn/ngày)"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2"
              />
              <input
                type="text"
                required
                value={bridgeForm.technicalNote}
                onChange={(e) =>
                  setBridgeForm((p) => ({ ...p, technicalNote: e.target.value }))
                }
                placeholder="Nhận định & bảo chứng kỹ thuật (PHI, MRL, quy trình)..."
                className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-3 py-2"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {bridgeNotice ? (
                <span className="font-semibold text-emerald-800">{bridgeNotice}</span>
              ) : (
                <span className="text-slate-500">
                  Đề xuất sẽ hiển thị ngay cho Doanh nghiệp & thông báo tới Người canh tác.
                </span>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 font-bold text-white hover:bg-emerald-800"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Gửi đề xuất sang Doanh nghiệp</span>
              </button>
            </div>
          </form>

          {expertRecommendations.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700">
                Lịch sử đề xuất ghép nối ({expertRecommendations.length})
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {expertRecommendations.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-slate-200 p-3 text-xs space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        {rec.farmName} → {rec.demandCompany}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        {rec.status}
                      </span>
                    </div>
                    <div className="text-slate-600 flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>{rec.technicalNote}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      )}

      {/* Admin 2FA Gate + KPI + Level 2 Queue + AI Safety Log */}
      {portalMode === 'admin' && (
      <div className="lg:col-span-12 space-y-6">
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Shield className="h-5 w-5 text-emerald-600" />
              <span>M7. Quản trị hệ thống (2 lớp)</span>
            </h2>
            {adminUnlocked && (
              <button
                type="button"
                onClick={() => {
                  setAdminUnlocked(false);
                  setPasscode('');
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
              >
                <Lock className="h-3 w-3" /> Khóa
              </button>
            )}
          </div>

          {!adminUnlocked ? (
            <form onSubmit={handleUnlock} className="space-y-3 text-xs">
              <p className="text-slate-600">
                Theo Mục 5.2, chỉ Quản trị viên mới được nhập passcode hai lớp để mở bảng KPI thời gian thực, duyệt tờ khai kiểm định Mức 2 và rà soát Nhật ký an toàn AI.
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Nhập mã xác thực 2FA..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-2 font-bold text-white"
                >
                  <Unlock className="h-3.5 w-3.5" /> Mở khóa
                </button>
              </div>
              {passcodeError && (
                <div className="text-rose-600 font-semibold">{passcodeError}</div>
              )}
            </form>
          ) : (
            <div className="space-y-5 text-xs">
              {/* Dynamic KPIs */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="text-slate-500">Vùng đạt Sơ kiểm ≥80%</div>
                  <div className="text-lg font-extrabold text-slate-900">
                    {compliantFarms} / {farmListings.length} vùng
                  </div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="text-slate-500">Tỷ lệ trả lời SLA</div>
                  <div className="text-lg font-extrabold text-emerald-700">
                    {slaPercent}%
                  </div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="text-slate-500">Tổng lượt quét QR</div>
                  <div className="text-lg font-extrabold text-slate-900">
                    {totalQrScans} lượt
                  </div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <div className="text-slate-500">Hài lòng chuyên gia</div>
                  <div className="text-lg font-extrabold text-amber-600">
                    {avgRating} / 5.0 ★
                  </div>
                </div>
              </div>

              {/* M5 Level 2 Queue */}
              <div className="space-y-2.5 border-t border-slate-100 pt-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <FlaskConical className="h-4 w-4 text-teal-600" />
                  <span>Điều phối Tờ khai Kiểm định Mức 2 ({level2Requests.length})</span>
                </h3>
                {level2Requests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl border border-slate-200 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>
                        {req.id} · {req.batchCode}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] text-emerald-800">
                        {req.status}
                      </span>
                    </div>
                    <div className="text-slate-600">
                      {req.farmName} → {req.partnerName}
                    </div>
                    <div className="text-slate-500">
                      Mẫu: {(req.sampleTypes || []).join(', ')}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {['Đang lấy mẫu', 'Đạt chuẩn MRL', 'Chưa đạt MRL'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => onUpdateLevel2Status(req.id, st)}
                          className={`rounded-lg border px-2 py-1 text-[11px] font-bold ${
                            req.status === st
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* AI Safety Logs (Section 10.3) */}
              <div className="space-y-2.5 border-t border-slate-100 pt-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4 text-rose-600" />
                  <span>Nhật ký An toàn AI (Mục 10.3 · {aiSafetyLogs.length})</span>
                </h3>
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {aiSafetyLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-slate-200 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            log.riskLevel === 'Cao'
                              ? 'bg-rose-100 text-rose-800'
                              : log.riskLevel === 'Trung bình'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          Rủi ro: {log.riskLevel}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {log.timestamp}
                        </span>
                      </div>
                      <div className="font-semibold text-slate-900">
                        Hỏi: {log.question}
                      </div>
                      <div className="text-slate-600">AI: {log.aiResponse}</div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="font-semibold text-teal-700">
                          {log.status}
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            disabled={log.status === 'Đã ẩn & Chuyển chuyên gia'}
                            onClick={() =>
                              onUpdateAiSafetyLog(
                                log.id,
                                'Đã ẩn & Chuyển chuyên gia'
                              )
                            }
                            className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Ẩn &amp; Chuyển chuyên gia
                          </button>
                          <button
                            type="button"
                            disabled={log.status === 'Đã rà soát'}
                            onClick={() =>
                              onUpdateAiSafetyLog(log.id, 'Đã rà soát')
                            }
                            className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Đã rà soát
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* M7 User Management */}
              <div className="space-y-2.5 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-emerald-600" />
                    <span>Quản lý tài khoản người dùng ({adminUsers.length})</span>
                  </h3>
                  {onLoadAdminUsers && (
                    <button
                      type="button"
                      onClick={() => onLoadAdminUsers(passcode.trim() || '2026')}
                      className="rounded-lg border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600 hover:bg-slate-50"
                    >
                      Tải lại
                    </button>
                  )}
                </div>
                <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                  {adminUsers.map((u) => (
                    <div
                      key={u.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{u.fullName}</div>
                        <div className="text-[11px] text-slate-500">
                          {u.identifier}{u.organization ? ` · ${u.organization}` : ''}
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        {ROLE_LABELS[u.role] || u.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* M7 Knowledge Base & Standard Version Management */}
              <div className="space-y-2.5 border-t border-slate-100 pt-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <BookMarked className="h-4 w-4 text-teal-600" />
                  <span>Kho tài liệu chuẩn kỹ thuật (RAG) & Phiên bản ({knowledgeDocs.length})</span>
                </h3>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {knowledgeDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="rounded-xl border border-slate-200 px-3 py-2 space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 truncate">
                          {doc.source}
                        </span>
                        <span className="shrink-0 rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                          {doc.version || 'v2.1'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-2">
                        {doc.content}
                      </p>
                    </div>
                  ))}
                </div>

                {onAddKnowledgeDoc && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setKbNotice('');
                      const res = await onAddKnowledgeDoc(
                        kbForm,
                        passcode.trim() || '2026'
                      );
                      if (res && res.ok) {
                        setKbForm({ source: '', version: 'v2.2', keywords: '', content: '' });
                        setKbNotice('Đã lưu mục hướng dẫn vào kho tài liệu chuẩn.');
                      } else {
                        setKbNotice(res?.error || 'Không thể lưu mục tri thức.');
                      }
                    }}
                    className="space-y-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3"
                  >
                    <div className="font-bold text-slate-800 flex items-center gap-1">
                      <Plus className="h-3.5 w-3.5 text-emerald-600" /> Bổ sung tri thức đã thẩm định
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        value={kbForm.source}
                        onChange={(e) => setKbForm((p) => ({ ...p, source: e.target.value }))}
                        placeholder="Nguồn chuẩn (vd: TCVN 11892 Mục 4.8)"
                        className="col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px]"
                      />
                      <input
                        type="text"
                        value={kbForm.version}
                        onChange={(e) => setKbForm((p) => ({ ...p, version: e.target.value }))}
                        placeholder="Phiên bản"
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px]"
                      />
                    </div>
                    <input
                      type="text"
                      value={kbForm.keywords}
                      onChange={(e) => setKbForm((p) => ({ ...p, keywords: e.target.value }))}
                      placeholder="Từ khóa (cách nhau bởi dấu phẩy)"
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px]"
                    />
                    <textarea
                      rows={2}
                      required
                      value={kbForm.content}
                      onChange={(e) => setKbForm((p) => ({ ...p, content: e.target.value }))}
                      placeholder="Nội dung hướng dẫn kỹ thuật đã được chuyên gia thẩm định..."
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px]"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800"
                    >
                      Lưu vào kho tài liệu chuẩn
                    </button>
                    {kbNotice && (
                      <div className="text-[11px] font-semibold text-emerald-700">{kbNotice}</div>
                    )}
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      )}
    </div>
    </div>
  );
}
