"use client";

import { useEffect, useState } from "react";
import { Gift, HeartHandshake, Upload } from "lucide-react";
import { Modal } from "@/components/ui/Modal";

interface DonateModalProps {
  open: boolean;
  onClose: () => void;
  itemId: string;
  itemName: string;
  roomName: string;
  accentColor?: string;
  onSuccess?: () => void;
}

export function DonateModal({
  open,
  onClose,
  itemId,
  itemName,
  roomName,
  accentColor = "#9ED2B2",
  onSuccess,
}: DonateModalProps) {
  const [donorName, setDonorName] = useState("");
  const [donorContact, setDonorContact] = useState("");
  const [conditionNotes, setConditionNotes] = useState("");
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSuccessMsg(null);
    setPhoto(null);
  }, [open, itemId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("itemId", itemId);
      formData.append("donorName", donorName);
      formData.append("donorContact", donorContact);
      formData.append("conditionNotes", conditionNotes);
      formData.append("message", message);
      formData.append("website", website);
      if (photo) {
        formData.append("photo", photo);
      }

      const res = await fetch("/api/donations", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível enviar sua oferta.");
        return;
      }

      setSuccessMsg(data.message);
      onSuccess?.();
    } catch {
      setError("Erro de conexão ao enviar oferta. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Quero doar este item"
      subtitle={`${itemName} — ${roomName}`}
      accentColor={accentColor}
    >
      {successMsg ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#F9DC75] border-2 border-[#2D232E] shadow-[3px_3px_0_#2D232E] flex items-center justify-center">
            <HeartHandshake className="w-8 h-8 text-[#2D232E]" />
          </div>
          <h3 className="font-display text-2xl font-bold text-[#2D232E]">
            Oferta registrada com carinho!
          </h3>
          <p className="text-sm text-[#5F5362] max-w-md mx-auto leading-relaxed">
            {successMsg}
          </p>
          <p className="text-xs font-semibold text-[#7C4200] bg-[#FDEAC7] border border-[#F4A273] rounded-2xl px-4 py-2 inline-block">
            Status: Em análise (o item só fica reservado após aprovação)
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-editorial bg-[#F7B7C8] px-6 py-2.5 text-sm text-[#2D232E]"
            >
              Voltar para a lista
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <p className="text-sm text-[#5F5362] bg-[#F7EFE5] rounded-2xl p-3.5 leading-relaxed">
            Itens usados em bom estado são super bem-vindos! Seu contato fica protegido e visível
            apenas para a administradora combinar a retirada ou entrega.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="donate-name" className="block text-sm font-bold text-[#2D232E] mb-1">
                Seu nome *
              </label>
              <input
                id="donate-name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="Ex: Ana Paula"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border-2 border-[#2D232E] text-sm"
              />
            </div>
            <div>
              <label htmlFor="donate-contact" className="block text-sm font-bold text-[#2D232E] mb-1">
                E-mail ou telefone *
              </label>
              <input
                id="donate-contact"
                type="text"
                required
                minLength={5}
                maxLength={140}
                value={donorContact}
                onChange={(e) => setDonorContact(e.target.value)}
                placeholder="WhatsApp ou e-mail"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border-2 border-[#2D232E] text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="donate-item-readonly" className="block text-sm font-bold text-[#2D232E] mb-1">
              Item que deseja oferecer
            </label>
            <input
              id="donate-item-readonly"
              type="text"
              readOnly
              value={`${itemName} (${roomName})`}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7EFE5] border-[1.5px] border-[#2D232E]/40 text-sm font-semibold text-[#2D232E]"
            />
          </div>

          <div>
            <label htmlFor="donate-condition" className="block text-sm font-bold text-[#2D232E] mb-1">
              Estado de conservação *
            </label>
            <textarea
              id="donate-condition"
              rows={2}
              required
              minLength={5}
              maxLength={500}
              value={conditionNotes}
              onChange={(e) => setConditionNotes(e.target.value)}
              placeholder="Conte o tempo de uso, cor, dimensões aproximadas ou se tem algum detalhe..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border-2 border-[#2D232E] text-sm resize-none"
            />
          </div>

          <div>
            <label htmlFor="donate-photo" className="block text-sm font-bold text-[#2D232E] mb-1">
              Foto do item (opcional, até 4 MB)
            </label>
            <label
              htmlFor="donate-photo"
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 border-dashed border-[#2D232E]/45 bg-white hover:bg-[#FEF6D8] transition-colors cursor-pointer text-sm font-semibold text-[#2D232E]"
            >
              <Upload className="w-4 h-4" />
              {photo ? photo.name : "Selecionar imagem JPG, PNG ou WEBP"}
            </label>
            <input
              id="donate-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setPhoto(e.target.files?.[0] || null)}
              className="sr-only"
            />
          </div>

          <div>
            <label htmlFor="donate-message" className="block text-sm font-bold text-[#2D232E] mb-1">
              Mensagem adicional (opcional)
            </label>
            <textarea
              id="donate-message"
              rows={2}
              maxLength={500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Alguma observação sobre horário ou entrega?"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border-2 border-[#2D232E] text-sm resize-none"
            />
          </div>

          {error && (
            <p className="text-xs font-bold text-[#8B2635] bg-[#FADBE0] border border-[#8B2635]/30 rounded-xl px-3 py-2" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-sm font-bold text-[#5F5362] hover:text-[#2D232E] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-editorial bg-[#F4A273] px-6 py-2.5 text-sm text-[#2D232E]"
            >
              <Gift className="w-4 h-4" />
              {submitting ? "Enviando..." : "Enviar oferta de doação"}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
