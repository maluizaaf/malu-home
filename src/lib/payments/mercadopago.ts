import { createHmac, timingSafeEqual } from "node:crypto";
import type {
  CreatePixChargeInput,
  CreatePixChargeResult,
  PaymentProvider,
  WebhookVerificationResult,
} from "./provider";

function mapMercadoPagoStatus(
  mpStatus: string
): "CONFIRMED" | "PENDING_PAYMENT" | "REJECTED" | "CANCELLED" {
  switch (mpStatus) {
    case "approved":
      return "CONFIRMED";
    case "rejected":
      return "REJECTED";
    case "cancelled":
    case "refunded":
    case "charged_back":
      return "CANCELLED";
    default:
      return "PENDING_PAYMENT";
  }
}

/**
 * Adapter preparado para o Pix integrado via API oficial do Mercado Pago.
 * Enquanto MERCADOPAGO_ACCESS_TOKEN não estiver configurado no ambiente,
 * `isConfigured()` retorna false e nenhuma cobrança simulada é criada.
 */
export class MercadoPagoPixProvider implements PaymentProvider {
  readonly name = "mercadopago";

  isConfigured(): boolean {
    return Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN?.trim());
  }

  async createPixCharge(input: CreatePixChargeInput): Promise<CreatePixChargeResult> {
    const token = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
    if (!token) {
      throw new Error("Provedor Mercado Pago não configurado.");
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
    const body: Record<string, unknown> = {
      transaction_amount: Number((input.amountCents / 100).toFixed(2)),
      description: input.description,
      payment_method_id: "pix",
      external_reference: input.contributionId,
      payer: {
        email: input.payerEmail || "convidado@meucantinho.local",
        first_name: input.payerName.slice(0, 50),
      },
    };

    if (appUrl && appUrl.startsWith("https://")) {
      body.notification_url = `${appUrl}/api/webhooks/payments`;
    }

    const response = await fetch("https://api.mercadopago.com/v1/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "X-Idempotency-Key": input.contributionId,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`Falha ao gerar cobrança Pix no provedor (${response.status}).`);
    }

    const data = await response.json();
    const txData = data?.point_of_interaction?.transaction_data;
    const pixPayload = txData?.qr_code || "";
    const pixQrCodeBase64 = txData?.qr_code_base64 || null;
    const expiresAt = data?.date_of_expiration
      ? new Date(data.date_of_expiration)
      : new Date(Date.now() + 1000 * 60 * 30);

    return {
      providerName: this.name,
      providerPaymentId: String(data.id),
      pixPayload,
      pixQrCodeBase64,
      expiresAt,
    };
  }

  async verifyWebhook(rawBody: string, headers: Headers): Promise<WebhookVerificationResult> {
    const secret = process.env.PAYMENT_WEBHOOK_SECRET?.trim();
    const token = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();

    if (!secret || !token) {
      return { valid: false, reason: "Credenciais de webhook não configuradas." };
    }

    const signatureHeader = headers.get("x-signature") || "";
    const requestId = headers.get("x-request-id") || "";

    let parsed: { data?: { id?: string | number }; type?: string };
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return { valid: false, reason: "Payload JSON inválido." };
    }

    const dataId = parsed?.data?.id ? String(parsed.data.id) : "";
    if (!dataId) {
      return { valid: false, reason: "Identificador do pagamento ausente." };
    }

    // Parse formato oficial Mercado Pago: "ts=...,v1=..."
    const parts = Object.fromEntries(
      signatureHeader.split(",").map((pair) => {
        const [k, v] = pair.split("=");
        return [k?.trim(), v?.trim()];
      })
    );

    if (!parts.ts || !parts.v1) {
      return { valid: false, reason: "Assinatura do webhook ausente ou malformada." };
    }

    const manifest = `id:${dataId};request-id:${requestId};ts:${parts.ts};`;
    const expectedHex = createHmac("sha256", secret).update(manifest).digest("hex");
    const expectedBuf = Buffer.from(expectedHex, "hex");
    const receivedBuf = Buffer.from(parts.v1, "hex");

    if (expectedBuf.length !== receivedBuf.length || !timingSafeEqual(expectedBuf, receivedBuf)) {
      return { valid: false, reason: "Assinatura HMAC inválida." };
    }

    // Consulta o status real diretamente na API do provedor (nunca confiar apenas no webhook)
    const statusRes = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(dataId)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!statusRes.ok) {
      return { valid: false, reason: "Não foi possível confirmar o status junto ao provedor." };
    }

    const payment = await statusRes.json();
    return {
      valid: true,
      providerPaymentId: dataId,
      status: mapMercadoPagoStatus(String(payment?.status || "")),
    };
  }
}
