"use client";

import { useState } from "react";
import { CheckCircle2, Save, ShieldAlert } from "lucide-react";
import type { PublicSiteSettings } from "@/lib/queries";

interface SettingsTabProps {
  initialSettings: PublicSiteSettings;
  onSaved: (next: PublicSiteSettings) => void;
}

export function SettingsTab({ initialSettings, onSaved }: SettingsTabProps) {
  const [projectTitle, setProjectTitle] = useState(initialSettings.projectTitle);
  const [heroMessage, setHeroMessage] = useState(initialSettings.heroMessage);
  const [pixKeyType, setPixKeyType] = useState(initialSettings.pixKeyType || "RANDOM");
  const [pixKey, setPixKey] = useState(initialSettings.pixKey);
  const [pixMerchantName, setPixMerchantName] = useState(initialSettings.pixMerchantName);
  const [pixMerchantCity, setPixMerchantCity] = useState(initialSettings.pixMerchantCity);
  const [pixCustomQrUrl, setPixCustomQrUrl] = useState(initialSettings.pixCustomQrUrl);
  const [thankYouMessage, setThankYouMessage] = useState(initialSettings.thankYouMessage);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectTitle,
          heroMessage,
          pixKeyType,
          pixKey,
          pixMerchantName,
          pixMerchantCity,
          pixCustomQrUrl,
          thankYouMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erro ao salvar configurações.");
        return;
      }
      onSaved(data.settings);
      setFeedback("Configurações salvas! O site público já foi atualizado.");
    } catch {
      setError("Erro de conexão.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="editorial-card bg-white p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#2D232E]">
            Chave Pix e identidade do site
          </h2>
          <p className="text-xs text-[#5F5362]">
            Quando a chave Pix estiver preenchida, o site gera automaticamente o QR Code e o código
            Copia e Cola para os visitantes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cfg-title" className="block text-sm font-bold text-[#2D232E] mb-1">
              Título do projeto
            </label>
            <input
              id="cfg-title"
              type="text"
              required
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] text-sm"
            />
          </div>
          <div>
            <label htmlFor="cfg-key-type" className="block text-sm font-bold text-[#2D232E] mb-1">
              Tipo de chave Pix
            </label>
            <select
              id="cfg-key-type"
              value={pixKeyType}
              onChange={(e) => setPixKeyType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] text-sm"
            >
              <option value="RANDOM">Chave aleatória (recomendado por privacidade)</option>
              <option value="EMAIL">E-mail</option>
              <option value="PHONE">Telefone</option>
              <option value="CPF">CPF</option>
              <option value="CNPJ">CNPJ</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <label htmlFor="cfg-pix-key" className="block text-sm font-bold text-[#2D232E] mb-1">
              Chave Pix
            </label>
            <input
              id="cfg-pix-key"
              type="text"
              value={pixKey}
              onChange={(e) => setPixKey(e.target.value)}
              placeholder="Cole aqui sua chave Pix"
              className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] text-sm"
            />
          </div>
          <div>
            <label htmlFor="cfg-merchant" className="block text-sm font-bold text-[#2D232E] mb-1">
              Nome do recebedor (QR Code)
            </label>
            <input
              id="cfg-merchant"
              type="text"
              maxLength={25}
              value={pixMerchantName}
              onChange={(e) => setPixMerchantName(e.target.value)}
              placeholder="Ex: MARIA SILVA"
              className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] text-sm"
            />
          </div>
          <div>
            <label htmlFor="cfg-city" className="block text-sm font-bold text-[#2D232E] mb-1">
              Cidade (QR Code)
            </label>
            <input
              id="cfg-city"
              type="text"
              maxLength={15}
              value={pixMerchantCity}
              onChange={(e) => setPixMerchantCity(e.target.value)}
              placeholder="Ex: SAO PAULO"
              className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cfg-qr-url" className="block text-sm font-bold text-[#2D232E] mb-1">
            URL de imagem de QR Code própria (opcional)
          </label>
          <input
            id="cfg-qr-url"
            type="text"
            value={pixCustomQrUrl}
            onChange={(e) => setPixCustomQrUrl(e.target.value)}
            placeholder="Deixe em branco para gerar automaticamente a partir da chave Pix"
            className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] text-sm"
          />
        </div>

        <div>
          <label htmlFor="cfg-hero" className="block text-sm font-bold text-[#2D232E] mb-1">
            Mensagem de apresentação (página inicial)
          </label>
          <textarea
            id="cfg-hero"
            rows={3}
            value={heroMessage}
            onChange={(e) => setHeroMessage(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] text-sm resize-none"
          />
        </div>

        <div>
          <label htmlFor="cfg-thanks" className="block text-sm font-bold text-[#2D232E] mb-1">
            Mensagem de agradecimento
          </label>
          <textarea
            id="cfg-thanks"
            rows={2}
            value={thankYouMessage}
            onChange={(e) => setThankYouMessage(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] text-sm resize-none"
          />
        </div>

        {error && (
          <p className="text-xs font-bold text-[#8B2635] bg-[#FADBE0] rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}
        {feedback && (
          <p className="text-xs font-bold text-[#1E5238] bg-[#E3F5EA] rounded-xl px-4 py-2.5">
            {feedback}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="btn-editorial bg-[#9ED2B2] px-6 py-3 text-sm text-[#2D232E]"
        >
          <Save className="w-4 h-4" />
          {saving ? "Salvando..." : "Salvar configurações"}
        </button>
      </form>

      {/* Status da Modalidade B (pagamento integrado) */}
      <div className="editorial-card bg-[#EFE9FC] p-6 space-y-2">
        <div className="flex items-center gap-2 font-display text-xl font-bold text-[#2D232E]">
          {initialSettings.integratedPixAvailable ? (
            <CheckCircle2 className="w-5 h-5 text-[#246A47]" />
          ) : (
            <ShieldAlert className="w-5 h-5 text-[#5B3D99]" />
          )}
          Pagamento integrado ({initialSettings.integratedPixProvider})
        </div>
        <p className="text-sm text-[#2D232E]/85 leading-relaxed">
          {initialSettings.integratedPixAvailable ? (
            <>
              As credenciais foram detectadas via variáveis de ambiente. O endpoint{" "}
              <code>/api/payments/create</code> e o webhook autenticado{" "}
              <code>/api/webhooks/payments</code> estão ativos.
            </>
          ) : (
            <>
              A integração ainda está desativada (nenhuma credencial configurada em{" "}
              <code>MERCADOPAGO_ACCESS_TOKEN</code> e <code>PAYMENT_WEBHOOK_SECRET</code>). Nenhum
              pagamento falso é simulado — o site opera de forma segura com Pix manual até você
              ativar as chaves no arquivo <code>.env</code>.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
