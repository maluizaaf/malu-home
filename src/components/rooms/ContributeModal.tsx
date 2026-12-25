"use client";

import { useEffect, useState } from "react";
import { Check, Copy, CreditCard, Heart, QrCode, Sparkles, Wallet } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { formatCurrency } from "@/lib/format";
import type { PublicSiteSettings } from "@/lib/queries";

interface ContributeModalProps {
  open: boolean;
  onClose: () => void;
  settings: PublicSiteSettings;
  roomId?: string;
  roomName?: string;
  itemId?: string;
  itemName?: string;
  suggestedAmountCents?: number;
  accentColor?: string;
  onSuccess?: () => void;
}

const PRESET_AMOUNTS_CENTS = [5000, 10000, 20000, 50000];

export function ContributeModal({
  open,
  onClose,
  settings,
  roomId,
  roomName,
  itemId,
  itemName,
  suggestedAmountCents,
  accentColor = "#F7B7C8",
  onSuccess,
}: ContributeModalProps) {
  const [tab, setTab] = useState<"MANUAL_PIX" | "INTEGRATED_PIX">("MANUAL_PIX");
  const [amountInput, setAmountInput] = useState("100");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [message, setMessage] = useState("");
  const [publishMessage, setPublishMessage] = useState(false);
  const [website, setWebsite] = useState("");

  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [pixPayload, setPixPayload] = useState<string>("");
  const [loadingQr, setLoadingQr] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [integratedCharge, setIntegratedCharge] = useState<{
    pixPayload: string;
    pixQrCodeBase64: string | null;
    expiresAt: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSuccessMsg(null);
    setIntegratedCharge(null);
    const initialCents =
      suggestedAmountCents && suggestedAmountCents >= 500 ? suggestedAmountCents : 10000;
    setAmountInput(String(Math.round(initialCents / 100)));
  }, [open, suggestedAmountCents]);

  const parsedAmountCents = (() => {
    const cleaned = amountInput.replace(/[^\d.,]/g, "").replace(",", ".");
    const num = Number.parseFloat(cleaned);
    return Number.isFinite(num) && num > 0 ? Math.round(num * 100) : 0;
  })();

  useEffect(() => {
    if (!open || !settings.pixConfigured || tab !== "MANUAL_PIX") return;
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoadingQr(true);
      try {
        const query = parsedAmountCents >= 100 ? `?amountCents=${parsedAmountCents}` : "";
        const res = await fetch(`/api/pix-qr${query}`, { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        if (active) {
          setQrDataUrl(data.qrDataUrl || data.customQrUrl || null);
          setPixPayload(data.payload || "");
        }
      } catch {
        // Silencia cancelamento
      } finally {
        if (active) setLoadingQr(false);
      }
    }, 300);

    return () => {
      active = false;
      controller.abort();
      clearTimeout(timer);
    };
  }, [open, settings.pixConfigured, parsedAmountCents, tab]);

  async function copyText(text: string, type: "key" | "payload") {
    try {
      await navigator.clipboard.writeText(text);
      if (type === "key") {
        setCopiedKey(true);
        setTimeout(() => setCopiedKey(false), 2000);
      } else {
        setCopiedPayload(true);
        setTimeout(() => setCopiedPayload(false), 2000);
      }
    } catch {
      setError("Não foi possível copiar automaticamente. Selecione e copie o código manualmente.");
    }
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (parsedAmountCents < 500) {
      setError("Escolha um valor de pelo menos R$ 5,00.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contributions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: roomId || null,
          itemId: itemId || null,
          donorName,
          donorEmail: donorEmail || "",
          message: message || "",
          publishMessage,
          amountCents: parsedAmountCents,
          method: "MANUAL_PIX",
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível registrar sua contribuição.");
        return;
      }
      setSuccessMsg(data.message);
      onSuccess?.();
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleIntegratedSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (parsedAmountCents < 500) {
      setError("Escolha um valor de pelo menos R$ 5,00.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/payments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: roomId || null,
          itemId: itemId || null,
          donorName,
          donorEmail: donorEmail || "",
          message: message || "",
          publishMessage,
          amountCents: parsedAmountCents,
          method: "INTEGRATED_PIX",
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Pagamento automático indisponível no momento.");
        return;
      }
      setIntegratedCharge({
        pixPayload: data.pixPayload,
        pixQrCodeBase64: data.pixQrCodeBase64,
        expiresAt: data.expiresAt,
      });
    } catch {
      setError("Erro de conexão ao gerar cobrança.");
    } finally {
      setSubmitting(false);
    }
  }

  const targetLabel = itemName
    ? `${itemName}${roomName ? ` (${roomName})` : ""}`
    : roomName || "Meta geral da casa";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Contribuir com esse cantinho"
      subtitle={`Destino: ${targetLabel}`}
      accentColor={accentColor}
    >
      {successMsg ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#9ED2B2] border-2 border-[#2D232E] shadow-[3px_3px_0_#2D232E] flex items-center justify-center">
            <Heart className="w-8 h-8 text-[#2D232E] fill-[#FFFBF5]" />
          </div>
          <h3 className="font-display text-2xl font-bold text-[#2D232E]">
            Muito obrigada, {donorName}!
          </h3>
          <p className="text-sm text-[#5F5362] max-w-md mx-auto leading-relaxed">
            {successMsg}
          </p>
          <p className="text-xs font-semibold text-[#246A47] bg-[#E3F5EA] border border-[#9ED2B2] rounded-2xl px-4 py-2.5 inline-block">
            Valor informado: {formatCurrency(parsedAmountCents)} • Aguardando confirmação
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-editorial bg-[#F9DC75] px-6 py-2.5 text-sm text-[#2D232E]"
            >
              Voltar para a lista
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Seletor de modalidade */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#F7EFE5] border-[1.5px] border-[#2D232E]">
            <button
              type="button"
              onClick={() => {
                setTab("MANUAL_PIX");
                setError(null);
              }}
              className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                tab === "MANUAL_PIX"
                  ? "bg-white border-[1.5px] border-[#2D232E] text-[#2D232E] shadow-[2px_2px_0_#2D232E]"
                  : "text-[#5F5362] hover:text-[#2D232E]"
              }`}
            >
              <Wallet className="w-4 h-4" />
              Pix manual
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("INTEGRATED_PIX");
                setError(null);
              }}
              className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                tab === "INTEGRATED_PIX"
                  ? "bg-white border-[1.5px] border-[#2D232E] text-[#2D232E] shadow-[2px_2px_0_#2D232E]"
                  : "text-[#5F5362] hover:text-[#2D232E]"
              }`}
            >
              <CreditCard className="w-4 h-4" />
              Pix automático
            </button>
          </div>

          {tab === "INTEGRATED_PIX" && !settings.integratedPixAvailable ? (
            <div className="rounded-2xl bg-[#EFE9FC] border-2 border-[#2D232E] p-5 space-y-3">
              <div className="flex items-center gap-2 font-display font-bold text-lg text-[#2D232E]">
                <Sparkles className="w-5 h-5 text-[#5B3D99]" />
                Em breve: confirmação automática
              </div>
              <p className="text-sm text-[#2D232E]/85 leading-relaxed">
                A estrutura de pagamento integrado (com geração de cobrança individual e webhook autenticado)
                já está pronta no sistema, mas as credenciais do provedor ainda não foram ativadas neste ambiente.
              </p>
              <p className="text-xs font-semibold text-[#5B3D99]">
                Por segurança, nenhum pagamento simulado é processado. Enquanto isso, utilize a aba{" "}
                <strong>Pix manual</strong> para contribuir com tranquilidade!
              </p>
              <button
                type="button"
                onClick={() => setTab("MANUAL_PIX")}
                className="btn-editorial bg-[#F9DC75] px-4 py-2 text-xs text-[#2D232E]"
              >
                Ir para Pix manual
              </button>
            </div>
          ) : integratedCharge ? (
            <div className="space-y-4 text-center py-2">
              <p className="text-sm font-bold text-[#2D232E]">
                Escaneie o QR Code ou copie o código Pix abaixo:
              </p>
              {integratedCharge.pixQrCodeBase64 && (
                <img
                  src={`data:image/png;base64,${integratedCharge.pixQrCodeBase64}`}
                  alt="QR Code Pix"
                  className="w-52 h-52 mx-auto rounded-2xl border-2 border-[#2D232E] bg-white p-2"
                />
              )}
              {integratedCharge.pixPayload && (
                <button
                  type="button"
                  onClick={() => copyText(integratedCharge.pixPayload, "payload")}
                  className="btn-editorial bg-[#9ED2B2] px-5 py-2.5 text-sm text-[#2D232E]"
                >
                  {copiedPayload ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedPayload ? "Código copiado!" : "Copiar Pix Copia e Cola"}
                </button>
              )}
              <p className="text-xs text-[#5F5362]">
                A confirmação é feita automaticamente assim que o pagamento for identificado pelo provedor.
                Iniciar o pagamento não altera a meta antes da confirmação real.
              </p>
            </div>
          ) : (
            <form
              onSubmit={tab === "MANUAL_PIX" ? handleManualSubmit : handleIntegratedSubmit}
              className="space-y-4"
            >
              {/* Campo honeypot invisível */}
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

              {/* Escolha do valor */}
              <div className="space-y-2">
                <label htmlFor="contrib-amount" className="block text-sm font-bold text-[#2D232E]">
                  Valor da contribuição (R$)
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_AMOUNTS_CENTS.map((preset) => {
                    const isSelected = parsedAmountCents === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmountInput(String(preset / 100))}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border-[1.5px] border-[#2D232E] transition-colors cursor-pointer ${
                          isSelected ? "bg-[#F9DC75] shadow-[2px_2px_0_#2D232E]" : "bg-white hover:bg-[#F7EFE5]"
                        }`}
                      >
                        {formatCurrency(preset)}
                      </button>
                    );
                  })}
                </div>
                <input
                  id="contrib-amount"
                  type="text"
                  inputMode="decimal"
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="Ex: 150,00"
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-[#2D232E] font-bold text-[#2D232E] text-base"
                />
              </div>

              {/* Bloco Pix manual */}
              {tab === "MANUAL_PIX" && (
                <div className="rounded-2xl bg-[#FEF6D8] border-2 border-[#2D232E] p-4 space-y-3">
                  {!settings.pixConfigured ? (
                    <p className="text-sm text-[#2D232E] font-medium">
                      A chave Pix ainda não foi cadastrada pela administradora no painel. Você ainda pode
                      registrar sua intenção de contribuição abaixo ou voltar em breve.
                    </p>
                  ) : (
                    <>
                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        <div className="w-32 h-32 shrink-0 rounded-2xl bg-white border-2 border-[#2D232E] flex items-center justify-center p-1.5">
                          {loadingQr ? (
                            <span className="text-xs font-semibold text-[#5F5362]">Gerando...</span>
                          ) : qrDataUrl ? (
                            <img src={qrDataUrl} alt="QR Code Pix" className="w-full h-full object-contain rounded-lg" />
                          ) : (
                            <QrCode className="w-10 h-10 text-[#5F5362]" />
                          )}
                        </div>
                        <div className="flex-1 w-full space-y-2 text-center sm:text-left">
                          {settings.pixKey && (
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5F5362]">
                                Chave Pix ({settings.pixKeyType})
                              </p>
                              <div className="mt-1 flex items-center gap-2 bg-white border-[1.5px] border-[#2D232E] rounded-xl px-3 py-2">
                                <code className="text-xs font-bold text-[#2D232E] truncate flex-1">
                                  {settings.pixKey}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => copyText(settings.pixKey, "key")}
                                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#9ED2B2] border border-[#2D232E] text-xs font-bold text-[#2D232E] cursor-pointer"
                                >
                                  {copiedKey ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                  {copiedKey ? "Copiada!" : "Copiar"}
                                </button>
                              </div>
                            </div>
                          )}
                          {pixPayload && (
                            <button
                              type="button"
                              onClick={() => copyText(pixPayload, "payload")}
                              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-white border-[1.5px] border-[#2D232E] text-xs font-bold text-[#2D232E] hover:bg-[#F7B7C8] transition-colors cursor-pointer"
                            >
                              {copiedPayload ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              {copiedPayload ? "Copia e Cola copiado!" : "Copiar Pix Copia e Cola"}
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-[#5F5362] font-medium">
                        Após transferir pelo app do seu banco, preencha seus dados abaixo e clique em{" "}
                        <strong>&ldquo;Já fiz o Pix&rdquo;</strong> para registrarmos como pendente de confirmação.
                      </p>
                    </>
                  )}
                </div>
              )}

              {/* Dados do colaborador */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="contrib-name" className="block text-sm font-bold text-[#2D232E] mb-1">
                    Seu nome *
                  </label>
                  <input
                    id="contrib-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="Como quer ser lembrado(a)"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-white border-2 border-[#2D232E] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="contrib-email" className="block text-sm font-bold text-[#2D232E] mb-1">
                    E-mail (opcional)
                  </label>
                  <input
                    id="contrib-email"
                    type="email"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    placeholder="Não será exibido publicamente"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-white border-2 border-[#2D232E] text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contrib-msg" className="block text-sm font-bold text-[#2D232E] mb-1">
                  Recadinho de carinho (opcional)
                </label>
                <textarea
                  id="contrib-msg"
                  rows={2}
                  maxLength={400}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Deixe uma mensagem para o novo lar..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border-2 border-[#2D232E] text-sm resize-none"
                />
                {message.trim().length > 0 && (
                  <label className="mt-2 flex items-start gap-2 text-xs text-[#5F5362] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={publishMessage}
                      onChange={(e) => setPublishMessage(e.target.checked)}
                      className="mt-0.5 accent-[#B8446C]"
                    />
                    <span>
                      Autorizo exibir esta mensagem no mural público após aprovação da administradora.
                    </span>
                  </label>
                )}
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
                  className="btn-editorial bg-[#9ED2B2] px-6 py-2.5 text-sm text-[#2D232E]"
                >
                  <Heart className="w-4 h-4 fill-[#2D232E]" />
                  {submitting
                    ? "Registrando..."
                    : tab === "MANUAL_PIX"
                    ? "Já fiz o Pix"
                    : "Gerar cobrança Pix"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </Modal>
  );
}
