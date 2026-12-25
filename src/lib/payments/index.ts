import { MercadoPagoPixProvider } from "./mercadopago";
import type { PaymentProvider } from "./provider";

export function getPaymentProvider(): PaymentProvider {
  // Ponto único de extensão caso você queira adicionar Asaas, AbacatePay, Efí, etc.
  return new MercadoPagoPixProvider();
}

export function getPaymentIntegrationStatus() {
  const provider = getPaymentProvider();
  return {
    providerName: provider.name,
    configured: provider.isConfigured(),
  };
}
