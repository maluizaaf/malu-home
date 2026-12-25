# Arquitetura — Meu Cantinho, Meu Lar

## Objetivo
Construir uma plataforma web colaborativa de chá de casa nova com Pix manual, preparação real para pagamento integrado (webhook + adapter), doação física de itens, mural de mensagens moderado e painel administrativo protegido.

## Stack escolhida (e por quê)
- **Next.js 15 (App Router) + TypeScript**: Frontend, API Routes e Server Components em um único projeto organizado, ótimo SEO, ótima performance e tipagem ponta a ponta.
- **Tailwind CSS**: Estilização rápida, responsiva e consistente com tokens de cores da identidade editorial.
- **SQLite + Prisma ORM**: Banco relacional persistente que roda localmente sem exigir servidores extras. Quando quiser publicar na nuvem (Neon, Supabase, Railway), basta trocar `provider = "sqlite"` por `"postgresql"` e ajustar `DATABASE_URL`.
- **Autenticação própria com sessão no banco (`AdminSession`)**: Senhas com hash `scrypt` + salt aleatório e cookie `HttpOnly` + `SameSite=Lax`. Simples de estudar, segura e revogável.
- **Zod**: Validação estrita de formulários e payloads de API no servidor e cliente.
- **QRCode (`qrcode`)**: Geração dinâmica do QR Code Pix no servidor quando configurado.
- **Rate limiting em memória** (com interface fácil de trocar por Redis/Upstash): Proteção contra envio abusivo de formulários públicos e tentativas de login.

## Estrutura de pastas
```
prisma/
  schema.prisma          # Modelos: Room, Item, Contribution, DonationOffer, GuestMessage, SiteSettings, AdminUser, AdminSession
  seed.ts                # Dados iniciais: 6 cômodos, 21 itens, configurações e admin inicial
src/
  app/
    page.tsx             # Landing page editorial
    comodos/
      page.tsx           # Visão geral de todos os cômodos
      [slug]/page.tsx    # Página do cômodo com meta, progresso e itens
    admin/
      login/page.tsx     # Login administrativo
      page.tsx           # Dashboard com indicadores e gestão
    api/
      rooms/             # CRUD cômodos (GET público, POST/PATCH/DELETE admin)
      items/             # CRUD itens (GET público, POST/PATCH/DELETE admin)
      contributions/     # Criar contribuição manual (público) e listar/confirmar (admin)
      donations/         # Criar doação física com upload opcional (público) e moderar (admin)
      messages/          # Criar mensagem com consentimento (público) e moderar (admin)
      settings/          # Dados públicos Pix / projeto (GET público sem segredos, PATCH admin)
      payments/create/   # Endpoint preparado para pagamento Pix integrado (sem simular pagamento real)
      webhooks/payments/ # Webhook com validação HMAC e idempotência
      uploads/[name]/    # Entrega autenticada de fotos de doações físicas (privacidade)
      auth/login|logout|me/
  components/
    layout/              # Header, Footer, BrandMark
    ui/                  # ProgressBar, Badge, Sticker, RoomIcon, Modal
    home/                # Hero, RoomsOverview, HowItWorks, GuestbookSection
    rooms/               # RoomCard, ItemCard, ContributeModal, DonateModal
    admin/               # AdminShell, OverviewTab, RoomsTab, ItemsTab, ContributionsTab, DonationsTab, MessagesTab, SettingsTab
  lib/
    db.ts                # Instância singleton do Prisma Client
    auth.ts              # Hash scrypt, sessões HttpOnly e guardas de rota
    validation.ts        # Schemas Zod reutilizáveis
    pix.ts               # Geração de BR Code (Pix Copia e Cola EMV) + QR Code SVG/DataURL
    payments/            # Interface PaymentProvider + MercadoPagoAdapter estruturado
    rate-limit.ts        # Proteção contra abuso em endpoints públicos
    format.ts            # Formatação BRL, percentuais e status
    uploads.ts           # Validação e salvamento seguro de imagens de doação
    queries.ts           # Consultas agregadas reutilizáveis (progresso da casa, cômodos, métricas)
```

## Etapas e Verificação
- [x] Definir arquitetura e gerar ilustrações editoriais
- [x] Inicializar projeto Next.js e instalar dependências
- [x] Criar schema Prisma, seed inicial e utilitários base
- [x] Construir landing page e páginas dos cômodos
- [x] Implementar APIs de contribuição, doação, mural e webhooks
- [x] Construir painel administrativo completo
- [x] Verificar TypeScript, lint, build e endpoints HTTP (sem testes em navegador)
