"use client";

import { useState } from "react";
import { createCustomer, updateCustomer, deleteCustomer } from "@/app/actions/customers";
import Link from "next/link";

interface CustomerData {
  id: number;
  name: string;
  discount_lm: number[];
  discount_br: number[];
  threshold_bonus: number;
  totalPiutang: number;
}

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value)).replace("Rp", "Rp ");
}

export default function CustomersClient({
  initialCustomers,
}: {
  initialCustomers: CustomerData[];
}) {
  const [customers, setCustomers] = useState<CustomerData[]>(initialCustomers);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerData | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [discountLmInput, setDiscountLmInput] = useState("");
  const [discountBrInput, setDiscountBrInput] = useState("");
  const [thresholdBonus, setThresholdBonus] = useState("20000000");
  const [errorMsg, setErrorMsg] = useState("");

  // Delete confirm modal states
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [modalError, setModalError] = useState("");

  const filteredCustomers = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingCustomer(null);
    setName("");
    setDiscountLmInput("");
    setDiscountBrInput("");
    setThresholdBonus("20000000");
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (c: CustomerData) => {
    setEditingCustomer(c);
    setName(c.name);
    setDiscountLmInput(c.discount_lm.join(", "));
    setDiscountBrInput(c.discount_br.join(", "));
    setThresholdBonus(c.threshold_bonus.toString());
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const parseDiscounts = (input: string): number[] => {
    return input
      .split(",")
      .map((val) => val.replace(/%/g, "").trim())
      .filter((val) => val !== "")
      .map((val) => parseFloat(val))
      .filter((num) => !isNaN(num) && num >= 0 && num <= 100);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!name.trim()) {
      setErrorMsg("Nama customer harus diisi");
      return;
    }

    const discount_lm = parseDiscounts(discountLmInput);
    const discount_br = parseDiscounts(discountBrInput);
    const threshold_bonus = parseFloat(thresholdBonus);

    if (isNaN(threshold_bonus) || threshold_bonus <= 0) {
      setErrorMsg("Threshold bonus harus berupa angka positif");
      return;
    }

    try {
      if (editingCustomer) {
        // Update Action
        const updated = await updateCustomer(editingCustomer.id, {
          name,
          discount_lm,
          discount_br,
          threshold_bonus,
        });

        setCustomers(
          customers.map((c) =>
            c.id === editingCustomer.id
              ? {
                  ...c,
                  name: updated.name,
                  discount_lm: updated.discount_lm,
                  discount_br: updated.discount_br,
                  threshold_bonus: Number(updated.threshold_bonus),
                }
              : c
          )
        );
      } else {
        // Create Action
        const created = await createCustomer({
          name,
          discount_lm,
          discount_br,
          threshold_bonus,
        });

        setCustomers([
          ...customers,
          {
            id: created.id,
            name: created.name,
            discount_lm: created.discount_lm,
            discount_br: created.discount_br,
            threshold_bonus: Number(created.threshold_bonus),
            totalPiutang: 0,
          },
        ]);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menyimpan customer");
    }
  };

  const executeDelete = async () => {
    if (!deleteConfirmId) return;
    setIsDeleting(true);
    setModalError("");
    try {
      await deleteCustomer(deleteConfirmId);
      setCustomers(customers.filter((c) => c.id !== deleteConfirmId));
      setDeleteConfirmId(null);
      setDeleteConfirmName("");
    } catch (err: any) {
      setModalError(err.message || "Gagal menghapus customer.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-stack-lg max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-outline-variant pb-6 mb-6 gap-4">
        <div>
          <h2 className="text-headline-md font-bold text-primary">Kelola Customer</h2>
          <p className="text-body-sm text-on-surface-variant">Daftar pelanggan, plafon diskon, dan saldo piutang.</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-primary text-on-primary hover:bg-neutral-800 px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <span className="material-symbols-outlined text-sm font-bold">add</span>
          Tambah Customer
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-outline-variant p-4 rounded-xl shadow-sm flex items-center gap-3">
        <span className="material-symbols-outlined text-on-surface-variant text-lg">search</span>
        <input
          type="text"
          placeholder="Cari nama customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-transparent border-none text-body-sm focus:outline-none"
        />
      </div>

      {/* Customers Table */}
      <section className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
        {/* Desktop View Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-lowest border-b border-outline-variant">
              <tr>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">NAMA</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">DISKON LM</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">DISKON BR</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">THRESHOLD BONUS</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">SALDO PIUTANG</th>
                <th className="px-stack-md py-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-stack-md py-8 text-center text-on-surface-variant text-body-sm">
                    {search ? "Customer tidak ditemukan." : "Belum ada data customer."}
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-surface-container-low/40 transition-colors">
                    <td className="px-stack-md py-4 text-body-sm font-bold text-primary">
                      {c.name}
                    </td>
                    <td className="px-stack-md py-4 text-data-md font-mono text-sm text-on-surface-variant">
                      {c.discount_lm.length > 0 ? c.discount_lm.map(x => `${x}%`).join(" + ") : "-"}
                    </td>
                    <td className="px-stack-md py-4 text-data-md font-mono text-sm text-on-surface-variant">
                      {c.discount_br.length > 0 ? c.discount_br.map(x => `${x}%`).join(" + ") : "-"}
                    </td>
                    <td className="px-stack-md py-4 text-data-md font-mono text-sm">
                      {formatRupiah(c.threshold_bonus)}
                    </td>
                    <td className="px-stack-md py-4 text-data-md font-bold font-mono">
                      {c.totalPiutang > 0 ? (
                        <span className="text-error">{formatRupiah(c.totalPiutang)}</span>
                      ) : (
                        <span className="text-secondary">Rp 0</span>
                      )}
                    </td>
                    <td className="px-stack-md py-4 text-right space-x-2">
                      <Link
                        href={`/dashboard/customers/${c.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold bg-surface-container px-2.5 py-1.5 rounded hover:bg-primary hover:text-on-primary transition-colors"
                      >
                        <span className="material-symbols-outlined text-xs">analytics</span>
                        Detail
                      </Link>
                      <button
                        onClick={() => openEditModal(c)}
                        className="inline-flex items-center gap-1 text-xs font-bold bg-surface-container px-2.5 py-1.5 rounded hover:bg-neutral-800 hover:text-white transition-colors"
                      >
                        <span className="material-symbols-outlined text-xs">edit</span>
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          setDeleteConfirmId(c.id);
                          setDeleteConfirmName(c.name);
                          setModalError("");
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold bg-error-container/20 text-error px-2.5 py-1.5 rounded hover:bg-error hover:text-white transition-colors"
                      >
                        <span className="material-symbols-outlined text-xs">delete</span>
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View Card Stack */}
        <div className="block md:hidden divide-y divide-outline-variant">
          {filteredCustomers.length === 0 ? (
            <div className="px-4 py-8 text-center text-on-surface-variant text-body-sm">
              {search ? "Customer tidak ditemukan." : "Belum ada data customer."}
            </div>
          ) : (
            filteredCustomers.map((c) => (
              <div key={c.id} className="p-4 space-y-3 bg-white hover:bg-surface-container-low/20 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-body-sm font-bold text-primary">{c.name}</h4>
                    <div className="mt-1.5 space-y-1 text-xs text-on-surface-variant">
                      <p>
                        <span className="font-semibold text-gray-500">Diskon LM:</span>{" "}
                        {c.discount_lm.length > 0 ? c.discount_lm.map(x => `${x}%`).join(" + ") : "-"}
                      </p>
                      <p>
                        <span className="font-semibold text-gray-500">Diskon BR:</span>{" "}
                        {c.discount_br.length > 0 ? c.discount_br.map(x => `${x}%`).join(" + ") : "-"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 block uppercase tracking-wider font-semibold">Saldo Piutang</span>
                    <p className="text-sm font-bold font-mono mt-0.5">
                      {c.totalPiutang > 0 ? (
                        <span className="text-error">{formatRupiah(c.totalPiutang)}</span>
                      ) : (
                        <span className="text-secondary">Rp 0</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-dashed border-outline-variant">
                  <span className="text-[10px] text-on-surface-variant font-mono">
                    Thres: {formatRupiah(c.threshold_bonus)}
                  </span>
                  <div className="flex gap-2">
                    <Link
                      href={`/dashboard/customers/${c.id}`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold bg-surface-container px-2 py-1.5 rounded hover:bg-primary hover:text-on-primary transition-colors"
                    >
                      <span className="material-symbols-outlined text-xs">analytics</span>
                      Detail
                    </Link>
                    <button
                      onClick={() => openEditModal(c)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold bg-surface-container px-2 py-1.5 rounded hover:bg-neutral-800 hover:text-white transition-colors"
                    >
                      <span className="material-symbols-outlined text-xs">edit</span>
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setDeleteConfirmId(c.id);
                        setDeleteConfirmName(c.name);
                        setModalError("");
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold bg-error-container/20 text-error px-2 py-1.5 rounded hover:bg-error hover:text-white transition-colors"
                    >
                      <span className="material-symbols-outlined text-xs">delete</span>
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-outline-variant rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-low/50">
              <h3 className="font-bold text-headline-sm">
                {editingCustomer ? "Edit Data Customer" : "Tambah Customer Baru"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-on-surface-variant hover:text-primary active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="bg-error-container/20 border border-error/20 p-3 rounded text-error text-xs font-semibold flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">error</span>
                  {errorMsg}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase" htmlFor="cust-name">
                  Nama Customer
                </label>
                <input
                  id="cust-name"
                  type="text"
                  required
                  placeholder="Contoh: Toko Berkah"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm transition-colors focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase" htmlFor="cust-discount-lm">
                  Diskon Produk LM (%)
                </label>
                <input
                  id="cust-discount-lm"
                  type="text"
                  placeholder="Contoh: 20, 20, 10 (diskon bertingkat)"
                  value={discountLmInput}
                  onChange={(e) => setDiscountLmInput(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm transition-colors focus:border-primary"
                />
                <p className="text-[10px] text-on-surface-variant">
                  Pisahkan dengan koma untuk diskon bertingkat (misal: 20, 20, 10).
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase" htmlFor="cust-discount-br">
                  Diskon Produk BR (%)
                </label>
                <input
                  id="cust-discount-br"
                  type="text"
                  placeholder="Contoh: 10, 5"
                  value={discountBrInput}
                  onChange={(e) => setDiscountBrInput(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm transition-colors focus:border-primary"
                />
                <p className="text-[10px] text-on-surface-variant">
                  Pisahkan dengan koma untuk diskon bertingkat (misal: 10, 5).
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase" htmlFor="cust-threshold">
                  Threshold Bonus (Rp)
                </label>
                <input
                  id="cust-threshold"
                  type="number"
                  required
                  placeholder="Contoh: 20000000"
                  value={thresholdBonus}
                  onChange={(e) => setThresholdBonus(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm transition-colors focus:border-primary font-mono"
                />
                <p className="text-[10px] text-on-surface-variant">
                  Jumlah omzet lunas yang dibutuhkan untuk mendapatkan 1 kuota bonus.
                </p>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-outline-variant rounded-lg text-sm font-semibold hover:bg-surface-container-low transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-on-primary hover:bg-neutral-800 rounded-lg text-sm font-semibold transition-colors"
                >
                  {editingCustomer ? "Simpan Perubahan" : "Tambah Customer"}
                </button>
              </div>
            </form>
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
                  Apakah Anda yakin ingin menghapus customer <span className="font-bold text-primary">"{deleteConfirmName}"</span>?
                </p>
                <div className="bg-error-container/10 p-3 rounded-lg border border-error/15 mt-3 text-left">
                  <p className="text-[10px] text-error font-semibold uppercase tracking-wider mb-1">PENTING (ATURAN BISNIS):</p>
                  <p className="text-[11px] text-error leading-relaxed">
                    Sistem akan menggunakan mekanisme **Soft-Delete** (`is_deleted: true`). Akun akan disembunyikan dari pilihan transaksi baru, namun seluruh histori data transaksi lama tetap utuh di database.
                  </p>
                </div>
              </div>

              {modalError && (
                <p className="text-xs text-error font-semibold bg-error-container/10 p-2 rounded">{modalError}</p>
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
