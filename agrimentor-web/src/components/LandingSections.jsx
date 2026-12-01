import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  ShieldAlert,
  QrCode,
  Activity,
  Users,
  Building2,
  ArrowRight,
  ChevronDown,
  Phone,
  MessageCircle,
  Lock,
  Layers,
  FileCheck2,
  Sprout,
} from 'lucide-react';
import HeroPhoneMockup from './HeroPhoneMockup';
import { PILOT_CROPS, FAQ_ITEMS } from '../data/mockData';

const sectionReveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.38, ease: 'easeOut' },
};

export default function LandingSections({ onOpenPortal, onSubmitLead }) {
  const [openFaq, setOpenFaq] = useState(null);
  const [liveScans, setLiveScans] = useState(1428);
  const [formSent, setFormSent] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    countryCode: '+84',
    phone: '',
    email: '',
    note: '',
  });
  const [cookieAccepted, setCookieAccepted] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setLiveScans((prev) => prev + (Math.random() > 0.5 ? 1 : 0));
    }, 4500);
    return () => clearInterval(id);
  }, []);

  const [showDecreeModal, setShowDecreeModal] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formSubmitting) return;
    setFormError('');
    if (!formData.name.trim()) {
      setFormError('Vui lòng nhập họ và tên.');
      return;
    }
    if (!formData.phone.trim()) {
      setFormError('Vui lòng nhập số điện thoại liên hệ.');
      return;
    }
    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setFormError('Địa chỉ email không hợp lệ.');
      return;
    }
    setFormSubmitting(true);
    try {
      if (onSubmitLead) {
        await onSubmitLead({
          name: formData.name.trim(),
          company: formData.company.trim(),
          phone: `${formData.countryCode} ${formData.phone.trim()}`.trim(),
          email: formData.email.trim(),
          note: formData.note.trim(),
        });
      }
      setFormSent(true);
    } catch {
      setFormError('Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau.');
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <main className="overflow-x-hidden bg-[#F4F8F5] text-[#132A1C]">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#1D5C37] text-[#F5FBF6] py-16 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-28"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1600&q=80')",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#134428]/92 via-[#1B5E37]/86 to-[#226E42]/88"
        />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7 space-y-6">
            <motion.a
              href="#tro-ly-ai"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[13px] font-medium text-[#D8E2DC] hover:bg-white/10"
            >
              <span className="h-2 w-2 rounded-full bg-[#FBBF24]" />
              <span>Canh tác chuẩn VietGAP & Truy xuất nguồn gốc QR</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </motion.a>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.06, ease: 'easeOut' }}
              className="heading-display text-4xl font-bold tracking-tight text-[#F5FBF6] sm:text-5xl lg:text-[3.35rem]"
            >
              Mã QR truy xuất & chống giả nông sản — khách quét là biết hàng thật
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.12, ease: 'easeOut' }}
              className="max-w-2xl text-base text-[#D8F3E2] sm:text-lg leading-relaxed"
            >
              Kết hợp <strong className="font-semibold text-white">kỹ sư nông học số chuẩn GAP</strong>, kết nối{' '}
              <strong className="font-semibold text-white">chuyên gia thật (SLA 24h)</strong> và{' '}
              <strong className="font-semibold text-white">tem QR động kèm mã ẩn 6 số</strong> từ nhật ký canh tác — chi phí tem chỉ từ{' '}
              <strong className="font-semibold text-white">23₫/mã</strong>.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.18, ease: 'easeOut' }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <button
                onClick={() => onOpenPortal('farmer')}
                className="hover-lift flex h-12 items-center gap-2 rounded-lg bg-[#1B873F] px-7 text-sm font-semibold text-white hover:bg-[#156B32]"
              >
                <span>Vào không gian Người canh tác</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#contact-form"
                className="flex h-12 items-center gap-2 rounded-lg border border-white/20 bg-transparent px-6 text-sm font-medium text-[#F5FBF6] hover:bg-white/5"
              >
                <Phone className="h-4 w-4 text-emerald-400" />
                <span>Đăng ký nhận tem mẫu</span>
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.24 }}
              className="grid grid-cols-1 gap-2.5 pt-2 text-sm text-[#D8F3E2] sm:grid-cols-2"
            >
              {[
                'Chỉ tư vấn từ kho tri thức đã thẩm định (RAG)',
                'Tự động kiểm tra thời gian cách ly (PHI) trước thu hoạch',
                'Sơ kiểm Mức 1 (10 tiêu chí) & kết nối kiểm định Mức 2',
                'Sẵn sàng Nghị định 372/2026/NĐ-CP & TCVN 12850:2019',
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.14, ease: 'easeOut' }}
            className="lg:col-span-5"
          >
            <HeroPhoneMockup />
          </motion.div>
        </div>
      </section>

      {/* 2. TƯ VẤN CANH TÁC */}
      <motion.section
        id="tro-ly-ai"
        {...sectionReveal}
        className="bg-[#F4F8F5] py-16 lg:py-20 border-b border-[var(--hairline)]"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-editorial text-3xl font-bold text-[#132A1C] sm:text-4xl">
              Hỏi kỹ thuật bằng tiếng Việt — nhận lộ trình chuẩn & xuất tem QR trong vài phút
            </h2>
            <p className="text-[#4A6355] leading-relaxed">
              Thay vì đọc tài liệu VietGAP hàng trăm trang, nông dân chỉ cần nhắn tin, nói giọng nói hoặc gửi ảnh lá bệnh.
              Hệ thống gắn ngữ cảnh vùng trồng (ngày xuống giống, nhật ký gần nhất) để nhắc việc theo từng tuần.
            </p>
            <div className="space-y-2.5 pt-2">
              {[
                'Chọn cây trồng & tiêu chuẩn mục tiêu (VietGAP, ASEAN GAP, GLOBALG.A.P.)',
                'Ghi nhật ký phân bón, thuốc BVTV — tự động cảnh báo thuốc ngoài danh mục',
                'Gặp ca bệnh khó hoặc rủi ro cao: bấm 1 chạm chuyển sang Chuyên gia thật',
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-[var(--hairline)] bg-white p-3.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFF7F0] font-mono text-xs font-bold text-[#1B873F]">
                    {i + 1}
                  </span>
                  <span className="text-sm font-medium text-[#132A1C]">{step}</span>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <button
                onClick={() => onOpenPortal('farmer')}
                className="hover-lift inline-flex items-center gap-2 rounded-lg bg-[#1B873F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#156B32]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Vào không gian Người canh tác</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[var(--hairline)] bg-white p-6 shadow-soft space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-[#1B873F] flex items-center justify-center text-white font-semibold text-xs">
                    AM
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#132A1C]">Tư vấn nông học AgriMentor</div>
                    <div className="text-[12px] text-[#1B873F]">Đang theo dõi: Cà chua · Ngày 42</div>
                  </div>
                </div>
                <span className="rounded-md border border-[var(--hairline)] bg-[#EFF7F0] px-2.5 py-1 text-[11px] font-medium text-[#132A1C]">
                  Có trích nguồn
                </span>
              </div>
              <div className="space-y-3 text-sm">
                <div className="ml-auto max-w-[85%] rounded-xl rounded-tr-sm bg-[#1B873F] px-4 py-2.5 text-white">
                  Cà chua nhà tôi đang ra quả, lá gốc có đốm nâu. Có phun thuốc hóa học được không?
                </div>
                <div className="max-w-[92%] rounded-xl rounded-tl-sm border border-[var(--hairline)] bg-[#FCFEFC] p-3.5 text-[#132A1C] space-y-2">
                  <p className="leading-relaxed">
                    Giai đoạn nuôi quả bạn không nên dùng thuốc hóa học phổ rộng. Hãy tỉa bỏ lá gốc bị bệnh, treo bẫy dính vàng và ưu tiên chế phẩm sinh học (Bt hoặc Abamectin) với thời gian cách ly PHI 5–7 ngày theo TCVN 11892-1:2017.
                  </p>
                  <p className="text-xs text-[#4A6355] border-t border-[var(--hairline)] pt-2">
                    Lưu ý an toàn: Nếu đốm bệnh lan nhanh quá 10% luống, hãy bấm chuyển sang chuyên gia thật.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 3. VẤN ĐỀ */}
      <motion.section {...sectionReveal} className="bg-[#E9F3EC] py-16 lg:py-20 border-b border-[var(--hairline)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-editorial text-3xl font-bold text-[#132A1C] sm:text-4xl">
              Nông dân, HTX và Doanh nghiệp đang gặp những rào cản này không?
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Sản xuất manh mún, thiếu chuẩn',
                desc: '90% hộ sản xuất nhỏ lẻ làm theo kinh nghiệm; dưới 1% diện tích rau đạt VietGAP khiến giá bán bấp bênh.',
              },
              {
                title: 'Chuyên gia ở xa, hỗ trợ chậm',
                desc: 'Khi phát sinh sâu bệnh giữa vụ, nông dân thiếu kênh hỏi nhanh chuyên gia uy tín tại thực địa.',
              },
              {
                title: 'Thiếu dữ liệu chứng minh chất lượng',
                desc: 'Doanh nghiệp thu mua mất nhiều chi phí khảo sát vì thiếu nhật ký điện tử và kết quả sơ kiểm minh bạch.',
              },
              {
                title: 'Tem QR truyền thống dễ bị làm giả',
                desc: 'Tem tĩnh chỉ gắn link website rất dễ bị chụp lại, in giả hàng loạt làm mất uy tín HTX và nông sản sạch.',
              },
            ].map((item, i) => (
              <div key={i} className="hover-lift rounded-xl border border-[var(--hairline)] bg-white p-6">
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[#FCFEFC] text-[#132A1C]">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <h3 className="text-base font-semibold text-[#132A1C]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#4A6355] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 4. ỨNG DỤNG - 3 NHÓM CÂY TRỒNG THÍ ĐIỂM */}
      <motion.section {...sectionReveal} className="bg-[#F4F8F5] py-16 lg:py-20 border-b border-[var(--hairline)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-editorial text-3xl font-bold text-[#132A1C] sm:text-4xl">
                Phù hợp với 09 nhóm cây trồng chủ lực Việt Nam
              </h2>
            </div>
            <button
              onClick={() => onOpenPortal('farmer')}
              className="text-sm font-semibold text-[#1B873F] hover:underline"
            >
              Xem lộ trình chi tiết cho Người canh tác →
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {PILOT_CROPS.map((crop) => (
              <div
                key={crop.id}
                className="hover-lift rounded-xl border border-[var(--hairline)] bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-md border border-[var(--hairline)] bg-[#EFF7F0] px-2.5 py-1 text-xs font-medium text-[#1B873F]">
                    Chu kỳ: {crop.cycle}
                  </span>
                  <Sprout className="h-5 w-5 text-[#1B873F]" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#132A1C]">{crop.name}</h3>
                <p className="mt-1 text-xs font-medium text-[#1B873F]">{crop.standard}</p>
                <p className="mt-3 text-sm text-[#4A6355] leading-relaxed">{crop.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 5. NĂNG LỰC NỀN TẢNG + LIVE STATS */}
      <motion.section id="nang-luc" {...sectionReveal} className="bg-[#E9F3EC] py-16 lg:py-20 border-b border-[var(--hairline)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-editorial text-3xl font-bold text-[#132A1C] sm:text-4xl">
                Năng lực nền tảng AgriMentor
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-6 rounded-xl border border-[var(--hairline)] bg-white px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="col-span-3 sm:col-span-1 flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75"></span>
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#1B873F]"></span>
                </span>
                <span className="text-xs font-semibold text-[#1B873F]">Theo dõi trực tiếp</span>
              </div>
              <div>
                <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#132A1C]">{liveScans.toLocaleString('vi-VN')}</div>
                <div className="text-xs sm:text-sm text-[#4A6355]">Lượt quét QR</div>
              </div>
              <div className="hidden sm:block h-8 w-px bg-[var(--hairline)]" />
              <div>
                <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#132A1C]">300 hộ</div>
                <div className="text-xs sm:text-sm text-[#4A6355]">2 địa bàn thí điểm</div>
              </div>
              <div className="hidden sm:block h-8 w-px bg-[var(--hairline)]" />
              <div>
                <div className="font-mono tabular-nums text-lg sm:text-xl font-bold text-rose-700">03</div>
                <div className="text-xs sm:text-sm text-[#4A6355]">Cảnh báo quét lạ</div>
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: QrCode, title: 'Mã QR động theo từng lô', desc: 'Mỗi lô thu hoạch gắn mã định danh riêng, chỉ mở khóa khi đủ ngày cách ly PHI và Sơ kiểm Mức 1 ≥ 80%.' },
              { icon: Lock, title: 'Mã ẩn 6 số lớp phủ cào', desc: 'Chống sao chép tuyệt đối: người mua cào lớp phủ nhập PIN 6 số để xác thực hàng chính hãng.' },
              { icon: Activity, title: 'Thống kê thời gian thực', desc: 'Theo dõi lượt quét QR theo khu vực, tỷ lệ hộ đạt chuẩn và cảnh báo bất thường tức thì.' },
              { icon: FileCheck2, title: 'Sơ kiểm 3 mức giảm chi phí', desc: 'Mức 1 sơ kiểm tự động (10 tiêu chí), Mức 2 gửi mẫu phòng thử nghiệm đối tác, Mức 3 chứng nhận.' },
              { icon: Users, title: 'Chuyển tiếp chuyên gia SLA 24h', desc: 'Mạng lưới ≥ 20 chuyên gia 5 lĩnh vực tiếp nhận câu hỏi khó từ AI và đặt lịch tư vấn video.' },
              { icon: Building2, title: 'Kết nối Doanh nghiệp & Chuyên gia', desc: 'Chuyên gia thẩm định, đề xuất vùng trồng khớp nhu cầu; Doanh nghiệp lọc lô đạt chuẩn, yêu cầu Mức 2 và theo dõi hợp đồng thu mua.' },
            ].map((feat, i) => {
              const Icon = feat.icon;
              return (
                <div key={i} className="hover-lift rounded-xl border border-[var(--hairline)] bg-white p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[#FCFEFC] text-[#1B873F]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[#132A1C]">{feat.title}</h3>
                  <p className="mt-2 text-sm text-[#4A6355] leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* 6. HÀNH TRÌNH 4 BƯỚC */}
      <motion.section {...sectionReveal} className="bg-[#F4F8F5] py-16 lg:py-20 border-b border-[var(--hairline)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="font-editorial text-3xl font-bold text-[#132A1C] sm:text-4xl text-balance">
              Quy trình khép kín từ đồng ruộng đến bàn ăn
            </h2>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: 'Bước 01', title: 'Canh tác theo lộ trình chuẩn', desc: 'Nông dân hỏi kỹ thuật, ghi nhật ký điện tử theo tuần và nhận nhắc lịch PHI.' },
              { step: 'Bước 02', title: 'Sơ kiểm & Sinh tem QR động', desc: 'Đạt ≥ 80% điểm tuân thủ & đủ ngày PHI sẽ mở khóa sinh mã QR + mã ẩn 6 số.' },
              { step: 'Bước 03', title: 'Khách & DN quét xác minh', desc: 'Quét QR xem ngay vùng trồng, nhật ký phân/thuốc và xác thực mã ẩn chống giả.' },
              { step: 'Bước 04', title: 'Cảnh báo & Kết nối thu mua', desc: 'Phát hiện mã quét bất thường tức thì; doanh nghiệp gửi đề nghị hợp tác trực tiếp.' },
            ].map((item, i) => (
              <div key={i} className="rounded-xl border border-[var(--hairline)] bg-white p-6">
                <div className="font-mono text-sm font-bold text-[#1B873F]">{item.step}</div>
                <h3 className="mt-2 text-base font-semibold text-[#132A1C]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#4A6355] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 7. TUÂN THỦ NGHỊ ĐỊNH 372/2026/NĐ-CP */}
      <motion.section id="nghi-dinh-372" {...sectionReveal} className="agri-hero-surface text-[#F5FBF6] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-editorial text-3xl font-bold text-[#F5FBF6] sm:text-4xl">
                Tuân thủ Nghị định 372/2026/NĐ-CP về truy xuất nguồn gốc — hiệu lực từ 01/01/2027
                <button
                  type="button"
                  onClick={() => setShowDecreeModal(true)}
                  className="ml-2 underline font-semibold text-[#1B873F] hover:text-[#156B32]"
                >
                  Xem tóm tắt yêu cầu
                </button>
              </h2>
              <p className="text-[#D8F3E2] leading-relaxed">
                Nền tảng chuẩn hóa dữ liệu nhật ký điện tử và định danh lô nông sản theo{' '}
                <strong className="text-white">TCVN 12850:2019</strong>, giúp hộ nhỏ lẻ và HTX sẵn sàng đáp ứng quy định định danh,
                xác thực và truy xuất nguồn gốc khi đưa hàng vào siêu thị hoặc xuất khẩu.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => onOpenPortal('enterprise')}
                  className="hover-lift rounded-lg bg-[#1B873F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#156B32]"
                >
                  Đảm nhiệm vai trò Doanh nghiệp
                </button>
                <a
                  href="#contact-form"
                  className="rounded-lg border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-[#F5FBF6] hover:bg-white/20"
                >
                  Tư vấn lộ trình chuẩn hóa
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-white/20 bg-white/95 p-6 text-[#132A1C] shadow-soft space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1B873F]">
                <Layers className="h-5 w-5" />
                <span>3 bước chuẩn bị cho HTX & Doanh nghiệp</span>
              </div>
              <ul className="space-y-3 text-sm text-[#2D4739]">
                <li className="flex gap-2.5">
                  <span className="font-mono font-semibold text-[#1B873F]">01.</span>
                  <span>Số hóa hồ sơ vùng trồng, mã số lô hàng theo chuẩn GS1 / TCVN 12850.</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono font-semibold text-[#1B873F]">02.</span>
                  <span>Duy trì nhật ký điện tử theo tuần và hoàn tất Sơ kiểm Mức 1 (≥ 80%).</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono font-semibold text-[#1B873F]">03.</span>
                  <span>Gắn tem QR động + mã ẩn 6 số trước khi xuất bán ra thị trường.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 8 & 9. TRIỂN KHAI & TÌNH HUỐNG ÁP DỤNG */}
      <motion.section {...sectionReveal} className="bg-[#F4F8F5] py-16 lg:py-20 border-b border-[var(--hairline)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <h2 className="font-editorial text-3xl font-bold text-[#132A1C]">
              Triển khai thế nào trong 6 tháng thí điểm?
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {[
                { num: '01', title: 'Tập huấn & Số hóa lộ trình', desc: 'Khảo sát 300 hộ tại 2 địa bàn (6 lớp × 50 hộ), nạp bộ lộ trình chuẩn vào kho tri thức RAG.' },
                { num: '02', title: 'Ghi nhật ký & Sơ kiểm Mức 1', desc: 'Nông dân ghi nhật ký tuần, hệ thống tự tính điểm tuân thủ và kết nối chuyên gia trong 24h.' },
                { num: '03', title: 'Kiểm định Mức 2 & Gắn QR', desc: 'Hỗ trợ xét nghiệm 100 mẫu đất/nước/dư lượng và cấp mã QR cho lô hàng đạt chuẩn.' },
              ].map((s) => (
                <div key={s.num} className="rounded-xl border border-[var(--hairline)] bg-white p-6">
                  <div className="font-mono text-2xl font-bold text-[#1B873F]/40">{s.num}</div>
                  <h3 className="mt-2 text-lg font-semibold text-[#132A1C]">{s.title}</h3>
                  <p className="mt-2 text-sm text-[#4A6355] leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-editorial text-3xl font-bold text-[#132A1C]">
              Hiệu quả thực tế theo nhóm sản phẩm
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {[
                {
                  badge: 'Tăng ≥ 15% thu nhập',
                  title: 'Nhóm hộ Cà chua VietGAP (Địa bàn thí điểm 1)',
                  desc: 'Nhờ kiểm soát chặt thời gian cách ly PHI trên app, 100% lô hàng đạt kiểm định MRL và kết nối trực tiếp với doanh nghiệp thu mua.',
                },
                {
                  badge: 'Giảm chi phí khảo sát DN',
                  title: 'Tổ hợp tác Rau ăn lá (Địa bàn thí điểm 2)',
                  desc: 'Doanh nghiệp nhận đề xuất vùng trồng từ chuyên gia, xem nhật ký tuần và điểm Sơ kiểm Mức 1 (88%) trước khi ký kết thu mua.',
                },
                {
                  badge: '0 ca hàng giả đội lốt',
                  title: 'Vùng cây ăn quả chủ lực (Cam / Bưởi)',
                  desc: 'Áp dụng tem QR động kèm mã ẩn 6 số cho từng thùng xuất, loại bỏ tình trạng tráo hàng ngoài vùng trồng thí điểm.',
                },
              ].map((c, i) => (
                <div key={i} className="hover-lift rounded-xl border border-[var(--hairline)] bg-white p-6">
                  <span className="inline-block rounded-md border border-[var(--hairline)] bg-[#EFF7F0] px-2.5 py-1 text-xs font-medium text-[#1B873F]">
                    {c.badge}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-[#132A1C]">{c.title}</h3>
                  <p className="mt-2 text-sm text-[#4A6355] leading-relaxed">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* 10. BẢNG GIÁ TEASER */}
      <motion.section id="bang-gia" {...sectionReveal} className="bg-[#E9F3EC] py-16 border-b border-[var(--hairline)]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block rounded-full bg-[#1B873F]/10 px-3 py-1 text-xs font-bold text-[#1B873F] mb-3">
              Minh bạch chi phí · Chiết khấu sâu khi dùng gói
            </span>
            <h2 className="font-editorial text-3xl font-bold text-[#132A1C] sm:text-4xl">
              Gói dịch vụ tương xứng giá trị &amp; Ưu đãi chiết khấu
            </h2>
            <p className="mt-3 text-sm text-[#2D4739] leading-relaxed">
              Miễn phí cơ bản cho hộ nông dân. Khi nâng cấp gói, cả nông dân lẫn doanh nghiệp đều nhận chiết khấu trực tiếp phí kiểm nghiệm Mức 2, tem QR chống giả và ưu tiên kết nối bao tiêu.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 items-stretch">
            {/* Card 1: Nông dân / Hộ cá thể */}
            <div className="flex flex-col rounded-2xl border border-[#C6DFCD] bg-[#FAFDFB] p-6 shadow-soft">
              <span className="text-xs font-bold uppercase tracking-wide text-[#4A6355]">
                Hộ Nông dân &amp; Vườn Pro
              </span>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#132A1C]">199.000đ</span>
                <span className="text-xs text-[#4A6355]">/ tháng (Bản cơ bản: 0đ)</span>
              </div>
              <p className="mt-2 text-xs text-[#2D4739]">
                Dành cho nhà vườn muốn chuẩn hóa VietGAP 2026, bán giá cao hơn cho siêu thị &amp; HTX.
              </p>
              <ul className="mt-5 space-y-2.5 text-xs text-[#2D4739] flex-1">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B873F] mt-0.5" />
                  <span><strong>Chiết khấu 15%</strong> phí kiểm nghiệm dư lượng MRL Mức 2 tại phòng lab đối tác</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B873F] mt-0.5" />
                  <span><strong>Giảm 20%</strong> chi phí in tem QR chống giả (chỉ còn ~18₫/tem) &amp; tặng 500 tem/vụ</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B873F] mt-0.5" />
                  <span>Tư vấn AI Pro không giới hạn + 2 lượt đặt lịch chuyên gia 1-1/tháng</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B873F] mt-0.5" />
                  <span>Ưu tiên hiển thị hồ sơ vườn trồng đạt Sơ kiểm ≥ 80% tới Doanh nghiệp</span>
                </li>
              </ul>
              <button
                onClick={() => onOpenPortal('farmer')}
                className="mt-6 w-full rounded-xl border border-[#1B873F] bg-white py-2.5 text-xs font-bold text-[#1B873F] hover:bg-[#EFF7F0]"
              >
                Bắt đầu với Cổng Nông dân
              </button>
            </div>

            {/* Card 2: HTX & Doanh nghiệp thu mua (Featured) */}
            <div className="relative flex flex-col rounded-2xl border-2 border-[#1B873F] bg-white p-6 shadow-xl">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#1B873F] px-3 py-0.5 text-[11px] font-bold text-white whitespace-nowrap">
                Phổ biến nhất · Chống giả &amp; Nghị định 372
              </span>
              <span className="text-xs font-bold uppercase tracking-wide text-[#1B873F] mt-1">
                HTX &amp; Doanh nghiệp thu mua
              </span>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#132A1C]">1.500.000đ</span>
                <span className="text-xs text-[#4A6355]">/ tháng</span>
              </div>
              <p className="mt-2 text-xs text-[#2D4739]">
                Quản lý nhiều vùng trồng, lọc nguồn cung đạt chuẩn Sơ kiểm M1/M2 &amp; ký bao tiêu B2B.
              </p>
              <ul className="mt-5 space-y-2.5 text-xs text-[#2D4739] flex-1">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B873F] mt-0.5" />
                  <span><strong>Chiết khấu 25%</strong> toàn bộ phí xét nghiệm MRL / QCVN 03-08 Mức 2 theo lô</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B873F] mt-0.5" />
                  <span><strong>Giảm 25%</strong> gói tem QR động chống giả 6 số PIN (chỉ 172.000đ / 10.000 tem)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B873F] mt-0.5" />
                  <span>Xem chi tiết Hồ sơ Sơ kiểm, nhật ký phun/bón &amp; PHI thực tế của từng nông hộ</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B873F] mt-0.5" />
                  <span>Miễn phí kết nối trực tiếp tới 20 vùng trồng được chuyên gia bảo chứng/tháng</span>
                </li>
              </ul>
              <button
                onClick={() => onOpenPortal('enterprise')}
                className="mt-6 w-full rounded-xl bg-[#1B873F] py-2.5 text-xs font-bold text-white hover:bg-[#156B32]"
              >
                Đảm nhiệm vai trò Doanh nghiệp
              </button>
            </div>

            {/* Card 3: Doanh nghiệp Xuất khẩu / Tập đoàn */}
            <div className="flex flex-col rounded-2xl border border-[#C6DFCD] bg-[#FAFDFB] p-6 shadow-soft">
              <span className="text-xs font-bold uppercase tracking-wide text-[#4A6355]">
                Xuất khẩu &amp; Chuỗi cung ứng
              </span>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#132A1C]">4.900.000đ</span>
                <span className="text-xs text-[#4A6355]">/ tháng</span>
              </div>
              <p className="mt-2 text-xs text-[#2D4739]">
                Đáp ứng chuẩn xuất khẩu EU (EUDR), Mỹ, Nhật, Trung Quốc (PUC/PHC, GlobalG.A.P., SRP).
              </p>
              <ul className="mt-5 space-y-2.5 text-xs text-[#2D4739] flex-1">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B873F] mt-0.5" />
                  <span><strong>Chiết khấu 35%</strong> gói kiểm nghiệm đa chỉ tiêu (MRL, Cadimi, Vàng O, EUDR)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B873F] mt-0.5" />
                  <span><strong>Giảm 35%</strong> tem QR truy xuất đa ngôn ngữ (VN/EN/CN/JP) không giới hạn lô</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B873F] mt-0.5" />
                  <span>Chuyên gia nông học đồng hành riêng 1-1 &amp; hỗ trợ hồ sơ Mã số vùng trồng (PUC)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B873F] mt-0.5" />
                  <span>Tích hợp API đồng bộ dữ liệu truy xuất vào hệ thống ERP / Hải quan</span>
                </li>
              </ul>
              <a
                href="#contact-form"
                className="mt-6 w-full text-center rounded-xl border border-[#1B873F] bg-white py-2.5 text-xs font-bold text-[#1B873F] hover:bg-[#EFF7F0]"
              >
                Nhận báo giá &amp; Ưu đãi theo năm
              </a>
            </div>
          </div>
        </div>

        {showDecreeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-[#132A1C]">
                  Tóm tắt Nghị định 372/2026/NĐ-CP về Truy xuất nguồn gốc
                </h3>
                <button
                  type="button"
                  onClick={() => setShowDecreeModal(false)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Đóng
                </button>
              </div>
              <ul className="list-disc pl-5 space-y-2 text-xs text-slate-700 leading-relaxed">
                <li><strong>Hiệu lực bắt buộc từ 01/01/2027</strong> đối với nông sản chủ lực lưu thông siêu thị &amp; xuất khẩu.</li>
                <li>Yêu cầu nhật ký canh tác điện tử có thời gian thực, thông tin vật tư, thời gian cách ly PHI và mã lô (Lot ID).</li>
                <li>Mã QR truy xuất phải gắn định danh chống giả, liên kết được tới hồ sơ vùng trồng (PUC) và kết quả kiểm nghiệm an toàn thực phẩm (MRL/QCVN).</li>
              </ul>
            </div>
          </div>
        )}
      </motion.section>

      {/* 11. FAQ ACCORDION */}
      <motion.section id="faq" {...sectionReveal} className="bg-[#F4F8F5] py-16 border-b border-[var(--hairline)]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-editorial text-center text-3xl font-bold text-[#132A1C]">
            Câu hỏi thường gặp
          </h2>
          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="rounded-xl border border-[#C6DFCD] bg-[#FAFDFB]">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-semibold text-[#132A1C] sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`h-5 w-5 shrink-0 text-[#4A6355] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#D7E8DC] px-6 py-4 text-sm text-[#2D4739] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* 12. FORM ĐẶT LỊCH TƯ VẤN */}
      <motion.section id="contact-form" {...sectionReveal} className="bg-[#E9F3EC] py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-editorial text-3xl font-bold text-[#132A1C] sm:text-4xl">
              Minh bạch chất lượng từ vùng trồng đến doanh nghiệp thu mua
            </h2>
            <ul className="space-y-3 pt-2 text-sm text-[#4A6355]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#1B873F]" />
                <span>Tặng bộ tem QR chống giả mẫu cho HTX đăng ký thí điểm</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#1B873F]" />
                <span>Hướng dẫn quy trình Sơ kiểm Mức 1 & kết nối đơn vị kiểm định Mức 2</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#1B873F]" />
                <span>Phản hồi trong vòng 24 giờ làm việc</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-xl border border-[var(--hairline)] bg-white p-6 sm:p-8 shadow-soft">
              {formSent ? (
                <div className="py-10 text-center space-y-3">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-[#1B873F]" />
                  <h3 className="text-xl font-semibold text-[#132A1C]">Đã tiếp nhận yêu cầu</h3>
                  <p className="text-sm text-[#4A6355]">
                    Cảm ơn <strong className="text-[#132A1C]">{formData.name}</strong>. Điều phối viên AgriMentor sẽ liên hệ qua số{' '}
                    <strong className="text-[#132A1C]">{formData.countryCode} {formData.phone}</strong> trong 24h.
                  </p>
                  <button
                    onClick={() => setFormSent(false)}
                    className="text-sm font-semibold text-[#1B873F] underline"
                  >
                    Gửi yêu cầu khác
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#132A1C] mb-1">Họ tên *</label>
                      <input
                        required
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Nguyễn Văn A"
                        className="w-full rounded-lg border border-[var(--hairline)] bg-[#FCFEFC] px-3.5 py-2.5 text-sm focus:border-[#1B873F] focus:bg-white focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#132A1C] mb-1">HTX / Đơn vị</label>
                      <input
                        type="text"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        placeholder="HTX Nông nghiệp Địa phương"
                        className="w-full rounded-lg border border-[var(--hairline)] bg-[#FCFEFC] px-3.5 py-2.5 text-sm focus:border-[#1B873F] focus:bg-white focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#132A1C] mb-1">Số điện thoại *</label>
                    <div className="flex gap-2">
                      <select
                        value={formData.countryCode}
                        onChange={(e) => setFormData({ ...formData, countryCode: e.target.value })}
                        className="rounded-lg border border-[var(--hairline)] bg-[#FCFEFC] px-3 py-2.5 text-sm"
                      >
                        <option value="+84">VN +84</option>
                        <option value="+1">US +1</option>
                        <option value="+81">JP +81</option>
                        <option value="+82">KR +82</option>
                      </select>
                      <input
                        required
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="09xx xxx xxx"
                        className="w-full rounded-lg border border-[var(--hairline)] bg-[#FCFEFC] px-3.5 py-2.5 text-sm focus:border-[#1B873F] focus:bg-white focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#132A1C] mb-1">Email (tùy chọn)</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="lienhe@agrimentor.vn"
                      className="w-full rounded-lg border border-[var(--hairline)] bg-[#FCFEFC] px-3.5 py-2.5 text-sm focus:border-[#1B873F] focus:bg-white focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#132A1C] mb-1">Ghi chú nhu cầu</label>
                    <textarea
                      rows={3}
                      value={formData.note}
                      onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                      placeholder="Loại cây trồng, số hộ tham gia hoặc tiêu chuẩn mong muốn..."
                      className="w-full rounded-lg border border-[var(--hairline)] bg-[#FCFEFC] px-3.5 py-2.5 text-sm focus:border-[#1B873F] focus:bg-white focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                      {formError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="hover-lift w-full rounded-lg bg-[#1B873F] py-3 text-sm font-semibold text-white hover:bg-[#156B32] disabled:opacity-60"
                  >
                    {formSubmitting ? 'Đang gửi yêu cầu...' : 'Đặt lịch tư vấn miễn phí'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </motion.section>

      {/* 13. ĐỐI TÁC ĐỒNG HÀNH */}
      <motion.section {...sectionReveal} className="border-t border-[var(--hairline)] bg-[#EFF7F0] py-10">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-[13px] font-medium text-[#4A6355]">
            Đơn vị thực hiện & Đối tác đồng hành
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-sm font-medium text-[#132A1C]">
            {[
              'Khoa Công nghệ Nông nghiệp (UET)',
              'Trung tâm Khuyến nông',
              'Đơn vị Kiểm định Độc lập',
              'Hợp tác xã Địa phương',
            ].map((p) => (
              <span key={p} className="rounded-lg border border-[var(--hairline)] bg-white px-4 py-2 text-[#132A1C]">
                {p}
              </span>
            ))}
          </div>
        </div>
      </motion.section>

      {/* FOOTER */}
      <footer className="agri-hero-surface text-[#D8F3E2] py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="space-y-3">
            <div className="font-editorial text-xl font-medium text-[#F5FBF6]">AgriMentor</div>
            <p className="text-xs leading-relaxed">
              Nền tảng tư vấn canh tác chuẩn quốc tế & truy xuất QR chống giả cho nông sản Việt Nam.
            </p>
          </div>
          <div>
            <div className="text-sm font-semibold text-[#F5FBF6] mb-3">Vai trò trên hệ thống</div>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => onOpenPortal('farmer')} className="hover:text-white">Người canh tác / HTX</button></li>
              <li><button onClick={() => onOpenPortal('enterprise')} className="hover:text-white">Doanh nghiệp thu mua</button></li>
              <li><button onClick={() => onOpenPortal('expert')} className="hover:text-white">Chuyên gia & Điều phối</button></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold text-[#F5FBF6] mb-3">Tiêu chuẩn áp dụng</div>
            <ul className="space-y-2 text-xs">
              <li>VietGAP (TCVN 11892-1:2017)</li>
              <li>GLOBALG.A.P. & ASEAN GAP</li>
              <li>Nghị định 372/2026/NĐ-CP</li>
              <li>TCVN 12850:2019</li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold text-[#F5FBF6] mb-3">Lưu ý pháp lý</div>
            <p className="text-xs leading-relaxed">
              Nền tảng hỗ trợ sơ kiểm Mức 1 và kết nối kiểm định Mức 2, không tự cấp chứng nhận thay tổ chức được công nhận.
            </p>
          </div>
        </div>
      </footer>

      {/* Cookie Consent */}
      {!cookieAccepted && (
        <div className="fixed bottom-4 left-4 right-20 sm:right-auto z-40 sm:max-w-sm rounded-xl border border-[var(--hairline)] bg-white p-4 shadow-lg">
          <p className="text-xs text-[#4A6355]">
            Trang web sử dụng cookie tối thiểu để lưu trạng thái nhật ký demo và phiên làm việc.
          </p>
          <div className="mt-2.5 flex gap-2">
            <button
              onClick={() => setCookieAccepted(true)}
              className="rounded-lg bg-[#1B873F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#156B32]"
            >
              Cho phép cookie
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
