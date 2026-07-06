"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateTransactionStatus, deleteTransaction } from "@/app/actions/transactions";
import Link from "next/link";
import React from "react";

interface TransactionData {
  id: number;
  bon_number: string;
  date: Date;
  status: string;
  settlement_date: Date | null;
  is_bonus: boolean;
  ongkir: number;
  description: string | null;
  customerName: string;
  amountOwed: number;
  recognizedOmzet: number;
  itemsCount: number;
  items: {
    id: number;
    productName: string;
    productType: string;
    qty: number;
    unitPrice: number;
    discountApplied: number[];
    netUnitPrice: number;
    netTotalPrice: number;
  }[];
}

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value)).replace("Rp", "Rp ");
}

export default function TransactionsClient({
  initialTransactions,
}: {
  initialTransactions: TransactionData[];
}) {
  const router = useRouter();
  const [transactions, setTransactions] = useState<TransactionData[]>(initialTransactions);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All"); // "All", "Lunas", "Piutang"

  // Settlement single modal states
  const [settleTxId, setSettleTxId] = useState<number | null>(null);
  const [settleTxBon, setSettleTxBon] = useState("");
  const [settleTxAmount, setSettleTxAmount] = useState(0);
  const [settlementDate, setSettlementDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  // Delete confirmation modal states
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [deleteConfirmBon, setDeleteConfirmBon] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [expandedTx, setExpandedTx] = useState<{ [key: number]: boolean }>({});

  const toggleExpandTx = (txId: number) => {
    setExpandedTx((prev) => ({
      ...prev,
      [txId]: !prev[txId],
    }));
  };

  const filtered = transactions.filter((tx) => {
    const matchesSearch =
      tx.bon_number.toLowerCase().includes(search.toLowerCase()) ||
      tx.customerName.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus =
      statusFilter === "All" || tx.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleSettle = async () => {
    if (!settleTxId) return;
    try {
      await updateTransactionStatus(settleTxId, "Lunas", new Date(settlementDate));
      setSettleTxId(null);
      
      // Update local state to immediately show change
      setTransactions(
        transactions.map((tx) =>
          tx.id === settleTxId
            ? {
                ...tx,
                status: "Lunas",
                settlement_date: new Date(settlementDate),
              }
            : tx
        )
      );
      router.refresh();
    } catch (err) {
      alert("Gagal melakukan pelunasan.");
    }
  };

  const executeDelete = async () => {
    if (!deleteConfirmId) return;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await deleteTransaction(deleteConfirmId);
      setTransactions(transactions.filter((tx) => tx.id !== deleteConfirmId));
      setDeleteConfirmId(null);
      setDeleteConfirmBon("");
      router.refresh();
    } catch (err: any) {
      setDeleteError(err.message || "Gagal menghapus transaksi.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-stack-lg max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-outline-variant pb-6 mb-6 gap-4">
        <div>
          <h2 className="text-headline-md font-bold text-primary">Histori Transaksi</h2>
          <p className="text-body-sm text-on-surface-variant">Kelola daftar seluruh bon penjualan, tagihan piutang, dan detail item.</p>
        </div>
        <Link
          href="/dashboard/transactions/new"
          className="bg-primary text-on-primary hover:bg-neutral-800 px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <span className="material-symbols-outlined text-sm font-bold">add</span>
          Transaksi Baru
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white border border-outline-variant p-4 rounded-xl shadow-sm">
        <div className="sm:col-span-2 flex items-center gap-3 bg-surface-container-low px-3 py-2 rounded-lg">
          <span className="material-symbols-outlined text-on-surface-variant text-lg">search</span>
          <input
            type="text"
            placeholder="Cari nomor bon atau nama customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent border-none text-body-sm focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-3 bg-surface-container-low px-3 py-2 rounded-lg">
          <span className="material-symbols-outlined text-on-surface-variant text-lg">filter_alt</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 bg-transparent border-none text-body-sm focus:outline-none"
          >
            <option value="All">Semua Status</option>
            <option value="Lunas">Lunas</option>
            <option value="Piutang">Piutang</option>
          </select>
        </div>
      </div>

      {/* Transactions Table */}
      <section className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
        {/* Desktop View Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-lowest border-b border-outline-variant">
              <tr>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">TANGGAL</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">NOMOR BON</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">CUSTOMER</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">TOTAL TAGIHAN</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">STATUS</th>
                <th className="px-stack-md py-3 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-stack-md py-8 text-center text-on-surface-variant text-body-sm">
                    Transaksi tidak ditemukan.
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => {
                  const isExpanded = !!expandedTx[tx.id];
                  return (
                    <React.Fragment key={tx.id}>
                      <tr className="hover:bg-surface-container-low/30 transition-colors">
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
                            Items ({tx.itemsCount})
                          </button>
                          
                          {tx.status === "Piutang" ? (
                            <button
                              onClick={() => {
                                setSettleTxId(tx.id);
                                setSettleTxBon(tx.bon_number);
                                setSettleTxAmount(tx.amountOwed);
                              }}
                              className="inline-flex items-center gap-1 text-xs font-bold bg-secondary text-on-secondary px-2.5 py-1.5 rounded hover:bg-emerald-700 transition-colors"
                            >
                              <span className="material-symbols-outlined text-xs">check_circle</span>
                              Lunas
                            </button>
                          ) : (
                            <span className="text-on-surface-variant text-xs italic">
                              Paid on{" "}
                              {tx.settlement_date ? new Date(tx.settlement_date).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                              }) : "-"}
                            </span>
                          )}
                          
                          <button
                            onClick={() => {
                              setDeleteConfirmId(tx.id);
                              setDeleteConfirmBon(tx.bon_number);
                              setDeleteError("");
                            }}
                            className="inline-flex items-center gap-1 text-xs font-bold bg-error-container/20 text-error px-2.5 py-1.5 rounded hover:bg-error hover:text-white transition-colors"
                          >
                            <span className="material-symbols-outlined text-xs">delete</span>
                            Hapus
                          </button>
                        </td>
                      </tr>

                      {/* Expandable items detail */}
                      {isExpanded && (
                        <tr className="bg-surface-container-lowest/60 border-l-2 border-primary">
                          <td colSpan={6} className="px-stack-md py-3">
                            <div className="space-y-2 p-2 max-w-[800px]">
                              <p className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Line Items Detail:</p>
                              <div className="bg-white border border-outline-variant rounded overflow-hidden">
                                <table className="w-full text-left text-xs border-collapse">
                                  <thead className="bg-surface-container-low border-b border-outline-variant">
                                    <tr>
                                      <th className="px-3 py-2 font-semibold">Produk</th>
                                      <th className="px-3 py-2 font-semibold">Tipe</th>
                                      <th className="px-3 py-2 font-semibold text-right">Harga Base</th>
                                      <th className="px-3 py-2 font-semibold text-right">Diskon Snapshot</th>
                                      <th className="px-3 py-2 font-semibold text-right">Qty</th>
                                      <th className="px-3 py-2 font-semibold text-right">Net Price</th>
                                      <th className="px-3 py-2 font-semibold text-right">Subtotal</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-outline-variant">
                                    {tx.items.map((item) => (
                                      <tr key={item.id}>
                                        <td className="px-3 py-2 font-bold">{item.productName}</td>
                                        <td className="px-3 py-2 text-on-surface-variant">{item.productType}</td>
                                        <td className="px-3 py-2 text-right font-mono">{formatRupiah(item.unitPrice)}</td>
                                        <td className="px-3 py-2 text-right text-on-surface-variant font-mono">
                                          {item.discountApplied.length > 0 ? item.discountApplied.map(x => `${x}%`).join(" + ") : "-"}
                                        </td>
                                        <td className="px-3 py-2 text-right font-mono">{item.qty}</td>
                                        <td className="px-3 py-2 text-right font-mono">{formatRupiah(item.netUnitPrice)}</td>
                                        <td className="px-3 py-2 text-right font-mono font-bold">
                                          {formatRupiah(item.netTotalPrice)}
                                        </td>
                                      </tr>
                                    ))}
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
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View Card Stack */}
        <div className="block md:hidden divide-y divide-outline-variant">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-on-surface-variant text-body-sm">
              Transaksi tidak ditemukan.
            </div>
          ) : (
            filtered.map((tx) => {
              const isExpanded = !!expandedTx[tx.id];
              return (
                <div key={tx.id} className="p-4 space-y-3 bg-white hover:bg-surface-container-low/20 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold font-mono text-primary">{tx.bon_number}</span>
                        <span
                          className={`status-chip text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                            tx.status === "Lunas"
                              ? "bg-secondary-container/20 text-on-secondary-container"
                              : "bg-tertiary-fixed/30 text-on-tertiary-container"
                          }`}
                        >
                          {tx.status}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-on-surface-variant mt-1">
                        {new Date(tx.date).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-gray-400 block uppercase tracking-wider font-semibold">Total Tagihan</span>
                      <p className="text-sm font-bold font-mono mt-0.5">
                        {tx.is_bonus ? (
                          <span className="text-secondary font-bold">BONUS</span>
                        ) : (
                          formatRupiah(tx.amountOwed)
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs pt-2">
                    <div>
                      <p className="font-bold text-primary">{tx.customerName}</p>
                      <p className="text-[10px] text-on-surface-variant mt-0.5">Items: {tx.itemsCount} produk</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleExpandTx(tx.id)}
                        className="inline-flex items-center gap-0.5 px-2 py-1.5 bg-surface-container rounded font-bold text-[11px] hover:bg-neutral-800 hover:text-white transition-colors"
                      >
                        <span className="material-symbols-outlined text-xs">
                          {isExpanded ? "keyboard_arrow_up" : "keyboard_arrow_down"}
                        </span>
                        Items
                      </button>
                      {tx.status === "Piutang" && (
                        <button
                          onClick={() => {
                            setSettleTxId(tx.id);
                            setSettleTxBon(tx.bon_number);
                            setSettleTxAmount(tx.amountOwed);
                          }}
                          className="inline-flex items-center gap-0.5 px-2 py-1.5 bg-secondary text-on-secondary rounded font-bold text-[11px] hover:bg-emerald-700 transition-colors"
                        >
                          <span className="material-symbols-outlined text-xs">check_circle</span>
                          Lunas
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setDeleteConfirmId(tx.id);
                          setDeleteConfirmBon(tx.bon_number);
                          setDeleteError("");
                        }}
                        className="inline-flex items-center gap-0.5 px-2 py-1.5 bg-error-container/20 text-error rounded font-bold text-[11px] hover:bg-error hover:text-white transition-colors"
                      >
                        <span className="material-symbols-outlined text-xs">delete</span>
                        Hapus
                      </button>
                    </div>
                  </div>

                  {/* Expandable items detail for mobile */}
                  {isExpanded && (
                    <div className="pt-3 border-t border-dashed border-outline-variant space-y-3 bg-surface-container-lowest/50 p-2.5 rounded-lg">
                      <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Detail Items:</p>
                      <div className="divide-y divide-outline-variant/60 text-xs">
                        {tx.items.map((item) => (
                          <div key={item.id} className="py-2 flex justify-between items-start">
                            <div>
                              <p className="font-bold text-primary">{item.productName}</p>
                              <p className="text-[10px] text-on-surface-variant mt-0.5">
                                {item.qty} pcs x {formatRupiah(item.unitPrice)}
                                {item.discountApplied.length > 0 && ` (-${item.discountApplied.map(x=>`${x}%`).join(" - ")})`}
                              </p>
                            </div>
                            <div className="text-right font-mono font-semibold text-neutral-800">
                              {formatRupiah(item.netTotalPrice)}
                            </div>
                          </div>
                        ))}
                        {tx.ongkir > 0 && (
                          <div className="py-2 flex justify-between items-center text-xs font-bold border-t border-dashed border-outline-variant pt-2 mt-1">
                            <span>Ongkos Kirim</span>
                            <span className="font-mono text-primary">{formatRupiah(tx.ongkir)}</span>
                          </div>
                        )}
                        {tx.description && (
                          <div className="pt-2 text-[11px] text-on-surface-variant italic leading-relaxed">
                            Keterangan: {tx.description}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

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
                onClick={handleSettle}
                className="flex-1 py-2.5 bg-primary text-on-primary hover:bg-neutral-800 rounded-lg text-sm font-semibold transition-colors"
              >
                Konfirmasi Lunas
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-outline-variant rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-error-container/30 text-error animate-bounce">
                <span className="material-symbols-outlined text-2xl font-bold">warning</span>
              </div>
              <div className="space-y-1">
                <h3 className="text-headline-sm font-bold text-on-surface">Konfirmasi Hapus</h3>
                <p className="text-body-sm text-on-surface-variant px-2">
                  Apakah Anda yakin ingin menghapus transaksi Bon <span className="font-bold text-primary">"{deleteConfirmBon}"</span>?
                </p>
                <div className="bg-error-container/10 p-3 rounded-lg border border-error/15 mt-3 text-left">
                  <p className="text-[10px] text-error font-semibold uppercase tracking-wider mb-1">PENTING (ATURAN BISNIS):</p>
                  <p className="text-[11px] text-error leading-relaxed">
                    Tindakan ini akan menghapus transaksi dan seluruh itemnya secara permanen. Limit bonus customer akan dihitung ulang secara otomatis berdasarkan sisa transaksi pelunasan yang valid.
                  </p>
                </div>
              </div>

              {deleteError && (
                <p className="text-xs text-error font-semibold bg-error-container/10 p-2 rounded">{deleteError}</p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmId(null)}
                  disabled={isDeleting}
                  className="flex-1 py-2.5 border border-outline-variant rounded-lg text-sm font-semibold hover:bg-surface-container-low transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={executeDelete}
                  disabled={isDeleting}
                  className="flex-1 py-2.5 bg-error text-white hover:bg-red-700 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-1 disabled:opacity-50"
                >
                  {isDeleting ? "Menghapus..." : "Ya, Hapus"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
