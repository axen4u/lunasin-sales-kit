"use client";

import { useState } from "react";
import { createProduct, updateProduct, deleteProduct } from "@/app/actions/products";

interface ProductData {
  id: number;
  name: string;
  type: string;
  base_price: number;
  cost_price: number;
}

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value)).replace("Rp", "Rp ");
}

export default function ProductsClient({
  initialProducts,
}: {
  initialProducts: ProductData[];
}) {
  const [products, setProducts] = useState<ProductData[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductData | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [type, setType] = useState("LM"); // Default strictly to LM or BR
  const [basePrice, setBasePrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Delete confirm modal states
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [modalError, setModalError] = useState("");

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingProduct(null);
    setName("");
    setType("LM");
    setBasePrice("");
    setCostPrice("");
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (p: ProductData) => {
    setEditingProduct(p);
    setName(p.name);
    setType(p.type);
    setBasePrice(p.base_price.toString());
    setCostPrice(p.cost_price.toString());
    setErrorMsg("");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!name.trim()) {
      setErrorMsg("Nama produk harus diisi");
      return;
    }

    if (type !== "LM" && type !== "BR") {
      setErrorMsg("Tipe produk harus berupa 'LM' atau 'BR'");
      return;
    }

    const base_price = parseFloat(basePrice);
    const cost_price = parseFloat(costPrice);

    if (isNaN(base_price) || base_price < 0) {
      setErrorMsg("Harga Base tidak valid");
      return;
    }

    if (isNaN(cost_price) || cost_price < 0) {
      setErrorMsg("Harga Modal tidak valid");
      return;
    }

    if (cost_price > base_price) {
      setErrorMsg("Harga Modal tidak boleh melebihi Harga Jual Base");
      return;
    }

    try {
      if (editingProduct) {
        const updated = await updateProduct(editingProduct.id, {
          name,
          type,
          base_price,
          cost_price,
        });

        setProducts(
          products.map((p) =>
            p.id === editingProduct.id
              ? {
                  ...p,
                  name: updated.name,
                  type: updated.type,
                  base_price: Number(updated.base_price),
                  cost_price: Number(updated.cost_price),
                }
              : p
          )
        );
      } else {
        const created = await createProduct({
          name,
          type,
          base_price,
          cost_price,
        });

        setProducts([
          ...products,
          {
            id: created.id,
            name: created.name,
            type: created.type,
            base_price: Number(created.base_price),
            cost_price: Number(created.cost_price),
          },
        ]);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menyimpan produk");
    }
  };

  const executeDelete = async () => {
    if (!deleteConfirmId) return;
    setIsDeleting(true);
    setModalError("");
    try {
      await deleteProduct(deleteConfirmId);
      setProducts(products.filter((p) => p.id !== deleteConfirmId));
      setDeleteConfirmId(null);
      setDeleteConfirmName("");
    } catch (err: any) {
      setModalError(err.message || "Gagal menghapus produk.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-stack-lg max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-outline-variant pb-6 mb-6 gap-4">
        <div>
          <h2 className="text-headline-md font-bold text-primary">Kelola Produk</h2>
          <p className="text-body-sm text-on-surface-variant">Daftar produk, tipe, harga dasar, dan margin laba.</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-primary text-on-primary hover:bg-neutral-800 px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <span className="material-symbols-outlined text-sm font-bold">add</span>
          Tambah Produk
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-outline-variant p-4 rounded-xl shadow-sm flex items-center gap-3">
        <span className="material-symbols-outlined text-on-surface-variant text-lg">search</span>
        <input
          type="text"
          placeholder="Cari nama produk..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-transparent border-none text-body-sm focus:outline-none"
        />
      </div>

      {/* Products Table */}
      <section className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
        {/* Desktop View Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-lowest border-b border-outline-variant">
              <tr>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">NAMA PRODUK</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">TIPE</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">HARGA BASE JUAL</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">HARGA MODAL (COST)</th>
                <th className="px-stack-md py-3 text-label-caps text-on-surface-variant font-semibold">POTENSI MARGIN</th>
                <th className="px-stack-md py-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-stack-md py-8 text-center text-on-surface-variant text-body-sm">
                    {search ? "Produk tidak ditemukan." : "Belum ada data produk."}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const margin = p.base_price - p.cost_price;
                  return (
                    <tr key={p.id} className="hover:bg-surface-container-low/40 transition-colors">
                      <td className="px-stack-md py-4 text-body-sm font-bold text-primary">
                        {p.name}
                      </td>
                      <td className="px-stack-md py-4">
                        <span
                          className={`text-xs px-2 py-0.5 rounded font-bold ${
                            p.type === "LM"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-orange-100 text-orange-800"
                          }`}
                        >
                          {p.type}
                        </span>
                      </td>
                      <td className="px-stack-md py-4 text-data-md font-mono text-sm">
                        {formatRupiah(p.base_price)}
                      </td>
                      <td className="px-stack-md py-4 text-data-md font-mono text-sm text-on-surface-variant">
                        {formatRupiah(p.cost_price)}
                      </td>
                      <td className="px-stack-md py-4 text-data-md font-bold font-mono text-secondary">
                        {formatRupiah(margin)}
                      </td>
                      <td className="px-stack-md py-4 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(p)}
                          className="inline-flex items-center gap-1 text-xs font-bold bg-surface-container px-2.5 py-1.5 rounded hover:bg-neutral-800 hover:text-white transition-colors"
                        >
                          <span className="material-symbols-outlined text-xs">edit</span>
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            setDeleteConfirmId(p.id);
                            setDeleteConfirmName(p.name);
                            setModalError("");
                          }}
                          className="inline-flex items-center gap-1 text-xs font-bold bg-error-container/20 text-error px-2.5 py-1.5 rounded hover:bg-error hover:text-white transition-colors"
                        >
                          <span className="material-symbols-outlined text-xs">delete</span>
                          Hapus
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View Card Stack */}
        <div className="block md:hidden divide-y divide-outline-variant">
          {filteredProducts.length === 0 ? (
            <div className="px-4 py-8 text-center text-on-surface-variant text-body-sm">
              {search ? "Produk tidak ditemukan." : "Belum ada data produk."}
            </div>
          ) : (
            filteredProducts.map((p) => {
              const margin = p.base_price - p.cost_price;
              return (
                <div key={p.id} className="p-4 space-y-3 bg-white hover:bg-surface-container-low/20 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-body-sm font-bold text-primary">{p.name}</h4>
                      <span
                        className={`inline-block text-[10px] px-1.5 py-0.5 rounded font-bold mt-1.5 ${
                          p.type === "LM"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-orange-100 text-orange-800"
                        }`}
                      >
                        Tipe {p.type}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-gray-400 block uppercase tracking-wider font-semibold">Base Jual</span>
                      <p className="text-sm font-bold font-mono mt-0.5 text-primary">
                        {formatRupiah(p.base_price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center py-2 border-t border-dashed border-outline-variant text-xs text-on-surface-variant">
                    <div>
                      <p><span className="font-semibold text-gray-500">Modal (Cost):</span> {formatRupiah(p.cost_price)}</p>
                      <p className="mt-0.5"><span className="font-semibold text-gray-500">Margin Laba:</span> <span className="text-secondary font-bold font-mono">{formatRupiah(margin)}</span></p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(p)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-surface-container px-2 py-1.5 rounded hover:bg-neutral-800 hover:text-white transition-colors"
                      >
                        <span className="material-symbols-outlined text-xs">edit</span>
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          setDeleteConfirmId(p.id);
                          setDeleteConfirmName(p.name);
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
              );
            })
          )}
        </div>
      </section>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-outline-variant rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-outline-variant flex justify-between items-center bg-surface-container-low/50">
              <h3 className="font-bold text-headline-sm">
                {editingProduct ? "Edit Data Produk" : "Tambah Produk Baru"}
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
                <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase" htmlFor="prod-name">
                  Nama Produk
                </label>
                <input
                  id="prod-name"
                  type="text"
                  required
                  placeholder="Contoh: Premium Leather Bag"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm transition-colors focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase" htmlFor="prod-type">
                  Tipe Produk
                </label>
                <select
                  id="prod-type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm transition-colors focus:border-primary"
                >
                  <option value="LM">LM (Leather Goods)</option>
                  <option value="BR">BR (Basic Ribbed Tee)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase" htmlFor="prod-base">
                  Harga Jual Base (Rp)
                </label>
                <input
                  id="prod-base"
                  type="number"
                  required
                  placeholder="Contoh: 250000"
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm transition-colors focus:border-primary font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase" htmlFor="prod-cost">
                  Harga Modal / HPP (Rp)
                </label>
                <input
                  id="prod-cost"
                  type="number"
                  required
                  placeholder="Contoh: 100000"
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm transition-colors focus:border-primary font-mono"
                />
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
                  {editingProduct ? "Simpan Perubahan" : "Tambah Produk"}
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
                  Apakah Anda yakin ingin menghapus produk <span className="font-bold text-primary">"{deleteConfirmName}"</span>?
                </p>
                <div className="bg-error-container/10 p-3 rounded-lg border border-error/15 mt-3 text-left">
                  <p className="text-[10px] text-error font-semibold uppercase tracking-wider mb-1">PENTING (ATURAN BISNIS):</p>
                  <p className="text-[11px] text-error leading-relaxed">
                    Sistem akan menggunakan mekanisme **Soft-Delete** (`is_deleted: true`). Produk akan disembunyikan dari katalog aktif untuk transaksi baru, namun data historis transaksi yang sudah berjalan tidak akan terpengaruh.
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
