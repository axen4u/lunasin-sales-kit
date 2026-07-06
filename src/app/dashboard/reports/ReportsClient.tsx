"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

// Dynamic import of PDF components to prevent server-side rendering issues
const PDFDownloadLink = dynamic(
  () => import("@react-pdf/renderer").then((mod) => mod.PDFDownloadLink),
  { ssr: false }
);

import { ReportPDFDocument } from "@/components/report-pdf";

interface TransactionReportItem {
  id: number;
  bon_number: string;
  date: Date;
  customerName: string;
  status: string;
  settlement_date: Date | null;
  is_bonus: boolean;
  ongkir: number;
  description: string | null;
  itemsCount: number;
  recognizedOmzet: number;
  recognizedLaba: number;
  amountOwed: number;
}

interface FilterState {
  startDate: string;
  endDate: string;
  customerId: string;
  status: string;
}

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value)).replace("Rp", "Rp ");
}

export default function ReportsClient({
  initialData,
  customers,
  initialFilters,
}: {
  initialData: TransactionReportItem[];
  customers: { id: number; name: string }[];
  initialFilters: FilterState;
}) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Filter inputs
  const [startDate, setStartDate] = useState(initialFilters.startDate);
  const [endDate, setEndDate] = useState(initialFilters.endDate);
  const [customerId, setCustomerId] = useState(initialFilters.customerId);
  const [status, setStatus] = useState(initialFilters.status);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();

    const query = new URLSearchParams();
    if (startDate) query.set("startDate", startDate);
    if (endDate) query.set("endDate", endDate);
    if (customerId) query.set("customerId", customerId);
    if (status) query.set("status", status);

    router.push(`/dashboard/reports?${query.toString()}`);
  };

  const handleReset = () => {
    setStartDate("");
    setEndDate("");
    setCustomerId("");
    setStatus("All");
    router.push("/dashboard/reports");
  };

  // Compile totals for preview cards
  let totalOmzet = 0;
  let totalLaba = 0;
  let totalPiutang = 0;

  initialData.forEach((tx) => {
    totalOmzet += tx.recognizedOmzet;
    totalLaba += tx.recognizedLaba;
    if (tx.status === "Piutang") {
      totalPiutang += tx.amountOwed;
    }
  });

  const activeCustomerName = customers.find((c) => c.id === parseInt(customerId))?.name || "";

  return (
    <div className="space-y-6">
      {/* Filters Form */}
      <form onSubmit={handleFilter} className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase">Mulai Tanggal</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-outline-variant bg-transparent py-2 px-3 text-body-sm font-mono focus:border-primary"
            />
          </div>
          <div className="space-y-1">
            <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase">Sampai Tanggal</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-outline-variant bg-transparent py-2 px-3 text-body-sm font-mono focus:border-primary"
            />
          </div>
          <div className="space-y-1">
            <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase">Customer</label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full rounded-lg border border-outline-variant bg-transparent py-2 px-3 text-body-sm focus:border-primary"
            >
              <option value="">Semua Pelanggan</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase">Status Pembayaran</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-outline-variant bg-transparent py-2 px-3 text-body-sm focus:border-primary"
            >
              <option value="All">Semua Status</option>
              <option value="Lunas">Lunas</option>
              <option value="Piutang">Piutang</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-3 border-t border-outline-variant">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 border border-outline-variant rounded-lg text-sm font-semibold hover:bg-surface-container-low transition-colors"
          >
            Reset Filter
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-primary text-on-primary hover:bg-neutral-800 rounded-lg text-sm font-semibold transition-colors"
          >
            Terapkan Filter
          </button>
        </div>
      </form>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <span className="text-[10px] text-on-surface-variant block mb-1 font-bold uppercase tracking-wider">Omzet Lunas (Cash-Basis)</span>
          <p className="text-2xl font-bold font-mono text-secondary">{formatRupiah(totalOmzet)}</p>
          <p className="text-[10px] text-on-surface-variant mt-2">Hanya omzet dari transaksi berstatus Lunas.</p>
        </div>
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <span className="text-[10px] text-on-surface-variant block mb-1 font-bold uppercase tracking-wider">Laba Bersih HL</span>
          <p className="text-2xl font-bold font-mono text-primary">{formatRupiah(totalLaba)}</p>
          <p className="text-[10px] text-on-surface-variant mt-2">Modal barang bonus diabaikan.</p>
        </div>
        <div className="bg-white border border-outline-variant p-6 rounded-xl shadow-sm">
          <span className="text-[10px] text-on-surface-variant block mb-1 font-bold uppercase tracking-wider">Outstanding Piutang</span>
          <p className="text-2xl font-bold font-mono text-error">{formatRupiah(totalPiutang)}</p>
          <p className="text-[10px] text-on-surface-variant mt-2">Tagihan piutang aktif yang belum dibayar.</p>
        </div>
      </section>

      {/* PDF Export Banner */}
      <section className="bg-surface-container-low/40 border border-outline-variant p-4 rounded-xl flex items-center justify-between shadow-sm">
        <div>
          <h4 className="text-body-sm font-bold text-primary">Cetak File Laporan Resmi</h4>
          <p className="text-[11px] text-on-surface-variant">Pastikan filter yang Anda inginkan sudah sesuai sebelum menekan tombol ekspor.</p>
        </div>
        
        {mounted && (
          <PDFDownloadLink
            document={
              <ReportPDFDocument
                data={initialData}
                filters={{
                  startDate,
                  endDate,
                  status,
                  customerName: activeCustomerName,
                }}
              />
            }
            fileName={`Laporan_HL_Lunas_${new Date().toISOString().split("T")[0]}.pdf`}
          >
            {({ loading }) => (
              <button
                disabled={loading}
                className="bg-primary text-on-primary hover:bg-neutral-800 px-6 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-sm font-bold">picture_as_pdf</span>
                {loading ? "Menyiapkan PDF..." : "Unduh Laporan PDF"}
              </button>
            )}
          </PDFDownloadLink>
        )}
      </section>

      {/* Reports Table Preview */}
      <section className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low/20">
          <h3 className="text-sm font-bold">Pratinjau Data Transaksi</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-lowest border-b border-outline-variant">
              <tr>
                <th className="px-6 py-3 text-label-caps text-on-surface-variant font-semibold">TANGGAL</th>
                <th className="px-6 py-3 text-label-caps text-on-surface-variant font-semibold">NOMOR BON</th>
                <th className="px-6 py-3 text-label-caps text-on-surface-variant font-semibold">CUSTOMER</th>
                <th className="px-6 py-3 text-label-caps text-on-surface-variant font-semibold">STATUS</th>
                <th className="px-6 py-3 text-right text-label-caps text-on-surface-variant font-semibold">OMZET LUNAS</th>
                <th className="px-6 py-3 text-right text-label-caps text-on-surface-variant font-semibold">LABA HL</th>
                <th className="px-6 py-3 text-right text-label-caps text-on-surface-variant font-semibold">TOTAL TAGIHAN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {initialData.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-on-surface-variant text-body-sm">
                    Tidak ada transaksi yang cocok dengan filter di atas.
                  </td>
                </tr>
              ) : (
                initialData.map((tx) => (
                  <tr key={tx.id} className="hover:bg-surface-container-low/40 transition-colors">
                    <td className="px-6 py-4 text-data-md font-mono text-sm">
                      {new Date(tx.date).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4 text-body-base font-bold font-mono">
                      {tx.bon_number}
                    </td>
                    <td className="px-6 py-4 text-body-sm font-bold text-primary">
                      {tx.customerName}
                    </td>
                    <td className="px-6 py-4">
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
                    <td className="px-6 py-4 text-right font-mono text-sm text-secondary font-semibold">
                      {formatRupiah(tx.recognizedOmzet)}
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-sm text-primary font-semibold">
                      {formatRupiah(tx.recognizedLaba)}
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-sm font-bold">
                      {tx.is_bonus ? (
                        <span className="text-secondary">BONUS</span>
                      ) : (
                        formatRupiah(tx.amountOwed)
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
