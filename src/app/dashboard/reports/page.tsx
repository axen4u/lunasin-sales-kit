import prisma from "@/lib/prisma";
import { getReportsData, ReportsFilterInput } from "@/app/actions/reports";
import ReportsClient from "./ReportsClient";

export const revalidate = 0; // Fresh database query always

export default async function ReportsPage(props: {
  searchParams: Promise<{
    startDate?: string;
    endDate?: string;
    customerId?: string;
    status?: string;
  }>;
}) {
  const searchParams = await props.searchParams;
  // Fetch active customers for dropdown
  const customers = await prisma.customer.findMany({
    where: { is_deleted: false },
    orderBy: { name: "asc" },
  });

  // Construct filters
  const filters: ReportsFilterInput = {};
  if (searchParams.startDate) {
    filters.startDate = new Date(searchParams.startDate);
  }
  if (searchParams.endDate) {
    // Add 23:59:59 to capture full day
    const end = new Date(searchParams.endDate);
    end.setHours(23, 59, 59, 999);
    filters.endDate = end;
  }
  if (searchParams.customerId) {
    filters.customerId = parseInt(searchParams.customerId);
  }
  if (searchParams.status && searchParams.status !== "All") {
    filters.status = searchParams.status;
  }

  // Fetch filtered transaction report data
  const data = await getReportsData(filters);

  return (
    <div className="space-y-stack-lg max-w-[1200px] mx-auto pb-10">
      {/* Top Header */}
      <div className="flex items-center gap-2 border-b border-outline-variant pb-6 mb-6">
        <div>
          <h2 className="text-headline-md font-bold text-primary font-headline-md">Laporan Keuangan & Piutang</h2>
          <p className="text-body-sm text-on-surface-variant">
            Ekspor rekapitulasi performa bisnis, omzet lunas cash-basis, laba HL, dan piutang pelanggan ke format PDF.
          </p>
        </div>
      </div>

      <ReportsClient
        initialData={data}
        customers={customers.map((c) => ({ id: c.id, name: c.name }))}
        initialFilters={{
          startDate: searchParams.startDate || "",
          endDate: searchParams.endDate || "",
          customerId: searchParams.customerId || "",
          status: searchParams.status || "All",
        }}
      />
    </div>
  );
}
