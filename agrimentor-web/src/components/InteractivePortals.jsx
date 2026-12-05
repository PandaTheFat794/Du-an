import React from 'react';
import {
  Bot,
  Building2,
  Shield,
  RotateCcw,
  LogOut,
  Lock,
  ArrowRightLeft,
} from 'lucide-react';
import FarmerPortal from './portals/FarmerPortal';
import EnterprisePortal from './portals/EnterprisePortal';
import ExpertAdminPortal from './portals/ExpertAdminPortal';
import { ROLE_LABELS, canAccessPortal } from '../utils/demoStore';

const ROLE_ICON = {
  farmer: Bot,
  enterprise: Building2,
  expert: Shield,
};

export default function InteractivePortals({
  activePortal,
  currentUser,
  apiOnline,
  onChangePortal,
  onLogout,
  onSwitchAccount,
  onResetDemo,
  onOpenTrace,
  farmProfile,
  setFarmProfile,
  savedFarmProfiles,
  onSaveNewFarmProfile,
  logs,
  onAddLog,
  onUpdateLog,
  onDeleteLog,
  checkedIds,
  setCheckedIds,
  tickets,
  onEscalateToExpert,
  onReplyTicket,
  onRateTicket,
  appointments,
  onCreateAppointment,
  onConfirmAppointment,
  level2Requests,
  onCreateLevel2Request,
  onUpdateLevel2Status,
  aiSafetyLogs,
  onUpdateAiSafetyLog,
  onVerifyAdminPasscode,
  onLogAiSafety,
  onAskAi,
  onOpenPricing,
  onOpenChatbot,
  initialSubTab,
  tabSwitchSeq,
  onOpenNotifications,
  chatMessages,
  setChatMessages,
  batches,
  onPublishBatch,
  demands,
  onAddDemand,
  onUpdateDemand,
  farmListings,
  sentOffers,
  cooperationOffers,
  onSendOffer,
  onCancelOffer,
  onRespondOffer,
  expertRecommendations = [],
  onCreateRecommendation,
  onUpdateRecommendationStatus,
  adminUsers,
  onLoadAdminUsers,
  knowledgeDocs,
  onAddKnowledgeDoc,
}) {
  const hasAccess = canAccessPortal(currentUser, activePortal);
  const RoleIcon = ROLE_ICON[currentUser?.role] || Shield;

  // Hard RBAC check: block cross-role access
  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-[#FCFEFC] py-14 px-4">
        <div className="mx-auto max-w-lg rounded-3xl border border-rose-200 bg-white p-7 text-center shadow-soft space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">
            Không có quyền truy cập khu vực {ROLE_LABELS[activePortal] || 'này'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Bạn đang đăng nhập bằng tài khoản{' '}
            <strong>{currentUser?.fullName}</strong> (vai trò:{' '}
            <strong>{ROLE_LABELS[currentUser?.role]}</strong>). Hệ thống tách
            riêng 3 tài khoản Nông dân, Doanh nghiệp và Chuyên gia nên không cho
            phép truy cập chéo vai trò.
          </p>
          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => onChangePortal(currentUser.role)}
              className="rounded-lg bg-[#1B873F] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#156B32]"
            >
              Về {ROLE_LABELS[currentUser.role]}
            </button>
            <button
              type="button"
              onClick={() => onSwitchAccount(activePortal)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              <span>Đăng xuất để đổi tài khoản</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingTickets = tickets.filter((t) => t.status !== 'Đã trả lời').length;
  const pendingL2 = level2Requests.filter((r) => r.status !== 'Đạt chuẩn MRL').length;

  return (
    <div className="min-h-screen bg-[#FCFEFC] py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Authenticated Session Header (No free cross-portal switching) */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--hairline)] bg-white p-4 shadow-soft">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#1B873F] text-white">
              <RoleIcon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold text-slate-900">
                  {ROLE_LABELS[activePortal]}
                </h1>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                  {currentUser.fullName}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {currentUser.organization || currentUser.identifier}
                {currentUser.specialty ? ` · Chuyên môn: ${currentUser.specialty}` : ''}
                {activePortal === 'expert'
                  ? ` · ${pendingTickets} ticket chờ · ${pendingL2} tờ khai Mức 2`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onResetDemo}
              title="Khôi phục dữ liệu mẫu ban đầu"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo</span>
            </button>
            <button
              type="button"
              onClick={() => onLogout()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>

        {activePortal === 'farmer' && (
          <FarmerPortal
            currentUser={currentUser}
            apiOnline={apiOnline}
            farmProfile={farmProfile}
            setFarmProfile={setFarmProfile}
            savedFarmProfiles={savedFarmProfiles}
            onSaveNewFarmProfile={onSaveNewFarmProfile}
            logs={logs}
            onAddLog={onAddLog}
            onUpdateLog={onUpdateLog}
            onDeleteLog={onDeleteLog}
            checkedIds={checkedIds}
            setCheckedIds={setCheckedIds}
            tickets={tickets}
            onEscalateToExpert={onEscalateToExpert}
            onRateTicket={onRateTicket}
            appointments={appointments}
            onCreateAppointment={onCreateAppointment}
            level2Requests={level2Requests}
            onCreateLevel2Request={onCreateLevel2Request}
            batches={batches}
            onPublishBatch={onPublishBatch}
            onLogAiSafety={onLogAiSafety}
            onAskAi={onAskAi}
            onOpenPricing={onOpenPricing}
            onOpenChatbot={onOpenChatbot}
            initialSubTab={initialSubTab}
            tabSwitchSeq={tabSwitchSeq}
            onOpenNotifications={onOpenNotifications}
            chatMessages={chatMessages}
            setChatMessages={setChatMessages}
            cooperationOffers={cooperationOffers}
            demands={demands}
            expertRecommendations={expertRecommendations}
            onRespondOffer={onRespondOffer}
            onOpenTrace={onOpenTrace}
          />
        )}

        {activePortal === 'enterprise' && (
          <EnterprisePortal
            currentUser={currentUser}
            onOpenPricing={onOpenPricing}
            demands={demands}
            onAddDemand={onAddDemand}
            onUpdateDemand={onUpdateDemand}
            farmListings={farmListings}
            sentOffers={sentOffers}
            cooperationOffers={cooperationOffers}
            onSendOffer={onSendOffer}
            onCancelOffer={onCancelOffer}
            expertRecommendations={expertRecommendations}
            onUpdateRecommendationStatus={onUpdateRecommendationStatus}
            level2Requests={level2Requests}
            onCreateLevel2Request={onCreateLevel2Request}
            onOpenTrace={onOpenTrace}
          />
        )}

        {activePortal === 'expert' && (
          <ExpertAdminPortal
            currentUser={currentUser}
            logs={logs}
            tickets={tickets}
            onReplyTicket={onReplyTicket}
            appointments={appointments}
            onConfirmAppointment={onConfirmAppointment}
            level2Requests={level2Requests}
            onUpdateLevel2Status={onUpdateLevel2Status}
            aiSafetyLogs={aiSafetyLogs}
            onUpdateAiSafetyLog={onUpdateAiSafetyLog}
            onVerifyAdminPasscode={onVerifyAdminPasscode}
            batches={batches}
            farmListings={farmListings}
            demands={demands}
            expertRecommendations={expertRecommendations}
            onCreateRecommendation={onCreateRecommendation}
            adminUsers={adminUsers}
            onLoadAdminUsers={onLoadAdminUsers}
            knowledgeDocs={knowledgeDocs}
            onAddKnowledgeDoc={onAddKnowledgeDoc}
          />
        )}
      </div>
    </div>
  );
}
