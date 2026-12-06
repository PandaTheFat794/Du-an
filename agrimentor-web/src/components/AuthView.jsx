import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Sprout,
  Building2,
  UserCheck,
  Lock,
  LogIn,
  UserPlus,
  ArrowLeft,
  AlertTriangle,
  KeyRound,
} from 'lucide-react';
import { EXPERT_CATEGORIES } from '../data/mockData';

const ROLE_OPTIONS = [
  {
    id: 'farmer',
    title: 'Nông dân / HTX',
    desc: 'Tư vấn kỹ thuật theo giai đoạn, nhật ký PHI, Sơ kiểm Mức 1 & gửi mẫu Mức 2.',
    icon: Sprout,
    sampleEmail: 'nongdan@agrimentor.vn',
  },
  {
    id: 'enterprise',
    title: 'Doanh nghiệp',
    desc: 'Lọc vùng trồng đạt chuẩn, xem QR truy xuất và gửi đề nghị thu mua.',
    icon: Building2,
    sampleEmail: 'doanhnghiep@agrimentor.vn',
  },
  {
    id: 'expert',
    title: 'Chuyên gia',
    desc: 'Tiếp nhận câu hỏi kỹ thuật (SLA 24h), xác nhận lịch hẹn và thẩm định vùng trồng.',
    icon: UserCheck,
    sampleEmail: 'chuyengia@agrimentor.vn',
  },
];

export default function AuthView({
  initialMode = 'login',
  initialRole = 'farmer',
  onLogin,
  onRegister,
  onSubmitLead,
  onBackHome,
}) {
  const [mode, setMode] = useState(initialMode); // login | register
  const [role, setRole] = useState(initialRole);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [taxCode, setTaxCode] = useState('');
  const [experience, setExperience] = useState('');
  const [expertApplicationSent, setExpertApplicationSent] = useState(false);
  const [region, setRegion] = useState('Lâm Đồng (Rau & Cây ăn quả)');
  const [specialty, setSpecialty] = useState(EXPERT_CATEGORIES[1]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setRole(initialRole);
  }, [initialRole]);

  const handleSubmitLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim()) {
      setError('Vui lòng nhập Email hoặc Số điện thoại.');
      return;
    }
    if (!password) {
      setError('Vui lòng nhập mật khẩu.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await onLogin(identifier.trim(), password);
      if (!result.ok) {
        setError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      setError('Vui lòng nhập họ và tên đầy đủ.');
      return;
    }
    if (!identifier.trim()) {
      setError('Vui lòng nhập Email hoặc Số điện thoại liên hệ.');
      return;
    }

    if (role === 'expert') {
      if (!organization.trim()) {
        setError('Vui lòng nhập Viện / Trường / Đơn vị công tác để thẩm định thẩm quyền.');
        return;
      }
      setSubmitting(true);
      try {
        if (onSubmitLead) {
          await onSubmitLead({
            name: fullName.trim(),
            company: `${organization.trim()} (${specialty})`,
            phone: identifier.trim(),
            email: identifier.includes('@') ? identifier.trim() : '',
            note: `Hồ sơ đăng ký Chuyên gia · Lĩnh vực: ${specialty}${
              experience.trim() ? ` · Kinh nghiệm/Chứng chỉ: ${experience.trim()}` : ''
            }`,
          });
        }
        setExpertApplicationSent(true);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (role === 'enterprise' && !organization.trim()) {
      setError('Vui lòng nhập tên Doanh nghiệp / Đơn vị thu mua.');
      return;
    }
    if (role === 'enterprise' && !/^\d{10,13}(-\d{3})?$/.test(taxCode.trim())) {
      setError('Vui lòng nhập Mã số thuế hợp lệ (10–13 chữ số) để xác minh doanh nghiệp.');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await onRegister({
        role,
        fullName: fullName.trim(),
        identifier: identifier.trim(),
        password,
        organization:
          role === 'enterprise'
            ? `${organization.trim()} (MST: ${taxCode.trim()})`
            : organization.trim(),
        region,
        specialty: '',
      });
      if (!result.ok) {
        setError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const quickLoginDemo = async (sampleEmail) => {
    if (submitting) return;
    setMode('login');
    setIdentifier(sampleEmail);
    setPassword('123456');
    setError('');
    setSubmitting(true);
    try {
      const result = await onLogin(sampleEmail, '123456');
      if (!result.ok) {
        setError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFEFC] py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left: Role explanation */}
        <div className="lg:col-span-5 space-y-5">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Quay lại Trang chủ
          </button>

          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Đăng nhập để bắt đầu làm việc
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Chọn đúng tài khoản Nông dân, Doanh nghiệp hoặc Chuyên gia để quản lý vùng trồng, nhật ký canh tác, kết nối thu mua và hỗ trợ kỹ thuật.
            </p>
          </div>

          <div className="space-y-3">
            {ROLE_OPTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-black/5 bg-white p-4 shadow-soft flex items-start gap-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-slate-900 text-sm">{item.title}</div>
                    <p className="text-slate-600">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Auth Card */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-black/5 bg-white p-6 sm:p-8 shadow-soft space-y-6">
            {/* Tabs */}
            <div className="grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`relative flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
                  mode === 'login'
                    ? 'text-emerald-800'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode === 'login' && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-sm"
                  />
                )}
                <LogIn className="relative z-10 h-4 w-4" />
                <span className="relative z-10">Đăng nhập</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`relative flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
                  mode === 'register'
                    ? 'text-emerald-800'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode === 'register' && (
                  <motion.span
                    layoutId="auth-mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-sm"
                  />
                )}
                <UserPlus className="relative z-10 h-4 w-4" />
                <span className="relative z-10">Đăng ký tài khoản</span>
              </button>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleSubmitLogin} noValidate className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email hoặc Số điện thoại *
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="vd: nongdan@agrimentor.vn hoặc 09xx..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mật khẩu *
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-lg bg-[#1B873F] py-3 text-sm font-semibold text-white hover:bg-[#156B32] disabled:opacity-60"
                >
                  {submitting ? 'Đang xác thực...' : 'Đăng nhập vào hệ thống'}
                </button>

                {/* Quick test accounts */}
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>Tài khoản trải nghiệm nhanh (Mật khẩu: 123456)</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {ROLE_OPTIONS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={submitting}
                        onClick={() => quickLoginDemo(item.sampleEmail)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition disabled:opacity-60 ${
                          role === item.id && identifier === item.sampleEmail
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-100'
                        }`}
                      >
                        {item.title}
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmitRegister} noValidate className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Chọn loại tài khoản *
                  </label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {ROLE_OPTIONS.map((item) => {
                      const Icon = item.icon;
                      const active = role === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setRole(item.id);
                            setError('');
                            setExpertApplicationSent(false);
                          }}
                          className={`flex items-center gap-2 rounded-xl border p-3 text-left text-xs font-bold transition ${
                            active
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-500'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{item.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {role === 'expert' && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950 space-y-1">
                    <div className="font-bold">Yêu cầu thẩm định thẩm quyền Chuyên gia</div>
                    <p className="leading-relaxed">
                      Tài khoản Chuyên gia không mở tự do mà được Ban điều phối AgriMentor cấp sau khi xác minh đơn vị công tác, bằng cấp và chứng chỉ hành nghề nông học / BVTV. Vui lòng gửi hồ sơ liên hệ bên dưới.
                    </p>
                  </div>
                )}

                {role === 'expert' && expertApplicationSent ? (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-2">
                    <div className="text-sm font-bold text-emerald-900">
                      Đã tiếp nhận hồ sơ đăng ký Chuyên gia
                    </div>
                    <p className="text-xs text-emerald-800 leading-relaxed">
                      Ban điều phối sẽ đối chiếu thông tin công tác tại <strong>{organization}</strong> và liên hệ qua <strong>{identifier}</strong> trong vòng 24–48 giờ làm việc để cấp tài khoản chính thức.
                    </p>
                    <button
                      type="button"
                      onClick={() => setExpertApplicationSent(false)}
                      className="text-xs font-bold text-emerald-700 underline"
                    >
                      Gửi hồ sơ khác
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Họ và tên *
                        </label>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Vd: Nguyễn Văn An"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Email hoặc SĐT liên hệ *
                        </label>
                        <input
                          type="text"
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="vd: an@htx.vn hoặc 0912345678"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                        />
                      </div>
                    </div>

                    {role === 'farmer' && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Tên HTX / Tổ hợp tác (nếu có)
                          </label>
                          <input
                            type="text"
                            value={organization}
                            onChange={(e) => setOrganization(e.target.value)}
                            placeholder="Vd: HTX Rau sạch Thí điểm"
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Khu vực / Địa bàn canh tác
                          </label>
                          <select
                            value={region}
                            onChange={(e) => setRegion(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                          >
                            <option value="Lâm Đồng (Rau & Cây ăn quả)">Lâm Đồng (Rau & Cây ăn quả)</option>
                            <option value="Đồng Tháp (Cây ăn quả & Lúa)">Đồng Tháp (Cây ăn quả & Lúa)</option>
                            <option value="Hải Dương (Rau màu xuất khẩu)">Hải Dương (Rau màu xuất khẩu)</option>
                            <option value="Sơn La (Cây ăn quả miền núi)">Sơn La (Cây ăn quả miền núi)</option>
                            <option value="Bình Thuận (Thanh long & Nông sản)">Bình Thuận (Thanh long & Nông sản)</option>
                            <option value="Địa bàn thí điểm 1">Địa bàn thí điểm 1</option>
                            <option value="Địa bàn thí điểm 2">Địa bàn thí điểm 2</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {role === 'enterprise' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Tên Doanh nghiệp / Đơn vị thu mua *
                            </label>
                            <input
                              type="text"
                              value={organization}
                              onChange={(e) => setOrganization(e.target.value)}
                              placeholder="Vd: Công ty Nông sản Sạch"
                              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Mã số thuế (MST) *
                            </label>
                            <input
                              type="text"
                              value={taxCode}
                              onChange={(e) => setTaxCode(e.target.value)}
                              placeholder="Vd: 0312345678"
                              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono"
                            />
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Thông tin doanh nghiệp và Mã số thuế sẽ được đối chiếu xác thực pháp nhân trước khi kích hoạt đầy đủ quyền ký kết thu mua.
                        </p>
                      </div>
                    )}

                    {role === 'expert' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Viện / Trường / Đơn vị công tác *
                            </label>
                            <input
                              type="text"
                              value={organization}
                              onChange={(e) => setOrganization(e.target.value)}
                              placeholder="Vd: Trung tâm Khuyến nông / Học viện Nông nghiệp"
                              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Lĩnh vực chuyên môn
                            </label>
                            <select
                              value={specialty}
                              onChange={(e) => setSpecialty(e.target.value)}
                              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                            >
                              {EXPERT_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Số năm kinh nghiệm / Chứng chỉ hành nghề
                          </label>
                          <input
                            type="text"
                            value={experience}
                            onChange={(e) => setExperience(e.target.value)}
                            placeholder="Vd: 7 năm tư vấn VietGAP, Thạc sĩ Bảo vệ thực vật"
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    )}

                    {role !== 'expert' && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Mật khẩu (≥ 6 ký tự) *
                          </label>
                          <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Xác nhận mật khẩu *
                          </label>
                          <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-lg bg-[#1B873F] py-3 text-sm font-semibold text-white hover:bg-[#156B32] disabled:opacity-60"
                    >
                      {submitting
                        ? 'Đang xử lý...'
                        : role === 'expert'
                          ? 'Gửi hồ sơ thẩm định Chuyên gia'
                          : 'Tạo tài khoản & Bắt đầu làm việc'}
                    </button>
                  </>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
