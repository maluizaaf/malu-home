"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, EyeOff, Trash2 } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatShortDate, MESSAGE_STATUS_LABELS } from "@/lib/format";

interface MessageRow {
  id: string;
  authorName: string | null;
  content: string;
  accentColor: string;
  status: string;
  createdAt: string;
}

interface MessagesTabProps {
  onChange: () => void;
}

export function MessagesTab({ onChange }: MessagesTabProps) {
  const [rows, setRows] = useState<MessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/messages?all=1");
      if (!res.ok) return;
      const data = await res.json();
      setRows(data.messages || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id: string, status: string) {
    setBusyId(id);
    try {
      await fetch(`/api/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await load();
      onChange();
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    if (!confirm("Excluir esta mensagem definitivamente?")) return;
    setBusyId(id);
    try {
      await fetch(`/api/messages/${id}`, { method: "DELETE" });
      await load();
      onChange();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#2D232E]">
          Mural de mensagens
        </h2>
        <p className="text-xs text-[#5F5362]">
          Apenas mensagens marcadas como <strong>Publicada</strong> aparecem na página inicial.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-[#5F5362] py-8 text-center">Carregando mensagens...</p>
      ) : rows.length === 0 ? (
        <div className="editorial-card-soft p-10 text-center text-[#5F5362]">
          Nenhuma mensagem recebida ainda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rows.map((msg) => {
            const meta = MESSAGE_STATUS_LABELS[msg.status] ?? MESSAGE_STATUS_LABELS.PENDING;
            return (
              <article
                key={msg.id}
                className="editorial-card bg-white p-5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#2D232E]">
                    {msg.authorName || "Alguém especial"}
                  </span>
                  <StatusBadge label={meta.label} color={meta.color} bg={meta.bg} />
                </div>

                <p
                  className="text-sm text-[#2D232E] leading-relaxed p-3.5 rounded-2xl border border-[#2D232E]/15"
                  style={{ backgroundColor: `${msg.accentColor}55` }}
                >
                  &ldquo;{msg.content}&rdquo;
                </p>

                <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] font-semibold text-[#5F5362]">
                    {formatShortDate(msg.createdAt)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {msg.status !== "APPROVED" && (
                      <button
                        type="button"
                        disabled={busyId === msg.id}
                        onClick={() => updateStatus(msg.id, "APPROVED")}
                        className="btn-editorial bg-[#9ED2B2] px-3 py-1.5 text-xs text-[#2D232E]"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Aprovar
                      </button>
                    )}
                    {msg.status === "APPROVED" && (
                      <button
                        type="button"
                        disabled={busyId === msg.id}
                        onClick={() => updateStatus(msg.id, "HIDDEN")}
                        className="px-3 py-1.5 rounded-full border border-[#2D232E] bg-white hover:bg-[#ECE8EE] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        Ocultar
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === msg.id}
                      onClick={() => remove(msg.id)}
                      className="p-2 rounded-full border border-[#E6D9CC] hover:bg-[#FADBE0] text-[#8B2635] cursor-pointer"
                      aria-label="Excluir mensagem"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
