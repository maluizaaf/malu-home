"use client";

import { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Gift,
  Heart,
  TrendingUp,
} from "lucide-react";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { formatCurrency } from "@/lib/format";
import type { RoomWithStats } from "@/lib/queries";

export interface AdminOverviewData {
  totalRaisedCents: number;
  totalGoalCents: number;
  overallPercent: number;
  totalContributions: number;
  pendingPaymentsCount: number;
  donationsOfferedCount: number;
  donationsReceivedCount: number;
  pendingMessagesCount: number;
  rooms: RoomWithStats[];
}

interface OverviewTabProps {
  overview: AdminOverviewData;
  onNavigate: (tab: string) => void;
}

export function OverviewTab({ overview, onNavigate }: OverviewTabProps) {
  const [showOnlyIncomplete, setShowOnlyIncomplete] = useState(false);

  const displayedRooms = showOnlyIncomplete
    ? overview.rooms.filter((r) => r.progressPercent < 100)
    : overview.rooms;

  const cards = [
    {
      label: "Total arrecadado",
      value: formatCurrency(overview.totalRaisedCents),
      sub: `Meta: ${formatCurrency(overview.totalGoalCents)} (${overview.overallPercent}%)`,
      bg: "#E3F5EA",
      icon: TrendingUp,
      action: null,
    },
    {
      label: "Total de contribuições",
      value: String(overview.totalContributions),
      sub: "Manuais e integradas",
      bg: "#FDE8EE",
      icon: Heart,
      action: "contributions",
    },
    {
      label: "Pagamentos pendentes",
      value: String(overview.pendingPaymentsCount),
      sub: "Aguardando confirmação",
      bg: "#FEF6D8",
      icon: CreditCard,
      action: "contributions",
    },
    {
      label: "Doações oferecidas",
      value: String(overview.donationsOfferedCount),
      sub: "Pendentes de análise",
      bg: "#FDE9DD",
      icon: Gift,
      action: "donations",
    },
    {
      label: "Doações recebidas",
      value: String(overview.donationsReceivedCount),
      sub: "Concluídas com sucesso",
      bg: "#EFE9FC",
      icon: CheckCircle2,
      action: "donations",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => card.action && onNavigate(card.action)}
              className={`text-left editorial-card p-5 space-y-2 ${
                card.action ? "editorial-card-hover cursor-pointer" : "cursor-default"
              }`}
              style={{ backgroundColor: card.bg }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#2D232E]/75">{card.label}</span>
                <Icon className="w-4 h-4 text-[#2D232E]" />
              </div>
              <p className="font-display text-2xl font-bold text-[#2D232E]">{card.value}</p>
              <p className="text-[11px] font-semibold text-[#5F5362]">{card.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Progresso por cômodo */}
      <section className="editorial-card bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#2D232E]">
              Progresso por cômodo
            </h2>
            <p className="text-xs text-[#5F5362]">
              Apenas pagamentos confirmados entram no cálculo oficial.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#5F5362] cursor-pointer">
            <input
              type="checkbox"
              checked={showOnlyIncomplete}
              onChange={(e) => setShowOnlyIncomplete(e.target.checked)}
              className="accent-[#B8446C]"
            />
            Mostrar apenas incompletos
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedRooms.map((room) => (
            <div
              key={room.id}
              className="rounded-2xl border-[1.5px] border-[#E6D9CC] bg-[#FFFBF5] p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-lg text-[#2D232E]">
                  {room.name}
                  {!room.isActive && (
                    <span className="ml-2 text-[11px] font-sans font-bold text-[#8B2635]">
                      (Oculto)
                    </span>
                  )}
                </span>
                <span className="text-xs font-extrabold text-[#2D232E]">
                  {room.progressPercent}%
                </span>
              </div>
              <ProgressBar percent={room.progressPercent} color={room.accentColor} heightClass="h-3" />
              <div className="flex flex-wrap justify-between gap-2 text-[11px] font-bold text-[#5F5362]">
                <span>
                  {formatCurrency(room.raisedCents)} / {formatCurrency(room.goalCents)}
                </span>
                <span>
                  {room.receivedItems} recebido(s) • {room.reservedItems} reservado(s)
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
