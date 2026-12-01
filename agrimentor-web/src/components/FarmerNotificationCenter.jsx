import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  FlaskConical,
  Handshake,
  ShieldCheck,
  Sprout,
  UserCheck,
  X,
} from 'lucide-react';
import { PILOT_CROPS } from '../data/mockData';
import {
  calculateDaysBetween,
  formatViDate,
  getLatestSprayPhiStatus,
  getOffsetIsoDate,
} from '../utils/demoStore';

const WEEKDAYS_VI = [
  'Chủ nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

export function getTodayVietnameseLabel() {
  const now = new Date();
  const weekday = WEEKDAYS_VI[now.getDay()];
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${weekday}, ${dd}/${mm}/${yyyy}`;
}

function pad2(n) {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export function useRealtimeClock(enabled = true) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!enabled) return;
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [enabled]);

  const weekday = WEEKDAYS_VI[now.getDay()];
  const dd = pad2(now.getDate());
  const mm = pad2(now.getMonth() + 1);
  const yyyy = now.getFullYear();
  const hh = pad2(now.getHours());
  const min = pad2(now.getMinutes());
  const ss = pad2(now.getSeconds());

  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);
  const diffDaySec = Math.max(0, Math.floor((endOfDay.getTime() - now.getTime()) / 1000));
  const remH = pad2(diffDaySec / 3600);
  const remM = pad2((diffDaySec % 3600) / 60);
  const remS = pad2(diffDaySec % 60);

  return {
    now,
    dateLabel: `${weekday}, ${dd}/${mm}/${yyyy}`,
    timeLabel: `${hh}:${min}:${ss}`,
    remainingTodayLabel: `${remH}:${remM}:${remS}`,
  };
}

export function getStageCountdown(now, plantingDate, targetDay) {
  if (!plantingDate || targetDay == null) return null;
  const parts = String(plantingDate).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const target = new Date(parts[0], parts[1] - 1, parts[2] + Number(targetDay), 0, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const days = Math.floor(diffSec / 86400);
  const hrs = pad2((diffSec % 86400) / 3600);
  const mins = pad2((diffSec % 3600) / 60);
  const secs = pad2(diffDaySecRem(diffSec));
  return {
    days,
    clock: `${hrs}:${mins}:${secs}`,
    label: `${days} ngày ${hrs}:${mins}:${secs}`,
  };
}

function diffDaySecRem(diffSec) {
  return diffSec % 60;
}

export function MiniFarmingCalendar({ plantingDate, logs = [], compact = false }) {
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const todayIso = getOffsetIsoDate(0);
  const logDates = new Set(logs.map((l) => l.date).filter(Boolean));
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${pad2(month + 1)}-${pad2(d)}`;
    cells.push({ day: d, iso });
  }

  return (
    <div className="rounded-xl border border-emerald-200 bg-white p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-[#132A1C]">
          Lịch tháng {pad2(month + 1)}/{year}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            aria-label="Tháng trước"
            className="rounded-md border border-slate-200 px-2 py-0.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => {
              const d = new Date();
              setViewDate(new Date(d.getFullYear(), d.getMonth(), 1));
            }}
            className="rounded-md border border-emerald-200 bg-[#EFF7F0] px-2 py-0.5 text-[11px] font-bold text-[#1B873F] hover:bg-emerald-100"
          >
            Hôm nay
          </button>
          <button
            type="button"
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            aria-label="Tháng sau"
            className="rounded-md border border-slate-200 px-2 py-0.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            ›
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-500">
        {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((w) => (
          <div key={w}>{w}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {cells.map((cell, idx) => {
          if (!cell) return <div key={`empty-${idx}`} />;
          const isToday = cell.iso === todayIso;
          const isPlanting = cell.iso === plantingDate;
          const hasLog = logDates.has(cell.iso);
          return (
            <div
              key={cell.iso}
              title={[
                formatViDate(cell.iso),
                isToday ? 'Hôm nay' : '',
                isPlanting ? 'Ngày xuống giống' : '',
                hasLog ? 'Có nhật ký canh tác' : '',
              ]
                .filter(Boolean)
                .join(' · ')}
              className={`relative flex flex-col items-center justify-center rounded-lg ${
                compact ? 'h-7 text-[11px]' : 'h-8 text-xs'
              } font-semibold transition ${
                isToday
                  ? 'bg-[#1B873F] text-white font-extrabold shadow-sm'
                  : isPlanting
                    ? 'border border-amber-400 bg-amber-50 text-amber-900 font-bold'
                    : hasLog
                      ? 'bg-sky-50 text-sky-900 font-bold'
                      : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{cell.day}</span>
              {hasLog && (
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isToday ? 'bg-sky-200' : 'bg-sky-600'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[10px] text-slate-600">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded bg-[#1B873F]" /> Hôm nay
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded border border-amber-400 bg-amber-100" /> Xuống giống
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-sky-600" /> Đã ghi nhật ký
        </span>
      </div>
    </div>
  );
}

export function buildDailyNotifications({
  currentUser = null,
  farmProfile,
  logs = [],
  cooperationOffers = [],
  expertRecommendations = [],
  farmListings = [],
  level2Requests = [],
  tickets = [],
  appointments = [],
  aiSafetyLogs = [],
  demands = [],
}) {
  if (!currentUser) {
    return {
      role: null,
      headerTitle: '',
      headerSubtitle: '',
      popupTitle: '',
      popupSubtitle: '',
      upcomingGroupTitle: '',
      historyGroupTitle: '',
      items: [],
    };
  }

  const todayIso = getOffsetIsoDate(0);
  const role = currentUser.role;

  // 1. FARMER ROLE
  if (role === 'farmer') {
    const selectedCrop =
      PILOT_CROPS.find((c) => c.id === farmProfile?.cropId) || PILOT_CROPS[0];
    const cropAgeDays = calculateDaysBetween(farmProfile?.plantingDate);
    const currentStageIndex = selectedCrop.stages.findIndex(
      (s) => cropAgeDays >= s.dayStart && cropAgeDays <= s.dayEnd
    );
    const resolvedIdx =
      currentStageIndex >= 0 ? currentStageIndex : selectedCrop.stages.length - 1;
    const currentStage = selectedCrop.stages[resolvedIdx];
    const nextStage = selectedCrop.stages[resolvedIdx + 1] || null;
    const daysToNextStage = nextStage
      ? Math.max(1, nextStage.dayStart - cropAgeDays)
      : null;

    const phiStatus = getLatestSprayPhiStatus(logs);
    const hasTodayLog = logs.some((l) => l.date === todayIso);
    const latestLog = logs[0] || null;
    const daysSinceLatestLog = latestLog
      ? calculateDaysBetween(latestLog.date)
      : null;

    const items = [];

    items.push({
      id: `farmer-today-stage-${todayIso}-${selectedCrop.id}`,
      group: 'upcoming',
      dayLabel: `Hôm nay · Ngày thứ ${cropAgeDays}`,
      timeLabel: getTodayVietnameseLabel(),
      title: `Đang ở ${currentStage.stage.split(':')[0]}: ${currentStage.stage.split(': ')[1] || ''}`,
      body: `Cần làm hôm nay: ${currentStage.action}`,
      meta: `Phương pháp: ${currentStage.method || currentStage.tech}`,
      tone: 'emerald',
      targetTab: 'ai',
      unreadDefault: true,
    });

    items.push({
      id: `farmer-today-diary-${todayIso}`,
      group: 'upcoming',
      dayLabel: hasTodayLog ? 'Hôm nay · Đã ghi sổ' : 'Hôm nay · Nhắc ghi nhật ký',
      timeLabel: hasTodayLog
        ? 'Đã có bản ghi hôm nay'
        : latestLog
          ? `Lần ghi gần nhất cách đây ${daysSinceLatestLog} ngày`
          : 'Chưa có dòng nhật ký nào',
      title: hasTodayLog
        ? 'Bạn đã cập nhật nhật ký canh tác hôm nay'
        : 'Chưa ghi nhật ký canh tác hôm nay',
      body: hasTodayLog
        ? `Gần nhất: ${latestLog.material}. Giữ đều nhịp ghi tuần để mở khóa Sơ kiểm Mức 1 & mã QR.`
        : 'Ghi nhanh việc tưới nước, bón phân hoặc kiểm tra sâu bệnh hôm nay để hệ thống tự tính điểm VietGAP.',
      tone: hasTodayLog ? 'emerald' : 'amber',
      targetTab: 'logs',
      unreadDefault: !hasTodayLog,
    });

    const pendingOffers = cooperationOffers.filter(
      (o) => o.status === 'Chờ nông dân phản hồi'
    );
    if (pendingOffers.length > 0) {
      items.push({
        id: `farmer-pending-offers-${todayIso}-${pendingOffers.length}`,
        group: 'upcoming',
        dayLabel: 'Kết nối thu mua',
        timeLabel: `${pendingOffers.length} đề nghị mới`,
        title: `${pendingOffers[0].companyName} vừa gửi đề nghị thu mua`,
        body: pendingOffers[0].message || 'Kiểm tra giá thu mua đề xuất và phản hồi cho doanh nghiệp.',
        meta: pendingOffers[0].proposedPrice
          ? `Giá đề xuất: ${pendingOffers[0].proposedPrice}`
          : '',
        tone: 'emerald',
        targetTab: 'market',
        unreadDefault: true,
      });
    }

    if (phiStatus.hasSpray) {
      const remaining = Math.max(
        0,
        phiStatus.requiredPhi - phiStatus.daysSinceLastSpray
      );
      items.push({
        id: `farmer-phi-status-${todayIso}`,
        group: 'upcoming',
        dayLabel: phiStatus.phiValid
          ? 'An toàn PHI · Đủ ngày cách ly'
          : `Cảnh báo PHI · Còn ${remaining} ngày`,
        timeLabel: `Lần phun gần nhất: ${phiStatus.daysSinceLastSpray} ngày trước`,
        title: phiStatus.phiValid
          ? 'Thời gian cách ly PHI đã đạt chuẩn thu hoạch'
          : `Chưa được thu hoạch — cần cách ly thêm ${remaining} ngày`,
        body: phiStatus.phiValid
          ? 'Bạn có thể hoàn tất Sơ kiểm Mức 1 và xuất tem QR động cho lô hàng.'
          : 'Hệ thống đang khóa xuất mã QR tự động để tránh tồn dư thuốc BVTV vượt ngưỡng MRL.',
        tone: phiStatus.phiValid ? 'emerald' : 'rose',
        targetTab: phiStatus.phiValid ? 'compliance' : 'logs',
        unreadDefault: !phiStatus.phiValid,
      });
    }

    items.push({
      id: `farmer-tomorrow-plan-${todayIso}`,
      group: 'upcoming',
      dayLabel: `Ngày mai · Ngày thứ ${cropAgeDays + 1}`,
      timeLabel: formatViDate(getOffsetIsoDate(-1)),
      title: 'Việc cần chuẩn bị cho ngày mai',
      body: nextStage
        ? `Kiểm tra ẩm độ luống, bẫy dính vàng và chuẩn bị chuyển sang ${nextStage.stage.split(':')[0]} (còn ${daysToNextStage} ngày nữa).`
        : 'Kiểm tra độ chín đồng đều, vệ sinh dụng cụ thu hoạch và chuẩn bị tem QR cho lô xuất bán.',
      meta: currentStage.rule,
      tone: 'slate',
      targetTab: 'ai',
      unreadDefault: true,
    });

    logs.slice(0, 6).forEach((log) => {
      const daysAgo = calculateDaysBetween(log.date);
      items.push({
        id: `farmer-log-${log.id}`,
        group: 'history',
        dayLabel:
          daysAgo === 0
            ? 'Hôm nay'
            : daysAgo === 1
              ? 'Hôm qua'
              : `${daysAgo} ngày trước`,
        timeLabel: formatViDate(log.date),
        title: `Đã thực hiện: ${log.material}`,
        body: log.note || 'Đã lưu vào nhật ký canh tác điện tử.',
        meta:
          log.type === 'pesticide'
            ? `Thuốc BVTV · Cách ly PHI ${log.phiDays} ngày`
            : log.type === 'fertilizer'
              ? 'Bón phân'
              : 'Chăm sóc / Tưới tiêu',
        tone: log.warning ? 'rose' : 'slate',
        targetTab: 'logs',
        unreadDefault: false,
      });
    });

    return {
      role: 'farmer',
      headerTitle: 'Thông báo canh tác từng ngày',
      headerSubtitle: `${selectedCrop.name} · Ngày thứ ${cropAgeDays}`,
      popupTitle: 'Nhắc việc & Nhật ký canh tác hôm nay',
      popupSubtitle: `${getTodayVietnameseLabel()} · ${selectedCrop.name} (Ngày thứ ${cropAgeDays})`,
      upcomingGroupTitle: 'Hôm nay & Việc phải làm tiếp theo',
      historyGroupTitle: 'Nhật ký từng ngày (Đã làm gì)',
      selectedCrop,
      cropAgeDays,
      currentStage,
      nextStage,
      daysToNextStage,
      phiStatus,
      hasTodayLog,
      daysSinceLatestLog,
      items,
    };
  }

  // 2. ENTERPRISE ROLE
  if (role === 'enterprise') {
    const items = [];
    const pendingRecs = expertRecommendations.filter(
      (r) => r.status === 'Chờ doanh nghiệp xem'
    );
    const activeOffers = cooperationOffers.filter(
      (o) => o.status !== 'Đã hủy bởi doanh nghiệp'
    );
    const acceptedOffers = activeOffers.filter(
      (o) => o.status === 'Nông dân đã chấp nhận'
    );
    const pendingOffers = activeOffers.filter(
      (o) => o.status === 'Chờ nông dân phản hồi'
    );
    const qualifiedFarms = farmListings.filter((f) => f.complianceScore >= 80);

    pendingRecs.forEach((rec) => {
      items.push({
        id: `ent-rec-${rec.id}`,
        group: 'upcoming',
        dayLabel: 'Đề xuất Chuyên gia',
        timeLabel: formatViDate(rec.createdAt) || getTodayVietnameseLabel(),
        title: `${rec.farmName} (${rec.cropName} · ${rec.complianceScore}%)`,
        body: rec.technicalNote || 'Vùng trồng phù hợp với nhu cầu thu mua của doanh nghiệp.',
        meta: `Chuyên gia: ${rec.expertName}${rec.suggestedVolume ? ` · Sản lượng: ${rec.suggestedVolume}` : ''}`,
        tone: 'emerald',
        targetTab: 'recommendations',
        unreadDefault: true,
      });
    });

    if (acceptedOffers.length > 0) {
      items.push({
        id: `ent-accepted-${acceptedOffers.length}-${todayIso}`,
        group: 'upcoming',
        dayLabel: 'Hợp tác đã chốt',
        timeLabel: `${acceptedOffers.length} lô nông sản`,
        title: `${acceptedOffers[0].farmName} đã chấp nhận đề nghị thu mua`,
        body: `Lô ${acceptedOffers[0].batchCode} (${acceptedOffers[0].cropName}) sẵn sàng tiến hành kiểm định Mức 2 hoặc ký kết hợp đồng.`,
        meta: acceptedOffers[0].proposedPrice ? `Giá chốt: ${acceptedOffers[0].proposedPrice}` : '',
        tone: 'emerald',
        targetTab: 'offers',
        unreadDefault: true,
      });
    }

    if (pendingOffers.length > 0) {
      items.push({
        id: `ent-pending-${pendingOffers.length}-${todayIso}`,
        group: 'upcoming',
        dayLabel: 'Đang chờ phản hồi',
        timeLabel: `${pendingOffers.length} đề nghị`,
        title: `Có ${pendingOffers.length} đề nghị hợp tác đang chờ nông dân xác nhận`,
        body: `Gần nhất: ${pendingOffers[0].farmName} (${pendingOffers[0].cropName}).`,
        tone: 'amber',
        targetTab: 'offers',
        unreadDefault: true,
      });
    }

    level2Requests.slice(0, 3).forEach((req) => {
      items.push({
        id: `ent-l2-${req.id}`,
        group: 'upcoming',
        dayLabel: 'Kiểm định Mức 2',
        timeLabel: formatViDate(req.expectedDate) || req.status,
        title: `Lô ${req.batchCode} · ${req.partnerName}`,
        body: `Trạng thái hiện tại: ${req.status}.`,
        tone: req.status.includes('Đạt') ? 'emerald' : 'slate',
        targetTab: 'farms',
        unreadDefault: !req.status.includes('Đạt'),
      });
    });

    qualifiedFarms.slice(0, 4).forEach((farm) => {
      items.push({
        id: `ent-farm-${farm.id}`,
        group: 'history',
        dayLabel: `Sơ kiểm ${farm.complianceScore}%`,
        timeLabel: farm.region,
        title: `${farm.farmName} — ${farm.cropName}`,
        body: `Sản lượng ước tính: ${farm.estimatedYield || 'Đang cập nhật'} · Mức 2: ${farm.level2Status}`,
        tone: 'slate',
        targetTab: 'farms',
        unreadDefault: false,
      });
    });

    return {
      role: 'enterprise',
      headerTitle: 'Thông báo thu mua & Vùng trồng',
      headerSubtitle: currentUser.organization || currentUser.fullName,
      popupTitle: 'Tổng hợp thu mua & Vùng trồng hôm nay',
      popupSubtitle: `${getTodayVietnameseLabel()} · ${currentUser.organization || currentUser.fullName}`,
      upcomingGroupTitle: 'Hôm nay & Cần xử lý',
      historyGroupTitle: 'Vùng trồng đạt chuẩn (Sơ kiểm ≥ 80%)',
      stats: {
        pendingRecsCount: pendingRecs.length,
        acceptedOffersCount: acceptedOffers.length,
        qualifiedFarmsCount: qualifiedFarms.length,
      },
      items,
    };
  }

  // 3. EXPERT ROLE
  const openTickets = tickets.filter((t) => t.status !== 'Đã trả lời');
  const closedTickets = tickets.filter((t) => t.status === 'Đã trả lời');
  const pendingSafetyLogs = aiSafetyLogs.filter((l) =>
    String(l.status || '').includes('Chờ rà soát')
  );
  const matchDemands = demands.filter((d) => d.needsExpertMatch);
  const items = [];

  openTickets.forEach((t) => {
    items.push({
      id: `exp-ticket-${t.id}`,
      group: 'upcoming',
      dayLabel: `SLA còn ${t.slaHoursLeft || 24}h`,
      timeLabel: formatViDate(t.createdAt) || 'Hôm nay',
      title: `${t.id} · ${t.farmer} (${t.crop})`,
      body: t.question,
      meta: t.aiConfidence || 'Chuyển tiếp từ Trợ lý AI',
      tone: 'amber',
      targetTab: 'expert',
      unreadDefault: true,
    });
  });

  pendingSafetyLogs.forEach((log) => {
    items.push({
      id: `exp-safety-${log.id}`,
      group: 'upcoming',
      dayLabel: `Cảnh báo AI · ${log.riskLevel}`,
      timeLabel: log.timestamp || getTodayVietnameseLabel(),
      title: `Rà soát câu hỏi về ${log.crop}`,
      body: log.question,
      meta: `Nguồn: ${log.source}`,
      tone: 'rose',
      targetTab: 'expert',
      unreadDefault: true,
    });
  });

  appointments.slice(0, 3).forEach((appt) => {
    items.push({
      id: `exp-appt-${appt.id}`,
      group: 'upcoming',
      dayLabel: `Lịch tư vấn · ${appt.status}`,
      timeLabel: `${formatViDate(appt.date)} (${appt.timeSlot})`,
      title: `${appt.queueNumber} · ${appt.farmer}`,
      body: `${appt.category}: ${appt.note}`,
      tone: appt.status === 'Đã xác nhận' ? 'emerald' : 'amber',
      targetTab: 'expert',
      unreadDefault: appt.status !== 'Đã xác nhận',
    });
  });

  if (matchDemands.length > 0) {
    items.push({
      id: `exp-demands-${matchDemands.length}-${todayIso}`,
      group: 'upcoming',
      dayLabel: 'Ghép nối B2B',
      timeLabel: `${matchDemands.length} nhu cầu cần thẩm định`,
      title: `${matchDemands[0].company} cần nguồn ${matchDemands[0].crop}`,
      body: 'Đề xuất vùng trồng đạt chuẩn Mức 1 ≥ 80% để kết nối doanh nghiệp thu mua.',
      tone: 'emerald',
      targetTab: 'expert',
      unreadDefault: true,
    });
  }

  closedTickets.slice(0, 4).forEach((t) => {
    items.push({
      id: `exp-done-${t.id}`,
      group: 'history',
      dayLabel: 'Đã trả lời',
      timeLabel: formatViDate(t.createdAt),
      title: `${t.id} · ${t.farmer}`,
      body: t.reply || t.question,
      tone: 'slate',
      targetTab: 'expert',
      unreadDefault: false,
    });
  });

  return {
    role: 'expert',
    headerTitle: 'Thông báo Chuyên gia & Điều phối',
    headerSubtitle: `${currentUser.fullName}${currentUser.specialty ? ` · ${currentUser.specialty}` : ''}`,
    popupTitle: 'Hàng đợi Chuyên gia & Điều phối hôm nay',
    popupSubtitle: `${getTodayVietnameseLabel()} · ${currentUser.fullName}`,
    upcomingGroupTitle: 'Hôm nay & Cần xử lý SLA',
    historyGroupTitle: 'Đã phản hồi gần đây',
    stats: {
      openTicketsCount: openTickets.length,
      pendingSafetyCount: pendingSafetyLogs.length,
      appointmentsCount: appointments.length,
    },
    items,
  };
}

export function DailyDiaryPopup({
  isOpen,
  onClose,
  currentUser = null,
  farmProfile,
  logs = [],
  cooperationOffers = [],
  expertRecommendations = [],
  farmListings = [],
  level2Requests = [],
  tickets = [],
  appointments = [],
  aiSafetyLogs = [],
  demands = [],
  onGoToDiary,
  onGoToRoadmap,
  onGoToPortal,
  onOpenSlideFeed,
}) {
  const clock = useRealtimeClock(Boolean(isOpen && currentUser));

  useEffect(() => {
    if (!isOpen || !currentUser) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, currentUser, onClose]);

  if (!currentUser) return null;

  const summary = buildDailyNotifications({
    currentUser,
    farmProfile,
    logs,
    cooperationOffers,
    expertRecommendations,
    farmListings,
    level2Requests,
    tickets,
    appointments,
    aiSafetyLogs,
    demands,
  });

  const upcomingPreview = summary.items.filter((i) => i.group === 'upcoming').slice(0, 2);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="daily-diary-popup-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-emerald-200 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 bg-[#1B873F] px-5 py-4 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">
                  {summary.role === 'enterprise' ? (
                    <Building2 className="h-5 w-5" />
                  ) : summary.role === 'expert' ? (
                    <UserCheck className="h-5 w-5" />
                  ) : (
                    <Calendar className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <h2 id="daily-diary-popup-title" className="text-base font-bold">
                    {summary.popupTitle}
                  </h2>
                  <p className="text-xs text-emerald-50/90">
                    {clock.dateLabel} · <span className="font-mono font-bold text-white">{clock.timeLabel}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng thông báo"
                className="rounded-lg p-1.5 text-white/90 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body by role */}
            {summary.role === 'farmer' ? (
              <div className="p-5 space-y-3.5">
                {/* Real-time clock & countdown strip */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl border border-emerald-200 bg-white px-3 py-2">
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Thời gian thực · Ngày thứ {summary.cropAgeDays}
                    </div>
                    <div className="font-mono text-sm font-extrabold text-[#1B873F] tabular-nums">
                      {clock.timeLabel} · {clock.dateLabel.split(', ')[1]}
                    </div>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2">
                    <div className="text-[10px] font-bold uppercase text-amber-800">
                      {summary.nextStage
                        ? `Đếm ngược sang ${summary.nextStage.stage.split(':')[0]}`
                        : 'Đếm ngược hết ngày hôm nay'}
                    </div>
                    <div className="font-mono text-sm font-extrabold text-amber-900 tabular-nums">
                      {summary.nextStage
                        ? getStageCountdown(clock.now, farmProfile?.plantingDate, summary.nextStage.dayStart)?.label ||
                          `${summary.daysToNextStage} ngày`
                        : clock.remainingTodayLabel}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-[#EFF7F0] p-3.5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B873F]">
                      <Sprout className="h-4 w-4" />
                      Giai đoạn hiện tại
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 border border-emerald-200">
                      Ngày {summary.currentStage.dayStart}–{summary.currentStage.dayEnd}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#132A1C]">
                    {summary.currentStage.stage}
                  </div>
                  <div className="text-xs text-[#2D4739]">
                    <strong>Phương pháp:</strong>{' '}
                    {summary.currentStage.method || summary.currentStage.tech}
                  </div>
                  <div className="text-xs text-[#132A1C] pt-0.5">
                    <strong>Cần làm tiếp theo:</strong> {summary.currentStage.action}
                  </div>
                </div>

                <MiniFarmingCalendar
                  plantingDate={farmProfile?.plantingDate}
                  logs={logs}
                  compact
                />

                <div
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                    summary.hasTodayLog
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  {summary.hasTodayLog ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <div className="font-bold">
                      {summary.hasTodayLog
                        ? 'Hôm nay đã có bản ghi nhật ký canh tác.'
                        : 'Nhắc ghi nhật ký hôm nay để giữ điểm VietGAP ≥ 80%'}
                    </div>
                    <div>
                      {summary.daysSinceLatestLog !== null
                        ? `Bản ghi gần nhất cách đây ${summary.daysSinceLatestLog} ngày · Cách ly PHI: ${
                            summary.phiStatus.phiValid ? 'Đạt chuẩn' : 'Chưa đủ ngày'
                          }.`
                        : 'Bắt đầu ghi nhật ký phân bón, tưới tiêu hoặc thuốc BVTV để hệ thống tự động theo dõi PHI.'}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClose?.();
                      onOpenSlideFeed?.();
                    }}
                    className="text-xs font-semibold text-[#1B873F] hover:underline"
                  >
                    Xem bảng tin từng ngày →
                  </button>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        onGoToRoadmap?.();
                      }}
                      className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Xem lộ trình
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        onGoToDiary?.();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B873F] px-4 py-2 text-xs font-bold text-white hover:bg-[#156B32]"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Ghi nhật ký ngay
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  {summary.role === 'enterprise' ? (
                    <>
                      <div className="rounded-xl border border-emerald-200 bg-[#EFF7F0] p-2.5">
                        <div className="font-mono text-lg font-extrabold text-[#1B873F]">
                          {summary.stats.pendingRecsCount}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-700">
                          Đề xuất mới
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                        <div className="font-mono text-lg font-extrabold text-slate-900">
                          {summary.stats.acceptedOffersCount}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-700">
                          Lô đã chốt
                        </div>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                        <div className="font-mono text-lg font-extrabold text-slate-900">
                          {summary.stats.qualifiedFarmsCount}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-700">
                          Vùng đạt ≥80%
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5">
                        <div className="font-mono text-lg font-extrabold text-amber-800">
                          {summary.stats.openTicketsCount}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-700">
                          Ticket SLA 24h
                        </div>
                      </div>
                      <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5">
                        <div className="font-mono text-lg font-extrabold text-rose-700">
                          {summary.stats.pendingSafetyCount}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-700">
                          Cảnh báo AI
                        </div>
                      </div>
                      <div className="rounded-xl border border-emerald-200 bg-[#EFF7F0] p-2.5">
                        <div className="font-mono text-lg font-extrabold text-[#1B873F]">
                          {summary.stats.appointmentsCount}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-700">
                          Lịch hẹn video
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="space-y-2">
                  {upcomingPreview.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#1B873F]">{item.dayLabel}</span>
                        <span className="text-[11px] text-slate-500">{item.timeLabel}</span>
                      </div>
                      <div className="font-bold text-[#132A1C]">{item.title}</div>
                      <p className="text-slate-600 leading-relaxed">{item.body}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClose?.();
                      onOpenSlideFeed?.();
                    }}
                    className="text-xs font-semibold text-[#1B873F] hover:underline"
                  >
                    Mở bảng thông báo đầy đủ →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose?.();
                      onGoToPortal?.(summary.role);
                    }}
                    className="rounded-xl bg-[#1B873F] px-4 py-2 text-xs font-bold text-white hover:bg-[#156B32]"
                  >
                    {summary.role === 'enterprise'
                      ? 'Vào không gian Doanh nghiệp'
                      : 'Mở bảng điều phối Chuyên gia'}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function NotificationSlideDrawer({
  isOpen,
  onClose,
  currentUser = null,
  farmProfile,
  logs = [],
  cooperationOffers = [],
  expertRecommendations = [],
  farmListings = [],
  level2Requests = [],
  tickets = [],
  appointments = [],
  aiSafetyLogs = [],
  demands = [],
  readIds = [],
  onMarkRead,
  onMarkAllRead,
  onNavigateTarget,
}) {
  const [filter, setFilter] = useState('all'); // all | unread
  const [showMiniCal, setShowMiniCal] = useState(true);
  const clock = useRealtimeClock(Boolean(isOpen && currentUser));

  useEffect(() => {
    if (!isOpen || !currentUser) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, currentUser, onClose]);

  if (!currentUser) return null;

  const summary = buildDailyNotifications({
    currentUser,
    farmProfile,
    logs,
    cooperationOffers,
    expertRecommendations,
    farmListings,
    level2Requests,
    tickets,
    appointments,
    aiSafetyLogs,
    demands,
  });

  const userReadKey = (id) => `${currentUser.id}:${id}`;
  const enriched = summary.items.map((item) => ({
    ...item,
    isRead: !item.unreadDefault || readIds.includes(userReadKey(item.id)),
  }));
  const visibleItems =
    filter === 'unread' ? enriched.filter((i) => !i.isRead) : enriched;
  const upcomingItems = visibleItems.filter((i) => i.group === 'upcoming');
  const historyItems = visibleItems.filter((i) => i.group === 'history');

  const toneIcon = (tone, targetTab) => {
    if (tone === 'rose') return <AlertTriangle className="h-4 w-4 text-rose-600" />;
    if (tone === 'amber') return <BookOpen className="h-4 w-4 text-amber-600" />;
    if (targetTab === 'offers' || targetTab === 'market') {
      return <Handshake className="h-4 w-4 text-[#1B873F]" />;
    }
    if (targetTab === 'farms') {
      return <FlaskConical className="h-4 w-4 text-[#1B873F]" />;
    }
    if (tone === 'emerald') return <Sprout className="h-4 w-4 text-[#1B873F]" />;
    return <Clock className="h-4 w-4 text-slate-500" />;
  };

  const toneBg = (tone) => {
    if (tone === 'rose') return 'bg-rose-100';
    if (tone === 'amber') return 'bg-amber-100';
    if (tone === 'emerald') return 'bg-emerald-100';
    return 'bg-slate-100';
  };

  const renderCard = (item) => (
    <button
      key={item.id}
      type="button"
      onClick={() => {
        onMarkRead?.(userReadKey(item.id));
        onClose?.();
        onNavigateTarget?.(item.targetTab);
      }}
      className={`w-full text-left flex items-start gap-3 rounded-xl p-3 transition border ${
        item.isRead
          ? 'border-transparent bg-white hover:bg-slate-50'
          : 'border-emerald-200/80 bg-[#EFF7F0]/70 hover:bg-[#EFF7F0]'
      }`}
    >
      <div
        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${toneBg(item.tone)}`}
      >
        {toneIcon(item.tone, item.targetTab)}
      </div>
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[#1B873F]">
            {item.dayLabel}
          </span>
          <span className="text-[10px] text-slate-500 shrink-0">
            {item.timeLabel}
          </span>
        </div>
        <div className="text-xs font-bold text-[#132A1C] leading-snug">
          {item.title}
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">{item.body}</p>
        {item.meta && (
          <p className="text-[11px] font-medium text-teal-700 pt-0.5">
            {item.meta}
          </p>
        )}
      </div>
      <div className="flex flex-col items-center gap-2 shrink-0 pt-1">
        {!item.isRead && (
          <span className="h-2.5 w-2.5 rounded-full bg-[#1B873F]" title="Chưa đọc" />
        )}
        <ChevronRight className="h-4 w-4 text-slate-400" />
      </div>
    </button>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label={summary.headerTitle}
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-slate-200"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-[#1B873F] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <Bell className="h-5 w-5" />
                <div>
                  <h2 className="text-sm font-bold">{summary.headerTitle}</h2>
                  <p className="text-[11px] text-emerald-50/90">
                    {summary.headerSubtitle} · {clock.dateLabel} ·{' '}
                    <span className="font-mono font-bold text-white tabular-nums">
                      {clock.timeLabel}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng bảng thông báo"
                className="rounded-lg p-1.5 text-white/90 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Filter bar (Facebook-style) */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    filter === 'all'
                      ? 'bg-[#EFF7F0] text-[#1B873F]'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Tất cả
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('unread')}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    filter === 'unread'
                      ? 'bg-[#EFF7F0] text-[#1B873F]'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Chưa đọc
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  onMarkAllRead?.(summary.items.map((i) => userReadKey(i.id)))
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B873F] hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Đánh dấu đã đọc
              </button>
            </div>

            {/* Feed list */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {summary.role === 'farmer' && (
                <div className="rounded-xl border border-emerald-200 bg-[#EFF7F0]/75 p-3 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#1B873F] px-2 py-0.5 text-[10px] font-extrabold text-white">
                          Ngày thứ {summary.cropAgeDays}
                        </span>
                        <span className="text-[11px] font-bold text-[#132A1C]">
                          {summary.currentStage.stage.split(':')[0]}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-[#132A1C]">
                        {summary.currentStage.stage.split(': ')[1] || summary.currentStage.stage}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMiniCal((v) => !v)}
                      className="shrink-0 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#1B873F] hover:bg-emerald-50"
                    >
                      {showMiniCal ? 'Ẩn lịch' : 'Hiện lịch'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5">
                      <div className="text-[10px] font-semibold text-slate-500">
                        Thời gian thực
                      </div>
                      <div className="font-mono font-extrabold text-[#1B873F] tabular-nums">
                        {clock.timeLabel} · {clock.dateLabel.split(', ')[1]}
                      </div>
                    </div>
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5">
                      <div className="text-[10px] font-semibold text-amber-800">
                        {summary.nextStage
                          ? `Sang ${summary.nextStage.stage.split(':')[0]}`
                          : 'Hết ngày hôm nay'}
                      </div>
                      <div className="font-mono font-extrabold text-amber-900 tabular-nums">
                        {summary.nextStage
                          ? getStageCountdown(
                              clock.now,
                              farmProfile?.plantingDate,
                              summary.nextStage.dayStart
                            )?.label || `${summary.daysToNextStage} ngày`
                          : clock.remainingTodayLabel}
                      </div>
                    </div>
                  </div>

                  {showMiniCal && (
                    <MiniFarmingCalendar
                      plantingDate={farmProfile?.plantingDate}
                      logs={logs}
                      compact
                    />
                  )}
                </div>
              )}

              {visibleItems.length === 0 ? (
                <div className="py-12 text-center space-y-2 text-slate-500">
                  <ShieldCheck className="mx-auto h-8 w-8 text-emerald-500" />
                  <p className="text-sm font-semibold text-slate-700">
                    Bạn đã xem hết thông báo chưa đọc
                  </p>
                </div>
              ) : (
                <>
                  {upcomingItems.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="px-2 text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                        {summary.upcomingGroupTitle}
                      </div>
                      <div className="space-y-1.5">{upcomingItems.map(renderCard)}</div>
                    </div>
                  )}

                  {historyItems.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="px-2 text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                        {summary.historyGroupTitle}
                      </div>
                      <div className="space-y-1.5">{historyItems.map(renderCard)}</div>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
