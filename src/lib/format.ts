export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format((cents || 0) / 100);
}

export function parseCurrencyToCents(raw: string | number): number {
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? Math.round(raw * 100) : 0;
  }
  const cleaned = raw.trim().replace(/[R$\s.]/g, "").replace(",", ".");
  const value = Number.parseFloat(cleaned);
  return Number.isFinite(value) && value >= 0 ? Math.round(value * 100) : 0;
}

export function calcPercentage(currentCents: number, goalCents: number): number {
  if (goalCents <= 0) return currentCents > 0 ? 100 : 0;
  return Math.min(100, Math.round((currentCents / goalCents) * 100));
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const ITEM_STATUS_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  AVAILABLE: { label: "Disponível", color: "#1E5238", bg: "#DFF3E6" },
  RESERVED: { label: "Reservado", color: "#7C4200", bg: "#FDEAC7" },
  RECEIVED: { label: "Recebido", color: "#4D2C7A", bg: "#EAE1FB" },
};

export const CONTRIBUTION_STATUS_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  PENDING_CONFIRMATION: { label: "Aguardando confirmação", color: "#7C4200", bg: "#FDEAC7" },
  PENDING_PAYMENT: { label: "Aguardando pagamento", color: "#1E4B6E", bg: "#DCECF8" },
  CONFIRMED: { label: "Confirmado", color: "#1E5238", bg: "#DFF3E6" },
  REJECTED: { label: "Recusado", color: "#8B2635", bg: "#FADBE0" },
  CANCELLED: { label: "Cancelado", color: "#4B4450", bg: "#ECE8EE" },
};

export const DONATION_STATUS_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  PENDING: { label: "Em análise", color: "#7C4200", bg: "#FDEAC7" },
  APPROVED: { label: "Aprovada (reservada)", color: "#1E4B6E", bg: "#DCECF8" },
  RECEIVED: { label: "Recebida", color: "#1E5238", bg: "#DFF3E6" },
  REJECTED: { label: "Recusada", color: "#8B2635", bg: "#FADBE0" },
};

export const MESSAGE_STATUS_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  PENDING: { label: "Pendente", color: "#7C4200", bg: "#FDEAC7" },
  APPROVED: { label: "Publicada", color: "#1E5238", bg: "#DFF3E6" },
  HIDDEN: { label: "Oculta", color: "#4B4450", bg: "#ECE8EE" },
};

export const NOTE_COLORS = ["#F9DC75", "#F7B7C8", "#9ED2B2", "#CBB9F0", "#F4A273"];

export function formatShortDate(date: Date | string): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}
