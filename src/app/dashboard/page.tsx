import { getDashboardMetrics, getMonthlyChartData } from "@/app/actions/reports";
import Link from "next/link";
import { APP_NAME } from "@/lib/config";

export const revalidate = 0; // Disable caching to fetch live data always

// Helper to format rupiah currency
function formatRupiah(value: number): string {
  const rounded = Math.round(value);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(rounded).replace("Rp", "Rp ");
}

export default async function DashboardPage() {
  const metrics = await getDashboardMetrics();
  
  // Fetch monthly data for current year (2026 as per mock)
  const currentYear = 2026;
  const chartData = await getMonthlyChartData(currentYear);

  // Find max omzet for scaling the chart bars
  const maxOmzet = Math.max(...chartData.map((d) => d.omzet), 1000000); // default at least 1M to avoid division by 0

  return (
    <div className="space-y-stack-lg max-w-[1200px] mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-outline-variant pb-6 mb-6">
        <div>
          <h2 className="text-headline-md font-bold text-primary">Overview Dasbor</h2>
          <p className="text-body-sm text-on-surface-variant">Laporan Kinerja & Piutang Real-time</p>
        </div>
        <div className="bg-secondary-container/20 px-3 py-1.5 rounded-full text-xs font-semibold text-on-secondary-container flex items-center gap-1.5 border border-secondary-container/30">
          <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse"></span>
          Tahun Buku {currentYear} Cash-Basis
        </div>
      </div>

      {/* Bento Grid Metrics */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
        {/* Metric Card: Total Omzet */}
        <div className="bg-white border border-outline-variant p-stack-md rounded-xl hover:border-secondary transition-colors group shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-label-caps text-on-surface-variant tracking-wider font-semibold uppercase">TOTAL OMZET (LUNAS)</span>
            <div className="p-2 rounded-lg bg-secondary-container/30 text-secondary">
              <span className="material-symbols-outlined font-variation-[FILL=1]">payments</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-display-lg text-primary tracking-tighter text-3xl font-bold font-mono">
              {formatRupiah(metrics.totalOmzet)}
            </span>
            <div className="flex items-center gap-1 mt-2 text-secondary text-sm font-semibold">
              <span className="material-symbols-outlined text-sm">trending_up</span>
              Hanya omzet dari transaksi Lunas
            </div>
          </div>
        </div>

        {/* Metric Card: Total Laba */}
        <div className="bg-white border border-outline-variant p-stack-md rounded-xl hover:border-primary transition-colors shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-label-caps text-on-surface-variant tracking-wider font-semibold uppercase">TOTAL LABA {APP_NAME.toUpperCase()}</span>
            <div className="p-2 rounded-lg bg-surface-container-highest text-primary">
              <span className="material-symbols-outlined font-variation-[FILL=1]">monitoring</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-display-lg text-primary tracking-tighter text-3xl font-bold font-mono">
              {formatRupiah(metrics.totalLaba)}
            </span>
            <div className="flex items-center gap-1 mt-2 text-on-surface-variant text-sm">
              <span className="material-symbols-outlined text-sm">schedule</span>
              Laba bersih (Modal bonus diabaikan)
            </div>
          </div>
        </div>

        {/* Metric Card: Total Piutang */}
        <div className="bg-white border border-outline-variant p-stack-md rounded-xl hover:border-error transition-colors group shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-label-caps text-on-surface-variant tracking-wider font-semibold uppercase">TOTAL PIUTANG (OUTSTANDING)</span>
            <div className="p-2 rounded-lg bg-error-container/30 text-error">
              <span className="material-symbols-outlined font-variation-[FILL=1]">pending_actions</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-display-lg text-error tracking-tighter text-3xl font-bold font-mono">
              {formatRupiah(metrics.totalPiutang)}
            </span>
            <div className="flex items-center gap-1 mt-2 text-error text-sm font-semibold">
              <span className="material-symbols-outlined text-sm">warning</span>
              Piutang aktif yang belum dibayar
            </div>
          </div>
        </div>
      </section>

      {/* Chart and Sub-Metrics */}
      <section className="grid grid-cols-1 lg:grid-cols-4 gap-gutter mt-6">
        {/* Chart Column */}
        <div className="lg:col-span-3 bg-white border border-outline-variant rounded-xl p-stack-md h-80 flex flex-col shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-headline-sm font-bold">Arus Omzet Bulanan ({currentYear})</h3>
            <span className="text-xs text-on-surface-variant">Skala Terdistribusi</span>
          </div>
          
          <div className="flex-1 w-full relative flex items-end gap-2 pb-4 pt-4 border-b border-outline-variant">
            {chartData.map((month, idx) => {
              // Calculate percentage height
              const heightPercent = Math.max(5, Math.round((month.omzet / maxOmzet) * 80));
              const isCurrentMonth = new Date().getMonth() === idx;

              return (
                <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                  {/* Tooltip */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-black text-white text-[10px] px-2 py-1 rounded shadow pointer-events-none whitespace-nowrap z-10 font-mono">
                    O: {formatRupiah(month.omzet)} | L: {formatRupiah(month.laba)}
                  </div>
                  
                  {/* Bar */}
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className={`w-full rounded-t transition-colors duration-300 ${
                      month.omzet === 0 
                        ? "bg-surface-container border border-dashed border-outline-variant"
                        : isCurrentMonth
                          ? "bg-secondary"
                          : "bg-surface-container-highest hover:bg-secondary"
                    }`}
                  />
                  
                  {/* Month Label */}
                  <span className="text-[10px] text-on-surface-variant font-semibold mt-2">
                    {month.monthName}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Stats Column */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          {/* Collection Rate Card */}
          <div className="bg-white border border-outline-variant rounded-xl p-stack-md shadow-sm">
            <span className="text-label-caps text-on-surface-variant block mb-2 font-semibold tracking-wider">COLLECTION RATE</span>
            <div className="flex items-end gap-2">
              <span className="text-headline-md font-bold font-mono">
                {metrics.collectionRate.toFixed(1)}%
              </span>
              <span className="text-secondary text-xs mb-1 font-bold">Rasio Pelunasan</span>
            </div>
            <div className="w-full bg-surface-container-high h-1.5 rounded-full mt-3 overflow-hidden">
              <div
                className="bg-secondary h-full transition-all duration-500"
                style={{ width: `${metrics.collectionRate}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-on-surface-variant mt-2">
              Persentase tagihan lunas terhadap total omzet + ongkir
            </p>
          </div>

          {/* Business Info Card */}
          <div className="bg-inverse-surface text-inverse-on-surface rounded-xl p-stack-md flex items-center justify-between shadow-sm">
            <div>
              <p className="text-xs opacity-75 font-semibold">Tipe Produk Didukung</p>
              <p className="text-headline-sm font-bold mt-1">LM & BR</p>
            </div>
            <span className="material-symbols-outlined text-secondary-fixed text-3xl font-bold">verified</span>
          </div>
        </div>
      </section>

      {/* Recent Transactions Table */}
      <section className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm mt-6">
        <div className="px-stack-md py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-low/30">
          <h3 className="text-headline-sm font-bold">Transaksi Terbaru</h3>
          <Link
            href="/dashboard/transactions"
            className="text-primary text-sm font-bold flex items-center gap-1 hover:underline active:scale-95 transition-transform"
          >
            Lihat Semua <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>
        
        {/* Desktop View Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-lowest border-b border-outline-variant">
              <tr>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold tracking-wider">TANGGAL</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold tracking-wider">NOMOR BON</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold tracking-wider">CUSTOMER</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold tracking-wider">GRAND TOTAL</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold tracking-wider">STATUS</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold tracking-wider">KETERANGAN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {metrics.recentTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-stack-md py-8 text-center text-on-surface-variant text-body-sm">
                    Belum ada transaksi. Silakan buat transaksi baru.
                  </td>
                </tr>
              ) : (
                metrics.recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-surface-container-low/40 transition-colors">
                    <td className="px-stack-md py-4 text-data-md text-on-surface-variant font-mono">
                      {new Date(tx.date).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-stack-md py-4 text-data-md font-bold font-mono">
                      {tx.bon_number}
                    </td>
                    <td className="px-stack-md py-4 text-body-sm font-bold text-primary">
                      {tx.customerName}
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
                        className={`status-chip inline-block text-[11px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                          tx.status === "Lunas"
                            ? "bg-secondary-container/30 text-on-secondary-container"
                            : "bg-tertiary-fixed/40 text-on-tertiary-container"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-stack-md py-4 text-body-sm text-on-surface-variant max-w-[200px] truncate">
                      {tx.is_bonus ? "Redeem Bonus" : tx.description || "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View Card Stack */}
        <div className="block md:hidden divide-y divide-outline-variant">
          {metrics.recentTransactions.length === 0 ? (
            <div className="p-6 text-center text-on-surface-variant text-body-sm">
              Belum ada transaksi. Silakan buat transaksi baru.
            </div>
          ) : (
            metrics.recentTransactions.map((tx) => (
              <div key={tx.id} className="p-4 space-y-3 bg-white hover:bg-surface-container-low/20 transition-colors">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono text-on-surface-variant">
                    {new Date(tx.date).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <span className="text-sm font-bold font-mono text-primary">{tx.bon_number}</span>
                </div>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-bold text-primary">{tx.customerName}</p>
                    <p className="text-xs text-on-surface-variant mt-1">
                      {tx.is_bonus ? "Redeem Bonus" : tx.description || "-"}
                    </p>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <p className="text-sm font-bold font-mono">
                      {tx.is_bonus ? (
                        <span className="text-secondary">BONUS</span>
                      ) : (
                        formatRupiah(tx.amountOwed)
                      )}
                    </p>
                    <span
                      className={`status-chip inline-block text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider mt-1.5 ${
                        tx.status === "Lunas"
                          ? "bg-secondary-container/20 text-on-secondary-container"
                          : "bg-tertiary-fixed/30 text-on-tertiary-container"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
