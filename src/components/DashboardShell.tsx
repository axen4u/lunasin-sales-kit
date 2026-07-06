"use client";

import { useState } from "react";
import Sidebar from "@/components/sidebar";
import { APP_NAME } from "@/lib/config";

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col md:flex-row">
      {/* Mobile Top Navigation */}
      <header className="md:hidden flex items-center justify-between bg-surface border-b border-outline-variant px-6 py-4 sticky top-0 z-40 w-full">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-2xl font-bold">payments</span>
          <span className="text-headline-sm font-bold text-primary tracking-tight">{APP_NAME}</span>
        </div>
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="text-on-surface-variant hover:text-primary active:scale-90 transition-transform p-1.5 rounded-lg hover:bg-surface-container"
        >
          <span className="material-symbols-outlined text-2xl">menu</span>
        </button>
      </header>

      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden animate-in fade-in duration-200"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Panel */}
      <div
        className={`fixed md:sticky top-0 bottom-0 left-0 z-50 w-64 border-r border-outline-variant bg-surface transform transition-transform duration-300 md:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full md:block"
        }`}
      >
        <Sidebar onCloseMobile={() => setIsSidebarOpen(false)} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-h-screen flex flex-col w-full overflow-x-hidden">
        <main className="flex-1 p-4 md:p-margin-desktop bg-[#FAFAFA]">
          {children}
        </main>
      </div>
    </div>
  );
}
