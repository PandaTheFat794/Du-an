import React, { useEffect, useRef, useState } from 'react';
import '../styles/taste-landing.css';

const ArrowIcon = () => (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

const COLLAGE_COUNT = 3;

const WORKSPACES = {
  farmer: {
    id: 'farmer',
    label: 'Nông dân',
    count: '92%',
    crumb: 'Người canh tác',
    rows: [
      { id: 'AM-01', who: 'Hộ #01 · ST25', sub: 'Tưới AWD -15 cm · Ngày 42', status: 'Đạt chuẩn', tone: '1', cls: 'is-done' },
      { id: 'AM-02', who: 'Sầu riêng Ri6', sub: 'Phun Bt sinh học · PHI 1 ngày', status: 'Đạt chuẩn', tone: '3', cls: 'is-done' },
      { id: 'AM-03', who: 'Lô AM-RICE-089', sub: 'Sơ kiểm Mức 1 VietGAP', status: 'Mở QR', tone: '4', cls: 'is-done' },
      { id: 'AM-04', who: 'Đơn B2B #M6', sub: 'Thu mua 15 tấn lúa ST25', status: 'Chờ duyệt', tone: '2', cls: 'is-you' },
      { id: 'AM-05', who: 'Vật tư cấm', sub: 'Kiểm tra Chlorpyrifos', status: 'Đã chặn', tone: '5', cls: '' },
      { id: 'AM-06', who: 'Kiểm định Mức 2', sub: 'Chuẩn bị hồ sơ 372/2026', status: 'Sẵn sàng', tone: '1', cls: 'is-done' },
    ],
    question: 'Chế phẩm sinh học Bt cách ly mấy ngày trước khi xuất QR?',
    answer: 'Chế phẩm Bt cách ly từ 0 đến 1 ngày. Lô Lúa ST25 đã đủ 16 ngày không phun hóa chất và giữ điểm sơ kiểm 92%.',
    source: 'TCVN 11892-1:2026 · Mức 1',
    ctaLabel: 'Mở cổng Người canh tác',
  },
  enterprise: {
    id: 'enterprise',
    label: 'Doanh nghiệp',
    count: '14',
    crumb: 'Thu mua B2B',
    rows: [
      { id: 'B2B-1', who: 'HTX Mỹ Xuyên', sub: 'Lúa ST25 · 15 tấn/vụ', status: '92% Đạt', tone: '1', cls: 'is-done' },
      { id: 'B2B-2', who: 'Hộ Ri6 Tiền Giang', sub: 'Sầu riêng · 8 tấn/vụ', status: '88% Đạt', tone: '3', cls: 'is-done' },
      { id: 'B2B-3', who: 'HTX Đắk Lắk', sub: 'Cà phê Robusta · EUDR', status: 'Sẵn sàng', tone: '4', cls: 'is-done' },
      { id: 'B2B-4', who: 'Khảo sát thực địa', sub: 'Lịch hẹn kiểm định Mức 2', status: 'Chờ xác nhận', tone: '2', cls: 'is-you' },
      { id: 'B2B-5', who: 'Cảnh báo quét lạ', sub: 'Giám sát 1.428 lượt QR', status: 'Ổn định', tone: '5', cls: '' },
      { id: 'B2B-6', who: 'Hợp đồng điện tử', sub: 'Ký kết hai chiều trực tuyến', status: 'Đã mở', tone: '1', cls: 'is-done' },
    ],
    question: 'Vùng trồng nào đang đủ chuẩn thu mua lô Lúa ST25 tháng này?',
    answer: 'Hiện có 14 HTX đạt sơ kiểm VietGAP từ 80% trở lên và sẵn sàng truy xuất nguồn gốc theo Nghị định 372/2026/NĐ-CP.',
    source: 'Bản đồ vùng trồng B2B',
    ctaLabel: 'Mở cổng Doanh nghiệp',
  },
  expert: {
    id: 'expert',
    label: 'Chuyên gia',
    count: '3',
    crumb: 'Điều phối RAG',
    rows: [
      { id: 'TK-101', who: 'Ca đạo ôn lá', sub: 'Kê đơn Tricyclazole · PHI 14n', status: 'Đã trả lời', tone: '2', cls: 'is-done' },
      { id: 'TK-102', who: 'Ảnh sâu cuốn lá', sub: 'Hộ #04 gửi từ đồng ruộng', status: 'Cần xem', tone: '5', cls: 'is-you' },
      { id: 'TK-103', who: 'Nhật ký bất thường', sub: 'Cảnh báo hoạt chất cấm', status: 'Đã khóa', tone: '3', cls: '' },
      { id: 'TK-104', who: 'Tư vấn trực tuyến', sub: 'Phiên video Jitsi 15 phút', status: 'Đang mở', tone: '4', cls: 'is-done' },
      { id: 'TK-105', who: 'Kho tri thức RAG', sub: 'Cập nhật chuẩn SRP lúa 2026', status: 'Đã đồng bộ', tone: '1', cls: 'is-done' },
      { id: 'TK-106', who: 'Kiểm định Mức 2', sub: 'Duyệt hồ sơ gửi tổ chức', status: 'Đạt SLA 98%', tone: '1', cls: 'is-done' },
    ],
    question: 'Phiếu vượt cấp AI #TK-102 có cho phép xuất mã QR lô hàng chưa?',
    answer: 'Chưa. Cần thay thế hoạt chất nghi vấn bằng chế phẩm sinh học và hoàn tất đủ 7 ngày cách ly PHI trước khi mở khóa QR.',
    source: 'Quy trình phê duyệt Chuyên gia',
    ctaLabel: 'Mở cổng Chuyên gia',
  },
};

const PLANS = [
  {
    id: 'farmer_basic',
    name: 'Hộ Cơ bản',
    price: '0 đ',
    unit: 'Miễn phí cho hộ cá thể',
    featured: false,
    items: [
      'Ghi nhật ký canh tác không giới hạn theo mùa vụ',
      'Khóa cách ly PHI và cảnh báo vật tư cấm',
      'Xuất tem QR kèm PIN 6 số theo 14 tiêu chí Mức 1',
    ],
    cta: 'Bắt đầu miễn phí',
  },
  {
    id: 'farmer_pro',
    name: 'Hộ Pro & Trang trại',
    price: '149.000 đ',
    unit: 'Mỗi tháng · Tối đa 5 vùng trồng',
    featured: true,
    items: [
      'Trợ lý AI nông học không giới hạn câu hỏi',
      'Ưu tiên phản hồi chuyên gia trong 2 giờ kèm video',
      'Xuất hồ sơ kiểm định Mức 2 và kết nối thu mua B2B',
    ],
    cta: 'Chọn gói Pro',
  },
  {
    id: 'coop_enterprise',
    name: 'HTX & Doanh nghiệp',
    price: 'Theo quy mô',
    unit: 'Từ 20 hộ thành viên trở lên',
    featured: false,
    items: [
      'Quản lý tập trung toàn bộ hộ xã viên một màn hình',
      'Lọc vùng nguyên liệu đạt VietGAP ≥ 80% trực tuyến',
      'Đồng hành đào tạo tại chỗ và kiểm định SRP / EUDR',
    ],
    cta: 'Nhận tư vấn HTX',
  },
];

const FAQS = [
  {
    q: 'AgriMentor có thay thế tổ chức chứng nhận VietGAP không?',
    a: 'Không. Hệ thống giúp hộ nông dân chuẩn hóa nhật ký và sơ kiểm Mức 1 trước khi tổ chức kiểm định độc lập đánh giá Mức 2.',
  },
  {
    q: 'Khi nào mã QR truy xuất bị khóa tự động?',
    a: 'Khi điểm sơ kiểm dưới 80%, nhật ký có hoạt chất cấm, hoặc chưa đủ số ngày cách ly PHI tối thiểu.',
  },
  {
    q: 'Ngoài ruộng sóng yếu có ghi nhật ký được không?',
    a: 'Có. Nhật ký được lưu tạm ngay trên thiết bị khi ngoại tuyến và đồng bộ lại khi có kết nối mạng.',
  },
  {
    q: 'Mã PIN cào 6 số trên tem QR dùng để làm gì?',
    a: 'Người mua nhập mã PIN một lần sau lớp phủ cào để xác thực tem gốc và phát hiện nhân bản tem.',
  },
];

export default function LandingSections({
  onOpenPortal,
  onSubmitLead,
  currentUser,
  onSelectPlan,
  onOpenAuth,
  onLogout,
  onOpenSampleTrace,
}) {
  const [collageIndex, setCollageIndex] = useState(0);
  const [collagePaused, setCollagePaused] = useState(false);
  const [activeWorkspace, setActiveWorkspace] = useState('farmer');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadNote, setLeadNote] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formStatus, setFormStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const rootRef = useRef(null);

  // Hero triptych crossfade (2.8s), disabled on phone <640px and reduced motion
  useEffect(() => {
    const isReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isPhone = window.innerWidth < 640;
    if (isReduced || isPhone || collagePaused) return undefined;
    const timer = window.setInterval(() => {
      setCollageIndex((prev) => (prev + 1) % COLLAGE_COUNT);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [collagePaused]);

  // Mount pinned-chapters & counter-rolls through tasteskill moments.js and clean up before React unmount
  useEffect(() => {
    let cancelled = false;
    let momentsApi = null;
    window.__momentsManual = true;
    const momentsUrl = `${window.location.origin}/assets/moments/moments.js`;
    import(/* @vite-ignore */ momentsUrl)
      .then((mod) => {
        if (cancelled) return;
        momentsApi = mod;
        mod.mountAll?.(document);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      try {
        momentsApi?.unmountAll?.(document);
      } catch {
        // Ignore cleanup errors if nodes were already replaced
      }
    };
  }, []);

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!leadName.trim()) {
      nextErrors.name = 'Nhập họ tên người phụ trách hoặc hợp tác xã.';
    }
    if (!leadPhone.trim()) {
      nextErrors.phone = 'Nhập số điện thoại liên hệ hợp lệ.';
    }
    if (leadEmail.trim() && !leadEmail.includes('@')) {
      nextErrors.email = 'Nhập địa chỉ email có ký tự @, ví dụ ten@donvi.vn.';
    }
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFormStatus(`Vui lòng kiểm tra lại ${Object.keys(nextErrors).length} mục đánh dấu bên trên.`);
      const firstId = nextErrors.name ? 'f-name' : nextErrors.phone ? 'f-phone' : 'f-email';
      document.getElementById(firstId)?.focus();
      return;
    }

    setSubmitting(true);
    setFormStatus('Đang gửi yêu cầu tư vấn...');
    try {
      await onSubmitLead?.({
        name: leadName.trim(),
        phone: leadPhone.trim(),
        email: leadEmail.trim(),
        note: leadNote.trim(),
      });
      setFormStatus('Đã tiếp nhận yêu cầu tư vấn. Đội ngũ AgriMentor sẽ liên hệ trong 24 giờ làm việc.');
      setLeadName('');
      setLeadPhone('');
      setLeadEmail('');
      setLeadNote('');
    } catch {
      setFormStatus('Chưa gửi được yêu cầu lúc này. Vui lòng thử lại sau ít phút.');
    } finally {
      setSubmitting(false);
    }
  };

  const ws = WORKSPACES[activeWorkspace];
  const userPortalLabel =
    currentUser?.role === 'enterprise'
      ? 'Doanh nghiệp'
      : currentUser?.role === 'expert'
      ? 'Chuyên gia'
      : 'Nông dân / HTX';

  const handlePrimaryAction = () => {
    setMobileMenuOpen(false);
    onOpenPortal(currentUser?.role || 'farmer');
  };

  return (
    <div ref={rootRef} style={{ display: 'contents' }}>
      {/* FIXED NAVBAR (nav--centre with dots mark & skip-link) */}
      <header className={`nav nav--centre ${mobileMenuOpen ? 'is-open' : ''}`}>
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">
            Chuyển tới nội dung
          </a>
          <a className="nav__logo" href="#top">
            <span className="mark" data-mark="dots" aria-hidden="true" />
            AgriMentor
          </a>

          <nav className="nav__links" aria-label="Điều hướng chính">
            <div className="nav__item">
              <a className="nav__link" href="#san-pham" onClick={() => setMobileMenuOpen(false)}>
                Sản phẩm
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#quy-trinh" onClick={() => setMobileMenuOpen(false)}>
                Quy trình
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#nang-luc" onClick={() => setMobileMenuOpen(false)}>
                Năng lực
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#pricing" onClick={() => setMobileMenuOpen(false)}>
                Bảng giá
              </a>
            </div>
            <div className="nav__item">
              <a className="nav__link" href="#faq" onClick={() => setMobileMenuOpen(false)}>
                Hỏi đáp
              </a>
            </div>
          </nav>

          <div className="nav__actions">
            {currentUser ? (
              <button
                type="button"
                className="nav__link"
                style={{ background: 'none', border: 0, cursor: 'pointer' }}
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout?.();
                }}
              >
                Đăng xuất ({userPortalLabel})
              </button>
            ) : (
              <button
                type="button"
                className="nav__link"
                style={{ background: 'none', border: 0, cursor: 'pointer' }}
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth?.('login', 'farmer');
                }}
              >
                Đăng nhập
              </button>
            )}
            <button type="button" className="btn btn--primary" onClick={handlePrimaryAction}>
              Dùng thử miễn phí
              <ArrowIcon />
            </button>
          </div>

          <button
            className="nav__toggle"
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-label="Mở menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path
                d="M2 5h14M2 13h14"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </header>

      <main id="top">
        {/* SCREEN 1: HERO TRIPTYCH */}
        <section className="hero hero--triptych" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text grid hero__grid">
              <div className="span-3">
                <h1 id="hero-h">Canh tác chuẩn VietGAP và truy xuất QR</h1>
                <p className="hero__lead">
                  Ghi nhật ký điện tử, khóa cách ly PHI và xuất tem QR chống giả chuẩn 372/2026/NĐ-CP cho nông sản Việt.
                </p>
              </div>

              <div
                className="ly-collage span-6 start-4"
                role="img"
                aria-label="Ba giao diện hoạt động của AgriMentor: hồ sơ sơ kiểm mã QR, trợ lý AI kiểm soát vật tư và kết nối thu mua doanh nghiệp"
                onMouseEnter={() => {
                  if (!collagePaused) setCollageIndex((c) => (c + 1) % COLLAGE_COUNT);
                }}
              >
                <div
                  className={`ly-collage__set ${collageIndex === 0 ? 'is-on' : ''}`}
                  aria-hidden={collageIndex !== 0}
                >
                  <div className="ly-piece am-card-qr" style={{ left: '4%', top: '6%', width: '54%' }}>
                    <span className="am-code">LÔ #AM-RICE-2026-089</span>
                    <h4>Lúa ST25 · Sóc Trăng</h4>
                    <div className="am-row">
                      <span>Sơ kiểm VietGAP Mức 1</span>
                      <span className="am-ok">92% Đạt</span>
                    </div>
                    <div className="am-row">
                      <span>Cách ly PHI an toàn</span>
                      <strong>16 / 7 ngày</strong>
                    </div>
                    <div className="am-row">
                      <span>Trạng thái tem QR</span>
                      <span className="am-ok">Đã mở khóa</span>
                    </div>
                  </div>
                  <div
                    className="ly-piece am-card-pin"
                    style={{ left: '53%', top: '44%', width: '43%', height: '50%' }}
                  >
                    <small>Xác thực PIN cào 1 lần</small>
                    <div className="am-pin-num">839 201</div>
                    <small>Chưa phát hiện quét trùng · Hợp lệ</small>
                  </div>
                  <div className="ly-piece am-card-chip" style={{ left: '7%', top: '68%', width: '43%' }}>
                    <span className="am-lbl">Quy chuẩn 2026</span>
                    <div className="am-val">
                      <span>Nghị định 372</span>
                      <em>Sẵn sàng</em>
                    </div>
                  </div>
                </div>

                <div
                  className={`ly-collage__set ${collageIndex === 1 ? 'is-on' : ''}`}
                  aria-hidden={collageIndex !== 1}
                >
                  <div className="ly-piece am-card-qr" style={{ left: '4%', top: '7%', width: '56%' }}>
                    <span className="am-code">TRỢ LÝ NÔNG HỌC AI · 9 CÂY</span>
                    <h4>Tưới ngập khô xen kẽ AWD</h4>
                    <div className="am-row">
                      <span>Giai đoạn cây lúa</span>
                      <strong>Đẻ nhánh (N42)</strong>
                    </div>
                    <div className="am-row">
                      <span>Chế phẩm sinh học Bt</span>
                      <span className="am-ok">PHI 0–1 ngày</span>
                    </div>
                    <div className="am-row">
                      <span>Độ ẩm ruộng đo được</span>
                      <strong>-15 cm</strong>
                    </div>
                  </div>
                  <div className="ly-piece am-card-alert" style={{ left: '50%', top: '46%', width: '46%' }}>
                    <strong>Cảnh báo chặn vật tư cấm</strong>
                    <span>Phát hiện hoạt chất Chlorpyrifos trong đề xuất phun. Tự động khóa xuất tem QR.</span>
                  </div>
                  <div className="ly-piece am-card-chip" style={{ left: '7%', top: '69%', width: '40%' }}>
                    <span className="am-lbl">Chuyển ca chuyên gia</span>
                    <div className="am-val">
                      <span>SLA phản hồi</span>
                      <em>&lt; 2 giờ</em>
                    </div>
                  </div>
                </div>

                <div
                  className={`ly-collage__set ${collageIndex === 2 ? 'is-on' : ''}`}
                  aria-hidden={collageIndex !== 2}
                >
                  <div className="ly-piece am-card-qr" style={{ left: '4%', top: '6%', width: '56%' }}>
                    <span className="am-code">KẾT NỐI THU MUA B2B</span>
                    <h4>Hợp tác xã Nông nghiệp Xanh</h4>
                    <div className="am-row">
                      <span>Sản lượng cam kết</span>
                      <strong>15 tấn / vụ</strong>
                    </div>
                    <div className="am-row">
                      <span>Điểm tuân thủ vườn</span>
                      <span className="am-ok">88% VietGAP</span>
                    </div>
                    <div className="am-row">
                      <span>Kiểm định độc lập Mức 2</span>
                      <span className="am-ok">Đủ điều kiện</span>
                    </div>
                  </div>
                  <div
                    className="ly-piece am-card-pin"
                    style={{ left: '52%', top: '45%', width: '44%', height: '49%' }}
                  >
                    <small>Khớp nối hai chiều</small>
                    <div className="am-pin-num" style={{ fontSize: 'max(14px, 3cqw)', letterSpacing: '0' }}>
                      Đề nghị #M6-204
                    </div>
                    <small>Chấp nhận hợp đồng điện tử ngay trên cổng</small>
                  </div>
                  <div className="ly-piece am-card-chip" style={{ left: '7%', top: '70%', width: '42%' }}>
                    <span className="am-lbl">Xuất khẩu Châu Âu</span>
                    <div className="am-val">
                      <span>Tiêu chuẩn EUDR</span>
                      <em>Đạt</em>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="am-collage-pause"
                  aria-label={collagePaused ? 'Tiếp tục chuyển cảnh minh họa' : 'Tạm dừng chuyển cảnh minh họa'}
                  aria-pressed={collagePaused}
                  onClick={() => setCollagePaused((p) => !p)}
                >
                  {collagePaused ? (
                    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                      <path d="M4 2.5l7 4.5-7 4.5z" fill="currentColor" />
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                      <path d="M4 2.5h2v9H4zm4 0h2v9H8z" fill="currentColor" />
                    </svg>
                  )}
                </button>
              </div>

              <div className="span-3 start-10 hero__cta">
                <button type="button" className="btn btn--primary" onClick={handlePrimaryAction}>
                  Dùng thử miễn phí
                  <ArrowIcon />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SCREEN 2: LIVE APP-FRAME SHOWING THE PRODUCT (kit window + chat fragments) */}
        <section className="section" id="san-pham" aria-labelledby="san-pham-h">
          <div className="wrap">
            <div className="section-head section-head--row">
              <div>
                <h2 id="san-pham-h">
                  Không gian quản lý 3 cổng AgriMentor.{' '}
                  <span className="muted">Từ nhật ký đến tem QR.</span>
                </h2>
              </div>
              <button
                type="button"
                className="link"
                style={{ background: 'none', border: 0, cursor: 'pointer' }}
                onClick={() => onOpenSampleTrace?.()}
              >
                Xem trang truy xuất mẫu
              </button>
            </div>

            <div className="ui app fill" role="region" aria-label="Bảng làm việc AgriMentor theo vai trò">
              <div className="app__pane app__pane--list">
                <div className="ui ui-panel ui-win" data-ui="window">
                  <div className="ui-win__bar">
                    <span className="ui-dots" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="ui-win__crumb">
                      AgriMentor <i>/</i> <b>{ws.crumb}</b>
                    </span>
                    <span className="ui-spacer" />
                    <button
                      type="button"
                      className="ui-btn ui-btn--sm"
                      onClick={() => onOpenPortal(ws.id)}
                    >
                      {ws.ctaLabel}
                    </button>
                  </div>
                  <div className="ui-win__body">
                    <nav className="ui-win__side" aria-label="Chọn cổng vai trò">
                      {Object.values(WORKSPACES).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveWorkspace(item.id)}
                          className={`ui-win__nav ui-win__nav-btn ${
                            activeWorkspace === item.id ? 'is-on' : ''
                          }`}
                        >
                          {item.label}
                          <em>{item.count}</em>
                        </button>
                      ))}
                    </nav>
                    <div className="ui-win__main">
                      <div className="ui-win__cols" aria-hidden="true">
                        <span>Đơn vị</span>
                        <span>Hoạt động</span>
                        <span>Trạng thái</span>
                        <span>Mã</span>
                      </div>
                      <ul className="ui-win__rows">
                        {ws.rows.map((r) => (
                          <li key={r.id} className="ui-win__row" data-row>
                            <span className="ui-avatar" data-tone={r.tone}>
                              {r.id.slice(-2)}
                            </span>
                            <span className="ui-win__who">{r.who}</span>
                            <span className="ui-win__sub">{r.sub}</span>
                            <span className={`ui-win__st ${r.cls}`} data-st>
                              {r.status}
                            </span>
                            <span className="ui-win__age">{r.id}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div className="app__pane app__pane--open">
                <div className="ui ui-panel ui-chat" data-ui="chat">
                  <div className="ui-head">
                    <span className="ui-agent" aria-hidden="true" />
                    <div className="ui-title">Trợ lý AgriMentor</div>
                    <span className="ui-chat__online">Trực tuyến</span>
                    <span className="ui-spacer" />
                  </div>
                  <div className="ui-chat__body">
                    <div className="ui-chat__day">Hôm nay · 09:41</div>
                    <div className="ui-msg ui-msg--me" data-chat-q>
                      <span className="ui-msg__text">{ws.question}</span>
                    </div>
                    <div className="ui-msg ui-msg--bot" data-chat-a>
                      <span className="ui-agent ui-msg__av" aria-hidden="true" />
                      <span className="ui-msg__col">
                        <span className="ui-chat__answer">{ws.answer}</span>
                        <span className="ui-chat__srcs">
                          <span className="ui-chat__src">
                            <svg className="ui-icon" viewBox="0 0 16 16" aria-hidden="true">
                              <path d="M4 2.5h5l3 3v8H4z" />
                              <path d="M9 2.5v3h3" />
                            </svg>
                            {ws.source}
                          </span>
                        </span>
                      </span>
                    </div>
                  </div>
                  <div className="ui-chat__input">
                    <span className="ui-chat__ph">Hỏi về tiêu chuẩn GAP hoặc PHI...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SCREEN 3-4: PINNED-CHAPTERS MOMENT */}
        <section
          className="section"
          id="quy-trinh"
          style={{ '--h': 2 }}
          data-moment="pinned-chapters"
          aria-labelledby="quy-trinh-h"
        >
          <div className="wrap mo-pc__grid">
            <div className="mo-pc__text">
              <h2 id="quy-trinh-h">Quy trình 3 bước chuẩn VietGAP</h2>
              <ol className="mo-pc__steps">
                <li className="mo-pc__step">
                  <h3>01 · Ghi nhật ký đồng ruộng 9 cây trồng</h3>
                  <p>
                    Chọn giống, nhận lịch chăm sóc theo ngày tuổi và lưu nhanh phân bón, thuốc BVTV trong 30 giây.
                  </p>
                  <figure className="mo-pc__visual">
                    <div className="ui ui-panel ui-checks" data-ui="checklist">
                      <div className="ui-checks__head">
                        <div className="ui-title">Nhật ký vụ Đông Xuân · ST25</div>
                        <span className="ui-spacer" />
                        <div className="ui-meta">4 / 4</div>
                      </div>
                      <div className="ui-checks__bar">
                        <i style={{ '--k': 0.92 }} />
                      </div>
                      <ul className="ui-checks__list">
                        <li className="ui-check is-done">
                          <span className="ui-check__box">
                            <svg viewBox="0 0 16 16" aria-hidden="true">
                              <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                            </svg>
                          </span>
                          <span className="ui-check__label">Xuống giống &amp; làm đất ngày 01</span>
                        </li>
                        <li className="ui-check is-done">
                          <span className="ui-check__box">
                            <svg viewBox="0 0 16 16" aria-hidden="true">
                              <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                            </svg>
                          </span>
                          <span className="ui-check__label">Tưới AWD (-15 cm) · Bt sinh học</span>
                        </li>
                      </ul>
                    </div>
                  </figure>
                </li>

                <li className="mo-pc__step">
                  <h3>02 · Khóa cách ly PHI và sơ kiểm Mức 1</h3>
                  <p>
                    Hệ thống chấm điểm 14 tiêu chí TCVN 11892-1:2026 và chặn xuất mã QR nếu còn dư lượng hoặc vật tư cấm.
                  </p>
                  <figure className="mo-pc__visual">
                    <div className="ui ui-panel ui-toggles" data-ui="toggles">
                      <div className="ui-head">
                        <div className="ui-title">Bộ lọc an toàn trước thu hoạch</div>
                        <span className="ui-spacer" />
                        <div className="ui-meta">Đạt 92%</div>
                      </div>
                      <ul className="ui-toggles__list">
                        <li className="ui-tg">
                          <span className="ui-tg__text">
                            <span className="ui-tg__label">Đạt tối thiểu 80% tiêu chí VietGAP</span>
                            <span className="ui-tg__sub">Hiện đạt 92% trên 14 hạng mục</span>
                          </span>
                          <span className="ui-switch is-on" aria-hidden="true">
                            <i />
                          </span>
                        </li>
                        <li className="ui-tg">
                          <span className="ui-tg__text">
                            <span className="ui-tg__label">Đủ cách ly PHI &amp; không vật tư cấm</span>
                            <span className="ui-tg__sub">16 / 7 ngày · Chặn Chlorpyrifos</span>
                          </span>
                          <span className="ui-switch is-on" aria-hidden="true">
                            <i />
                          </span>
                        </li>
                      </ul>
                    </div>
                  </figure>
                </li>

                <li className="mo-pc__step">
                  <h3>03 · Xuất tem QR PIN 6 số và bán B2B</h3>
                  <p>
                    Người mua quét QR xem toàn bộ lịch sử canh tác, xác thực PIN chống giả và gửi đề nghị thu mua cho HTX.
                  </p>
                  <figure className="mo-pc__visual">
                    <div className="ui ui-notify" data-ui="notify">
                      <ul className="ui-notify__list">
                        <li className="ui-note">
                          <span className="ui-avatar ui-note__av" data-tone="1">
                            QR
                          </span>
                          <span className="ui-note__text">
                            <span className="ui-note__title">
                              Lô AM-RICE-2026-089 mở khóa QR<time>vừa xong</time>
                            </span>
                            <span className="ui-note__body">PIN chống giả 839 201 · 1 lần xác thực</span>
                          </span>
                        </li>
                        <li className="ui-note">
                          <span className="ui-avatar ui-note__av" data-tone="3">
                            B2
                          </span>
                          <span className="ui-note__text">
                            <span className="ui-note__title">
                              Đề nghị thu mua 15 tấn ST25<time>4p</time>
                            </span>
                            <span className="ui-note__body">Khớp chuẩn VietGAP &amp; Nghị định 372</span>
                          </span>
                        </li>
                      </ul>
                    </div>
                  </figure>
                </li>
              </ol>
            </div>
            <div className="mo-pc__visuals frame" />
          </div>
        </section>

        {/* SCREEN 5-6: FEATURES-2X2 (.g2 across 2 exact screens) */}
        <section className="section g2 ground-surface" id="nang-luc" aria-labelledby="nang-luc-h">
          <div className="wrap">
            <div className="group">
              <div className="section-head">
                <h2 id="nang-luc-h">
                  Bốn tính năng cho 9 cây trồng VietGAP.{' '}
                  <span className="muted">Sẵn sàng SRP và EUDR.</span>
                </h2>
              </div>

              <div className="grid">
                <article className="card card--row card--open span-6">
                  <h3>Chuẩn hóa lộ trình 9 cây trồng</h3>
                  <p>
                    Đồng bộ quy trình Lúa, Sầu riêng, Cà phê, Xoài, Thanh long, Cà chua, Dưa chuột, Bưởi và Hồ tiêu.
                  </p>
                  <div className="panel">
                    <div className="stage stage--fade-b">
                      <div
                        className="at-rise fit"
                        style={{ '--fit-max': '400px', '--ax': 'max(24px, 50% - 200px)', '--ay': '20px', '--ay-sm': '12px' }}
                      >
                        <div className="ui ui-panel ui-checks" data-ui="checklist">
                          <div className="ui-checks__head">
                            <div className="ui-title">Bộ tiêu chí cây trồng 2026</div>
                            <span className="ui-spacer" />
                            <div className="ui-meta">9 / 9</div>
                          </div>
                          <div className="ui-checks__bar">
                            <i style={{ '--k': 1 }} />
                          </div>
                          <ul className="ui-checks__list">
                            <li className="ui-check is-done">
                              <span className="ui-check__box">
                                <svg viewBox="0 0 16 16" aria-hidden="true">
                                  <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                                </svg>
                              </span>
                              <span className="ui-check__label">Lúa ST25 · SRP &amp; AWD</span>
                            </li>
                            <li className="ui-check is-done">
                              <span className="ui-check__box">
                                <svg viewBox="0 0 16 16" aria-hidden="true">
                                  <path d="m4.5 8.2 2.3 2.3 4.7-5" />
                                </svg>
                              </span>
                              <span className="ui-check__label">Cà phê &amp; Hồ tiêu · EUDR</span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>

                <article className="card card--row card--open span-6">
                  <h3>Chặn vật tư cấm và vượt cấp AI 24/7</h3>
                  <p>
                    Tự động cảnh báo hoạt chất cấm và chuyển phiếu ca bệnh kèm ảnh lá cho Chuyên gia nông học.
                  </p>
                  <div className="panel">
                    <div className="stage stage--fade-b">
                      <div
                        className="at-rise fit"
                        style={{ '--fit-max': '400px', '--ax': 'max(24px, 50% - 200px)', '--ay': '20px', '--ay-sm': '12px' }}
                      >
                        <div className="ui ui-panel ui-chat" data-ui="chat">
                          <div className="ui-head">
                            <span className="ui-agent" aria-hidden="true" />
                            <div className="ui-title">Cảnh báo AI</div>
                            <span className="ui-chat__online">Bảo vệ PHI</span>
                            <span className="ui-spacer" />
                          </div>
                          <div className="ui-chat__body">
                            <div className="ui-msg ui-msg--me">
                              <span className="ui-msg__text">Có phun được Chlorpyrifos không?</span>
                            </div>
                            <div className="ui-msg ui-msg--bot">
                              <span className="ui-agent ui-msg__av" aria-hidden="true" />
                              <span className="ui-msg__col">
                                <span className="ui-chat__answer">
                                  Đã chặn. Hoạt chất này thuộc danh mục cấm; gợi ý dùng chế phẩm sinh học Bt.
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            </div>

            <div className="group">
              <div className="grid">
                <article className="card card--row card--open span-6">
                  <h3>Xác thực tem QR kèm PIN 6 số</h3>
                  <p>
                    Mỗi lô hàng có mã QR công khai cùng mã PIN dùng một lần để phát hiện tem giả khi quét.
                  </p>
                  <div className="panel">
                    <div className="stage stage--fade-b">
                      <div
                        className="at-rise fit"
                        style={{ '--fit-max': '400px', '--ax': 'max(24px, 50% - 200px)', '--ay': '20px', '--ay-sm': '12px' }}
                      >
                        <div className="ui ui-notify" data-ui="notify">
                          <ul className="ui-notify__list">
                            <li className="ui-note">
                              <span className="ui-avatar ui-note__av" data-tone="1">
                                89
                              </span>
                              <span className="ui-note__text">
                                <span className="ui-note__title">
                                  Lô AM-RICE-2026-089<time>Lượt #1</time>
                                </span>
                                <span className="ui-note__body">PIN 839 201 hợp lệ · Nguồn gốc thật</span>
                              </span>
                            </li>
                            <li className="ui-note">
                              <span className="ui-avatar ui-note__av" data-tone="5">
                                !
                              </span>
                              <span className="ui-note__text">
                                <span className="ui-note__title">
                                  Cảnh báo quét lặp khác vị trí<time>Giám sát</time>
                                </span>
                                <span className="ui-note__body">Tự động báo về chủ lô hàng và HTX</span>
                              </span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>

                <article className="card card--row card--open span-6">
                  <h3>Sơ kiểm Mức 1 và thu mua B2B</h3>
                  <p>
                    Vùng trồng đạt ngưỡng 80% trở lên được ghép nối trực tiếp với doanh nghiệp thu mua và kiểm định Mức 2.
                  </p>
                  <div className="panel">
                    <div className="stage stage--fade-b">
                      <div
                        className="at-rise fit"
                        style={{ '--fit-max': '400px', '--ax': 'max(24px, 50% - 200px)', '--ay': '20px', '--ay-sm': '12px' }}
                      >
                        <div className="ui ui-panel ui-toggles" data-ui="toggles">
                          <div className="ui-head">
                            <div className="ui-title">Điều kiện xuất khẩu &amp; B2B</div>
                            <span className="ui-spacer" />
                            <div className="ui-meta">2 / 2 bật</div>
                          </div>
                          <ul className="ui-toggles__list">
                            <li className="ui-tg">
                              <span className="ui-tg__text">
                                <span className="ui-tg__label">Sơ kiểm TCVN 11892-1:2026</span>
                                <span className="ui-tg__sub">Đạt ngưỡng tối thiểu 80%</span>
                              </span>
                              <span className="ui-switch is-on" aria-hidden="true">
                                <i />
                              </span>
                            </li>
                            <li className="ui-tg">
                              <span className="ui-tg__text">
                                <span className="ui-tg__label">Kết nối đơn hàng Doanh nghiệp</span>
                                <span className="ui-tg__sub">Ký kết hợp đồng thu mua B2B</span>
                              </span>
                              <span className="ui-switch is-on" aria-hidden="true">
                                <i />
                              </span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* SCREEN 7: DECREE 372 + PROOF NUMBERS (counter-rolls moment, split-pair k=7) */}
        <section className="section" id="nghi-dinh-372" aria-labelledby="decree-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="decree-h">
                Đáp ứng Nghị định 372/2026/NĐ-CP.{' '}
                <span className="muted">Sẵn sàng kiểm định Mức 2.</span>
              </h2>
              <p>
                Toàn bộ dữ liệu nhật ký mùa vụ, phiếu sử dụng thuốc bảo vệ thực vật và lịch sử quét mã được chuẩn hóa sẵn sàng cho tổ chức chứng nhận độc lập.
              </p>
            </div>
            <div className="grid grid--top fill">
              <div className="span-5 stack-4">
                <ul className="rows">
                  <li>
                    <span className="rows__name">TCVN 11892-1:2026</span>
                    <span className="rows__value">14 tiêu chí VietGAP</span>
                  </li>
                  <li>
                    <span className="rows__name">TCVN 12850:2019</span>
                    <span className="rows__value">Chuẩn truy xuất dữ liệu</span>
                  </li>
                  <li>
                    <span className="rows__name">Nghị định 372/2026/NĐ-CP</span>
                    <span className="rows__value">PIN 6 số chống giả</span>
                  </li>
                  <li>
                    <span className="rows__name">Quy chuẩn SRP và EUDR</span>
                    <span className="rows__value">Lưu trữ 24 tháng</span>
                  </li>
                  <li>
                    <span className="rows__name">Nhật ký chỉnh sửa &amp; ngoại tuyến</span>
                    <span className="rows__value">Lưu vết 100%</span>
                  </li>
                </ul>
                <div>
                  <button
                    type="button"
                    className="link"
                    style={{ background: 'none', border: 0, cursor: 'pointer' }}
                    onClick={() => onOpenSampleTrace?.()}
                  >
                    Kiểm tra lô mẫu AM-RICE-2026-089
                  </button>
                </div>
              </div>

              <div className="span-6 start-7 am-stats" data-moment="counter-rolls">
                <div className="am-stat">
                  <p className="t-stat">300 hộ</p>
                  <p className="t-small muted">mục tiêu thí điểm 2026–2027</p>
                </div>
                <div className="am-stat">
                  <p className="t-stat">9 cây</p>
                  <p className="t-small muted">quy trình chuẩn hóa theo tuổi cây</p>
                </div>
                <div className="am-stat">
                  <p className="t-stat">80%</p>
                  <p className="t-small muted">ngưỡng tối thiểu mở khóa mã QR</p>
                </div>
                <div className="am-stat">
                  <p className="t-stat">24 tháng</p>
                  <p className="t-small muted">lưu vết nhật ký phục vụ hậu kiểm</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SCREEN 7: PRICING (id="pricing", clean 3 plans with 24px icons, secondary buttons) */}
        <section className="section ground-surface" id="pricing" aria-labelledby="bang-gia-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="bang-gia-h">
                Bảng giá 3 gói dịch vụ AgriMentor.{' '}
                <span className="muted">Miễn phí cho hộ cá thể.</span>
              </h2>
            </div>
            <div className="grid">
              {PLANS.map((plan) => (
                <article
                  key={plan.id}
                  className={`am-plan span-4 ${plan.featured ? 'am-plan--featured' : ''}`}
                >
                  <div>
                    <div className="am-plan__head">
                      <p className="t-label muted" style={{ margin: 0 }}>
                        {plan.name}
                      </p>
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        aria-hidden="true"
                        style={{ color: 'var(--p-accent)', flex: 'none' }}
                      >
                        <rect x="4" y="4" width="16" height="16" rx="4" />
                        <path d="M8.5 12.2l2.3 2.3 4.7-5" />
                      </svg>
                    </div>
                    <p className="am-plan__price" style={{ marginTop: '8px' }}>
                      {plan.price}
                    </p>
                    <p className="t-small muted" style={{ margin: '4px 0 0' }}>
                      {plan.unit}
                    </p>
                  </div>
                  <ul>
                    {plan.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    style={{ width: '100%' }}
                    onClick={() => {
                      if (plan.id === 'coop_enterprise') {
                        document.getElementById('faq')?.scrollIntoView({ behavior: 'auto' });
                      } else if (onSelectPlan) {
                        onSelectPlan(plan.id);
                      } else {
                        onOpenPortal('farmer');
                      }
                    }}
                  >
                    {plan.cta}
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SCREEN 8: OPEN FAQ & CONSULTATION FORM (id="faq", span-5 / span-6 start-7 matching split-pair) */}
        <section className="section" id="faq" aria-labelledby="lien-he-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="lien-he-h">Câu hỏi thường gặp về AgriMentor và VietGAP</h2>
            </div>
            <div className="grid grid--top fill">
              <div className="span-5 faq">
                {FAQS.map((item) => (
                  <details key={item.q} className="faq__item" open>
                    <summary>{item.q}</summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>

              <div className="span-6 start-7">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
                  <h3 style={{ margin: 0 }}>Đặt lịch tư vấn VietGAP trong 24 giờ</h3>
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                    style={{ color: 'var(--p-accent)', flex: 'none' }}
                  >
                    <path d="M4 6h16v12H4z" />
                    <path d="m4 7 8 6 8-6" />
                  </svg>
                </div>

                <form
                  className="form"
                  action="mailto:lienhe@agrimentor.example"
                  method="post"
                  encType="text/plain"
                  data-endpoint="/api/leads"
                  onSubmit={handleLeadSubmit}
                  noValidate
                >
                  <div className="field">
                    <label htmlFor="f-name">Họ tên người phụ trách</label>
                    <input
                      id="f-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      aria-invalid={fieldErrors.name ? 'true' : undefined}
                      aria-describedby="f-name-err"
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                    />
                    <p className="field__error" id="f-name-err" hidden={!fieldErrors.name}>
                      {fieldErrors.name}
                    </p>
                  </div>

                  <div className="field">
                    <label htmlFor="f-phone">Số điện thoại liên hệ</label>
                    <input
                      id="f-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      aria-invalid={fieldErrors.phone ? 'true' : undefined}
                      aria-describedby="f-phone-err"
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                    />
                    <p className="field__error" id="f-phone-err" hidden={!fieldErrors.phone}>
                      {fieldErrors.phone}
                    </p>
                  </div>

                  <div className="field">
                    <label htmlFor="f-email">Email nhận tài liệu (tùy chọn)</label>
                    <input
                      id="f-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      aria-invalid={fieldErrors.email ? 'true' : undefined}
                      aria-describedby="f-email-err"
                      value={leadEmail}
                      onChange={(e) => setLeadEmail(e.target.value)}
                    />
                    <p className="field__error" id="f-email-err" hidden={!fieldErrors.email}>
                      {fieldErrors.email}
                    </p>
                  </div>

                  <div className="field">
                    <label htmlFor="f-note">Cây trồng và quy mô dự kiến</label>
                    <input
                      id="f-note"
                      name="note"
                      type="text"
                      value={leadNote}
                      onChange={(e) => setLeadNote(e.target.value)}
                    />
                  </div>

                  <div className="btn-row">
                    <button type="submit" className="btn btn--secondary" disabled={submitting}>
                      Đặt lịch tư vấn
                    </button>
                  </div>
                  <p className="form__status" role="status" data-form-status>
                    {formStatus}
                  </p>
                  <p className="t-small muted">
                    Đội ngũ kỹ thuật phản hồi trong vòng 24 giờ làm việc.
                  </p>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* CLOSING & FOOTER (footer-columns + close-word) */}
      <footer className="footer closing" id="contact" aria-labelledby="close-h">
        <div className="wrap">
          <div className="closing__cta close--word">
            <div className="section-head--split">
              <div>
                <h2 id="close-h">Bắt đầu vụ mùa chuẩn VietGAP</h2>
                <p className="t-lead">
                  Dùng thử miễn phí đầy đủ nhật ký điện tử, sơ kiểm và xuất mã QR.
                </p>
              </div>
              <button type="button" className="btn btn--primary" onClick={handlePrimaryAction}>
                Dùng thử miễn phí
                <ArrowIcon />
              </button>
            </div>
            <p className="close__word" aria-hidden="true">
              AgriMentor
            </p>
          </div>

          <div className="closing__links">
            <div className="grid">
              <div className="span-4 stack-4">
                <a className="nav__logo" href="#top">
                  <span className="mark" data-mark="dots" aria-hidden="true" />
                  AgriMentor
                </a>
                <p className="footer__lede">
                  Nền tảng canh tác chuẩn quốc tế và truy xuất nguồn gốc QR cho nông sản Việt Nam.
                </p>
              </div>
              <div className="span-2 start-7 footer__col">
                <h3>Vai trò</h3>
                <ul>
                  <li>
                    <button
                      type="button"
                      style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', color: 'inherit', font: 'inherit' }}
                      onClick={() => onOpenPortal('farmer')}
                    >
                      Người canh tác
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', color: 'inherit', font: 'inherit' }}
                      onClick={() => onOpenPortal('enterprise')}
                    >
                      Doanh nghiệp
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', color: 'inherit', font: 'inherit' }}
                      onClick={() => onOpenPortal('expert')}
                    >
                      Chuyên gia
                    </button>
                  </li>
                </ul>
              </div>
              <div className="span-2 footer__col">
                <h3>Tiêu chuẩn</h3>
                <ul>
                  <li>
                    <a href="#nghi-dinh-372">TCVN 11892-1</a>
                  </li>
                  <li>
                    <a href="#nghi-dinh-372">Nghị định 372</a>
                  </li>
                  <li>
                    <a href="#nghi-dinh-372">TCVN 12850</a>
                  </li>
                </ul>
              </div>
              <div className="span-2 footer__col">
                <h3>Điều hướng</h3>
                <ul>
                  <li>
                    <a href="#san-pham">Sản phẩm</a>
                  </li>
                  <li>
                    <a href="#quy-trinh">Quy trình</a>
                  </li>
                  <li>
                    <a href="#pricing">Bảng giá</a>
                  </li>
                  <li>
                    <a href="#faq">Đặt lịch</a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="footer__legal">
              <span>
                © 2026 AgriMentor · Hỗ trợ sơ kiểm Mức 1 và kết nối kiểm định Mức 2, không tự cấp chứng nhận thay tổ chức được công nhận.
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
