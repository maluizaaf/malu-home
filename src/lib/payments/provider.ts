export interface CreatePixChargeInput {
  contributionId: string;
  amountCents: number;
  description: string;
  payerName: string;
  payerEmail?: string;
}

export interface CreatePixChargeResult {
  providerName: string;
  providerPaymentId: string;
  pixPayload: string;
  pixQrCodeBase64: string | null;
  expiresAt: Date;
}

export interface WebhookVerificationResult {
  valid: boolean;
  providerPaymentId?: string;
  status?: "CONFIRMED" | "PENDING_PAYMENT" | "REJECTED" | "CANCELLED";
  reason?: string;
}

export interface PaymentProvider {
  readonly name: string;
  isConfigured(): boolean;
  createPixCharge(input: CreatePixChargeInput): Promise<CreatePixChargeResult>;
  verifyWebhook(rawBody: string, headers: Headers): Promise<WebhookVerificationResult>;
}
