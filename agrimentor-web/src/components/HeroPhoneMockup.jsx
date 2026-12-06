import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, ShieldCheck, Calendar, Sprout, QrCode, Lock, ExternalLink } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { SAMPLE_BATCHES } from '../data/mockData';
import { getBatchTraceUrl } from '../utils/demoStore';

export default function HeroPhoneMockup() {
  const batch = SAMPLE_BATCHES[0];
  const [pinInput, setPinInput] = useState('839201');
  const [verifyState, setVerifyState] = useState('idle'); // idle | valid | invalid
  const [scanCount, setScanCount] = useState(batch.scanCount);

  const handleVerifyPin = (e) => {
    e.preventDefault();
    setScanCount((c) => c + 1);
    if (pinInput.trim() === batch.secretPin) {
      setVerifyState('valid');
    } else {
      setVerifyState('invalid');
    }
  };

  return (
    <div className="mx-auto w-full max-w-[340px] rounded-[2.6rem] border-[6px] border-[#1F4E30] bg-slate-950 p-2.5 shadow-2xl">
      {/* Notch */}
      <div className="mx-auto mb-2 h-5 w-28 rounded-full bg-slate-900 flex items-center justify-center">
        <div className="h-1.5 w-10 rounded-full bg-slate-700" />
      </div>

      {/* Scrollable Screen */}
      <div className="no-scrollbar h-[440px] sm:h-[520px] overflow-y-auto rounded-[2rem] bg-white text-slate-900 p-3.5 sm:p-4 space-y-4">
        {/* Top verified banner */}
        <div className="rounded-xl agri-hero-surface p-3.5 text-white">
          <div className="flex items-center justify-between text-[11px] opacity-90">
            <span>TRUY XUẤT CÔNG KHAI</span>
            <span>Lượt quét: #{scanCount}</span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 shrink-0" />
            <h4 className="text-sm font-bold leading-snug">{batch.productName}</h4>
          </div>
          <p className="mt-1 text-[11px] text-emerald-50">{batch.farm}</p>
        </div>

        {/* QR & Secret PIN check (Anti-counterfeit like VNCX) */}
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white p-1.5 shadow-sm shrink-0">
              <QRCodeSVG value={getBatchTraceUrl(batch.code)} size={58} />
            </div>
            <div className="text-xs">
              <div className="font-bold text-slate-900">Mã lô: {batch.code}</div>
              <div className="text-slate-600 mt-0.5">{batch.standard}</div>
              <a
                href={`#/trace/${batch.code}`}
                className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 hover:bg-emerald-200"
              >
                <CheckCircle2 className="h-3 w-3" /> Sơ kiểm {batch.complianceScore}% · Mở trang QR <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>
          </div>

          <form onSubmit={handleVerifyPin} className="mt-3 space-y-2 border-t border-emerald-200/70 pt-2.5">
            <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-700">
              <Lock className="h-3 w-3 text-emerald-600" />
              Nhập mã ẩn 6 số lớp cào (thử: 839201):
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono tracking-widest focus:border-[#1B873F] focus:ring-2 focus:ring-[#1B873F]/20 focus:outline-none"
                placeholder="839201"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                Xác thực
              </button>
            </div>
            {verifyState === 'valid' && (
              <div className="flex items-start gap-1.5 rounded-lg bg-emerald-100 p-2 text-[11px] text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                <span><strong>Hàng chính hãng!</strong> Tem hợp lệ, đủ thời gian cách ly PHI ({batch.phiDaysActual}/{batch.phiDaysRequired} ngày).</span>
              </div>
            )}
            {verifyState === 'invalid' && (
              <div className="flex items-start gap-1.5 rounded-lg bg-rose-100 p-2 text-[11px] text-rose-900">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                <span><strong>Cảnh báo nghi ngờ!</strong> Mã ẩn không khớp. Liên hệ HTX hoặc hotline để kiểm tra.</span>
              </div>
            )}
          </form>
        </div>

        {/* PHI & Lab Status */}
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5">
            <div className="text-slate-500 flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Cách ly PHI
            </div>
            <div className="mt-1 font-bold text-emerald-700">
              {batch.phiDaysActual} ngày (Đạt ≥ {batch.phiDaysRequired}n)
            </div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5">
            <div className="text-slate-500 flex items-center gap-1">
              <QrCode className="h-3 w-3" /> Kiểm định Mức 2
            </div>
            <div className="mt-1 font-bold text-slate-800">Đạt chuẩn MRL</div>
          </div>
        </div>

        {/* Logs */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <Sprout className="h-3.5 w-3.5 text-emerald-600" />
            <span>Nhật ký canh tác lô hàng</span>
          </div>
          <div className="space-y-2 border-l-2 border-emerald-200 pl-3">
            {batch.logs.map((item, i) => (
              <div key={i} className="text-[11px]">
                <div className="font-semibold text-emerald-700">{item.date}</div>
                <div className="text-slate-600">{item.event}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
