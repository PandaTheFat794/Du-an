import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';
import Navbar from './components/Navbar';
import LandingSections from './components/LandingSections';
import InteractivePortals from './components/InteractivePortals';
import PublicTracePage from './components/PublicTracePage';
import AuthView from './components/AuthView';
import FloatingChatbot from './components/FloatingChatbot';
import {
  DailyDiaryPopup,
  NotificationSlideDrawer,
  buildDailyNotifications,
} from './components/FarmerNotificationCenter';
import {
  INITIAL_ACCOUNTS,
  INITIAL_FARM_PROFILE,
  INITIAL_FARMING_LOGS,
  SAMPLE_BATCHES,
  INITIAL_FARM_LISTINGS,
  ENTERPRISE_DEMANDS,
  INITIAL_TICKETS,
  INITIAL_APPOINTMENTS,
  INITIAL_LEVEL2_REQUESTS,
  INITIAL_AI_SAFETY_LOGS,
  INITIAL_COOPERATION_OFFERS,
  INITIAL_EXPERT_RECOMMENDATIONS,
} from './data/mockData';
import {
  loadState,
  saveState,
  resetDemoStore,
  getOffsetIsoDate,
  registerAccount,
  authenticateAccount,
} from './utils/demoStore';
import { apiRequest, getAuthToken, setAuthToken } from './utils/apiClient';
import { getPlanById } from './data/mockData';
import { scrollToAnchorWhenReady } from './utils/scrollToAnchor';

const PORTAL_VIEWS = ['farmer', 'enterprise', 'expert'];

function parseTraceBatchFromHash() {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#\/trace\/([^/?]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export default function App() {
  const [traceBatchCode, setTraceBatchCode] = useState(parseTraceBatchFromHash);
  const [activeView, setActiveView] = useState(() =>
    parseTraceBatchFromHash() ? 'trace' : 'landing'
  ); // landing | auth | farmer | enterprise | expert | trace
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);
  const [farmerTargetTab, setFarmerTargetTab] = useState('ai');
  const [farmerTabSeq, setFarmerTabSeq] = useState(0);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState(() =>
    loadState('readNotificationIds', [])
  );
  const [showDailyPopup, setShowDailyPopup] = useState(false);

  const [apiOnline, setApiOnline] = useState(false);
  const [aiApiOnline, setAiApiOnline] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState('');

  // Auth state
  const [accounts, setAccounts] = useState(() =>
    loadState('accounts', INITIAL_ACCOUNTS)
  );
  const [currentUser, setCurrentUser] = useState(() =>
    loadState('currentUser', null)
  );
  const [authIntent, setAuthIntent] = useState({
    mode: 'login',
    role: 'farmer',
  });

  // Persistent shared domain state (synced from SQLite API when online, localStorage fallback)
  const [farmProfile, setFarmProfile] = useState(() =>
    loadState('farmProfile', INITIAL_FARM_PROFILE)
  );
  const [savedFarmProfiles, setSavedFarmProfiles] = useState(() =>
    loadState('savedFarmProfiles', [INITIAL_FARM_PROFILE])
  );
  const [logs, setLogs] = useState(() =>
    loadState('logs', INITIAL_FARMING_LOGS)
  );
  const [checkedIds, setCheckedIds] = useState(() =>
    loadState('checkedIds', ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'])
  );
  const [batches, setBatches] = useState(() =>
    loadState('batches', SAMPLE_BATCHES)
  );
  const [farmListings, setFarmListings] = useState(() =>
    loadState('farmListings', INITIAL_FARM_LISTINGS)
  );
  const [demands, setDemands] = useState(() =>
    loadState('demands', ENTERPRISE_DEMANDS)
  );
  const [sentOffers, setSentOffers] = useState(() =>
    loadState('sentOffers', ['farm-FL-01'])
  );
  const [cooperationOffers, setCooperationOffers] = useState(() =>
    loadState('cooperationOffers', INITIAL_COOPERATION_OFFERS)
  );
  const [expertRecommendations, setExpertRecommendations] = useState(() =>
    loadState('expertRecommendations', INITIAL_EXPERT_RECOMMENDATIONS)
  );
  const [adminUsers, setAdminUsers] = useState([]);
  const [knowledgeDocs, setKnowledgeDocs] = useState(() =>
    loadState('knowledgeDocs', [])
  );
  const [chatMessages, setChatMessages] = useState(() =>
    loadState('chatMessages', [])
  );
  const [tickets, setTickets] = useState(() =>
    loadState('tickets', INITIAL_TICKETS)
  );
  const [appointments, setAppointments] = useState(() =>
    loadState('appointments', INITIAL_APPOINTMENTS)
  );
  const [level2Requests, setLevel2Requests] = useState(() =>
    loadState('level2Requests', INITIAL_LEVEL2_REQUESTS)
  );
  const [aiSafetyLogs, setAiSafetyLogs] = useState(() =>
    loadState('aiSafetyLogs', INITIAL_AI_SAFETY_LOGS)
  );

  const hydratedRef = useRef(false);

  const applyBootstrapPayload = (data) => {
    if (!data) return;
    if (data.farmProfile) setFarmProfile(data.farmProfile);
    if (Array.isArray(data.savedFarmProfiles) && data.savedFarmProfiles.length > 0) {
      setSavedFarmProfiles(data.savedFarmProfiles);
    }
    if (Array.isArray(data.checkedIds)) setCheckedIds(data.checkedIds);
    if (Array.isArray(data.logs)) setLogs(data.logs);
    if (Array.isArray(data.batches)) setBatches(data.batches);
    if (Array.isArray(data.farmListings)) setFarmListings(data.farmListings);
    if (Array.isArray(data.demands)) setDemands(data.demands);
    if (Array.isArray(data.tickets)) setTickets(data.tickets);
    if (Array.isArray(data.appointments)) setAppointments(data.appointments);
    if (Array.isArray(data.level2Requests)) setLevel2Requests(data.level2Requests);
    if (Array.isArray(data.aiSafetyLogs)) setAiSafetyLogs(data.aiSafetyLogs);
    if (Array.isArray(data.cooperationOffers)) setCooperationOffers(data.cooperationOffers);
    if (Array.isArray(data.sentOffers)) setSentOffers(data.sentOffers);
    if (Array.isArray(data.expertRecommendations)) {
      setExpertRecommendations(data.expertRecommendations);
    }
    if (Array.isArray(data.knowledgeDocs)) setKnowledgeDocs(data.knowledgeDocs);
  };

  // Load initial snapshot from Backend API + SQLite
  useEffect(() => {
    let cancelled = false;
    async function initFromBackend() {
      try {
        const snapshot = await apiRequest('/api/bootstrap');
        if (cancelled) return;
        applyBootstrapPayload(snapshot);
        setApiOnline(true);
        setAiApiOnline(true);

        const token = getAuthToken();
        if (token) {
          try {
            const meRes = await apiRequest('/api/auth/me', { token });
            if (!cancelled && meRes.user) {
              setCurrentUser(meRes.user);
            }
          } catch {
            setAuthToken('');
            if (!cancelled) setCurrentUser(null);
          }
        }
      } catch {
        if (!cancelled) setApiOnline(false);
        try {
          const health = await apiRequest('/api/health', { timeoutMs: 5000 });
          if (!cancelled && health?.ok) {
            setAiApiOnline(true);
          }
        } catch {
          if (!cancelled) setAiApiOnline(false);
        }
      } finally {
        hydratedRef.current = true;
      }
    }
    initFromBackend();
    return () => {
      cancelled = true;
    };
  }, []);

  // LocalStorage fallback sync
  useEffect(() => saveState('accounts', accounts), [accounts]);
  useEffect(() => saveState('currentUser', currentUser), [currentUser]);
  useEffect(() => saveState('farmProfile', farmProfile), [farmProfile]);
  useEffect(() => saveState('savedFarmProfiles', savedFarmProfiles), [savedFarmProfiles]);
  useEffect(() => saveState('logs', logs), [logs]);
  useEffect(() => saveState('checkedIds', checkedIds), [checkedIds]);
  useEffect(() => saveState('batches', batches), [batches]);
  useEffect(() => saveState('farmListings', farmListings), [farmListings]);
  useEffect(() => saveState('demands', demands), [demands]);
  useEffect(() => saveState('sentOffers', sentOffers), [sentOffers]);
  useEffect(() => saveState('cooperationOffers', cooperationOffers), [cooperationOffers]);
  useEffect(
    () => saveState('expertRecommendations', expertRecommendations),
    [expertRecommendations]
  );
  useEffect(() => saveState('knowledgeDocs', knowledgeDocs), [knowledgeDocs]);
  useEffect(() => saveState('chatMessages', chatMessages), [chatMessages]);
  useEffect(() => saveState('tickets', tickets), [tickets]);
  useEffect(() => saveState('appointments', appointments), [appointments]);
  useEffect(() => saveState('level2Requests', level2Requests), [level2Requests]);
  useEffect(() => saveState('aiSafetyLogs', aiSafetyLogs), [aiSafetyLogs]);
  useEffect(() => saveState('readNotificationIds', readNotificationIds), [readNotificationIds]);

  useEffect(() => {
    if (!currentUser?.id) {
      setShowDailyPopup(false);
      setIsNotificationOpen(false);
      return;
    }
    const seenKey = `agrimentor_daily_popup_seen_${currentUser.id}`;
    try {
      const alreadySeen = window.sessionStorage.getItem(seenKey) === '1';
      if (alreadySeen) {
        setShowDailyPopup(false);
      } else {
        window.sessionStorage.setItem(seenKey, '1');
        setShowDailyPopup(true);
      }
    } catch {
      setShowDailyPopup(true);
    }
  }, [currentUser?.id]);

  // Listen to hash changes (#/trace/:batchCode)
  useEffect(() => {
    const onHashChange = () => {
      const code = parseTraceBatchFromHash();
      if (code) {
        setTraceBatchCode(code);
        setActiveView('trace');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const clearTraceHash = () => {
    if (window.location.hash.startsWith('#/trace/')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setTraceBatchCode(null);
  };

  const navigateToView = (view) => {
    if (view !== 'trace') {
      clearTraceHash();
    }
    if (PORTAL_VIEWS.includes(view) && !currentUser) {
      setAuthIntent({ mode: 'login', role: view });
      setActiveView('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveView(view);
    if (view !== 'landing') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openAuthView = (mode = 'login', role = 'farmer') => {
    clearTraceHash();
    setAuthIntent({ mode, role });
    setActiveView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTracePage = (code) => {
    window.location.hash = `#/trace/${encodeURIComponent(code)}`;
    setTraceBatchCode(code);
    setActiveView('trace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const syncFarmerProfileFromUser = (user) => {
    if (user.role !== 'farmer') return;
    setFarmProfile((prev) => ({
      ...prev,
      farmName: user.organization
        ? `${user.fullName} — ${user.organization}`
        : user.fullName,
      region: user.region || prev.region,
    }));
  };

  const handleUpdateFarmProfile = (updater) => {
    setFarmProfile((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (apiOnline && hydratedRef.current && currentUser?.role === 'farmer') {
        apiRequest('/api/farm/profile', {
          method: 'PUT',
          body: { farmProfile: next, checkedIds },
        }).catch(() => {});
      }
      return next;
    });
  };

  const handleSaveNewFarmProfile = async (profileInput, cropName) => {
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/farm/profiles', {
          method: 'POST',
          body: { farmProfile: profileInput, cropName },
        });
        if (res.profile) {
          setSavedFarmProfiles((prev) => [res.profile, ...prev]);
          setFarmProfile(res.profile);
        }
        if (res.listing) {
          setFarmListings((prev) => [res.listing, ...prev]);
        }
        return { ok: true, profile: res.profile };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }
    const localId = `PLOT-${Date.now().toString().slice(-6)}`;
    const localProfile = { ...profileInput, id: localId };
    const localListing = {
      id: `FL-${Date.now().toString().slice(-6)}`,
      batchCode: `AM-${(profileInput.cropId || 'CROP').toUpperCase().slice(0, 4)}-2026`,
      farmName: localProfile.farmName,
      region: `${localProfile.region} · ${localProfile.terrain}`,
      cropId: localProfile.cropId,
      cropName: cropName || localProfile.cropId,
      areaHa: Number(localProfile.areaHa) || 0.5,
      complianceScore: 0,
      phiValid: true,
      level2Status: 'Hồ sơ mới đăng ký',
      estimatedYield: `${localProfile.areaHa || 0.5} ha · Vốn ${localProfile.capitalBudget}`,
    };
    setSavedFarmProfiles((prev) => [localProfile, ...prev]);
    setFarmProfile(localProfile);
    setFarmListings((prev) => [localListing, ...prev]);
    return { ok: true, profile: localProfile };
  };

  const handleUpdateCheckedIds = (updater) => {
    setCheckedIds((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (apiOnline && hydratedRef.current && currentUser?.role === 'farmer') {
        apiRequest('/api/farm/profile', {
          method: 'PUT',
          body: { farmProfile, checkedIds: next },
        }).catch(() => {});
      }
      return next;
    });
  };

  const handleLogin = async (identifier, password) => {
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/auth/login', {
          method: 'POST',
          body: { identifier, password },
        });
        setAuthToken(res.token);
        try {
          const snapshot = await apiRequest('/api/bootstrap', { token: res.token });
          applyBootstrapPayload(snapshot);
        } catch {
          syncFarmerProfileFromUser(res.user);
        }
        setCurrentUser(res.user);
        setActiveView(res.user.role);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return { ok: true, user: res.user };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }

    const res = authenticateAccount(accounts, identifier, password);
    if (!res.ok) return res;
    setCurrentUser(res.user);
    syncFarmerProfileFromUser(res.user);
    setActiveView(res.user.role);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return res;
  };

  const handleRegister = async (payload) => {
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/auth/register', {
          method: 'POST',
          body: payload,
        });
        setAuthToken(res.token);
        try {
          const snapshot = await apiRequest('/api/bootstrap', { token: res.token });
          applyBootstrapPayload(snapshot);
        } catch {
          syncFarmerProfileFromUser(res.user);
        }
        setCurrentUser(res.user);
        setActiveView(res.user.role);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return { ok: true, user: res.user };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }

    const res = registerAccount(accounts, payload);
    if (!res.ok) return res;
    setAccounts(res.accounts);
    setCurrentUser(res.user);
    syncFarmerProfileFromUser(res.user);
    setActiveView(res.user.role);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return res;
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const handleLogout = (nextRole) => {
    const prevName = currentUser?.fullName;
    const prevId = currentUser?.id;
    setAuthToken('');
    setAdminPasscode('');
    setCurrentUser(null);
    setIsNotificationOpen(false);
    setShowDailyPopup(false);
    if (prevId) {
      try {
        window.sessionStorage.removeItem(`agrimentor_daily_popup_seen_${prevId}`);
      } catch {
        // Bỏ qua nếu sessionStorage bị chặn
      }
    }
    if (nextRole && PORTAL_VIEWS.includes(nextRole)) {
      openAuthView('login', nextRole);
    } else {
      navigateToView('landing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    showToast(
      prevName
        ? `Đã đăng xuất tài khoản ${prevName}.`
        : 'Đã đăng xuất thành công.'
    );
  };

  const handleSelectPlan = async (planId) => {
    const plan = getPlanById(planId);
    if (!plan) return { ok: false, error: 'Gói không hợp lệ.' };
    if (!currentUser) {
      try {
        window.sessionStorage.setItem('agrimentor_pending_plan', planId);
      } catch {
        // Bỏ qua nếu sessionStorage bị chặn
      }
      openAuthView('login', plan.role);
      return { ok: false, pendingLogin: true };
    }
    if (currentUser.role !== plan.role) {
      return {
        ok: false,
        error:
          plan.role === 'farmer'
            ? 'Gói này chỉ dành cho tài khoản Nông dân.'
            : 'Gói này chỉ dành cho tài khoản Doanh nghiệp.',
      };
    }
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/me/plan', {
          method: 'PUT',
          body: { planId },
        });
        setCurrentUser(res.user);
      } catch (err) {
        return { ok: false, error: err.message };
      }
    } else {
      setCurrentUser((prev) => (prev ? { ...prev, plan: planId } : prev));
      setAccounts((prev) =>
        prev.map((acc) => (acc.id === currentUser.id ? { ...acc, plan: planId } : acc))
      );
    }
    showToast(`Đã kích hoạt gói ${plan.name} (Demo).`);
    return { ok: true };
  };

  useEffect(() => {
    if (!currentUser) return;
    let pending = '';
    try {
      pending = window.sessionStorage.getItem('agrimentor_pending_plan') || '';
      if (pending) {
        window.sessionStorage.removeItem('agrimentor_pending_plan');
      }
    } catch {
      return;
    }
    if (pending) {
      handleSelectPlan(pending).catch(() => {});
    }
  }, [currentUser?.id]);

  const openPricing = () => {
    navigateToView('landing');
    scrollToAnchorWhenReady('bang-gia');
  };

  const handleResetDemo = async () => {
    if (apiOnline) {
      try {
        await apiRequest('/api/demo/reset', { method: 'POST' });
        const snapshot = await apiRequest('/api/bootstrap');
        applyBootstrapPayload(snapshot);
      } catch {
        // Fallback cục bộ nếu mất kết nối
      }
    }
    resetDemoStore();
    setAuthToken('');
    setAdminPasscode('');
    setAccounts(INITIAL_ACCOUNTS);
    setCurrentUser(null);
    if (!apiOnline) {
      setFarmProfile(INITIAL_FARM_PROFILE);
      setLogs(INITIAL_FARMING_LOGS);
      setCheckedIds(['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8']);
      setBatches(SAMPLE_BATCHES);
      setFarmListings(INITIAL_FARM_LISTINGS);
      setDemands(ENTERPRISE_DEMANDS);
      setSentOffers(['farm-FL-01']);
      setCooperationOffers(INITIAL_COOPERATION_OFFERS);
      setExpertRecommendations(INITIAL_EXPERT_RECOMMENDATIONS);
      setTickets(INITIAL_TICKETS);
      setAppointments(INITIAL_APPOINTMENTS);
      setLevel2Requests(INITIAL_LEVEL2_REQUESTS);
      setAiSafetyLogs(INITIAL_AI_SAFETY_LOGS);
    }
    setChatMessages([]);
    setAdminUsers([]);
    openAuthView('login', 'farmer');
  };

  const handleSubmitLead = async (leadData) => {
    if (!apiOnline) return { ok: true };
    try {
      await apiRequest('/api/leads', { method: 'POST', body: leadData });
      return { ok: true };
    } catch {
      return { ok: false };
    }
  };

  // Cross-portal handlers wired to API + SQLite
  const handleAddLog = async (newLog) => {
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/logs', { method: 'POST', body: newLog });
        setLogs((prev) => [res.log, ...prev]);
        return;
      } catch {
        // Fallback cục bộ
      }
    }
    const entry = { id: `LOG-${Date.now().toString().slice(-4)}`, ...newLog };
    setLogs((prev) => [entry, ...prev]);
  };

  const handleDeleteLog = async (id) => {
    if (apiOnline) {
      try {
        await apiRequest(`/api/logs/${encodeURIComponent(id)}`, { method: 'DELETE' });
      } catch {
        // Tiếp tục cập nhật UI
      }
    }
    setLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateLog = async (id, updatedFields) => {
    if (apiOnline) {
      try {
        const res = await apiRequest(`/api/logs/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: updatedFields,
        });
        if (res?.log) {
          setLogs((prev) => prev.map((item) => (item.id === id ? res.log : item)));
          return { ok: true, log: res.log };
        }
      } catch (err) {
        return { ok: false, error: err?.message || 'Không thể cập nhật nhật ký.' };
      }
    }
    setLogs((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              ...updatedFields,
              updatedAt: new Date().toISOString(),
              editHistory: [
                ...(item.editHistory || []),
                {
                  editedAt: new Date().toISOString(),
                  prevMaterial: item.material,
                  prevNote: item.note,
                },
              ],
            }
          : item
      )
    );
    return { ok: true };
  };

  const handleEscalateToExpert = async ({ farmer, crop, question, imageDataUrl }) => {
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/tickets', {
          method: 'POST',
          body: { farmer, crop, question, imageDataUrl },
        });
        setTickets((prev) => [res.ticket, ...prev]);
        return;
      } catch {
        // Fallback
      }
    }
    const newTicket = {
      id: `TK-${105 + tickets.length}`,
      farmer,
      crop,
      question,
      category: 'Chuyển tiếp từ AI',
      status: 'Chờ chuyên gia',
      slaHoursLeft: 24,
      aiConfidence: 'Cần chuyên gia xác minh',
      reply: '',
      rating: null,
      imageDataUrl: imageDataUrl || null,
      createdAt: getOffsetIsoDate(0),
    };
    setTickets((prev) => [newTicket, ...prev]);
  };

  const handleReplyTicket = async (id, replyText) => {
    if (apiOnline) {
      try {
        await apiRequest(`/api/tickets/${encodeURIComponent(id)}/reply`, {
          method: 'PATCH',
          body: { reply: replyText },
        });
      } catch {
        // Fallback
      }
    }
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: 'Đã trả lời', slaHoursLeft: 0, reply: replyText } : t
      )
    );
  };

  const handleRateTicket = async (id, rating) => {
    if (apiOnline) {
      try {
        await apiRequest(`/api/tickets/${encodeURIComponent(id)}/rate`, {
          method: 'PATCH',
          body: { rating },
        });
      } catch {
        // Fallback
      }
    }
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, rating } : t))
    );
  };

  const handleCreateAppointment = async (appt) => {
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/appointments', {
          method: 'POST',
          body: appt,
        });
        setAppointments((prev) => [res.appointment, ...prev]);
        return;
      } catch {
        // Fallback
      }
    }
    const entry = {
      id: `LH-${String(appointments.length + 1).padStart(2, '0')}`,
      status: 'Chờ xác nhận',
      ...appt,
    };
    setAppointments((prev) => [entry, ...prev]);
  };

  const handleConfirmAppointment = async (id) => {
    let meetingLink = `https://meet.jit.si/AgriMentor-${String(id).replace(/[^a-zA-Z0-9]/g, '')}`;
    if (apiOnline) {
      try {
        const res = await apiRequest(`/api/appointments/${encodeURIComponent(id)}/confirm`, {
          method: 'PATCH',
        });
        if (res.meetingLink) meetingLink = res.meetingLink;
      } catch {
        // Fallback
      }
    }
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'Đã xác nhận', meetingLink } : a))
    );
  };

  const handlePublishBatch = async (newBatch, listingMeta) => {
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/batches', {
          method: 'POST',
          body: { batch: newBatch, listingMeta },
        });
        setBatches((prev) => [newBatch, ...prev]);
        setFarmListings((prev) => [
          {
            id: res.listingId || `FL-${Date.now().toString().slice(-4)}`,
            batchCode: newBatch.code,
            farmName: newBatch.farm,
            region: newBatch.region,
            cropId: listingMeta.cropId,
            cropName: listingMeta.cropName,
            areaHa: listingMeta.areaHa,
            complianceScore: listingMeta.complianceScore,
            phiValid: listingMeta.phiValid,
            level2Status: 'Chờ lấy mẫu Mức 2',
            estimatedYield: 'Lô vừa mở khóa QR',
          },
          ...prev,
        ]);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }
    setBatches((prev) => [newBatch, ...prev]);
    setFarmListings((prev) => [
      {
        id: `FL-${Date.now().toString().slice(-4)}`,
        batchCode: newBatch.code,
        farmName: newBatch.farm,
        region: newBatch.region,
        cropId: listingMeta.cropId,
        cropName: listingMeta.cropName,
        areaHa: listingMeta.areaHa,
        complianceScore: listingMeta.complianceScore,
        phiValid: listingMeta.phiValid,
        level2Status: 'Chờ lấy mẫu Mức 2',
        estimatedYield: 'Lô vừa mở khóa QR',
      },
      ...prev,
    ]);
    return { ok: true };
  };

  const handleCreateLevel2Request = async (reqData) => {
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/level2', {
          method: 'POST',
          body: reqData,
        });
        setLevel2Requests((prev) => [res.request, ...prev]);
        return;
      } catch {
        // Fallback
      }
    }
    const entry = {
      id: `KD-${202 + level2Requests.length}`,
      status: 'Chờ tiếp nhận',
      resultNote: '',
      createdAt: getOffsetIsoDate(0),
      ...reqData,
    };
    setLevel2Requests((prev) => [entry, ...prev]);
  };

  const handleLoadAdminUsers = async (passcodeOverride) => {
    const code = passcodeOverride || adminPasscode || '2026';
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/admin/users', {
          adminPasscode: code,
        });
        if (Array.isArray(res.users)) {
          setAdminUsers(res.users);
          return;
        }
      } catch {
        // Fallback cục bộ
      }
    }
    setAdminUsers(
      accounts.map(({ passwordHash: _ph, ...rest }) => rest)
    );
  };

  const handleAddKnowledgeDoc = async (docInput, passcodeOverride) => {
    const code = passcodeOverride || adminPasscode || '2026';
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/knowledge', {
          method: 'POST',
          body: docInput,
          adminPasscode: code,
        });
        if (Array.isArray(res.docs)) {
          setKnowledgeDocs(res.docs);
        }
        return { ok: true, doc: res.doc };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }
    const localDoc = {
      id: `KB-${Date.now().toString().slice(-5)}`,
      cropIds: ['rice', 'coffee', 'durian', 'dragonfruit', 'pepper', 'cashew', 'rubber', 'tea', 'sweetpotato'],
      version: docInput.version || 'v2.2',
      reviewer: docInput.reviewer || 'Hội đồng Nông học',
      updatedAt: getOffsetIsoDate(0),
      keywords: String(docInput.keywords || '')
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      source: docInput.source,
      content: docInput.content,
    };
    setKnowledgeDocs((prev) => [localDoc, ...prev]);
    return { ok: true, doc: localDoc };
  };

  const handleVerifyAdminPasscode = async (code) => {
    if (apiOnline) {
      try {
        await apiRequest('/api/admin/verify-passcode', {
          method: 'POST',
          body: { passcode: code },
        });
        setAdminPasscode(code);
        handleLoadAdminUsers(code);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }
    if (code === '2026') {
      setAdminPasscode(code);
      handleLoadAdminUsers(code);
      return { ok: true };
    }
    return { ok: false, error: 'Mã xác thực không đúng (mã demo: 2026).' };
  };

  const handleUpdateLevel2Status = async (reqId, nextStatus) => {
    if (apiOnline) {
      try {
        await apiRequest(`/api/level2/${encodeURIComponent(reqId)}/status`, {
          method: 'PATCH',
          body: { status: nextStatus },
          adminPasscode: adminPasscode || '2026',
        });
      } catch {
        // Fallback
      }
    }
    let targetBatchCode = null;
    setLevel2Requests((prev) =>
      prev.map((r) => {
        if (r.id === reqId) {
          targetBatchCode = r.batchCode;
          return { ...r, status: nextStatus };
        }
        return r;
      })
    );
    if (targetBatchCode) {
      const labSummary =
        nextStatus === 'Đạt chuẩn MRL'
          ? 'Đạt kiểm định Mức 2 (Không phát hiện dư lượng vượt MRL)'
          : `Kiểm định Mức 2: ${nextStatus}`;
      setBatches((prev) =>
        prev.map((b) =>
          b.code === targetBatchCode ? { ...b, labStatus: labSummary } : b
        )
      );
      setFarmListings((prev) =>
        prev.map((f) =>
          f.batchCode === targetBatchCode ? { ...f, level2Status: nextStatus } : f
        )
      );
    }
  };

  const handleLogAiSafety = async ({ crop, question, aiResponse, riskLevel, source }) => {
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/ai-logs', {
          method: 'POST',
          body: { crop, question, aiResponse, riskLevel, source },
        });
        setAiSafetyLogs((prev) => [res.log, ...prev]);
        return;
      } catch {
        // Fallback
      }
    }
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    setAiSafetyLogs((prev) => [
      {
        id: `AI-LOG-${Date.now().toString().slice(-4)}`,
        timestamp: `${getOffsetIsoDate(0)} ${hhmm}`,
        crop,
        question,
        aiResponse,
        riskLevel,
        source,
        status: riskLevel === 'Cao' ? 'Cảnh báo - Chờ rà soát' : 'Đã ghi nhận',
      },
      ...prev,
    ]);
  };

  const handleUpdateAiSafetyLog = async (id, status) => {
    let createdTicket = null;
    if (apiOnline) {
      try {
        const res = await apiRequest(`/api/ai-logs/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: { status },
          adminPasscode: adminPasscode || '2026',
        });
        createdTicket = res.createdTicket || null;
      } catch {
        // Fallback
      }
    } else if (status === 'Đã ẩn & Chuyển chuyên gia') {
      const targetLog = aiSafetyLogs.find((item) => item.id === id);
      if (targetLog) {
        createdTicket = {
          id: `TK-${105 + tickets.length}`,
          farmer: 'Chuyển từ Nhật ký an toàn AI',
          crop: targetLog.crop || 'Cây trồng thí điểm',
          question: targetLog.question,
          category: 'Bảo vệ thực vật',
          status: 'Chờ chuyên gia',
          slaHoursLeft: 24,
          aiConfidence: 'Cảnh báo an toàn AI (Admin chuyển)',
          reply: '',
          rating: null,
          imageDataUrl: null,
          createdAt: getOffsetIsoDate(0),
        };
      }
    }
    setAiSafetyLogs((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
    if (createdTicket) {
      setTickets((prev) => [createdTicket, ...prev]);
    }
  };

  const handleAskAi = async (payload) => {
    if (!apiOnline && !aiApiOnline) return null;
    try {
      const res = await apiRequest('/api/ai/chat', {
        method: 'POST',
        body: payload,
        timeoutMs: 28000,
      });
      if (res.safetyLog) {
        setAiSafetyLogs((prev) => [res.safetyLog, ...prev]);
      }
      return res;
    } catch {
      return null;
    }
  };

  const handleVerifyScan = async (batchCode, pin) => {
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/trace/verify-pin', {
          method: 'POST',
          body: { batchCode, pin },
        });
        setBatches((prev) =>
          prev.map((b) =>
            b.code === batchCode ? { ...b, scanCount: res.scanCount } : b
          )
        );
        return res;
      } catch {
        // Fallback
      }
    }
    const target = batches.find((b) => b.code === batchCode);
    const nextScanCount = (target?.scanCount || 0) + 1;
    const valid = Boolean(target && pin === target.secretPin);
    setBatches((prev) =>
      prev.map((b) =>
        b.code === batchCode ? { ...b, scanCount: nextScanCount } : b
      )
    );
    return { valid, suspicious: valid && nextScanCount > 5, scanCount: nextScanCount };
  };

  const handleAddDemand = async (newDemand) => {
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/demands', {
          method: 'POST',
          body: newDemand,
        });
        setDemands((prev) => [res.demand, ...prev]);
        return { ok: true, demand: res.demand };
      } catch {
        // Fallback
      }
    }
    const localDemand = {
      id: `d-${Date.now().toString().slice(-4)}`,
      status: 'Đang mở',
      needsExpertMatch: Boolean(newDemand.needsExpertMatch),
      technicalNote: newDemand.technicalNote || '',
      createdAt: getOffsetIsoDate(0),
      ...newDemand,
    };
    setDemands((prev) => [localDemand, ...prev]);
    return { ok: true, demand: localDemand };
  };

  const handleUpdateDemand = async (demandId, patch) => {
    if (apiOnline) {
      try {
        const res = await apiRequest(`/api/demands/${encodeURIComponent(demandId)}`, {
          method: 'PATCH',
          body: patch,
        });
        if (res.demand) {
          setDemands((prev) =>
            prev.map((d) => (d.id === demandId ? res.demand : d))
          );
          return { ok: true };
        }
      } catch {
        // Fallback
      }
    }
    setDemands((prev) =>
      prev.map((d) => (d.id === demandId ? { ...d, ...patch } : d))
    );
    return { ok: true };
  };

  const handleSendOffer = async (offerPayload) => {
    const payloadObj =
      typeof offerPayload === 'string'
        ? { offerKey: offerPayload }
        : offerPayload || {};
    const offerKey = String(payloadObj.offerKey || '').trim();
    if (!offerKey) return;

    const markLinkedRecSent = (linkedOfferId) => {
      if (!payloadObj.recommendationId) return;
      setExpertRecommendations((prev) =>
        prev.map((r) =>
          r.id === payloadObj.recommendationId
            ? { ...r, status: 'Doanh nghiệp đã gửi đề nghị', linkedOfferId: linkedOfferId || r.linkedOfferId }
            : r
        )
      );
    };

    if (apiOnline) {
      try {
        const res = await apiRequest('/api/offers', {
          method: 'POST',
          body: payloadObj,
        });
        setSentOffers((prev) => (prev.includes(offerKey) ? prev : [...prev, offerKey]));
        if (res.offer) {
          setCooperationOffers((prev) => {
            const exists = prev.some((o) => o.offerKey === offerKey || o.id === res.offer.id);
            return exists
              ? prev.map((o) =>
                  o.offerKey === offerKey || o.id === res.offer.id ? res.offer : o
                )
              : [res.offer, ...prev];
          });
          markLinkedRecSent(res.offer.id);
        }
        return;
      } catch {
        // Fallback
      }
    }
    const existingOffer = cooperationOffers.find((o) => o.offerKey === offerKey);
    const localOffer = {
      id: existingOffer?.id || `OFF-${Date.now().toString().slice(-4)}`,
      offerKey,
      enterpriseUserId: currentUser?.id || 'ACC-ENT-01',
      companyName:
        payloadObj.companyName ||
        currentUser?.organization ||
        currentUser?.fullName ||
        'Doanh nghiệp đối tác',
      farmListingId: payloadObj.farmListingId || existingOffer?.farmListingId || '',
      farmName: payloadObj.farmName || existingOffer?.farmName || 'Vùng trồng đạt chuẩn',
      batchCode: payloadObj.batchCode || existingOffer?.batchCode || '',
      cropName: payloadObj.cropName || existingOffer?.cropName || '',
      message:
        payloadObj.message ||
        'Đề nghị hợp tác thu mua theo tiêu chuẩn Sơ kiểm Mức 1.',
      proposedPrice: payloadObj.proposedPrice || '',
      proposedVolume: payloadObj.proposedVolume || '',
      recommendationId: payloadObj.recommendationId || existingOffer?.recommendationId || '',
      endorsedByExpert: payloadObj.endorsedByExpert || existingOffer?.endorsedByExpert || '',
      expertNote: payloadObj.expertNote || existingOffer?.expertNote || '',
      status: 'Chờ nông dân phản hồi',
      createdAt: getOffsetIsoDate(0),
    };
    setSentOffers((prev) => (prev.includes(offerKey) ? prev : [...prev, offerKey]));
    setCooperationOffers((prev) => {
      if (existingOffer && (existingOffer.status === 'Đã hủy' || existingOffer.status === 'Đã từ chối')) {
        return prev.map((o) => (o.offerKey === offerKey ? localOffer : o));
      }
      return prev.some((o) => o.offerKey === offerKey) ? prev : [localOffer, ...prev];
    });
    markLinkedRecSent(localOffer.id);
  };

  const handleCancelOffer = async (offerId) => {
    let offerKeyToRemove = null;
    if (apiOnline) {
      try {
        const res = await apiRequest(`/api/offers/${encodeURIComponent(offerId)}/cancel`, {
          method: 'PATCH',
        });
        offerKeyToRemove = res.offerKey || null;
      } catch {
        // Fallback
      }
    }
    setCooperationOffers((prev) =>
      prev.map((o) => {
        if (o.id === offerId) {
          offerKeyToRemove = offerKeyToRemove || o.offerKey;
          return { ...o, status: 'Đã hủy' };
        }
        return o;
      })
    );
    if (offerKeyToRemove) {
      setSentOffers((prev) => prev.filter((k) => k !== offerKeyToRemove));
    }
  };

  const handleRespondOffer = async (offerId, status) => {
    if (apiOnline) {
      try {
        await apiRequest(`/api/offers/${encodeURIComponent(offerId)}/respond`, {
          method: 'PATCH',
          body: { status },
        });
      } catch {
        // Fallback
      }
    }
    setCooperationOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, status } : o))
    );
  };

  const handleCreateRecommendation = async (payload) => {
    if (apiOnline) {
      try {
        const res = await apiRequest('/api/recommendations', {
          method: 'POST',
          body: payload,
        });
        if (res.recommendation) {
          setExpertRecommendations((prev) => [res.recommendation, ...prev]);
          return { ok: true, recommendation: res.recommendation };
        }
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }
    const listing = farmListings.find((f) => f.id === payload.farmListingId);
    if (!listing) return { ok: false, error: 'Không tìm thấy vùng trồng.' };
    const demand = demands.find((d) => d.id === payload.demandId);
    const localRec = {
      id: `REC-${Date.now().toString().slice(-4)}`,
      demandId: demand?.id || '',
      demandCompany: demand?.company || 'Đề xuất chủ động cho Doanh nghiệp',
      demandCrop: demand?.crop || listing.cropName,
      farmListingId: listing.id,
      farmName: listing.farmName,
      batchCode: listing.batchCode,
      cropName: listing.cropName,
      complianceScore: listing.complianceScore,
      level2Status: listing.level2Status,
      expertUserId: currentUser?.id || 'ACC-EXP-01',
      expertName: currentUser?.fullName || 'TS. Nguyễn Văn Nam',
      expertSpecialty: currentUser?.specialty || '',
      technicalNote: payload.technicalNote,
      suggestedVolume: payload.suggestedVolume || listing.estimatedYield,
      status: 'Chờ doanh nghiệp xem',
      linkedOfferId: '',
      createdAt: getOffsetIsoDate(0),
    };
    setExpertRecommendations((prev) => [localRec, ...prev]);
    return { ok: true, recommendation: localRec };
  };

  const handleUpdateRecommendationStatus = async (recId, status) => {
    if (apiOnline) {
      try {
        await apiRequest(`/api/recommendations/${encodeURIComponent(recId)}/status`, {
          method: 'PATCH',
          body: { status },
        });
      } catch {
        // Fallback
      }
    }
    setExpertRecommendations((prev) =>
      prev.map((r) => (r.id === recId ? { ...r, status } : r))
    );
  };

  const closeDailyPopup = () => {
    setShowDailyPopup(false);
    if (!currentUser?.id) return;
    try {
      window.sessionStorage.setItem(`agrimentor_daily_popup_seen_${currentUser.id}`, '1');
    } catch {
      // Bỏ qua nếu sessionStorage bị chặn
    }
  };

  const handleNavigateFarmerTab = (targetTab = 'ai') => {
    setFarmerTargetTab(targetTab);
    setFarmerTabSeq((s) => s + 1);
    if (currentUser?.role === 'farmer') {
      navigateToView('farmer');
    } else {
      openAuthView('login', 'farmer');
    }
  };

  const handleNavigateFromNotification = (targetTab) => {
    if (!currentUser) return;
    if (currentUser.role === 'farmer') {
      handleNavigateFarmerTab(targetTab);
      return;
    }
    if (currentUser.role === 'enterprise') {
      navigateToView('enterprise');
      return;
    }
    navigateToView('expert');
  };

  const dailyNotificationSummary = buildDailyNotifications({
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
  const unreadNotificationCount = currentUser
    ? dailyNotificationSummary.items.filter(
        (item) =>
          item.unreadDefault &&
          !readNotificationIds.includes(`${currentUser.id}:${item.id}`)
      ).length
    : 0;

  const viewKey = activeView === 'trace' ? `trace-${traceBatchCode}` : activeView;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FCFEFC] text-[#132A1C]">
        <Navbar
          activeView={activeView}
          currentUser={currentUser}
          onNavigate={navigateToView}
          onOpenAuth={openAuthView}
          onLogout={() => handleLogout()}
          onOpenSampleTrace={() => openTracePage(batches[0]?.code || 'AM-RICE-2026-089')}
          unreadNotificationCount={unreadNotificationCount}
          onOpenNotifications={() => setIsNotificationOpen(true)}
        />
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 rounded-full border border-emerald-200 bg-[#132A1C] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xl"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{toastMessage}</span>
              <button
                type="button"
                onClick={() => setToastMessage('')}
                aria-label="Đóng thông báo"
                className="rounded-full p-0.5 text-white/75 hover:bg-white/15 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={viewKey}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="flex-1 flex flex-col"
          >
            {activeView === 'trace' ? (
              <PublicTracePage
                batchCode={traceBatchCode}
                batches={batches}
                onVerifyScan={handleVerifyScan}
                onSelectBatch={openTracePage}
                onBackHome={() => navigateToView('landing')}
                onOpenPortal={navigateToView}
              />
            ) : activeView === 'auth' ? (
              <AuthView
                initialMode={authIntent.mode}
                initialRole={authIntent.role}
                onLogin={handleLogin}
                onRegister={handleRegister}
                onSubmitLead={handleSubmitLead}
                onBackHome={() => navigateToView('landing')}
              />
            ) : activeView === 'landing' ? (
              <LandingSections
                onOpenPortal={navigateToView}
                onSubmitLead={handleSubmitLead}
                currentUser={currentUser}
                onSelectPlan={handleSelectPlan}
              />
            ) : (
              <InteractivePortals
                activePortal={activeView}
                currentUser={currentUser}
                apiOnline={apiOnline}
                onChangePortal={navigateToView}
                onLogout={() => handleLogout()}
                onSwitchAccount={(targetRole) => handleLogout(targetRole)}
                onResetDemo={handleResetDemo}
                onOpenTrace={openTracePage}
                farmProfile={farmProfile}
                setFarmProfile={handleUpdateFarmProfile}
                savedFarmProfiles={savedFarmProfiles}
                onSaveNewFarmProfile={handleSaveNewFarmProfile}
                logs={logs}
                onAddLog={handleAddLog}
                onUpdateLog={handleUpdateLog}
                onDeleteLog={handleDeleteLog}
                checkedIds={checkedIds}
                setCheckedIds={handleUpdateCheckedIds}
                tickets={tickets}
                onEscalateToExpert={handleEscalateToExpert}
                onReplyTicket={handleReplyTicket}
                onRateTicket={handleRateTicket}
                appointments={appointments}
                onCreateAppointment={handleCreateAppointment}
                onConfirmAppointment={handleConfirmAppointment}
                level2Requests={level2Requests}
                onCreateLevel2Request={handleCreateLevel2Request}
                onUpdateLevel2Status={handleUpdateLevel2Status}
                aiSafetyLogs={aiSafetyLogs}
                onUpdateAiSafetyLog={handleUpdateAiSafetyLog}
                onVerifyAdminPasscode={handleVerifyAdminPasscode}
                onLogAiSafety={handleLogAiSafety}
                onAskAi={handleAskAi}
                onOpenPricing={openPricing}
                onOpenChatbot={() => setIsChatbotOpen(true)}
                initialSubTab={farmerTargetTab}
                tabSwitchSeq={farmerTabSeq}
                onOpenNotifications={() => setIsNotificationOpen(true)}
                chatMessages={chatMessages}
                setChatMessages={setChatMessages}
                batches={batches}
                onPublishBatch={handlePublishBatch}
                demands={demands}
                onAddDemand={handleAddDemand}
                onUpdateDemand={handleUpdateDemand}
                farmListings={farmListings}
                sentOffers={sentOffers}
                cooperationOffers={cooperationOffers}
                onSendOffer={handleSendOffer}
                onCancelOffer={handleCancelOffer}
                onRespondOffer={handleRespondOffer}
                expertRecommendations={expertRecommendations}
                onCreateRecommendation={handleCreateRecommendation}
                onUpdateRecommendationStatus={handleUpdateRecommendationStatus}
                adminUsers={adminUsers}
                onLoadAdminUsers={handleLoadAdminUsers}
                knowledgeDocs={knowledgeDocs}
                onAddKnowledgeDoc={handleAddKnowledgeDoc}
              />
            )}
          </motion.div>
        </AnimatePresence>
        <FloatingChatbot
          isOpen={isChatbotOpen}
          onToggle={() => setIsChatbotOpen((prev) => !prev)}
          onClose={() => setIsChatbotOpen(false)}
          currentUser={currentUser}
          onOpenAuth={openAuthView}
          farmProfile={farmProfile}
          logs={logs}
          onAskAi={handleAskAi}
          onOpenPricing={openPricing}
          onLogAiSafety={handleLogAiSafety}
          onEscalateToExpert={handleEscalateToExpert}
          onOpenExpertTab={() => handleNavigateFarmerTab('ai')}
          chatMessages={chatMessages}
          setChatMessages={setChatMessages}
        />
        {currentUser && (
          <>
            <DailyDiaryPopup
              isOpen={showDailyPopup}
              onClose={closeDailyPopup}
              currentUser={currentUser}
              farmProfile={farmProfile}
              logs={logs}
              cooperationOffers={cooperationOffers}
              expertRecommendations={expertRecommendations}
              farmListings={farmListings}
              level2Requests={level2Requests}
              tickets={tickets}
              appointments={appointments}
              aiSafetyLogs={aiSafetyLogs}
              demands={demands}
              onGoToDiary={() => handleNavigateFarmerTab('logs')}
              onGoToRoadmap={() => handleNavigateFarmerTab('ai')}
              onGoToPortal={(role) => navigateToView(role)}
              onOpenSlideFeed={() => setIsNotificationOpen(true)}
            />
            <NotificationSlideDrawer
              isOpen={isNotificationOpen}
              onClose={() => setIsNotificationOpen(false)}
              currentUser={currentUser}
              farmProfile={farmProfile}
              logs={logs}
              cooperationOffers={cooperationOffers}
              expertRecommendations={expertRecommendations}
              farmListings={farmListings}
              level2Requests={level2Requests}
              tickets={tickets}
              appointments={appointments}
              aiSafetyLogs={aiSafetyLogs}
              demands={demands}
              readIds={readNotificationIds}
              onMarkRead={(id) =>
                setReadNotificationIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
              }
              onMarkAllRead={(ids) =>
                setReadNotificationIds((prev) => Array.from(new Set([...prev, ...ids])))
              }
              onNavigateTarget={handleNavigateFromNotification}
            />
          </>
        )}
      </div>
    </MotionConfig>
  );
}
