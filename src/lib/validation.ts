import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido.").max(180),
  password: z.string().min(6, "Informe a senha.").max(128),
});

export const roomSchema = z.object({
  name: z.string().trim().min(2, "Nome muito curto.").max(60),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(70)
    .regex(/^[a-z0-9-]+$/, "Use apenas letras minúsculas, números e hífens.")
    .optional(),
  description: z.string().trim().min(5, "Adicione uma breve descrição.").max(300),
  imageUrl: z.string().trim().min(1, "Informe a imagem do cômodo.").max(400),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida.").default("#F7B7C8"),
  iconKey: z.string().trim().min(1).max(40).default("home"),
  goalCents: z.number().int().min(0).max(500_000_00),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const itemSchema = z.object({
  roomId: z.string().trim().min(1, "Selecione um cômodo."),
  name: z.string().trim().min(2, "Nome do item muito curto.").max(80),
  description: z.string().trim().max(300).optional().nullable(),
  priceCents: z.number().int().min(0).max(200_000_00),
  imageUrl: z.string().trim().max(400).optional().nullable(),
  status: z.enum(["AVAILABLE", "RESERVED", "RECEIVED"]).default("AVAILABLE"),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const itemUpdateSchema = itemSchema.partial();

export const contributionCreateSchema = z.object({
  roomId: z.string().trim().min(1).optional().nullable(),
  itemId: z.string().trim().min(1).optional().nullable(),
  donorName: z.string().trim().min(2, "Conte seu nome para agradecermos.").max(80),
  donorEmail: z.string().trim().email("E-mail inválido.").max(160).optional().or(z.literal("")),
  message: z.string().trim().max(400, "Mensagem muito longa (máx. 400 caracteres).").optional().or(z.literal("")),
  publishMessage: z.boolean().default(false),
  amountCents: z
    .number()
    .int()
    .min(500, "O valor mínimo sugerido é R$ 5,00.")
    .max(100_000_00, "Valor acima do limite permitido."),
  method: z.enum(["MANUAL_PIX", "INTEGRATED_PIX"]).default("MANUAL_PIX"),
  website: z.string().max(0).optional(), // honeypot anti-spam
});

export const contributionAdminUpdateSchema = z.object({
  status: z.enum(["PENDING_CONFIRMATION", "PENDING_PAYMENT", "CONFIRMED", "REJECTED", "CANCELLED"]),
  adminNote: z.string().trim().max(400).optional().nullable(),
});

export const donationAdminUpdateSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "RECEIVED"]),
  adminNote: z.string().trim().max(400).optional().nullable(),
});

export const guestMessageCreateSchema = z.object({
  authorName: z.string().trim().max(60).optional().or(z.literal("")),
  content: z
    .string()
    .trim()
    .min(5, "Escreva uma mensagem com pelo menos 5 caracteres.")
    .max(400, "Mensagem muito longa (máx. 400 caracteres)."),
  consentGiven: z.literal(true, {
    errorMap: () => ({ message: "Precisamos do seu consentimento para publicar a mensagem após aprovação." }),
  }),
  website: z.string().max(0).optional(), // honeypot anti-spam
});

export const guestMessageAdminUpdateSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "HIDDEN"]),
});

export const siteSettingsUpdateSchema = z.object({
  projectTitle: z.string().trim().min(2).max(80).optional(),
  heroMessage: z.string().trim().min(10).max(500).optional(),
  pixKey: z.string().trim().max(180).optional(),
  pixKeyType: z.enum(["CPF", "CNPJ", "EMAIL", "PHONE", "RANDOM"]).optional(),
  pixMerchantName: z.string().trim().max(60).optional(),
  pixMerchantCity: z.string().trim().max(40).optional(),
  pixCustomPayload: z.string().trim().max(1000).optional(),
  pixCustomQrUrl: z.string().trim().max(500).optional(),
  thankYouMessage: z.string().trim().max(400).optional(),
});
