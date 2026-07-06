import { getCustomerFinancialSummary } from "@/app/actions/reports";
import CustomerDetailClient from "./CustomerDetailClient";
import Link from "next/link";
import { notFound } from "next/navigation";

export const revalidate = 0;

export default async function CustomerDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const customerId = parseInt(params.id);

  if (isNaN(customerId)) {
    notFound();
  }

  let summary;
  try {
    summary = await getCustomerFinancialSummary(customerId);
  } catch (error) {
    console.error("Error loading customer detail:", error);
    notFound();
  }

  return (
    <div className="space-y-stack-lg max-w-[1200px] mx-auto">
      {/* Top Navigation Back */}
      <div className="flex items-center gap-2 border-b border-outline-variant pb-6 mb-6">
        <Link
          href="/dashboard/customers"
          className="p-2 hover:bg-surface-container-high rounded-full transition-colors flex items-center justify-center active:scale-95"
        >
          <span className="material-symbols-outlined text-xl">arrow_back</span>
        </Link>
        <div>
          <h2 className="text-headline-md font-bold text-primary">Detail Customer</h2>
          <p className="text-body-sm text-on-surface-variant">Histori transaksi dan kuota bonus Toko.</p>
        </div>
      </div>

      <CustomerDetailClient customerId={customerId} initialSummary={summary} />
    </div>
  );
}
