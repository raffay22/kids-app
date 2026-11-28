"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Home, ScanLine, Sparkles, X } from "lucide-react";
import { playClink, playDing, starShower } from "@/utils/celebrate";
import type { ShopToy } from "@/utils/coinShop";

interface CheckoutScannerModalProps {
  boughtToys: ShopToy[];
  onClose: () => void;
}

export default function CheckoutScannerModal({
  boughtToys,
  onClose,
}: CheckoutScannerModalProps) {
  const [scannedCount, setScannedCount] = useState(0);

  const allScanned = scannedCount >= boughtToys.length;
  const totalSpent = boughtToys.reduce((acc, t) => acc + t.price, 0);

  const handleScanNext = () => {
    if (scannedCount >= boughtToys.length) return;
    const next = scannedCount + 1;
    setScannedCount(next);
    playClink();
    if (next >= boughtToys.length) {
      playDing();
      starShower();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cashier Checkout Counter"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-lg rounded-[2rem] border-4 border-amber-300 bg-gradient-to-b from-amber-50 via-white to-emerald-50/70 p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Checkout"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-900">
          <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden />
          Mega Mart Cashier Counter
        </span>
        <h3 className="mt-2 text-2xl font-black text-slate-800">
          🧾 Scan Your Trolley Items!
        </h3>

        {boughtToys.length === 0 ? (
          <div className="mt-4 rounded-2xl border-2 border-dashed border-slate-200 bg-white p-5 text-center">
            <p className="text-sm font-bold text-slate-600">
              Your trolley is empty right now — buy a toy from the shelves first, or visit My Home to decorate with items you already own!
            </p>
            <Link
              href="/home"
              className="mt-4 inline-flex items-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-5 py-3 text-sm font-black text-white shadow"
            >
              <Home className="h-4 w-4" aria-hidden />
              Go to My Home 🏠
            </Link>
          </div>
        ) : (
          <>
            {/* Play Receipt */}
            <div className="mt-4 max-h-56 space-y-2 overflow-y-auto rounded-2xl border-2 border-slate-200 bg-white p-3.5 shadow-inner">
              {boughtToys.map((toy, idx) => {
                const isScanned = idx < scannedCount;
                return (
                  <div
                    key={`${toy.id}-${idx}`}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm font-extrabold transition-opacity ${
                      isScanned
                        ? "bg-emerald-50 text-emerald-900"
                        : "bg-slate-50 text-slate-500 opacity-75"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {isScanned ? (
                        <CheckCircle2
                          className="h-4 w-4 text-emerald-600"
                          aria-hidden
                        />
                      ) : (
                        <span className="inline-block h-4 w-4 rounded-full border-2 border-slate-300" />
                      )}
                      {toy.name}
                    </span>
                    <span className="text-xs font-black text-amber-700">
                      {isScanned ? `BEEP! · ${toy.price}🪙` : `${toy.price}🪙`}
                    </span>
                  </div>
                );
              })}

              <div className="flex items-center justify-between border-t border-dashed border-slate-300 pt-2.5 text-xs font-black uppercase text-slate-700">
                <span>Receipt Total ({boughtToys.length} items)</span>
                <span>{totalSpent} Coins Paid ✓</span>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              {!allScanned ? (
                <button
                  type="button"
                  onClick={handleScanNext}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-amber-600 bg-gradient-to-r from-amber-400 to-yellow-300 py-3.5 text-base font-black text-amber-950 shadow-lg transition-transform active:scale-95"
                >
                  <ScanLine className="h-5 w-5" aria-hidden />
                  Tap Scanner — BEEP! ({scannedCount} / {boughtToys.length})
                </button>
              ) : (
                <Link
                  href="/home"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 py-3.5 text-base font-black text-white shadow-lg transition-transform active:scale-95"
                >
                  <Home className="h-5 w-5" aria-hidden />
                  All Scanned! Place Items in My Home 🏠 →
                </Link>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-2xl bg-slate-100 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-200"
              >
                Keep Shopping in Mart
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
