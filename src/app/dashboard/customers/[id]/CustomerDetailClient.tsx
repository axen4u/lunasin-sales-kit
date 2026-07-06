"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { updateTransactionStatus, settleMonth } from "@/app/actions/transactions";
import { CustomerFinancialSummary, CustomerMonthStats } from "@/app/actions/reports";

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value)).replace("Rp", "Rp ");
}

export default function CustomerDetailClient({
  customerId,
  initialSummary,
}: {
  customerId: number;
  initialSummary: CustomerFinancialSummary;
}) {
  const router = useRouter();
  const [summary, setSummary] = useState<CustomerFinancialSummary>(initialSummary);

  // Settle single transaction modal state
  const [settleTxId, setSettleTxId] = useState<number | null>(null);
  const [settleTxAmount, setSettleTxAmount] = useState<number>(0);
  const [settleTxBon, setSettleTxBon] = useState("");
  
  // Settle bulk month modal state
  const [settleMonthData, setSettleMonthData] = useState<{
    year: number;
    month: number;
    monthName: string;
    totalOutstanding: number;
  } | null>(null);

  const [settlementDate, setSettlementDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [expandedTx, setExpandedTx] = useState<{ [key: number]: boolean }>({});

  const toggleExpandTx = (txId: number) => {
    setExpandedTx(prev => ({
      ...prev,
      [txId]: !prev[txId]
    }));
  };

  const handleSettleSingle = async () => {
    if (!settleTxId) return;
    try {
      await updateTransactionStatus(settleTxId, "Lunas", new Date(settlementDate));
      setSettleTxId(null);
      // Reload page to refresh all financial stats
      router.refresh();
      // Directly reload the client summary too
      window.location.reload();
    } catch (err) {
      alert("Gagal melakukan pelunasan transaksi.");
    }
  };

  const handleSettleMonth = async () => {
    if (!settleMonthData) return;
    try {
      await settleMonth(
        customerId,
        settleMonthData.year,
        settleMonthData.month,
        new Date(settlementDate)
      );
      setSettleMonthData(null);
      router.refresh();
      window.location.reload();
    } catch (err) {
      alert("Gagal melakukan pelunasan bulanan.");
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <div className="space-y-6">
      {/* Customer Header Card */}
      <section className="bg-white border border-outline-variant rounded-xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-primary flex items-center justify-center text-white text-2xl font-bold font-mono">
              {getInitials(summary.customerName)}
            </div>
            <div>
              <h3 className="text-display-lg text-2xl font-bold text-primary mb-1">
                {summary.customerName}
              </h3>
              <div className="flex flex-wrap gap-x-4 gap-y-2 items-center">
                <span className="bg-secondary-container/20 text-on-secondary-container px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm font-variation-[FILL=1]">card_giftcard</span>
                  {summary.bonusAvailable} Bonus Tersedia
                </span>
                <span className="text-on-surface-variant text-xs font-semibold uppercase tracking-wider">
                  LM:{" "}
                  <span className="font-mono text-sm px-1.5 py-0.5 bg-surface-container rounded ml-1">
                    {summary.discount_lm.length > 0 ? summary.discount_lm.map((x) => `${x}%`).join(" + ") : "0%"}
                  </span>
                </span>
                <span className="text-on-surface-variant text-xs font-semibold uppercase tracking-wider">
                  BR:{" "}
                  <span className="font-mono text-sm px-1.5 py-0.5 bg-surface-container rounded ml-1">
                    {summary.discount_br.length > 0 ? summary.discount_br.map((x) => `${x}%`).join(" + ") : "0%"}
                  </span>
                </span>
                <span className="text-on-surface-variant text-xs font-semibold uppercase tracking-wider">
                  Threshold: <span className="font-mono">{formatRupiah(summary.thresholdBonus)}</span>
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              href="/dashboard/transactions/new"
              className="px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-neutral-800 transition-colors flex items-center gap-2 active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              Buat Transaksi Baru
            </Link>
          </div>
        </div>
      </section>

      {/* Bonus quota summary row */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-outline-variant p-4 rounded-xl shadow-sm">
          <span className="text-[10px] text-on-surface-variant block mb-1 font-bold uppercase tracking-wider">Omzet Lunas Diakui</span>
          <p className="text-xl font-bold font-mono text-primary">{formatRupiah(summary.totalOmzetLunas)}</p>
        </div>
        <div className="bg-white border border-outline-variant p-4 rounded-xl shadow-sm">
          <span className="text-[10px] text-on-surface-variant block mb-1 font-bold uppercase tracking-wider">Total Laba Lunas</span>
          <p className="text-xl font-bold font-mono text-secondary">{formatRupiah(summary.totalLabaLunas)}</p>
        </div>
        <div className="bg-white border border-outline-variant p-4 rounded-xl shadow-sm font-semibold">
          <span className="text-[10px] text-on-surface-variant block mb-1 font-bold uppercase tracking-wider">Total Outstanding Piutang</span>
          <p className="text-xl font-bold font-mono text-error">{formatRupiah(summary.totalPiutang)}</p>
        </div>
        <div className="bg-white border border-outline-variant p-4 rounded-xl shadow-sm">
          <span className="text-[10px] text-on-surface-variant block mb-1 font-bold uppercase tracking-wider">Kupon Bonus Diterima</span>
          <p className="text-xl font-bold font-mono text-primary">{summary.bonusEarned} Kupon <span className="text-xs text-on-surface-variant font-normal">({summary.bonusGiven} terpakai)</span></p>
        </div>
      </section>

      {/* Month Groupings */}
      <div className="space-y-8 mt-8">
        <h4 className="text-lg font-bold border-b border-outline-variant pb-2">Histori Transaksi</h4>
        {summary.months.length === 0 ? (
          <div className="bg-white border border-outline-variant rounded-xl p-8 text-center text-on-surface-variant text-body-sm shadow-sm">
            Customer ini belum memiliki transaksi apa pun.
          </div>
        ) : (
          summary.months.map((month) => {
            const [yearStr, monthStr] = month.monthKey.split("-");
            const y = parseInt(yearStr);
            const m = parseInt(monthStr);
            
            // Check if month has pending transactions
            const hasPending = month.transactions.some(tx => tx.status === "Piutang");

            return (
              <div key={month.monthKey} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h5 className="text-headline-sm font-bold text-primary">{month.monthName}</h5>
                    <span
                      className={`status-chip text-[10px] px-2.5 py-0.5 rounded font-bold ${
                        hasPending
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {hasPending ? "Ada Piutang" : "Lunas Bulanan"}
                    </span>
                  </div>
                  {hasPending && (
                    <button
                      onClick={() => {
                        setSettleMonthData({
                          year: y,
                          month: m,
                          monthName: month.monthName,
                          totalOutstanding: month.totalOutstanding,
                        });
                        setSettleTxId(null);
                      }}
                      className="px-4 py-1.5 bg-primary text-on-primary hover:bg-neutral-800 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1 active:scale-95"
                    >
                      <span className="material-symbols-outlined text-xs">done_all</span>
                      Settle Bulan Ini
                    </button>
                  )}
                </div>

                {/* Month Summary Bar */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white border border-outline-variant px-4 py-3 rounded-lg flex justify-between items-center shadow-sm">
                    <span className="text-xs text-on-surface-variant font-medium">Piutang Bulan Ini</span>
                    <span className={`font-mono font-bold text-sm ${month.totalOutstanding > 0 ? "text-error" : "text-on-surface"}`}>
                      {formatRupiah(month.totalOutstanding)}
                    </span>
                  </div>
                  <div className="bg-white border border-outline-variant px-4 py-3 rounded-lg flex justify-between items-center shadow-sm">
                    <span className="text-xs text-on-surface-variant font-medium">Terbayar Bulan Ini</span>
                    <span className="font-mono font-bold text-sm text-secondary">
                      {formatRupiah(month.totalPaid)}
                    </span>
                  </div>
                  <div className="bg-white border border-outline-variant px-4 py-3 rounded-lg flex justify-between items-center shadow-sm">
                    <span className="text-xs text-on-surface-variant font-medium">Omzet Diakui (Cash Basis)</span>
                    <span className="font-mono font-bold text-sm text-primary">
                      {formatRupiah(month.totalOmzet)}
                    </span>
                  </div>
                </div>

                {/* Month Transactions Table */}
                <div className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-surface-container-low border-b border-outline-variant">
                        <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">TANGGAL</th>
                        <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">NOMOR BON</th>
                        <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">GRAND TOTAL</th>
                        <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">STATUS</th>
                        <th className="px-stack-md py-3 text-right">AKSI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {month.transactions.map((tx) => {
                        const isExpanded = !!expandedTx[tx.id];

                        return (
                          <React.Fragment key={tx.id}>
                            <tr className="hover:bg-surface-container-low/20 transition-colors">
                              <td className="px-stack-md py-4 text-data-md font-mono text-sm">
                                {new Date(tx.date).toLocaleDateString("id-ID", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </td>
                              <td className="px-stack-md py-4 text-body-base font-bold font-mono">
                                {tx.bon_number}
                              </td>
                              <td className="px-stack-md py-4 text-data-md font-semibold font-mono">
                                {tx.is_bonus ? (
                                  <span className="text-secondary font-bold">BONUS</span>
                                ) : (
                                  formatRupiah(tx.amountOwed)
                                )}
                              </td>
                              <td className="px-stack-md py-4">
                                <span
                                  className={`status-chip text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                                    tx.status === "Lunas"
                                      ? "bg-secondary-container/20 text-on-secondary-container"
                                      : "bg-tertiary-fixed/30 text-on-tertiary-container"
                                  }`}
                                >
                                  {tx.status}
                                </span>
                              </td>
                              <td className="px-stack-md py-4 text-right space-x-2">
                                <button
                                  onClick={() => toggleExpandTx(tx.id)}
                                  className="inline-flex items-center gap-1 text-xs font-bold bg-surface-container px-2.5 py-1.5 rounded hover:bg-neutral-800 hover:text-white transition-colors"
                                >
                                  <span className="material-symbols-outlined text-xs">
                                    {isExpanded ? "keyboard_arrow_up" : "keyboard_arrow_down"}
                                  </span>
                                  Items
                                </button>
                                
                                {tx.status === "Piutang" ? (
                                  <button
                                    onClick={() => {
                                      setSettleTxId(tx.id);
                                      setSettleTxAmount(tx.amountOwed);
                                      setSettleTxBon(tx.bon_number);
                                      setSettleMonthData(null);
                                    }}
                                    className="inline-flex items-center gap-1 text-xs font-bold bg-secondary text-on-secondary px-2.5 py-1.5 rounded hover:bg-emerald-700 transition-colors"
                                  >
                                    <span className="material-symbols-outlined text-xs">check_circle</span>
                                    Lunas
                                  </button>
                                ) : (
                                  <span className="text-on-surface-variant text-xs italic">
                                    Lunas pada{" "}
                                    {tx.settlement_date ? new Date(tx.settlement_date).toLocaleDateString("id-ID", {
                                      day: "numeric",
                                      month: "short",
                                    }) : "-"}
                                  </span>
                                )}
                              </td>
                            </tr>
                            
                            {/* Expanded Invoice Items */}
                            {isExpanded && (
                              <tr className="bg-surface-container-lowest/60 border-l-2 border-primary">
                                <td colSpan={5} className="px-stack-md py-3">
                                  <div className="space-y-2 p-2 max-w-[800px]">
                                    <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Line Items detail:</p>
                                    <div className="bg-white border border-outline-variant rounded overflow-hidden">
                                      <table className="w-full text-left text-xs border-collapse">
                                        <thead className="bg-surface-container-low border-b border-outline-variant">
                                          <tr>
                                            <th className="px-3 py-2 font-semibold">Produk</th>
                                            <th className="px-3 py-2 font-semibold">Tipe</th>
                                            <th className="px-3 py-2 font-semibold text-right">Harga Base</th>
                                            <th className="px-3 py-2 font-semibold text-right">Diskon</th>
                                            <th className="px-3 py-2 font-semibold text-right">Qty</th>
                                            <th className="px-3 py-2 font-semibold text-right">Net Price</th>
                                            <th className="px-3 py-2 font-semibold text-right">Subtotal</th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-outline-variant">
                                          {tx.items.map((item: any) => (
                                            <tr key={item.id}>
                                              <td className="px-3 py-2 font-bold">{item.productName}</td>
                                              <td className="px-3 py-2 text-on-surface-variant">{item.productType}</td>
                                              <td className="px-3 py-2 text-right font-mono">{formatRupiah(item.unitPrice)}</td>
                                              <td className="px-3 py-2 text-right text-on-surface-variant font-mono">
                                                {item.discountApplied.length > 0 ? item.discountApplied.map((x: any) => `${x}%`).join(" + ") : "-"}
                                              </td>
                                              <td className="px-3 py-2 text-right font-mono">{item.qty}</td>
                                              <td className="px-3 py-2 text-right font-mono">{formatRupiah(item.netUnitPrice)}</td>
                                              <td className="px-3 py-2 text-right font-mono font-bold">
                                                {formatRupiah(item.netTotalPrice)}
                                              </td>
                                            </tr>
                                          ))}
                                          {/* Ongkir Row */}
                                          {tx.ongkir > 0 && (
                                            <tr className="bg-surface-container-lowest">
                                              <td colSpan={6} className="px-3 py-2 font-semibold text-right">Ongkos Kirim:</td>
                                              <td className="px-3 py-2 text-right font-mono font-bold text-primary">
                                                {formatRupiah(tx.ongkir)}
                                              </td>
                                            </tr>
                                          )}
                                        </tbody>
                                      </table>
                                    </div>
                                    {tx.description && (
                                      <p className="text-xs text-on-surface-variant italic">Keterangan: {tx.description}</p>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Settle Single Transaction Modal */}
      {settleTxId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-outline-variant rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-low/50">
              <h3 className="font-bold text-headline-sm">Pelunasan Transaksi</h3>
              <button
                onClick={() => setSettleTxId(null)}
                className="text-on-surface-variant hover:text-primary active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase">Pilih Tanggal Pelunasan</label>
                <input
                  type="date"
                  value={settlementDate}
                  onChange={(e) => setSettlementDate(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm font-mono focus:border-primary"
                />
              </div>

              <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Nomor Bon:</span>
                  <span className="font-mono font-bold">{settleTxBon}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Tagihan:</span>
                  <span className="font-mono font-bold text-error">{formatRupiah(settleTxAmount)}</span>
                </div>
              </div>
            </div>

            <div className="p-6 bg-surface-container-lowest border-t border-outline-variant flex gap-3">
              <button
                onClick={() => setSettleTxId(null)}
                className="flex-1 py-2.5 border border-outline-variant rounded-lg text-sm font-semibold hover:bg-surface-container-low transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleSettleSingle}
                className="flex-1 py-2.5 bg-primary text-on-primary hover:bg-neutral-800 rounded-lg text-sm font-semibold transition-colors"
              >
                Konfirmasi Lunas
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settle Bulk Month Modal */}
      {settleMonthData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-outline-variant rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-low/50">
              <div>
                <h3 className="font-bold text-headline-sm">Konfirmasi Pelunasan Bulanan</h3>
                <p className="text-xs text-on-surface-variant">Update semua transaksi tertunggak di {settleMonthData.monthName}</p>
              </div>
              <button
                onClick={() => setSettleMonthData(null)}
                className="text-on-surface-variant hover:text-primary active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase">Pilih Tanggal Pelunasan</label>
                <input
                  type="date"
                  value={settlementDate}
                  onChange={(e) => setSettlementDate(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm font-mono focus:border-primary"
                />
              </div>

              <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Total Tagihan Tertunggak:</span>
                  <span className="font-mono font-bold text-error">{formatRupiah(settleMonthData.totalOutstanding)}</span>
                </div>
                <div className="flex justify-between text-secondary">
                  <span className="font-bold">Sisa Piutang Setelah Lunas:</span>
                  <span className="font-mono font-bold">Rp 0</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <span className="material-symbols-outlined text-amber-600 text-xl font-bold">info</span>
                <p className="text-xs text-amber-800 leading-tight">
                  Pastikan dana sudah diterima sebelum melakukan konfirmasi pelunasan akhir bulan. Tindakan ini akan melunasi seluruh transaksi piutang pada periode ini.
                </p>
              </div>
            </div>

            <div className="p-6 bg-surface-container-lowest border-t border-outline-variant flex gap-3">
              <button
                onClick={() => setSettleMonthData(null)}
                className="flex-1 py-2.5 border border-outline-variant rounded-lg text-sm font-semibold hover:bg-surface-container-low transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleSettleMonth}
                className="flex-1 py-2.5 bg-primary text-on-primary hover:bg-neutral-800 rounded-lg text-sm font-semibold transition-colors"
              >
                Konfirmasi Lunas
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
// Required import
import React from "react";
