"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { APP_NAME, APP_DESCRIPTION } from "@/lib/config";

export default function Sidebar({ onCloseMobile }: { onCloseMobile?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    // Delete session cookie by setting its expiry in the past
    document.cookie = "hl_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    router.refresh();
    router.push("/login");
  };

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: "dashboard" },
    { name: "Customers", href: "/dashboard/customers", icon: "group" },
    { name: "Products", href: "/dashboard/products", icon: "inventory_2" },
    { name: "Transactions", href: "/dashboard/transactions", icon: "receipt_long" },
    { name: "Laporan (Reports)", href: "/dashboard/reports", icon: "assessment" },
  ];

  return (
    <aside className="w-full h-full bg-surface flex flex-col py-stack-lg px-stack-md">
      <div className="mb-10 px-2 flex items-center justify-between">
        <div>
          <h1 className="text-headline-md font-bold text-primary tracking-tighter">{APP_NAME}</h1>
          <p className="text-body-sm text-on-surface-variant">{APP_DESCRIPTION}</p>
        </div>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden text-on-surface-variant hover:text-primary active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => onCloseMobile?.()}
              className={`flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors duration-200 rounded-lg ${
                isActive
                  ? "text-primary font-bold border-r-2 border-primary bg-surface-container-low"
                  : "text-on-surface-variant hover:bg-surface-container-high"
              }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="font-body-base text-body-base">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-6 space-y-1">
        <Link
          href="/dashboard/transactions/new"
          onClick={() => onCloseMobile?.()}
          className="w-full bg-primary text-on-primary py-3 rounded-lg font-headline-sm text-sm mb-6 flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          Add New Entry
        </Link>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 text-error hover:bg-error-container/20 cursor-pointer transition-colors duration-200 rounded-lg"
        >
          <span className="material-symbols-outlined">logout</span>
          <span className="font-body-base text-body-base text-left">Keluar</span>
        </button>
      </div>
    </aside>
  );
}
