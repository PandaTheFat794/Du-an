import React, { useEffect, useState } from 'react';
import {
  Building2,
  Filter,
  Plus,
  QrCode,
  CheckCircle2,
  FlaskConical,
  Search,
  Sparkles,
  Handshake,
  UserCheck,
  XCircle,
  Send,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { PILOT_CROPS, INSPECTION_PARTNERS } from '../../data/mockData';

const STATUS_BADGE = {
  'Đã chấp nhận': 'bg-emerald-100 text-emerald-800',
  'Đã từ chối': 'bg-rose-100 text-rose-800',
  'Đã hủy': 'bg-slate-100 text-slate-500',
  'Chờ nông dân phản hồi': 'bg-amber-100 text-amber-800',
};

export default function EnterprisePortal({
  currentUser,
  onOpenPricing,
  demands = [],
  onAddDemand,
  onUpdateDemand,
  farmListings = [],
  sentOffers = [],
  cooperationOffers = [],
  onSendOffer,
  onCancelOffer,
  expertRecommendations = [],
  onUpdateRecommendationStatus,
  level2Requests = [],
  onCreateLevel2Request,
  onOpenTrace,
}) {
  const pendingRecsCount = expertRecommendations.filter(
    (r) => r.status === 'Chờ doanh nghiệp xem'
  ).length;
  const [activeTab, setActiveTab] = useState(
    pendingRecsCount > 0 ? 'recommendations' : 'farms'
  ); // recommendations | farms | offers | demands

  // Filter state for farms
  const [cropFilter, setCropFilter] = useState('all');
  const [scoreFilter, setScoreFilter] = useState('all'); // all | >=80
  const [l2Filter, setL2Filter] = useState('all'); // all | mrl
  const [searchTerm, setSearchTerm] = useState('');

  // Shared inline offer composer (used from recommendations or farms tab)
  const [offerDraftTarget, setOfferDraftTarget] = useState(null);
  const [commitLevel2Payment, setCommitLevel2Payment] = useState(true);
  const [inspectFarmModal, setInspectFarmModal] = useState(null);
  const [offerDraft, setOfferDraft] = useState({
    proposedPrice: '',
    proposedVolume: '',
    message: '',
  });
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!inspectFarmModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setInspectFarmModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectFarmModal]);

  const defaultCompanyName =
    currentUser?.organization || currentUser?.fullName || 'Doanh nghiệp thu mua đối tác';
  const [showDemandForm, setShowDemandForm] = useState(false);
  const [demandForm, setDemandForm] = useState({
    company: defaultCompanyName,
    crop: PILOT_CROPS[0].name,
    volume: '',
    standard: 'VietGAP + Sơ kiểm Mức 1 ≥ 80%',
    region: 'Địa bàn thí điểm 1',
    priceRange: '',
    needsExpertMatch: true,
    technicalNote: '',
  });

  // Dynamic KPIs
  const openDemandsCount = demands.filter((d) => (d.status || 'Đang mở') === 'Đang mở').length;
  const activeOffers = cooperationOffers.filter((o) => o.status !== 'Đã hủy');
  const acceptedOffersCount = activeOffers.filter((o) => o.status === 'Đã chấp nhận').length;
  const acceptRate =
    activeOffers.length > 0
      ? Math.round((acceptedOffersCount / activeOffers.length) * 100)
      : 0;

  const filteredFarms = farmListings.filter((item) => {
    if (cropFilter !== 'all' && item.cropId !== cropFilter) return false;
    if (scoreFilter === '>=80' && item.complianceScore < 80) return false;
    if (l2Filter === 'mrl' && !item.level2Status.includes('MRL')) return false;
    if (
      searchTerm.trim() &&
      !`${item.farmName} ${item.region} ${item.cropName}`
        .toLowerCase()
        .includes(searchTerm.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const openOfferComposer = ({
    farmListingId,
    farmName,
    batchCode,
    cropName,
    complianceScore,
    level2Status,
    recommendationId = '',
    endorsedByExpert = '',
    expertNote = '',
    suggestedVolume = '',
  }) => {
    setOfferDraftTarget({
      offerKey: `farm-${farmListingId}`,
      farmListingId,
      farmName,
      batchCode,
      cropName,
      recommendationId,
      endorsedByExpert,
      expertNote,
    });
    setOfferDraft({
      proposedPrice: '',
      proposedVolume: suggestedVolume || '',
      message: recommendationId
        ? `Đề nghị thu mua vùng trồng ${farmName} theo giới thiệu chuyên môn của ${endorsedByExpert}.`
        : `Đề nghị ký kết thu mua vùng trồng ${farmName} (Sơ kiểm ${complianceScore}%, Mức 2: ${level2Status}).`,
    });
  };

  const handleSubmitOfferComposer = async (e) => {
    e.preventDefault();
    if (!offerDraftTarget || !onSendOffer) return;
    await onSendOffer({
      offerKey: offerDraftTarget.offerKey,
      companyName: defaultCompanyName,
      farmListingId: offerDraftTarget.farmListingId,
      farmName: offerDraftTarget.farmName,
      batchCode: offerDraftTarget.batchCode,
      cropName: offerDraftTarget.cropName,
      proposedPrice: offerDraft.proposedPrice.trim() || 'Thỏa thuận theo chuẩn',
      proposedVolume: offerDraft.proposedVolume.trim() || 'Theo sản lượng lô',
      message: offerDraft.message.trim(),
      recommendationId: offerDraftTarget.recommendationId,
      endorsedByExpert: offerDraftTarget.endorsedByExpert,
      expertNote: offerDraftTarget.expertNote,
    });
    setNotice(`Đã gửi đề nghị hợp tác tới ${offerDraftTarget.farmName}.`);
    setOfferDraftTarget(null);
  };

  const handleRequestLevel2 = async (farm) => {
    if (!onCreateLevel2Request) return;
    const defaultPartner = INSPECTION_PARTNERS[0] || {
      id: 'lab1',
      name: 'Trung tâm Kiểm nghiệm Nông sản Vùng 1',
    };
    await onCreateLevel2Request({
      batchCode: farm.batchCode,
      farmName: farm.farmName,
      cropName: farm.cropName,
      partnerId: defaultPartner.id,
      partnerName: defaultPartner.name,
      sampleTypes: ['Nông sản (dư lượng MRL)', 'Nước tưới (QCVN 08-MT)'],
      expectedDate: new Date().toISOString().slice(0, 10),
      resultNote: `Yêu cầu xác minh Mức 2 từ ${defaultCompanyName}`,
    });
    setNotice(`Đã gửi yêu cầu kiểm định Mức 2 cho lô ${farm.batchCode} tới Hội đồng chuyên môn.`);
  };

  const handleCreateDemand = (e) => {
    e.preventDefault();
    if (!demandForm.company.trim() || !demandForm.volume.trim()) return;
    onAddDemand({
      company: demandForm.company.trim(),
      crop: demandForm.crop,
      volume: demandForm.volume.trim(),
      standard: demandForm.standard.trim(),
      region: demandForm.region.trim(),
      priceRange: demandForm.priceRange.trim() || 'Thỏa thuận theo chuẩn',
      needsExpertMatch: demandForm.needsExpertMatch,
      technicalNote: demandForm.technicalNote.trim(),
    });
    setDemandForm({
      company: defaultCompanyName,
      crop: PILOT_CROPS[0].name,
      volume: '',
      standard: 'VietGAP + Sơ kiểm Mức 1 ≥ 80%',
      region: 'Địa bàn thí điểm 1',
      priceRange: '',
      needsExpertMatch: true,
      technicalNote: '',
    });
    setShowDemandForm(false);
    setNotice('Đã công bố nhu cầu thu mua mới.');
  };

  return (
    <div className="space-y-6">
      {/* Summary KPI Bar */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-soft">
          <div className="text-xs text-slate-500">Nhu cầu đang mở</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">
            {openDemandsCount} <span className="text-xs font-semibold text-slate-500">/ {demands.length} tin</span>
          </div>
        </div>
        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-soft">
          <div className="text-xs text-slate-500">Đề xuất mới từ Chuyên gia</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-700">
            {pendingRecsCount} <span className="text-xs font-semibold text-slate-500">chờ duyệt</span>
          </div>
        </div>
        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-soft">
          <div className="text-xs text-slate-500">Đề nghị hợp tác đang mở</div>
          <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">
            {activeOffers.length} <span className="text-xs font-semibold text-slate-500">lô vùng</span>
          </div>
        </div>
        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-soft">
          <div className="text-xs text-slate-500">Tỷ lệ Nông dân chấp nhận</div>
          <div className="mt-1 text-2xl font-extrabold tabular-nums text-teal-700">
            {acceptRate}% <span className="text-xs font-semibold text-slate-500">({acceptedOffersCount} chốt)</span>
          </div>
        </div>
      </div>

      {/* Plan Status Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-[#EFF7F0] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        {currentUser?.plan === 'enterprise' ? (
          <span className="font-bold text-emerald-900">
            ✓ Đang sử dụng gói Doanh nghiệp &amp; HTX · Giảm 25% kiểm nghiệm Mức 2 &amp; tem QR (172.500đ/10.000 tem)
          </span>
        ) : (
          <>
            <span className="text-slate-700">
              Chưa kích hoạt gói Doanh nghiệp &amp; HTX (giảm 25% kiểm nghiệm &amp; tem QR).
            </span>
            {onOpenPricing && (
              <button
                type="button"
                onClick={onOpenPricing}
                className="font-bold text-[#1B873F] underline"
              >
                Xem bảng giá &amp; kích hoạt Demo
              </button>
            )}
          </>
        )}
      </div>

      {/* Sub-navigation Tabs */}
      <div
        role="tablist"
        aria-label="Các phân hệ Doanh nghiệp"
        className="flex flex-nowrap gap-2 overflow-x-auto no-scrollbar rounded-2xl border border-black/5 bg-white p-2 shadow-soft sm:flex-wrap sm:overflow-visible"
      >
        {[
          {
            id: 'recommendations',
            label: 'Đề xuất từ Chuyên gia',
            icon: Sparkles,
            badge: pendingRecsCount > 0 ? pendingRecsCount : null,
          },
          { id: 'farms', label: 'Tìm & Lọc vùng trồng', icon: Filter },
          {
            id: 'offers',
            label: `Đề nghị hợp tác (${activeOffers.length})`,
            icon: Handshake,
          },
          {
            id: 'demands',
            label: `Nhu cầu thu mua (${demands.length})`,
            icon: Building2,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                active
                  ? 'bg-[#1B873F] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    active ? 'bg-white text-[#1B873F]' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {tab.badge} mới
                </span>
              )}
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="text-emerald-700 hover:underline"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Shared Inline Offer Composer Modal/Panel */}
      {offerDraftTarget && (
        <form
          onSubmit={handleSubmitOfferComposer}
          className="rounded-2xl border-2 border-emerald-500 bg-white p-5 shadow-soft space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Gửi đề nghị hợp tác thu mua — {offerDraftTarget.farmName}
              </h3>
              <p className="text-xs text-slate-500">
                {offerDraftTarget.cropName}
                {offerDraftTarget.batchCode ? ` · Lô ${offerDraftTarget.batchCode}` : ''}
                {offerDraftTarget.endorsedByExpert
                  ? ` · Bảo chứng bởi ${offerDraftTarget.endorsedByExpert}`
                  : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOfferDraftTarget(null)}
              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Hủy
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <input
              type="text"
              value={offerDraft.proposedPrice}
              onChange={(e) =>
                setOfferDraft((p) => ({ ...p, proposedPrice: e.target.value }))
              }
              placeholder="Giá thu mua đề nghị (vd: 25.000đ/kg)"
              className="rounded-xl border border-slate-200 px-3 py-2 focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
            />
            <input
              type="text"
              value={offerDraft.proposedVolume}
              onChange={(e) =>
                setOfferDraft((p) => ({ ...p, proposedVolume: e.target.value }))
              }
              placeholder="Sản lượng dự kiến chốt (vd: 2 tấn/tuần)"
              className="rounded-xl border border-slate-200 px-3 py-2 focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
            />
          </div>
          <textarea
            rows={2}
            value={offerDraft.message}
            onChange={(e) =>
              setOfferDraft((p) => ({ ...p, message: e.target.value }))
            }
            placeholder="Điều kiện giao nhận, thanh toán hoặc yêu cầu kỹ thuật..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
          />
          <label className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs text-emerald-950 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={commitLevel2Payment}
              onChange={(e) => setCommitLevel2Payment(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#1B873F]"
            />
            <span>
              <strong>Cam kết thanh toán đủ khi đạt test Mức 2</strong> — Doanh nghiệp xác nhận thu mua theo giá sơ bộ đã chốt khi lô hàng đạt kiểm định MRL/QCVN.
            </span>
          </label>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!commitLevel2Payment}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Xác nhận gửi đề nghị tới Nông dân</span>
            </button>
          </div>
        </form>
      )}

      {inspectFarmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Chi tiết Hồ sơ Sơ kiểm ${inspectFarmModal.farmName}`}
          onClick={() => setInspectFarmModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Chi tiết Hồ sơ Sơ kiểm — {inspectFarmModal.farmName}
                </h3>
                <p className="text-xs text-slate-500">
                  {inspectFarmModal.cropName} · Điểm Sơ kiểm Mức 1: <strong className="text-emerald-700 tabular-nums">{inspectFarmModal.complianceScore}%</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectFarmModal(null)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Đóng
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <p className="font-bold text-emerald-900 mb-1">Tiêu chí đã đạt ({inspectFarmModal.complianceScore}%):</p>
                <ul className="list-disc pl-4 space-y-0.5 text-emerald-800">
                  <li>Đất &amp; nước tưới đạt QCVN 03/08:2023/BTNMT</li>
                  <li>Thuốc BVTV trong danh mục &amp; đủ thời gian cách ly PHI</li>
                  <li>Nhật ký canh tác điện tử M3 đầy đủ, có ảnh hiện trường</li>
                </ul>
              </div>
              {(inspectFarmModal.complianceScore < 100 ||
                !String(inspectFarmModal.level2Status || '').includes('Đạt')) && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                  <p className="font-bold text-amber-900 mb-1">
                    Hạng mục tiếp theo ({inspectFarmModal.complianceScore < 100 ? `còn ${100 - inspectFarmModal.complianceScore}%` : 'Mức 2'}):
                  </p>
                  <p className="text-amber-800">
                    {inspectFarmModal.complianceScore < 100
                      ? `Bổ sung biên bản thực hành còn thiếu (${100 - inspectFarmModal.complianceScore}%) và theo dõi kết quả kiểm nghiệm Mức 2 (${inspectFarmModal.level2Status || 'Chờ lấy mẫu'}).`
                      : `Hồ sơ Sơ kiểm Mức 1 đạt 100%; đang chờ hoàn tất kiểm định Mức 2 (${inspectFarmModal.level2Status || 'Chờ lấy mẫu'}).`}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: Expert Recommendations Bridge */}
      {activeTab === 'recommendations' && (
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-emerald-600" />
                <span>Cầu nối Chuyên gia — Đề xuất vùng trồng phù hợp</span>
              </h2>
              <p className="text-xs text-slate-500">
                Chuyên gia nông học rà soát nhật ký thực địa và đề xuất vùng trồng khớp với nhu cầu thu mua của Doanh nghiệp.
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              {expertRecommendations.length} đề xuất ghép nối
            </span>
          </div>

          {expertRecommendations.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              Chưa có đề xuất nào từ Chuyên gia. Bạn có thể bật "Nhờ Chuyên gia gợi ý" trong tab Nhu cầu thu mua.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {expertRecommendations.map((rec) => {
                const matchingOffer = cooperationOffers.find(
                  (o) =>
                    o.offerKey === `farm-${rec.farmListingId}` &&
                    o.status !== 'Đã hủy'
                );
                const isIgnored = rec.status === 'Đã bỏ qua';
                const alreadySent =
                  rec.status === 'Doanh nghiệp đã gửi đề nghị' ||
                  Boolean(matchingOffer);
                return (
                  <div
                    key={rec.id}
                    className={`rounded-2xl border p-4 space-y-3 flex flex-col justify-between ${
                      rec.status === 'Chờ doanh nghiệp xem'
                        ? 'border-emerald-200 bg-emerald-50/30'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 font-bold text-teal-800">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {rec.expertName}
                          {rec.expertSpecialty ? ` · ${rec.expertSpecialty}` : ''}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            alreadySent
                              ? 'bg-emerald-100 text-emerald-800'
                              : isIgnored
                              ? 'bg-slate-100 text-slate-500'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {alreadySent ? 'Đã gửi đề nghị hợp tác' : rec.status}
                        </span>
                      </div>

                      <div>
                        <div className="text-xs text-slate-500">
                          Cho nhu cầu: <strong className="text-slate-700">{rec.demandCompany}</strong>
                        </div>
                        <h3 className="mt-0.5 text-sm font-bold text-slate-900">
                          {rec.farmName} · {rec.cropName}
                        </h3>
                        <div className="mt-1 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-600">
                          <span className="rounded bg-slate-100 px-2 py-0.5">
                            Sơ kiểm {rec.complianceScore}%
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 ${
                              rec.level2Status?.includes('Đạt')
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {rec.complianceScore >= 80 && !rec.level2Status?.includes('Đạt')
                              ? `Sẵn sàng thu mua (Đạt Mức 1) — ${rec.level2Status}`
                              : `Mức 2: ${rec.level2Status}`}
                          </span>
                          {rec.suggestedVolume && (
                            <span className="rounded bg-slate-100 px-2 py-0.5">
                              Đáp ứng: {rec.suggestedVolume}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="rounded-xl bg-white/90 border border-slate-200 p-3 text-xs text-slate-700 leading-relaxed">
                        <strong className="text-emerald-800">Nhận định kỹ thuật:</strong>{' '}
                        {rec.technicalNote}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {rec.batchCode && (
                        <button
                          type="button"
                          onClick={() => onOpenTrace(rec.batchCode)}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <QrCode className="h-3.5 w-3.5" /> Xem QR
                        </button>
                      )}
                      {!alreadySent && !isIgnored && (
                        <>
                          <button
                            type="button"
                            onClick={() => setInspectFarmModal(rec)}
                            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                          >
                            Xem Sơ kiểm
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openOfferComposer({
                                farmListingId: rec.farmListingId,
                                farmName: rec.farmName,
                                batchCode: rec.batchCode,
                                cropName: rec.cropName,
                                complianceScore: rec.complianceScore,
                                level2Status: rec.level2Status,
                                recommendationId: rec.id,
                                endorsedByExpert: rec.expertName,
                                expertNote: rec.technicalNote,
                                suggestedVolume: rec.suggestedVolume,
                              })
                            }
                            className="flex-1 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                          >
                            Gửi đề nghị hợp tác
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateRecommendationStatus?.(rec.id, 'Đã bỏ qua')
                            }
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                          >
                            Bỏ qua
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Filter Qualified Farms */}
      {activeTab === 'farms' && (
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Filter className="h-5 w-5 text-emerald-600" />
                <span>M6. Tìm & Lọc vùng trồng đạt Sơ kiểm</span>
              </h2>
              <p className="text-xs text-slate-500">
                Xem điểm Sơ kiểm Mức 1, trạng thái MRL Mức 2, quét QR hoặc gửi yêu cầu xác minh Mức 2 trước khi đặt hợp đồng thu mua.
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              {filteredFarms.length} vùng trồng phù hợp
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm tên HTX, địa bàn..."
                className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
              />
            </div>
            <select
              value={cropFilter}
              onChange={(e) => setCropFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
            >
              <option value="all">Tất cả nhóm cây trồng</option>
              {PILOT_CROPS.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <select
              value={scoreFilter}
              onChange={(e) => setScoreFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
            >
              <option value="all">Mọi mức điểm Sơ kiểm</option>
              <option value=">=80">Chỉ vùng đạt Sơ kiểm ≥ 80%</option>
            </select>
            <select
              value={l2Filter}
              onChange={(e) => setL2Filter(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
            >
              <option value="all">Tất cả trạng thái Mức 2</option>
              <option value="mrl">Đã đạt kiểm định MRL Mức 2</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {filteredFarms.map((f) => {
              const offerKey = `farm-${f.id}`;
              const matchedOffer = cooperationOffers.find(
                (o) => o.offerKey === offerKey && o.status !== 'Đã hủy'
              );
              const offered =
                Boolean(matchedOffer) ||
                (sentOffers.includes(offerKey) &&
                  cooperationOffers.every(
                    (o) => o.offerKey !== offerKey || o.status !== 'Đã hủy'
                  ));
              const offerStatus = matchedOffer?.status || 'Chờ nông dân phản hồi';

              const existingL2 = level2Requests.find(
                (r) =>
                  r.batchCode === f.batchCode &&
                  ['Chờ tiếp nhận', 'Đang lấy mẫu', 'Đạt chuẩn MRL'].includes(r.status)
              );
              const hasPassedMrl = f.level2Status.includes('Đạt chuẩn MRL');

              return (
                <div
                  key={f.id}
                  className="rounded-2xl border border-slate-200 p-4 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        {f.cropName}
                      </span>
                      <span className="text-xs font-extrabold text-emerald-700">
                        Sơ kiểm {f.complianceScore}%
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{f.farmName}</h3>
                    <div className="text-xs text-slate-600 space-y-1">
                      <div>Địa bàn: {f.region} · {f.areaHa} ha</div>
                      <div>Sản lượng dự kiến: <strong>{f.estimatedYield}</strong></div>
                      <div className="flex items-center gap-1 text-teal-800 font-semibold">
                        <FlaskConical className="h-3.5 w-3.5" />
                        <span>Mức 2: {f.level2Status}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenTrace(f.batchCode)}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <QrCode className="h-3.5 w-3.5" /> Xem QR
                      </button>
                      <button
                        type="button"
                        disabled={offered}
                        onClick={() =>
                          openOfferComposer({
                            farmListingId: f.id,
                            farmName: f.farmName,
                            batchCode: f.batchCode,
                            cropName: f.cropName,
                            complianceScore: f.complianceScore,
                            level2Status: f.level2Status,
                            suggestedVolume: f.estimatedYield,
                          })
                        }
                        className={`flex-1 rounded-xl py-2 text-xs font-bold ${
                          offered
                            ? STATUS_BADGE[offerStatus] || 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-700 text-white hover:bg-emerald-800'
                        }`}
                      >
                        {offered ? `✓ ${offerStatus}` : 'Đề nghị hợp tác'}
                      </button>
                    </div>

                    {!hasPassedMrl && (
                      <button
                        type="button"
                        disabled={Boolean(existingL2)}
                        onClick={() => handleRequestLevel2(f)}
                        className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-bold ${
                          existingL2
                            ? 'border-slate-200 bg-slate-50 text-slate-400'
                            : 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                        }`}
                      >
                        <FlaskConical className="h-3.5 w-3.5" />
                        <span>
                          {existingL2
                            ? `Mức 2: ${existingL2.status}`
                            : 'Yêu cầu xác minh Mức 2 (MRL)'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Sent Offers Tracking */}
      {activeTab === 'offers' && (
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Handshake className="h-5 w-5 text-emerald-600" />
                <span>Quản lý Đề nghị hợp tác đã gửi ({cooperationOffers.length})</span>
              </h2>
              <p className="text-xs text-slate-500">
                Theo dõi phản hồi từ Nông dân/HTX, xem bảo chứng chuyên gia hoặc rút lại đề nghị đang chờ.
              </p>
            </div>
          </div>

          {cooperationOffers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              Chưa có đề nghị hợp tác nào. Hãy chọn vùng trồng từ tab "Đề xuất từ Chuyên gia" hoặc "Tìm & Lọc vùng trồng".
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {cooperationOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="rounded-2xl border border-slate-200 p-4 space-y-2.5 text-xs flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {offer.farmName}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          STATUS_BADGE[offer.status] || 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {offer.status}
                      </span>
                    </div>

                    <div className="text-slate-600">
                      {offer.cropName}
                      {offer.batchCode ? ` · Lô ${offer.batchCode}` : ''}
                      {offer.createdAt ? ` · Ngày gửi: ${offer.createdAt}` : ''}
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
                      <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-2.5 text-teal-900 space-y-0.5">
                        <div className="font-bold flex items-center gap-1">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>Được Chuyên gia đề xuất ({offer.endorsedByExpert})</span>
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
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {offer.batchCode && (
                      <button
                        type="button"
                        onClick={() => onOpenTrace(offer.batchCode)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <QrCode className="h-3.5 w-3.5" /> Xem QR
                      </button>
                    )}
                    {offer.status === 'Chờ nông dân phản hồi' && onCancelOffer && (
                      <button
                        type="button"
                        onClick={() => {
                          onCancelOffer(offer.id);
                          setNotice(`Đã hủy đề nghị với ${offer.farmName}.`);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Hủy đề nghị
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Enterprise Demands */}
      {activeTab === 'demands' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-emerald-600" />
                <span>Nhu cầu thu mua ({demands.length})</span>
              </h2>
              <p className="text-xs text-slate-500">
                Đăng nhu cầu mới, gắn cờ nhờ Chuyên gia giới thiệu vùng trồng hoặc đóng tin khi đã đủ nguồn cung.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowDemandForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B873F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#156B32]"
            >
              <Plus className="h-4 w-4" />
              <span>{showDemandForm ? 'Đóng biểu mẫu' : 'Đăng nhu cầu thu mua mới'}</span>
            </button>
          </div>

          {showDemandForm && (
            <form
              onSubmit={handleCreateDemand}
              className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-soft space-y-3"
            >
              <div className="text-sm font-bold text-slate-900">
                Đăng nhu cầu thu mua nông sản mới
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                <input
                  type="text"
                  required
                  value={demandForm.company}
                  onChange={(e) =>
                    setDemandForm((p) => ({ ...p, company: e.target.value }))
                  }
                  placeholder="Tên doanh nghiệp / Chuỗi siêu thị *"
                  className="rounded-xl border border-slate-200 px-3 py-2"
                />
                <select
                  value={demandForm.crop}
                  onChange={(e) =>
                    setDemandForm((p) => ({ ...p, crop: e.target.value }))
                  }
                  className="rounded-xl border border-slate-200 px-3 py-2 font-semibold"
                >
                  {PILOT_CROPS.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={demandForm.volume}
                  onChange={(e) =>
                    setDemandForm((p) => ({ ...p, volume: e.target.value }))
                  }
                  placeholder="Sản lượng cần (vd: 3 tấn / tuần) *"
                  className="rounded-xl border border-slate-200 px-3 py-2"
                />
                <input
                  type="text"
                  value={demandForm.standard}
                  onChange={(e) =>
                    setDemandForm((p) => ({ ...p, standard: e.target.value }))
                  }
                  placeholder="Tiêu chuẩn yêu cầu"
                  className="rounded-xl border border-slate-200 px-3 py-2"
                />
                <input
                  type="text"
                  value={demandForm.region}
                  onChange={(e) =>
                    setDemandForm((p) => ({ ...p, region: e.target.value }))
                  }
                  placeholder="Khu vực ưu tiên"
                  className="rounded-xl border border-slate-200 px-3 py-2"
                />
                <input
                  type="text"
                  value={demandForm.priceRange}
                  onChange={(e) =>
                    setDemandForm((p) => ({ ...p, priceRange: e.target.value }))
                  }
                  placeholder="Giá dự kiến (vd: 20.000 - 25.000đ/kg)"
                  className="rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>

              <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-3 space-y-2 text-xs">
                <label className="flex items-center gap-2 font-bold text-teal-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={demandForm.needsExpertMatch}
                    onChange={(e) =>
                      setDemandForm((p) => ({
                        ...p,
                        needsExpertMatch: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-emerald-700"
                  />
                  <span>Nhờ Chuyên gia nông học gợi ý & thẩm định vùng trồng phù hợp</span>
                </label>
                {demandForm.needsExpertMatch && (
                  <input
                    type="text"
                    value={demandForm.technicalNote}
                    onChange={(e) =>
                      setDemandForm((p) => ({
                        ...p,
                        technicalNote: e.target.value,
                      }))
                    }
                    placeholder="Ghi chú kỹ thuật gửi Chuyên gia (vd: ưu tiên nhà lưới, kiểm tra PHI ≥ 7 ngày)..."
                    className="w-full rounded-lg border border-teal-200 bg-white px-3 py-2"
                  />
                )}
              </div>

              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                Công bố nhu cầu thu mua
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {demands.map((d) => {
              const isOpen = (d.status || 'Đang mở') === 'Đang mở';
              return (
                <div
                  key={d.id}
                  className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                        {d.crop}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          isOpen
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {d.status || 'Đang mở'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{d.company}</h3>
                    <div className="text-xs text-slate-600 space-y-1">
                      <div>Sản lượng cần: <strong>{d.volume}</strong></div>
                      <div>Tiêu chuẩn: <strong>{d.standard}</strong></div>
                      <div>Khu vực: {d.region}</div>
                      <div>
                        Giá dự kiến: <strong className="text-emerald-700">{d.priceRange}</strong>
                      </div>
                    </div>
                    {d.needsExpertMatch && (
                      <div className="rounded-lg bg-teal-50 p-2 text-[11px] text-teal-900">
                        <strong>Đã gửi Chuyên gia gợi ý:</strong>{' '}
                        {d.technicalNote || 'Tìm vùng trồng đạt chuẩn phù hợp.'}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 pt-1">
                    {onUpdateDemand && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDemand(d.id, {
                              status: isOpen ? 'Đã đủ nguồn cung' : 'Đang mở',
                            })
                          }
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-2.5 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                        >
                          {isOpen ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              <span>Đánh dấu đủ nguồn</span>
                            </>
                          ) : (
                            <span>Mở lại nhu cầu</span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDemand(d.id, {
                              needsExpertMatch: !d.needsExpertMatch,
                            })
                          }
                          title="Bật/tắt nhờ Chuyên gia gợi ý vùng trồng"
                          aria-label="Bật/tắt nhờ Chuyên gia gợi ý vùng trồng"
                          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 text-[11px] font-bold ${
                            d.needsExpertMatch
                              ? 'border-teal-200 bg-teal-50 text-teal-800'
                              : 'border-slate-200 bg-white text-slate-600'
                          }`}
                        >
                          {d.needsExpertMatch ? (
                            <ToggleRight className="h-3.5 w-3.5" />
                          ) : (
                            <ToggleLeft className="h-3.5 w-3.5" />
                          )}
                          <span>Gợi ý</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
