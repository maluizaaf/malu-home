"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  ExternalLink,
  Gift,
  Home,
  LayoutDashboard,
  LogOut,
  MessageCircleHeart,
  Settings,
  Sofa,
} from "lucide-react";
import type { PublicSiteSettings } from "@/lib/queries";
import { ContributionsTab } from "./ContributionsTab";
import { DonationsTab } from "./DonationsTab";
import { MessagesTab } from "./MessagesTab";
import { OverviewTab, type AdminOverviewData } from "./OverviewTab";
import { RoomsItemsTab } from "./RoomsItemsTab";
import { SettingsTab } from "./SettingsTab";

interface AdminDashboardProps {
  admin: { id: string; email: string; name: string };
  initialOverview: AdminOverviewData;
  initialSettings: PublicSiteSettings;
}

export function AdminDashboard({
  admin,
  initialOverview,
  initialSettings,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [overview, setOverview] = useState<AdminOverviewData>(initialOverview);
  const [settings, setSettings] = useState<PublicSiteSettings>(initialSettings);

  async function refreshOverview() {
    const res = await fetch("/api/admin/overview");
    if (res.ok) {
      const data = await res.json();
      setOverview(data);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const tabs = [
    { id: "overview", label: "Visão geral", icon: LayoutDashboard, badge: 0 },
    {
      id: "contributions",
      label: "Contribuições",
      icon: CreditCard,
      badge: overview.pendingPaymentsCount,
    },
    {
      id: "donations",
      label: "Doações",
      icon: Gift,
      badge: overview.donationsOfferedCount,
    },
    { id: "rooms", label: "Cômodos e itens", icon: Sofa, badge: 0 },
    {
      id: "messages",
      label: "Mural",
      icon: MessageCircleHeart,
      badge: overview.pendingMessagesCount,
    },
    { id: "settings", label: "Pix e ajustes", icon: Settings, badge: 0 },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-[#FFFBF5]/95 backdrop-blur-md border-b-2 border-[#2D232E]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#CBB9F0] border-2 border-[#2D232E] shadow-[2px_2px_0_#2D232E] flex items-center justify-center">
              <Home className="w-4 h-4 text-[#2D232E]" />
            </span>
            <div>
              <p className="font-display font-bold text-base sm:text-lg leading-tight text-[#2D232E]">
                Painel Admin
              </p>
              <p className="text-[11px] font-semibold text-[#5F5362] leading-tight">
                Olá, {admin.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-[1.5px] border-[#2D232E] bg-white hover:bg-[#FEF6D8] text-xs font-bold"
            >
              Ver site
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-[1.5px] border-[#2D232E] bg-[#FADBE0] hover:bg-[#F7B7C8] text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6">
        <nav
          className="flex flex-wrap gap-2"
          aria-label="Seções do painel administrativo"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold border-2 border-[#2D232E] transition-colors cursor-pointer ${
                  active
                    ? "bg-[#F9DC75] shadow-[3px_3px_0_#2D232E]"
                    : "bg-white hover:bg-[#F7EFE5]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.badge > 0 && (
                  <span className="px-1.5 py-0.5 min-w-[20px] text-center rounded-full bg-[#2D232E] text-[#FFFBF5] text-[10px] font-extrabold">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {activeTab === "overview" && (
          <OverviewTab overview={overview} onNavigate={setActiveTab} />
        )}
        {activeTab === "contributions" && (
          <ContributionsTab onChange={refreshOverview} />
        )}
        {activeTab === "donations" && <DonationsTab onChange={refreshOverview} />}
        {activeTab === "rooms" && (
          <RoomsItemsTab rooms={overview.rooms} onChange={refreshOverview} />
        )}
        {activeTab === "messages" && <MessagesTab onChange={refreshOverview} />}
        {activeTab === "settings" && (
          <SettingsTab initialSettings={settings} onSaved={setSettings} />
        )}
      </main>
    </div>
  );
}
