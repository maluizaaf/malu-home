"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  CONTRIBUTION_STATUS_LABELS,
  formatCurrency,
  formatShortDate,
} from "@/lib/format";

interface ContributionRow {
  id: string;
  donorName: string;
  donorEmail: string | null;
  message: string | null;
  amountCents: number;
  method: string;
  status: string;
  providerPaymentId: string | null;
  createdAt: string;
  room: { id: string; name: string } | null;
  item: { id: string; name: string } | null;
}

interface ContributionsTabProps {
  onChange: () => void;
}

export function ContributionsTab({ onChange }: ContributionsTabProps) {
  const [rows, setRows] = useState<ContributionRow[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/contributions?status=${filter}`);
      if (!res.ok) throw new Error("Falha ao carregar contribuições.");
      const data = await res.json();
      setRows(data.contributions || []);
    } catch {
      setError("Não foi possível carregar as contribuições.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id: string, status: string) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/contributions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Erro ao atualizar status.");
        return;
      }
      await load();
      onChange();
    } finally {
      setBusyId(null);
    }
  }

  async function removeRow(id: string) {
    if (!confirm("Deseja excluir permanentemente este registro de contribuição?")) return;
    setBusyId(id);
    try {
      await fetch(`/api/contributions/${id}`, { method: "DELETE" });
      await load();
      onChange();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-[#2D232E]">
          Contribuições financeiras
        </h2>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "ALL", label: "Todas" },
            { id: "PENDING_CONFIRMATION", label: "Pendentes" },
            { id: "PENDING_PAYMENT", label: "Aguard. gateway" },
            { id: "CONFIRMED", label: "Confirmadas" },
            { id: "REJECTED", label: "Recusadas" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border-[1.5px] border-[#2D232E] cursor-pointer ${
                filter === opt.id ? "bg-[#F9DC75]" : "bg-white hover:bg-[#F7EFE5]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="text-xs font-bold text-[#8B2635] bg-[#FADBE0] rounded-xl px-4 py-2.5">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-[#5F5362] py-8 text-center">Carregando contribuições...</p>
      ) : rows.length === 0 ? (
        <div className="editorial-card-soft p-10 text-center text-[#5F5362]">
          Nenhuma contribuição encontrada neste filtro.
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => {
            const meta =
              CONTRIBUTION_STATUS_LABELS[row.status] ??
              CONTRIBUTION_STATUS_LABELS.PENDING_CONFIRMATION;
            const target = row.item
              ? `${row.item.name} (${row.room?.name || ""})`
              : row.room?.name || "Meta geral da casa";

            return (
              <article
                key={row.id}
                className="editorial-card bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-lg font-bold text-[#2D232E]">
                      {row.donorName}
                    </span>
                    <span className="font-extrabold text-[#246A47] text-base">
                      {formatCurrency(row.amountCents)}
                    </span>
                    <StatusBadge label={meta.label} color={meta.color} bg={meta.bg} />
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F7EFE5] text-[#5F5362]">
                      {row.method === "MANUAL_PIX" ? "Pix manual" : "Pix integrado"}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#5F5362]">
                    Destino: <span className="text-[#2D232E]">{target}</span> •{" "}
                    {formatShortDate(row.createdAt)}
                    {row.donorEmail ? ` • ${row.donorEmail}` : ""}
                    {row.providerPaymentId ? ` • ID gateway: ${row.providerPaymentId}` : ""}
                  </p>
                  {row.message && (
                    <p className="text-sm text-[#2D232E]/85 italic bg-[#FFFBF5] border border-[#E6D9CC] rounded-xl px-3 py-2 mt-1">
                      &ldquo;{row.message}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {row.status !== "CONFIRMED" && (
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => updateStatus(row.id, "CONFIRMED")}
                      className="btn-editorial bg-[#9ED2B2] px-3.5 py-2 text-xs text-[#2D232E]"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Confirmar recebimento
                    </button>
                  )}
                  {row.status !== "REJECTED" && (
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => updateStatus(row.id, "REJECTED")}
                      className="px-3 py-2 rounded-full border-[1.5px] border-[#2D232E] bg-white hover:bg-[#FADBE0] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Recusar
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === row.id}
                    onClick={() => removeRow(row.id)}
                    className="p-2 rounded-full border border-[#E6D9CC] hover:bg-[#FADBE0] text-[#8B2635] cursor-pointer"
                    title="Excluir registro"
                    aria-label="Excluir registro"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
