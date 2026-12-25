"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Gift, Heart, Sparkles } from "lucide-react";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCurrency, ITEM_STATUS_LABELS } from "@/lib/format";
import type { PublicSiteSettings, RoomWithStats } from "@/lib/queries";
import { ContributeModal } from "./ContributeModal";
import { DonateModal } from "./DonateModal";

interface RoomDetailClientProps {
  room: RoomWithStats;
  settings: PublicSiteSettings;
}

export function RoomDetailClient({ room, settings }: RoomDetailClientProps) {
  const router = useRouter();
  const [contributeTarget, setContributeTarget] = useState<{
    itemId?: string;
    itemName?: string;
    suggestedAmountCents?: number;
  } | null>(null);
  const [donateTarget, setDonateTarget] = useState<{
    itemId: string;
    itemName: string;
  } | null>(null);

  function refreshData() {
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {/* Ação direta para o cômodo inteiro */}
      <div className="editorial-card p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-3 flex-1 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#5F5362]">
                Meta deste cômodo
              </p>
              <p className="font-display text-3xl sm:text-4xl font-bold text-[#2D232E]">
                {formatCurrency(room.raisedCents)}{" "}
                <span className="text-lg font-medium text-[#5F5362]">
                  de {formatCurrency(room.goalCents)}
                </span>
              </p>
            </div>
            <span
              className="sticker-pill text-base px-4 py-1.5"
              style={{ backgroundColor: room.accentColor }}
            >
              {room.progressPercent}% concluído
            </span>
          </div>
          <ProgressBar
            percent={room.progressPercent}
            color={room.accentColor}
            heightClass="h-4"
            label={`Meta do cômodo ${room.name}`}
          />
          <div className="flex flex-wrap gap-3 text-xs font-bold text-[#5F5362]">
            <span>{room.availableItems} disponível(is)</span>
            <span>•</span>
            <span>{room.reservedItems} reservado(s)</span>
            <span>•</span>
            <span>{room.receivedItems} recebido(s)</span>
            {room.pendingCents > 0 && (
              <>
                <span>•</span>
                <span className="text-[#7C4200]">
                  {formatCurrency(room.pendingCents)} aguardando confirmação
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setContributeTarget({ suggestedAmountCents: 10000 })}
          className="btn-editorial px-6 py-3 text-sm sm:text-base text-[#2D232E] shrink-0 w-full lg:w-auto"
          style={{ backgroundColor: room.accentColor }}
        >
          <Heart className="w-4 h-4 fill-[#2D232E]" />
          Contribuir com {room.name}
        </button>
      </div>

      {/* Lista de itens */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2D232E]">
            Itens sonhados para {room.name.toLowerCase()}
          </h2>
          <span className="text-xs font-bold text-[#5F5362] bg-white border border-[#E6D9CC] px-3 py-1 rounded-full">
            {room.items.length} {room.items.length === 1 ? "item" : "itens"}
          </span>
        </div>

        {room.items.length === 0 ? (
          <div className="editorial-card-soft p-10 text-center text-[#5F5362]">
            Nenhum item cadastrado neste cômodo ainda.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {room.items.map((item) => {
              const statusMeta = ITEM_STATUS_LABELS[item.status] ?? ITEM_STATUS_LABELS.AVAILABLE;
              const isAvailable = item.status === "AVAILABLE";
              const isReceived = item.status === "RECEIVED";

              return (
                <article
                  key={item.id}
                  className={`editorial-card p-6 flex flex-col gap-4 ${
                    isReceived ? "bg-[#F9F6FB]" : "bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="font-display text-2xl font-bold text-[#2D232E] leading-tight">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="text-sm text-[#5F5362] leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <StatusBadge
                      label={statusMeta.label}
                      color={statusMeta.color}
                      bg={statusMeta.bg}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between text-xs font-bold">
                      <span className="text-[#2D232E]">
                        Valor estimado: {formatCurrency(item.priceCents)}
                      </span>
                      <span className="text-[#5F5362]">
                        {item.progressPercent}% ({formatCurrency(item.raisedCents)})
                      </span>
                    </div>
                    <ProgressBar
                      percent={item.progressPercent}
                      color={isReceived ? "#CBB9F0" : room.accentColor}
                      heightClass="h-2.5"
                      label={`Progresso para ${item.name}`}
                    />
                  </div>

                  {isAvailable && item.pendingDonationsCount > 0 && (
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C4200] bg-[#FEF6D8] border border-[#F9DC75] rounded-xl px-3 py-1.5">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      Este item já recebeu {item.pendingDonationsCount} oferta(s) em análise, mas ainda
                      não foi reservado.
                    </p>
                  )}

                  {isAvailable ? (
                    <div className="mt-auto pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setContributeTarget({
                            itemId: item.id,
                            itemName: item.name,
                            suggestedAmountCents: Math.min(Math.max(item.priceCents - item.raisedCents, 5000), 30000),
                          })
                        }
                        className="btn-editorial bg-[#F9DC75] px-4 py-2.5 text-xs sm:text-sm text-[#2D232E]"
                      >
                        <Heart className="w-4 h-4 fill-[#2D232E]" />
                        Contribuir
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDonateTarget({
                            itemId: item.id,
                            itemName: item.name,
                          })
                        }
                        className="btn-editorial bg-white hover:bg-[#E3F5EA] px-4 py-2.5 text-xs sm:text-sm text-[#2D232E]"
                      >
                        <Gift className="w-4 h-4" />
                        Doar este item
                      </button>
                    </div>
                  ) : (
                    <div className="mt-auto pt-2 flex items-center gap-2 text-xs font-bold text-[#5F5362] bg-[#F7EFE5] rounded-2xl px-4 py-3">
                      <CheckCircle2 className="w-4 h-4 text-[#246A47] shrink-0" />
                      {item.status === "RECEIVED"
                        ? "Item já recebido com muito carinho! Obrigada!"
                        : "Item reservado por uma doação aprovada — evitando ofertas duplicadas."}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ContributeModal
        open={Boolean(contributeTarget)}
        onClose={() => setContributeTarget(null)}
        settings={settings}
        roomId={room.id}
        roomName={room.name}
        itemId={contributeTarget?.itemId}
        itemName={contributeTarget?.itemName}
        suggestedAmountCents={contributeTarget?.suggestedAmountCents}
        accentColor={room.accentColor}
        onSuccess={refreshData}
      />

      <DonateModal
        open={Boolean(donateTarget)}
        onClose={() => setDonateTarget(null)}
        itemId={donateTarget?.itemId || ""}
        itemName={donateTarget?.itemName || ""}
        roomName={room.name}
        accentColor={room.accentColor}
        onSuccess={refreshData}
      />
    </div>
  );
}
