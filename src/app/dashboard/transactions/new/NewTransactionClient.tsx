"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createTransaction, checkBonNumberExists } from "@/app/actions/transactions";
import { calculateCascadingDiscount } from "@/lib/finance-calc";

interface CustomerData {
  id: number;
  name: string;
  discount_lm: number[];
  discount_br: number[];
  threshold_bonus: number;
  bonusAvailable: number;
}

interface ProductData {
  id: number;
  name: string;
  type: string;
  base_price: number;
}

interface ItemState {
  productId: number;
  qty: number;
}

function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value)).replace("Rp", "Rp ");
}

export default function NewTransactionClient({
  customers,
  products,
}: {
  customers: CustomerData[];
  products: ProductData[];
}) {
  const router = useRouter();

  // Basic info states
  const [date, setDate] = useState("");
  const [bonNumber, setBonNumber] = useState("");
  const [customerId, setCustomerId] = useState<number | "">("");
  const [isBonus, setIsBonus] = useState(false);
  const [ongkir, setOngkir] = useState<string>("");
  const [description, setDescription] = useState("");

  // Line items state
  const [items, setItems] = useState<ItemState[]>([{ productId: 0, qty: 1 }]);

  // Page validation/submission states
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize date to today on mount
  useEffect(() => {
    setDate(new Date().toISOString().split("T")[0]);
  }, []);

  const selectedCustomer = customers.find((c) => c.id === customerId);

  // Helpers to calculate row values reactively
  const getRowDetails = (item: ItemState) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      return {
        type: "--",
        basePrice: 0,
        discounts: [] as number[],
        netUnitPrice: 0,
        totalPrice: 0,
      };
    }

    const discounts = selectedCustomer
      ? product.type === "LM"
        ? selectedCustomer.discount_lm
        : selectedCustomer.discount_br
      : [];

    let netUnitPrice = 0;
    if (!isBonus) {
      netUnitPrice = calculateCascadingDiscount(product.base_price, discounts);
    }
    const totalPrice = netUnitPrice * item.qty;

    return {
      type: product.type,
      basePrice: product.base_price,
      discounts,
      netUnitPrice,
      totalPrice,
    };
  };

  // Totals calculations
  let subtotalOmzet = 0;
  items.forEach((item) => {
    const details = getRowDetails(item);
    subtotalOmzet += details.totalPrice;
  });

  const parsedOngkir = parseFloat(ongkir) || 0;
  const grandTotal = subtotalOmzet + parsedOngkir;

  // Row mutation handlers
  const handleAddRow = () => {
    setItems([...items, { productId: 0, qty: 1 }]);
  };

  const handleRemoveRow = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, idx) => idx !== index));
    }
  };

  const handleItemChange = (index: number, field: keyof ItemState, value: number) => {
    setItems(
      items.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  };

  // Form submission
  const handleSubmit = async (status: "Draft" | "Piutang" | "Lunas") => {
    setErrorMsg("");

    if (!customerId) {
      setErrorMsg("Pilih customer terlebih dahulu.");
      return;
    }

    if (!bonNumber.trim()) {
      setErrorMsg("Nomor Bon wajib diisi.");
      return;
    }

    const filteredItems = items.filter((item) => item.productId > 0);
    if (filteredItems.length === 0) {
      setErrorMsg("Harap tambahkan minimal satu produk.");
      return;
    }

    for (const item of filteredItems) {
      if (item.qty < 1 || isNaN(item.qty)) {
        setErrorMsg("Kuantitas produk harus bernilai minimal 1.");
        return;
      }
    }

    if (isBonus && selectedCustomer && selectedCustomer.bonusAvailable <= 0) {
      setErrorMsg(`Customer "${selectedCustomer.name}" tidak memiliki kuota bonus yang tersedia (Sisa kuota: 0).`);
      return;
    }

    setIsSubmitting(true);

    try {
      // Check duplicate bon
      const duplicate = await checkBonNumberExists(bonNumber);
      if (duplicate) {
        setErrorMsg(`Nomor Bon "${bonNumber}" sudah terdaftar. Gunakan nomor lain.`);
        setIsSubmitting(false);
        return;
      }

      await createTransaction({
        bon_number: bonNumber,
        date: new Date(date),
        customer_id: Number(customerId),
        status,
        is_bonus: isBonus,
        ongkir: parsedOngkir,
        description: description || undefined,
        items: filteredItems.map((item) => ({
          product_id: item.productId,
          qty: item.qty,
        })),
      });

      router.push("/dashboard/transactions");
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal memproses transaksi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div className="bg-error-container/20 border border-error/20 p-4 rounded-xl text-error text-sm font-semibold flex items-center gap-2 max-w-4xl mx-auto shadow-sm">
          <span className="material-symbols-outlined text-lg">error</span>
          {errorMsg}
        </div>
      )}

      <form className="grid grid-cols-12 gap-gutter max-w-5xl mx-auto" onSubmit={(e) => e.preventDefault()}>
        {/* Left Side: General Info */}
        <div className="col-span-12 lg:col-span-8 bg-white border border-outline-variant rounded-xl p-6 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase">Tanggal Transaksi</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm font-mono focus:border-primary"
              />
            </div>
            <div className="space-y-1">
              <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase">Nomor Bon</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="BON-XXXX"
                  value={bonNumber}
                  onChange={(e) => setBonNumber(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm font-mono focus:border-primary"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant/40 material-symbols-outlined text-lg">tag</span>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase">Pilih Customer</label>
            <select
              required
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value ? Number(e.target.value) : "")}
              className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm focus:border-primary"
            >
              <option value="">Pilih Pelanggan...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {selectedCustomer && (
              <p className="text-[11px] text-secondary font-semibold">
                Snap Diskon Aktif: LM ({selectedCustomer.discount_lm.map(x => `${x}%`).join(" + ") || "0%"}) | BR ({selectedCustomer.discount_br.map(x => `${x}%`).join(" + ") || "0%"}) | Kuota Bonus: {selectedCustomer.bonusAvailable} kuota
              </p>
            )}
          </div>
        </div>

        {/* Right Side: Toggle Settings */}
        <div className="col-span-12 lg:col-span-4 space-y-4">
          <div className="bg-white border border-outline-variant rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">redeem</span>
                <span className="font-bold text-sm">Mode Bonus (Gratis)</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isBonus}
                  onChange={(e) => setIsBonus(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            <p className="text-[11px] text-on-surface-variant leading-tight">
              Jika aktif, semua item dalam transaksi ini adalah gratis (Omzet = 0). Modal produk bonus tidak mengurangi laba bisnis.
            </p>
          </div>

          <div className="bg-white border border-outline-variant rounded-xl p-6 shadow-sm space-y-1">
            <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase">Ongkos Kirim (Ongkir)</label>
            <input
              type="number"
              placeholder="0"
              value={ongkir}
              onChange={(e) => setOngkir(e.target.value)}
              className="w-full rounded-lg border border-outline-variant bg-transparent py-2.5 px-3 text-body-sm font-mono text-right focus:border-primary"
            />
            <p className="text-[10px] text-on-surface-variant">
              Ongkir dibebankan ke piutang pelanggan, tetapi tidak berdampak pada Laba bisnis.
            </p>
          </div>
        </div>

        {/* Line Items Container */}
        <div className="col-span-12 bg-white border border-outline-variant rounded-xl shadow-sm overflow-hidden mt-4">
          <div className="px-6 py-4 bg-surface-container-low/40 border-b border-outline-variant flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">list_alt</span>
              <span className="font-bold text-headline-sm">Daftar Item Barang</span>
            </div>
            <button
              type="button"
              onClick={handleAddRow}
              className="bg-primary text-on-primary px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:opacity-90 active:scale-95 transition-all"
            >
              <span className="material-symbols-outlined text-sm font-bold">add</span>
              Tambah Baris
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-surface-container-lowest border-b border-outline-variant">
                  <th className="px-6 py-3 text-left text-label-caps text-on-surface-variant font-semibold uppercase tracking-wider">Produk</th>
                  <th className="px-6 py-3 text-center text-label-caps text-on-surface-variant font-semibold uppercase tracking-wider w-24">Tipe</th>
                  <th className="px-6 py-3 text-center text-label-caps text-on-surface-variant font-semibold uppercase tracking-wider w-28">Qty</th>
                  <th className="px-6 py-3 text-right text-label-caps text-on-surface-variant font-semibold uppercase tracking-wider w-40">Harga Base</th>
                  <th className="px-6 py-3 text-right text-label-caps text-on-surface-variant font-semibold uppercase tracking-wider w-36">Diskon</th>
                  <th className="px-6 py-3 text-right text-label-caps text-on-surface-variant font-semibold uppercase tracking-wider w-40">Harga Net</th>
                  <th className="px-6 py-3 text-right text-label-caps text-on-surface-variant font-semibold uppercase tracking-wider w-44">Total Jual</th>
                  <th className="px-6 py-3 text-center w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {items.map((item, idx) => {
                  const details = getRowDetails(item);
                  return (
                    <tr key={idx} className="hover:bg-surface-container-lowest/40 transition-colors">
                      <td className="px-6 py-4">
                        <select
                          value={item.productId}
                          onChange={(e) => handleItemChange(idx, "productId", Number(e.target.value))}
                          className="w-full rounded-lg border border-outline-variant bg-transparent py-1.5 px-2 text-body-sm focus:border-primary"
                        >
                          <option value={0}>Pilih Produk...</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`text-xs px-2 py-0.5 rounded font-bold ${
                            details.type === "LM"
                              ? "bg-blue-100 text-blue-800"
                              : details.type === "BR"
                                ? "bg-orange-100 text-orange-800"
                                : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {details.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="number"
                          min={1}
                          value={item.qty}
                          onChange={(e) => handleItemChange(idx, "qty", parseInt(e.target.value) || 1)}
                          className="w-full rounded-lg border border-outline-variant bg-transparent py-1.5 px-2 text-body-sm text-center font-mono focus:border-primary"
                        />
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-xs text-on-surface-variant">
                        {formatRupiah(details.basePrice)}
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-xs text-secondary font-semibold">
                        {details.discounts.length > 0 ? details.discounts.map(x => `${x}%`).join("+") : "-"}
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-xs font-semibold">
                        {formatRupiah(details.netUnitPrice)}
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-sm font-bold text-primary">
                        {formatRupiah(details.totalPrice)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(idx)}
                          className="text-on-surface-variant hover:text-error transition-colors active:scale-90"
                        >
                          <span className="material-symbols-outlined text-lg">delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Description/Notes */}
        <div className="col-span-12 bg-white border border-outline-variant rounded-xl p-6 shadow-sm space-y-2 mt-4">
          <label className="text-label-caps text-xs text-on-surface-variant font-semibold uppercase">Catatan / Keterangan Tambahan</label>
          <textarea
            rows={3}
            placeholder="Tambahkan keterangan pembayaran, alamat pengiriman, atau catatan audit..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-outline-variant bg-transparent p-3 text-body-sm resize-none focus:border-primary"
          />
        </div>
      </form>

      {/* Footer Sticky Summary Bar */}
      <footer className="fixed bottom-0 left-64 right-0 bg-white border-t border-outline-variant z-40 p-4 shadow-[0_-4px_10px_rgba(0,0,0,0.02)]">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-12 w-full md:w-auto">
            <div className="flex flex-col">
              <span className="text-label-caps text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">Subtotal Omzet</span>
              <span className="text-sm font-bold font-mono text-primary">{formatRupiah(subtotalOmzet)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-label-caps text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">Ongkir</span>
              <span className="text-sm font-bold font-mono text-on-surface-variant">{formatRupiah(parsedOngkir)}</span>
            </div>
            <div className="h-10 w-[1px] bg-outline-variant hidden md:block"></div>
            <div className="flex flex-col">
              <span className="text-label-caps text-[10px] text-secondary font-bold uppercase tracking-wider">GRAND TOTAL PIUTANG</span>
              <span className="text-xl font-bold font-mono text-primary">{formatRupiah(grandTotal)}</span>
            </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit("Draft")}
              className="flex-1 md:flex-none px-6 py-2.5 border border-outline-variant rounded-xl text-xs font-bold hover:bg-surface-container-low transition-colors"
            >
              Simpan Draft
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit("Piutang")}
              className="flex-1 md:flex-none px-6 py-2.5 bg-amber-500 text-white rounded-xl text-xs font-bold hover:bg-amber-600 active:scale-95 transition-all shadow-md shadow-amber-500/10"
            >
              Simpan Piutang
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit("Lunas")}
              className="flex-1 md:flex-none px-8 py-2.5 bg-primary text-on-primary rounded-xl text-xs font-bold hover:bg-neutral-800 active:scale-95 transition-all shadow-md shadow-primary/10"
            >
              Simpan Lunas
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
