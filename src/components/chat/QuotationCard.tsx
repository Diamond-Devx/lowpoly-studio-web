"use client";

import Link from "next/link";
import { FileText, Percent, Printer, Disc as DiscordIcon, ExternalLink } from "lucide-react";
import type { ChatQuotation } from "@/lib/chat/store";

interface QuotationCardProps {
  quotation: ChatQuotation;
  compact?: boolean;
  onOrderDiscord?: (quotation: ChatQuotation) => void;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function openPrintableQuotation(q: ChatQuotation) {
  if (typeof window === "undefined") return;
  const win = window.open("", "_blank", "width=820,height=900");
  if (!win) return;

  const dateStr = new Date(q.createdAt).toLocaleDateString("th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const rowsHtml = q.items
    .map(
      (item, idx) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;">${idx + 1}</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;font-weight:600;">${escapeHtml(item.name)}</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;">${item.quantity}</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right;">฿${item.unitPrice.toLocaleString("th-TH")}</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">฿${(item.unitPrice * item.quantity).toLocaleString("th-TH")}</td>
      </tr>`
    )
    .join("");

  win.document.write(`<!doctype html>
  <html lang="th">
  <head>
    <meta charset="utf-8" />
    <title>ใบเสนอราคา ${escapeHtml(q.quoteNumber)} - Lowpoly Studio</title>
    <style>
      body { font-family: system-ui, -apple-system, 'Prompt', sans-serif; color: #0f172a; padding: 32px; max-width: 780px; margin: 0 auto; }
      .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0284c7; padding-bottom: 16px; margin-bottom: 24px; }
      .brand { font-size: 22px; font-weight: 800; color: #0284c7; }
      .meta { text-align: right; font-size: 13px; color: #475569; }
      table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px; }
      th { background: #f1f5f9; padding: 10px; text-align: left; border-bottom: 2px solid #cbd5e1; }
      .summary { margin-left: auto; width: 320px; font-size: 14px; }
      .summary-row { display: flex; justify-content: space-between; padding: 6px 0; }
      .grand { border-top: 2px solid #0f172a; margin-top: 8px; padding-top: 10px; font-size: 18px; font-weight: 800; color: #0284c7; }
      .note { margin-top: 24px; padding: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 13px; color: #334155; }
      @media print { .no-print { display: none; } }
    </style>
  </head>
  <body>
    <div class="header">
      <div>
        <div class="brand">LOWPOLY STUDIO</div>
        <div style="font-size:12px;color:#64748b;margin-top:4px;">FiveM 3D Fashion Props &amp; Assets Official Store</div>
      </div>
      <div class="meta">
        <div style="font-size:18px;font-weight:800;color:#0f172a;">ใบเสนอราคา / QUOTATION</div>
        <div>เลขที่: <strong>${escapeHtml(q.quoteNumber)}</strong></div>
        <div>วันที่: ${escapeHtml(dateStr)}</div>
        ${q.validDays ? `<div>ยืนราคา: ${q.validDays} วัน</div>` : ""}
      </div>
    </div>
    <div style="margin-bottom:16px;font-size:14px;">
      <strong>ลูกค้า / เซิร์ฟเวอร์:</strong> ${escapeHtml(q.customerName)}
    </div>
    <table>
      <thead>
        <tr>
          <th style="width:48px;text-align:center;">#</th>
          <th>รายการสินค้า</th>
          <th style="width:72px;text-align:center;">จำนวน</th>
          <th style="width:120px;text-align:right;">ราคา/หน่วย</th>
          <th style="width:130px;text-align:right;">รวม</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div class="summary">
      <div class="summary-row"><span>ยอดรวมก่อนลด</span><span>฿${q.subtotal.toLocaleString("th-TH")}</span></div>
      ${
        q.discountAmount > 0
          ? `<div class="summary-row" style="color:#059669;">
              <span>ส่วนลด${q.promoTitle ? ` (${escapeHtml(q.promoTitle)})` : ""}</span>
              <span>-฿${q.discountAmount.toLocaleString("th-TH")}</span>
            </div>`
          : ""
      }
      <div class="summary-row grand"><span>ยอดสุทธิ</span><span>฿${q.total.toLocaleString("th-TH")}</span></div>
    </div>
    ${q.promoDescription ? `<div class="note"><strong>รายละเอียดโปรโมชั่น:</strong> ${escapeHtml(q.promoDescription)}</div>` : ""}
    ${q.note ? `<div class="note"><strong>หมายเหตุ:</strong> ${escapeHtml(q.note)}</div>` : ""}
    <div class="no-print" style="margin-top:28px;text-align:center;">
      <button onclick="window.print()" style="background:#0284c7;color:#fff;border:none;padding:10px 24px;border-radius:999px;font-weight:700;cursor:pointer;">พิมพ์ / บันทึกเป็น PDF</button>
    </div>
  </body>
  </html>`);
  win.document.close();
}

export function QuotationCard({
  quotation,
  compact = false,
  onOrderDiscord,
}: QuotationCardProps) {
  return (
    <div
      className={
        compact
          ? "w-full max-w-[320px] rounded-2xl bg-surface border border-accent/45 shadow-glow overflow-hidden text-text"
          : "w-full max-w-[420px] rounded-2xl bg-surface border border-accent/45 shadow-glow overflow-hidden text-text"
      }
    >
      {/* Header */}
      <div className="px-3.5 py-2.5 bg-accent/15 border-b border-accent/25 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-accent shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-text truncate">
              ใบเสนอราคา (Quotation)
            </div>
            <div className="text-[10px] font-mono text-accent truncate">
              #{quotation.quoteNumber}
            </div>
          </div>
        </div>
        {quotation.validDays && (
          <span className="px-2 py-0.5 rounded-full bg-surface/80 border border-border text-[10px] font-medium text-text-muted shrink-0">
            ยืนราคา {quotation.validDays} วัน
          </span>
        )}
      </div>

      {/* Items */}
      <div className="p-3.5 flex flex-col gap-2">
        <div className="text-[11px] text-text-muted">
          ลูกค้า: <strong className="text-text">{quotation.customerName}</strong>
        </div>

        <div className="divide-y divide-border/70 border-y border-border/70 py-1">
          {quotation.items.map((item) => {
            const href =
              item.slug && item.kind === "bundle"
                ? `/collections/${item.slug}`
                : item.slug && item.kind === "product"
                  ? `/products/${item.slug}`
                  : null;
            return (
              <div
                key={item.id}
                className="py-1.5 flex items-start justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  {href ? (
                    <Link
                      href={href}
                      target="_blank"
                      className="font-semibold text-text hover:text-accent inline-flex items-center gap-1"
                    >
                      <span className="truncate">{item.name}</span>
                      <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                    </Link>
                  ) : (
                    <span className="font-semibold text-text block truncate">{item.name}</span>
                  )}
                  <span className="block text-[10px] font-mono text-text-muted">
                    {item.quantity} × ฿{item.unitPrice.toLocaleString("th-TH")}
                  </span>
                </div>
                <span className="font-mono font-bold text-text shrink-0">
                  ฿{(item.unitPrice * item.quantity).toLocaleString("th-TH")}
                </span>
              </div>
            );
          })}
        </div>

        {/* Totals */}
        <div className="flex flex-col gap-1 text-xs pt-1">
          <div className="flex items-center justify-between text-text-muted">
            <span>ยอดรวมก่อนลด</span>
            <span className="font-mono">฿{quotation.subtotal.toLocaleString("th-TH")}</span>
          </div>

          {quotation.discountAmount > 0 && (
            <div className="flex flex-col gap-0.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1.5">
              <div className="flex items-center justify-between text-emerald-300 font-semibold">
                <span className="inline-flex items-center gap-1 truncate">
                  <Percent className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {quotation.promoTitle || "ส่วนลดพิเศษ"}
                    {quotation.discountType === "percent" && quotation.discountValue
                      ? ` (${quotation.discountValue}%)`
                      : ""}
                  </span>
                </span>
                <span className="font-mono shrink-0">
                  -฿{quotation.discountAmount.toLocaleString("th-TH")}
                </span>
              </div>
              {quotation.promoDescription && (
                <span className="text-[10px] text-emerald-200/80 leading-snug">
                  {quotation.promoDescription}
                </span>
              )}
            </div>
          )}

          <div className="flex items-baseline justify-between pt-2 mt-1 border-t border-border">
            <span className="font-bold text-text">ยอดสุทธิ</span>
            <span className="text-lg font-extrabold font-mono text-accent">
              ฿{quotation.total.toLocaleString("th-TH")}
            </span>
          </div>
        </div>

        {quotation.note && (
          <div className="text-[11px] text-text-muted bg-surface-2/80 border border-border rounded-xl px-2.5 py-2 leading-relaxed">
            <strong className="text-text">หมายเหตุ:</strong> {quotation.note}
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openPrintableQuotation(quotation)}
            className="flex-1 h-8 px-2.5 rounded-xl bg-surface-2 hover:bg-surface border border-border hover:border-accent/40 text-[11px] font-semibold text-text flex items-center justify-center gap-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-accent" />
            <span>พิมพ์ / PDF</span>
          </button>

          {onOrderDiscord && (
            <button
              type="button"
              onClick={() => onOrderDiscord(quotation)}
              className="flex-1 h-8 px-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-[11px] font-semibold shadow-glow flex items-center justify-center gap-1.5 transition-colors"
            >
              <DiscordIcon className="w-3.5 h-3.5" />
              <span>สั่งซื้อ Discord</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
