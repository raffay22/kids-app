"use client";

import { useState } from "react";
import { Award, Download, Printer, School, Sparkles } from "lucide-react";
import type { CertificateMilestoneDef } from "@/utils/certificateMilestones";

interface PrintableCertificateProps {
  childName: string;
  milestone: CertificateMilestoneDef;
  earnedAt?: string;
  onClose?: () => void;
}

function formatCertificateDate(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildStandalonePrintHtml(params: {
  recipientName: string;
  schoolOrOrg: string;
  formattedDate: string;
  milestone: CertificateMilestoneDef;
  logoUrl: string;
}): string {
  const safeName = escapeHtml(params.recipientName);
  const safeOrg = escapeHtml(params.schoolOrOrg);
  const safeDate = escapeHtml(params.formattedDate);
  const safeLine = escapeHtml(params.milestone.achievementLine);
  const safeBadge = escapeHtml(params.milestone.badgeLabel);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Growva Junior Certificate — ${safeName}</title>
  <style>
    @page {
      size: landscape;
      margin: 0.35in;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background: #ffffff;
      font-family: "Georgia", "Times New Roman", serif;
      color: #1e293b;
    }
    .sheet {
      width: 100%;
      min-height: 7.4in;
      padding: 22px;
      background: linear-gradient(135deg, #fffdf5 0%, #fef9e7 50%, #fffdf7 100%);
      border: 10px solid #d97706;
      border-radius: 18px;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .inner-frame {
      width: 100%;
      min-height: 6.75in;
      border: 3px double #b45309;
      border-radius: 12px;
      padding: 32px 44px;
      text-align: center;
      position: relative;
      background:
        radial-gradient(circle at top left, rgba(251, 191, 36, 0.14), transparent 36%),
        radial-gradient(circle at bottom right, rgba(99, 102, 241, 0.1), transparent 36%),
        #fffef9;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .top-brand {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      margin-bottom: 6px;
    }
    .top-brand img {
      height: 54px;
      width: auto;
      object-fit: contain;
    }
    .org-pill {
      display: inline-block;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #92400e;
      background: #fef3c7;
      border: 1.5px solid #f59e0b;
      padding: 5px 16px;
      border-radius: 999px;
    }
    .cert-title {
      font-size: 34px;
      font-weight: 700;
      color: #1e1b4b;
      margin: 12px 0 4px;
      letter-spacing: 0.02em;
    }
    .cert-subtitle {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #b45309;
      margin: 0 0 18px;
    }
    .presented {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 15px;
      color: #64748b;
      margin: 0;
    }
    .child-name {
      font-size: 46px;
      font-weight: 700;
      color: #312e81;
      margin: 8px auto 12px;
      padding: 0 28px 8px;
      border-bottom: 3px solid #f59e0b;
      display: inline-block;
      line-height: 1.15;
    }
    .achievement {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 18px;
      font-weight: 600;
      color: #334155;
      max-width: 680px;
      margin: 10px auto 0;
      line-height: 1.5;
    }
    .footer-row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 24px;
      margin-top: 26px;
      padding-top: 12px;
    }
    .sig-col {
      flex: 1;
      text-align: center;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .sig-value {
      font-family: "Georgia", serif;
      font-size: 17px;
      font-weight: 700;
      color: #1e293b;
      padding-bottom: 6px;
      border-bottom: 2px solid #cbd5e1;
      margin-bottom: 6px;
    }
    .sig-label {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #64748b;
    }
    .gold-seal {
      width: 126px;
      height: 126px;
      border-radius: 999px;
      background: radial-gradient(circle at 30% 30%, #fef08a 0%, #f59e0b 55%, #b45309 100%);
      border: 5px dashed #fef3c7;
      box-shadow: 0 6px 18px rgba(180, 83, 9, 0.35);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-family: system-ui, -apple-system, sans-serif;
      padding: 8px;
      flex-shrink: 0;
    }
    .gold-seal-star {
      font-size: 28px;
      line-height: 1;
      margin-bottom: 4px;
    }
    .gold-seal-text {
      font-size: 10px;
      font-weight: 900;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      line-height: 1.2;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="inner-frame">
      <div>
        <div class="top-brand">
          <img src="${params.logoUrl}" alt="Growva Junior" />
        </div>
        <div class="org-pill">${safeOrg}</div>
        <h1 class="cert-title">Growva Junior Certificate</h1>
        <p class="cert-subtitle">of Early Learning Excellence</p>
      </div>

      <div>
        <p class="presented">This official award is proudly presented to</p>
        <div class="child-name">${safeName}</div>
        <p class="achievement">${safeLine}</p>
      </div>

      <div class="footer-row">
        <div class="sig-col">
          <div class="sig-value">${safeDate}</div>
          <div class="sig-label">Date Awarded</div>
        </div>

        <div class="gold-seal">
          <div class="gold-seal-star">★</div>
          <div class="gold-seal-text">${safeBadge}</div>
        </div>

        <div class="sig-col">
          <div class="sig-value">${safeOrg}</div>
          <div class="sig-label">Parent / School Signature</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export default function PrintableCertificate({
  childName,
  milestone,
  earnedAt,
  onClose,
}: PrintableCertificateProps) {
  const [customName, setCustomName] = useState(
    childName?.trim() || "Superstar Learner",
  );
  const [schoolOrOrg, setSchoolOrOrg] = useState("Growva Junior Studio");
  const [downloading, setDownloading] = useState(false);

  const displayName = customName.trim() || "Superstar Learner";
  const displayOrg = schoolOrOrg.trim() || "Growva Junior Studio";
  const formattedDate = formatCertificateDate(earnedAt);

  const handlePrint = () => {
    const logoUrl = `${window.location.origin}/brand/growvajuniorstudio-logo-transparent.png`;
    const html = buildStandalonePrintHtml({
      recipientName: displayName,
      schoolOrOrg: displayOrg,
      formattedDate,
      milestone,
      logoUrl,
    });

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc || !iframe.contentWindow) {
      document.body.removeChild(iframe);
      return;
    }

    doc.open();
    doc.write(html);
    doc.close();

    const triggerPrint = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        window.setTimeout(() => {
          if (iframe.parentNode) {
            iframe.parentNode.removeChild(iframe);
          }
        }, 1200);
      }
    };

    window.setTimeout(triggerPrint, 350);
  };

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 2200;
      canvas.height = 1550;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Cream certificate background
      const bgGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      bgGrad.addColorStop(0, "#FFFDF5");
      bgGrad.addColorStop(0.5, "#FEF9E7");
      bgGrad.addColorStop(1, "#FFFDF7");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer gold border
      ctx.strokeStyle = "#D97706";
      ctx.lineWidth = 28;
      ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

      // Inner double border
      ctx.strokeStyle = "#B45309";
      ctx.lineWidth = 6;
      ctx.strokeRect(86, 86, canvas.width - 172, canvas.height - 172);
      ctx.strokeRect(102, 102, canvas.width - 204, canvas.height - 204);

      // Org pill
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.roundRect(canvas.width / 2 - 280, 170, 560, 56, 28);
      ctx.fill();
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#92400E";
      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.fillText(displayOrg.toUpperCase(), canvas.width / 2, 207);

      // Main title
      ctx.fillStyle = "#1E1B4B";
      ctx.font = "bold 78px Georgia, serif";
      ctx.fillText("Growva Junior Certificate", canvas.width / 2, 330);

      ctx.fillStyle = "#B45309";
      ctx.font = "bold 32px system-ui, sans-serif";
      ctx.fillText(
        "OF EARLY LEARNING EXCELLENCE",
        canvas.width / 2,
        390,
      );

      // Presented to
      ctx.fillStyle = "#64748B";
      ctx.font = "600 32px system-ui, sans-serif";
      ctx.fillText(
        "This official award is proudly presented to",
        canvas.width / 2,
        520,
      );

      // Child Name
      ctx.fillStyle = "#312E81";
      ctx.font = "bold 104px Georgia, serif";
      ctx.fillText(displayName, canvas.width / 2, 655);

      // Gold underline
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 - 420, 692);
      ctx.lineTo(canvas.width / 2 + 420, 692);
      ctx.stroke();

      // Achievement line
      ctx.fillStyle = "#334155";
      ctx.font = "600 40px system-ui, sans-serif";
      ctx.fillText(milestone.achievementLine, canvas.width / 2, 795);

      // Gold Seal in center bottom
      const sealX = canvas.width / 2;
      const sealY = 1130;
      const sealGrad = ctx.createRadialGradient(
        sealX - 35,
        sealY - 35,
        20,
        sealX,
        sealY,
        145,
      );
      sealGrad.addColorStop(0, "#FEF08A");
      sealGrad.addColorStop(0.55, "#F59E0B");
      sealGrad.addColorStop(1, "#B45309");
      ctx.fillStyle = sealGrad;
      ctx.beginPath();
      ctx.arc(sealX, sealY, 140, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#FEF3C7";
      ctx.lineWidth = 8;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.arc(sealX, sealY, 122, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 76px Georgia, serif";
      ctx.fillText("★", sealX, sealY - 4);
      ctx.font = "bold 22px system-ui, sans-serif";
      ctx.fillText(milestone.badgeLabel, sealX, sealY + 52);

      // Left Date column
      ctx.fillStyle = "#1E293B";
      ctx.font = "bold 34px Georgia, serif";
      ctx.fillText(formattedDate, 450, 1170);
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(230, 1195);
      ctx.lineTo(670, 1195);
      ctx.stroke();
      ctx.fillStyle = "#64748B";
      ctx.font = "bold 22px system-ui, sans-serif";
      ctx.fillText("DATE AWARDED", 450, 1236);

      // Right Signature column
      ctx.fillStyle = "#1E293B";
      ctx.font = "bold 34px Georgia, serif";
      ctx.fillText(displayOrg, 1750, 1170);
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(1530, 1195);
      ctx.lineTo(1970, 1195);
      ctx.stroke();
      ctx.fillStyle = "#64748B";
      ctx.font = "bold 22px system-ui, sans-serif";
      ctx.fillText("PARENT / SCHOOL SIGNATURE", 1750, 1236);

      const link = document.createElement("a");
      link.download = `Growva-Junior-Certificate-${displayName.replace(/\s+/g, "-")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Parent Personalization Controls */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border-2 border-amber-200 bg-amber-50/70 p-4 sm:grid-cols-2">
        <label className="block text-left">
          <span className="mb-1 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-900">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden />
            Child&apos;s Name on Certificate
          </span>
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            maxLength={40}
            placeholder="Enter child's name"
            className="w-full rounded-xl border-2 border-amber-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-amber-500"
          />
        </label>

        <label className="block text-left">
          <span className="mb-1 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-900">
            <School className="h-3.5 w-3.5 text-amber-600" aria-hidden />
            App / School Name (Optional)
          </span>
          <input
            type="text"
            value={schoolOrOrg}
            onChange={(e) => setSchoolOrOrg(e.target.value)}
            maxLength={48}
            placeholder="Growva Junior Studio or School Name"
            className="w-full rounded-xl border-2 border-amber-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-amber-500"
          />
        </label>
      </div>

      {/* Live Printable Certificate Preview */}
      <div className="rounded-2xl border-[6px] border-amber-500 bg-gradient-to-br from-[#FFFDF5] via-[#FEF9E7] to-[#FFFDF7] p-3 shadow-xl sm:p-4">
        <div className="rounded-xl border-2 border-double border-amber-700/70 bg-[#FFFEF9] px-4 py-6 text-center sm:px-8 sm:py-8">
          <div className="mb-2 flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/growvajuniorstudio-logo-transparent.png"
              alt="Growva Junior"
              className="h-12 w-auto object-contain sm:h-14"
            />
          </div>

          <span className="inline-block rounded-full border border-amber-400 bg-amber-100 px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-amber-900 sm:text-xs">
            {displayOrg}
          </span>

          <h3 className="mt-3 font-serif text-xl font-extrabold text-indigo-950 sm:text-3xl">
            Growva Junior Certificate
          </h3>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-amber-700 sm:text-xs">
            of Early Learning Excellence
          </p>

          <p className="mt-4 text-xs font-medium text-slate-500 sm:text-sm">
            This official award is proudly presented to
          </p>

          <div className="mt-1 inline-block border-b-2 border-amber-400 px-6 pb-1.5 font-serif text-2xl font-extrabold text-indigo-900 sm:text-4xl">
            {displayName}
          </div>

          <p className="mx-auto mt-3 max-w-md text-xs font-semibold text-slate-700 sm:text-sm">
            {milestone.achievementLine}
          </p>

          <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-amber-200/80 pt-5 sm:flex-row">
            <div className="w-full text-center sm:w-1/3">
              <p className="border-b border-slate-300 pb-1 font-serif text-sm font-bold text-slate-800">
                {formattedDate}
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Date Awarded
              </p>
            </div>

            {/* Official Gold Seal Badge */}
            <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border-4 border-dashed border-amber-100 bg-gradient-to-br from-yellow-300 via-amber-500 to-amber-700 p-2 text-white shadow-lg">
              <Award className="h-7 w-7 drop-shadow" aria-hidden />
              <span className="mt-0.5 text-center text-[9px] font-black leading-tight tracking-wider uppercase">
                {milestone.badgeLabel}
              </span>
            </div>

            <div className="w-full text-center sm:w-1/3">
              <p className="truncate border-b border-slate-300 pb-1 font-serif text-sm font-bold text-slate-800">
                {displayOrg}
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Official Award Seal
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Print & Download Actions */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handlePrint}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 px-5 py-3.5 text-base font-extrabold text-white shadow-lg transition hover:brightness-105 active:scale-[0.98]"
        >
          <Printer className="h-5 w-5" aria-hidden />
          Print Certificate at Home
        </button>

        <button
          type="button"
          onClick={() => void handleDownloadPng()}
          disabled={downloading}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-indigo-200 bg-indigo-50 px-5 py-3.5 text-base font-extrabold text-indigo-800 shadow-sm transition hover:bg-indigo-100 active:scale-[0.98] disabled:opacity-60"
        >
          <Download className="h-5 w-5" aria-hidden />
          {downloading ? "Preparing PNG..." : "Download High-Res PNG"}
        </button>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-2xl bg-slate-100 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-200"
        >
          Back to Learning
        </button>
      )}
    </div>
  );
}
