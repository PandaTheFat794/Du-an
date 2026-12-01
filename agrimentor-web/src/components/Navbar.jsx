import React, { useState, useEffect } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Bell, Menu, X, ShieldCheck, Sprout, LogIn, LogOut, User } from 'lucide-react';
import { ROLE_LABELS } from '../utils/demoStore';
import { getPlanById } from '../data/mockData';
import { whenElementReady, scrollToAnchorWhenReady } from '../utils/scrollToAnchor';

const NAV_SECTIONS = ['nang-luc', 'nghi-dinh-372', 'bang-gia', 'faq'];

export default function Navbar({
  activeView,
  currentUser,
  onNavigate,
  onOpenAuth,
  onLogout,
  onOpenSampleTrace,
  unreadNotificationCount = 0,
  onOpenNotifications,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (activeView !== 'landing') {
      setActiveSection('');
      return;
    }
    const elements = NAV_SECTIONS.map((id) => document.getElementById(id)).filter(Boolean);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.3, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [activeView]);

  const goTo = (view, anchor) => {
    const viewChanged = view !== activeView;
    onNavigate(view);
    setMobileOpen(false);
    setActiveSection(anchor || '');
    if (anchor) {
      scrollToAnchorWhenReady(anchor);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, viewChanged ? 350 : 60);
    }
  };

  const openDecree = () => {
    goTo('landing', 'nghi-dinh-372');
    whenElementReady('bang-gia', () => {
      window.dispatchEvent(new CustomEvent('agrimentor:open-decree'));
    });
  };

  const currentPlan = currentUser ? getPlanById(currentUser.plan) : null;

  const navItemClass = (isActive) =>
    `nav-link-underline whitespace-nowrap text-sm font-medium transition ${
      isActive ? 'is-active text-emerald-700 font-semibold' : 'text-slate-700 hover:text-emerald-700'
    }`;

  const openSampleTrace = () => {
    setMobileOpen(false);
    onOpenSampleTrace?.();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--hairline)] bg-[#FCFEFC]">
      {activeView === 'landing' && (
        <motion.div
          style={{ scaleX }}
          className="absolute left-0 right-0 top-0 h-[2.5px] origin-left bg-[#1B873F]"
        />
      )}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <button
          onClick={() => goTo('landing')}
          title="Về Trang chủ"
          aria-label="AgriMentor — Về Trang chủ"
          className="flex shrink-0 cursor-pointer items-center gap-2.5 rounded-lg text-left"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1B873F] text-white">
            <Sprout className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="whitespace-nowrap text-lg font-bold tracking-tight text-[#132A1C]">
                AgriMentor
              </span>
              <span className="whitespace-nowrap rounded-md border border-[var(--hairline)] bg-[#EFF7F0] px-2 py-0.5 text-[11px] font-semibold text-[#1B873F]">
                QR · GAP
              </span>
            </div>
            <p className="hidden whitespace-nowrap text-[11px] text-[#4A6355] xl:block">
              Canh tác chuẩn & Truy xuất nguồn gốc
            </p>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-5 lg:flex">
          <button
            onClick={() => goTo('landing')}
            className={navItemClass(activeView === 'landing' && !activeSection)}
          >
            Trang chủ
          </button>
          <button
            onClick={() => goTo('landing', 'nang-luc')}
            className={navItemClass(activeView === 'landing' && activeSection === 'nang-luc')}
          >
            Giải pháp
          </button>
          <button
            onClick={openDecree}
            className={navItemClass(activeView === 'landing' && activeSection === 'nghi-dinh-372')}
          >
            Nghị định 372
          </button>

          <button
            onClick={() => goTo('landing', 'bang-gia')}
            className={navItemClass(activeView === 'landing' && activeSection === 'bang-gia')}
          >
            Bảng giá
          </button>
          <button
            onClick={openSampleTrace}
            className={navItemClass(activeView === 'trace')}
          >
            Truy xuất QR
          </button>
          <button
            onClick={() => goTo('landing', 'faq')}
            className={navItemClass(activeView === 'landing' && activeSection === 'faq')}
          >
            FAQ
          </button>
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {currentUser && (
            <button
              type="button"
              onClick={() => onOpenNotifications?.()}
              aria-label="Mở thông báo theo tài khoản"
              title="Thông báo"
              className="relative rounded-xl border border-slate-200 p-2 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              <Bell className="h-4 w-4" />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-extrabold text-white">
                  {unreadNotificationCount}
                </span>
              )}
            </button>
          )}
          {currentUser ? (
            <>
              <button
                onClick={() =>
                  goTo(activeView === currentUser.role ? 'landing' : currentUser.role)
                }
                className="mr-1.5 flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
              >
                <User className="h-3.5 w-3.5 text-emerald-700" />
                <span>
                  {activeView === currentUser.role
                    ? '← Về Trang chủ'
                    : `${currentUser.fullName} (${ROLE_LABELS[currentUser.role]})`}
                </span>
                {currentPlan && (
                  <span className="rounded-full bg-[#1B873F] px-2 py-0.5 text-[10px] font-bold text-white">
                    {currentPlan.shortName}
                  </span>
                )}
              </button>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onLogout();
                }}
                title="Đăng xuất"
                aria-label="Đăng xuất"
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('login');
                }}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
              >
                <LogIn className="h-4 w-4" />
                <span>Đăng nhập / Đăng ký</span>
              </button>
              <button
                onClick={() => goTo('landing', 'contact-form')}
                className="hover-lift flex items-center gap-1.5 rounded-lg bg-[#1B873F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#156B32]"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Đăng ký tư vấn</span>
              </button>
            </>
          )}
        </div>

        {/* Mobile menu & notification buttons */}
        <div className="flex items-center gap-1.5 lg:hidden">
          {currentUser && (
            <button
              type="button"
              onClick={() => onOpenNotifications?.()}
              aria-label="Mở thông báo theo tài khoản"
              className="relative rounded-lg p-2 text-slate-700 hover:bg-slate-100"
            >
              <Bell className="h-5 w-5" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-0.5 right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-extrabold text-white">
                  {unreadNotificationCount}
                </span>
              )}
            </button>
          )}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
            aria-label="Mở menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2">
            {currentUser && (
              <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                Đang đăng nhập: <strong>{currentUser.fullName}</strong> ({ROLE_LABELS[currentUser.role]})
              </div>
            )}
            <button onClick={() => goTo('landing')} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50">
              Trang chủ
            </button>
            <button onClick={() => goTo('landing', 'nang-luc')} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50">
              Giải pháp & Năng lực
            </button>
            <button onClick={openDecree} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50">
              Nghị định 372
            </button>
            <button onClick={() => goTo('landing', 'bang-gia')} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50">
              Bảng giá
            </button>
            {currentUser && (
              <button onClick={() => goTo(currentUser.role)} className="rounded-lg px-3 py-2 text-left text-sm font-semibold text-emerald-700 bg-emerald-50">
                Vai trò: {ROLE_LABELS[currentUser.role]}
              </button>
            )}
            <button
              onClick={openSampleTrace}
              className={`rounded-lg px-3 py-2 text-left text-sm ${
                activeView === 'trace'
                  ? 'bg-emerald-50 font-semibold text-emerald-700'
                  : 'font-medium text-slate-700 hover:bg-slate-50'
              }`}
            >
              Truy xuất QR
            </button>
            {currentUser ? (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onLogout();
                }}
                className="mt-1 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-center text-sm font-semibold text-rose-700"
              >
                Đăng xuất ({currentUser.fullName})
              </button>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('login');
                }}
                className="mt-1 rounded-lg bg-[#1B873F] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#156B32]"
              >
                Đăng nhập / Đăng ký tài khoản
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
