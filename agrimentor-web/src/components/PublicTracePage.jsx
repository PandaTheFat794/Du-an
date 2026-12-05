import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Calendar,
  Sprout,
  ArrowLeft,
  FlaskConical,
  QrCode,
  Search,
  Sparkles,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { getBatchTraceUrl } from '../utils/demoStore';

export default function PublicTracePage({
  batchCode,
  batches,
  onVerifyScan,
  onSelectBatch,
  onBackHome,
}) {
  const batch = batches.find((b) => b.code === batchCode) || null;
  const [pinInput, setPinInput] = useState('');
  const [verifyState, setVerifyState] = useState('idle'); // idle | valid | suspicious | invalid | incomplete
  const [verifying, setVerifying] = useState(false);
  const [searchCode, setSearchCode] = useState(batchCode || '');
  const [isScratched, setIsScratched] = useState(false);

  useEffect(() => {
    setPinInput('');
    setVerifyState('idle');
    setSearchCode(batchCode || '');
    setIsScratched(false);
  }, [batchCode]);

  const handleSearchBatch = (e) => {
    e.preventDefault();
    const cleaned = searchCode.trim().toUpperCase();
    if (!cleaned) return;
    onSelectBatch(cleaned);
  };

  if (!batch) {
    return (
      <div className="min-h-screen bg-[#FCFEFC] py-10 px-4">
        <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-soft space-y-4">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="text-xl font-extrabold text-slate-900">
            Không tìm thấy mã lô hàng: {batchCode}
          </h1>
          <p className="text-sm text-slate-600">
            Mã lô không tồn tại hoặc đã bị thu hồi. Vui lòng chọn một lô mẫu đang lưu trên hệ thống:
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {batches.map((b) => (
              <button
                key={b.code}
                onClick={() => onSelectBatch(b.code)}
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
              >
                {b.code} · {b.productName}
              </button>
            ))}
          </div>
          <button
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Về Trang chủ
          </button>
        </div>
      </div>
    );
  }

  const handleVerify = async (e) => {
    e.preventDefault();
    if (verifying) return;
    const cleanedPin = pinInput.replace(/\s+/g, '').trim();
    if (!/^\d{6}$/.test(cleanedPin)) {
      setVerifyState('incomplete');
      return;
    }
    setVerifying(true);
    try {
      const res = await onVerifyScan(batch.code, cleanedPin);
      if (res) {
        if (!res.valid) {
          setVerifyState('invalid');
        } else if (res.suspicious) {
          setVerifyState('suspicious');
        } else {
          setVerifyState('valid');
        }
        return;
      }
      const isMatch = cleanedPin === batch.secretPin;
      const nextScanCount = (batch.scanCount || 0) + 1;
      if (!isMatch) {
        setVerifyState('invalid');
      } else if (nextScanCount > 5) {
        setVerifyState('suspicious');
      } else {
        setVerifyState('valid');
      }
    } finally {
      setVerifying(false);
    }
  };

  const traceUrl = getBatchTraceUrl(batch.code);

  return (
    <div className="min-h-screen bg-[#FCFEFC] py-6 px-4 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-5">
        {/* Top bar: Consumer context + Search batch */}
        <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-soft space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={onBackHome}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Trang chủ
              </button>
            </div>
            <select
              value={batch.code}
              onChange={(e) => onSelectBatch(e.target.value)}
              aria-label="Chọn nhanh lô hàng truy xuất"
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
            >
              {batches.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.code} — {b.productName}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleSearchBatch} className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="Nhập mã lô in trên tem QR (vd: AM-RICE-2026-089)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-3 text-xs font-mono text-slate-800 focus:border-[#1B873F] focus:bg-white focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              Tra cứu mã lô
            </button>
          </form>
          <p className="text-[11px] text-slate-500">
            Nhập mã lô in trên tem bao bì hoặc chọn nhanh một lô bên trên để kiểm tra nguồn gốc, nhật ký phun/bón và xác thực hàng chính hãng.
          </p>
        </div>

        {/* Hero Trace Banner */}
        <div className="rounded-xl agri-hero-surface p-6 text-[#F5F4F0] shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-200">
            <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider">
              <QrCode className="h-4 w-4" /> TRANG TRUY XUẤT NGUỒN GỐC CÔNG KHAI (TCVN 12850:2019)
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1 font-bold text-white">
              Lượt quét: #{batch.scanCount}
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" /> Mã lô: {batch.code}
              </div>
              <h1 className="text-2xl font-extrabold sm:text-3xl">{batch.productName}</h1>
              <p className="text-sm text-emerald-100/90">{batch.farm}</p>
              <p className="text-xs text-emerald-200/80">
                Tiêu chuẩn áp dụng: <strong>{batch.standard}</strong> · Thu hoạch: {batch.harvestDate}
              </p>
            </div>
            <div className="shrink-0 self-start rounded-2xl bg-white p-2.5 shadow-md">
              <QRCodeSVG value={traceUrl} size={86} />
            </div>
          </div>
        </div>

        {/* 3-level verification summary */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-soft">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <CheckCircle2 className={`h-4 w-4 ${batch.complianceScore >= 80 ? 'text-emerald-600' : 'text-rose-600'}`} /> Sơ kiểm Mức 1
            </div>
            <div className={`mt-1.5 text-2xl font-extrabold tabular-nums ${batch.complianceScore >= 80 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {batch.complianceScore}%
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {batch.complianceScore >= 80
                ? 'Đạt đủ 5 tiêu chí bắt buộc (ngưỡng ≥ 80%)'
                : 'Chưa đạt ngưỡng tối thiểu 80%'}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-soft">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <Calendar className={`h-4 w-4 ${batch.phiDaysActual >= batch.phiDaysRequired ? 'text-emerald-600' : 'text-rose-600'}`} /> Thời gian cách ly PHI
            </div>
            <div className="mt-1.5 text-2xl font-extrabold tabular-nums text-slate-900">
              {batch.phiDaysActual}/{batch.phiDaysRequired} ngày
            </div>
            <div className={`text-[11px] font-semibold mt-0.5 ${batch.phiDaysActual >= batch.phiDaysRequired ? 'text-emerald-700' : 'text-rose-700'}`}>
              {batch.phiDaysActual >= batch.phiDaysRequired
                ? 'Đủ thời gian cách ly an toàn'
                : 'Chưa đủ thời gian cách ly PHI'}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-soft">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <FlaskConical className="h-4 w-4 text-teal-600" /> Kiểm định đối tác Mức 2
            </div>
            <div className="mt-1.5 text-sm font-bold text-slate-900 leading-snug">
              {batch.labStatus}
            </div>
          </div>
        </div>

        {/* Secret 6-digit PIN anti-counterfeit box */}
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-soft space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Lock className="h-4 w-4 text-emerald-700" />
              <span>Xác thực mã ẩn 6 số lớp phủ cào (Chống làm giả tem)</span>
            </h2>
          </div>

          {/* Interactive scratch-off simulation card */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2.5">
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Mô phỏng tem vật lý trên bao bì:</span>{' '}
              {isScratched ? (
                <span className="inline-flex items-center gap-1.5">
                  Lớp bạc đã cào — mã ẩn:
                  <code className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-sm font-extrabold tracking-widest text-emerald-900">
                    {batch.secretPin}
                  </code>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  Mã 6 số đang ẩn dưới lớp phủ bạc
                  <span className="rounded bg-slate-300 px-2.5 py-0.5 font-mono text-xs font-bold tracking-widest text-slate-500 select-none">
                    ••••••
                  </span>
                </span>
              )}
            </div>
            {!isScratched ? (
              <button
                type="button"
                onClick={() => setIsScratched(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-600"
              >
                <Sparkles className="h-3.5 w-3.5" /> Cào tem thử
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPinInput(batch.secretPin)}
                className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
              >
                Điền nhanh mã này
              </button>
            )}
          </div>

          <form onSubmit={handleVerify} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/[^\d]/g, '').slice(0, 6));
                if (verifyState === 'incomplete') setVerifyState('idle');
              }}
              aria-label="Mã ẩn 6 chữ số trên tem chống giả"
              placeholder="Nhập 6 chữ số sau khi cào lớp phủ trên tem"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono tracking-widest focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
            />
            <button
              type="submit"
              disabled={verifying}
              className="shrink-0 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {verifying ? 'Đang xác thực...' : 'Xác thực nguồn gốc'}
            </button>
          </form>

          {verifyState === 'incomplete' && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <span>Vui lòng nhập đủ <strong>6 chữ số</strong> in dưới lớp phủ bạc trên tem trước khi xác thực.</span>
            </div>
          )}

          {verifyState === 'valid' && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
              <span>
                <strong>Hàng chính hãng!</strong> Mã ẩn khớp với lô {batch.code}. Lượt quét hiện tại (#{batch.scanCount}) nằm trong ngưỡng bình thường.
              </span>
            </div>
          )}

          {verifyState === 'suspicious' && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <span>
                <strong>Cảnh báo quét bất thường!</strong> Mã ẩn đúng nhưng tem này đã được quét tới #{batch.scanCount} lần. Hãy kiểm tra lại bao bì và đối chiếu với HTX.
              </span>
            </div>
          )}

          {verifyState === 'invalid' && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
              <span>
                <strong>Cảnh báo nghi ngờ hàng giả!</strong> Mã ẩn 6 số không khớp. Hệ thống đã tăng bộ đếm cảnh báo; vui lòng liên hệ HTX hoặc doanh nghiệp phân phối.
              </span>
            </div>
          )}
        </div>

        {/* Farming logs timeline */}
        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Sprout className="h-5 w-5 text-emerald-600" />
            <span>Nhật ký canh tác & sử dụng vật tư của lô hàng</span>
          </h2>
          <div className="space-y-3 border-l-2 border-emerald-200 pl-4">
            {batch.logs.map((item, idx) => (
              <div key={idx} className="space-y-1 text-sm">
                <div className="text-xs font-bold text-emerald-700">{item.date}</div>
                <div className="text-slate-700">{item.event}</div>
                {item.imageDataUrl && (
                  <img
                    src={item.imageDataUrl}
                    alt="Ảnh nhật ký hiện trường"
                    className="mt-1.5 h-24 w-36 rounded-lg border border-slate-200 object-cover"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Legal disclaimer */}
        <p className="text-center text-xs text-slate-500 pb-6">
          Dữ liệu tuân thủ định danh lô nông sản TCVN 12850:2019 & sẵn sàng Nghị định 372/2026/NĐ-CP. AgriMentor thực hiện Sơ kiểm Mức 1 và kết nối đơn vị kiểm định đối tác độc lập Mức 2, không tự cấp chứng nhận thay tổ chức được công nhận.
        </p>
      </div>
    </div>
  );
}
