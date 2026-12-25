"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, CheckCheck, ImageIcon, Phone, X } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { DONATION_STATUS_LABELS, formatShortDate } from "@/lib/format";

interface DonationRow {
  id: string;
  donorName: string;
  donorContact: string;
  conditionNotes: string;
  message: string | null;
  photoFilename: string | null;
  status: string;
  createdAt: string;
  item: {
    id: string;
    name: string;
    status: string;
    room: { id: string; name: string };
  };
}

interface DonationsTabProps {
  onChange: () => void;
}

export function DonationsTab({ onChange }: DonationsTabProps) {
  const [rows, setRows] = useState<DonationRow[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/donations?status=${filter}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setRows(data.donations || []);
    } catch {
      setError("Não foi possível carregar as ofertas de doação.");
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
      const res = await fetch(`/api/donations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Erro ao atualizar oferta.");
        return;
      }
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
          Doações de itens físicos
        </h2>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "ALL", label: "Todas" },
            { id: "PENDING", label: "Em análise" },
            { id: "APPROVED", label: "Aprovadas / reservadas" },
            { id: "RECEIVED", label: "Recebidas" },
            { id: "REJECTED", label: "Recusadas" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border-[1.5px] border-[#2D232E] cursor-pointer ${
                filter === opt.id ? "bg-[#F4A273]" : "bg-white hover:bg-[#F7EFE5]"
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
        <p className="text-sm text-[#5F5362] py-8 text-center">Carregando doações...</p>
      ) : rows.length === 0 ? (
        <div className="editorial-card-soft p-10 text-center text-[#5F5362]">
          Nenhuma oferta de doação neste filtro.
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => {
            const meta = DONATION_STATUS_LABELS[row.status] ?? DONATION_STATUS_LABELS.PENDING;
            return (
              <article
                key={row.id}
                className="editorial-card bg-white p-5 flex flex-col lg:flex-row gap-5"
              >
                {row.photoFilename && (
                  <a
                    href={`/api/uploads/${row.photoFilename}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-36 h-36 shrink-0 rounded-2xl overflow-hidden border-2 border-[#2D232E] bg-[#FFFBF5] block"
                    title="Abrir foto enviada pelo doador"
                  >
                    <img
                      src={`/api/uploads/${row.photoFilename}`}
                      alt={`Foto enviada para ${row.item.name}`}
                      className="w-full h-full object-cover"
                    />
                  </a>
                )}

                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-xl font-bold text-[#2D232E]">
                      {row.item.name} ({row.item.room.name})
                    </h3>
                    <StatusBadge label={meta.label} color={meta.color} bg={meta.bg} />
                  </div>

                  <p className="text-sm font-bold text-[#2D232E] flex flex-wrap items-center gap-3">
                    <span>Doador(a): {row.donorName}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E4B6E] bg-[#DCECF8] px-2.5 py-1 rounded-full">
                      <Phone className="w-3 h-3" />
                      {row.donorContact}
                    </span>
                    <span className="text-xs text-[#5F5362] font-semibold">
                      {formatShortDate(row.createdAt)}
                    </span>
                  </p>

                  <p className="text-sm text-[#2D232E]/90 bg-[#FFFBF5] border border-[#E6D9CC] rounded-xl px-3.5 py-2">
                    <strong>Estado de conservação:</strong> {row.conditionNotes}
                  </p>

                  {row.message && (
                    <p className="text-xs text-[#5F5362] italic">
                      Mensagem adicional: &ldquo;{row.message}&rdquo;
                    </p>
                  )}

                  {!row.photoFilename && (
                    <p className="inline-flex items-center gap-1 text-[11px] text-[#5F5362]">
                      <ImageIcon className="w-3.5 h-3.5" />
                      Sem foto anexada
                    </p>
                  )}
                </div>

                <div className="flex flex-row lg:flex-col flex-wrap gap-2 justify-start lg:justify-center shrink-0">
                  {row.status === "PENDING" && (
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => updateStatus(row.id, "APPROVED")}
                      className="btn-editorial bg-[#F9DC75] px-4 py-2 text-xs text-[#2D232E]"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Aprovar e reservar
                    </button>
                  )}
                  {(row.status === "PENDING" || row.status === "APPROVED") && (
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => updateStatus(row.id, "RECEIVED")}
                      className="btn-editorial bg-[#9ED2B2] px-4 py-2 text-xs text-[#2D232E]"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Marcar recebido
                    </button>
                  )}
                  {row.status !== "REJECTED" && (
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => updateStatus(row.id, "REJECTED")}
                      className="px-4 py-2 rounded-full border-[1.5px] border-[#2D232E] bg-white hover:bg-[#FADBE0] text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Recusar
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
