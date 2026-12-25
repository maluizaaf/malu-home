<div align="center">

  <img src="public/images/hero-house.jpg" alt="Meu Cantinho, Meu Lar — ilustração do apartamento dos sonhos" width="760" />

  <h1>🏡 Meu Cantinho, Meu Lar</h1>

  <p>
    <em>"Todo lar começa com um sonho. O meu ainda está ganhando forma, mas já tem espaço reservado para cada detalhe. E você pode fazer parte dessa história!"</em>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-15-2D232E?style=for-the-badge&logo=nextdotjs&logoColor=FFFBF5" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/TypeScript-5-CBB9F0?style=for-the-badge&logo=typescript&logoColor=2D232E" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-F7B7C8?style=for-the-badge&logo=tailwindcss&logoColor=2D232E" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Prisma-SQLite-9ED2B2?style=for-the-badge&logo=prisma&logoColor=2D232E" alt="Prisma ORM" />
    <img src="https://img.shields.io/badge/Pix-Manual_%2B_Integrado-F9DC75?style=for-the-badge&logoColor=2D232E" alt="Pix" />
  </p>

  <p>
    <a href="#-sobre-o-projeto">Sobre</a> •
    <a href="#-cômodos">Cômodos</a> •
    <a href="#-funcionalidades">Funcionalidades</a> •
    <a href="#-como-rodar-localmente">Como rodar</a> •
    <a href="#-arquitetura">Arquitetura</a> •
    <a href="#-segurança-e-privacidade">Segurança</a> •
    <a href="#-pix-integrado">Pix integrado</a>
  </p>

</div>

---

## ✨ Sobre o projeto

O **Meu Cantinho, Meu Lar** é uma plataforma web colaborativa, responsiva e acolhedora criada para um **chá de casa nova**.

Em vez de uma loja virtual convencional, o site convida amigos e familiares a fazer parte da construção de um futuro lar — contribuindo financeiramente via **Pix**, oferecendo **itens usados em bom estado** ou deixando **mensagens de carinho** em um mural moderado.

> **Identidade visual:** inspirada em referências *Pinterest*, decoração maximalista editorial e ilustrações em gouache/risografia — com paleta em rosa pastel, amarelo manteiga, verde sálvia, lilás, laranja terracota e papel creme (`#FFFBF5`).

---

## 🛋️ Cômodos

Cada cômodo possui sua própria ilustração editorial, meta financeira, barra de progresso e lista independente de itens:

| <img src="public/images/room-sala.jpg" width="220" alt="Sala" /> | <img src="public/images/room-quarto.jpg" width="220" alt="Quarto" /> | <img src="public/images/room-cozinha.jpg" width="220" alt="Cozinha" /> |
| :---: | :---: | :---: |
| **Sala**<br/>Sofá • Rack • Televisão | **Quarto**<br/>Cama • Colchão • Guarda-roupa • Criados-mudos | **Cozinha**<br/>Geladeira • Fogão • Armários • Micro-ondas |

| <img src="public/images/room-area-de-servico.jpg" width="220" alt="Área de serviço" /> | <img src="public/images/room-banheiro.jpg" width="220" alt="Banheiro" /> | <img src="public/images/room-decoracao.jpg" width="220" alt="Decoração" /> |
| :---: | :---: | :---: |
| **Área de serviço**<br/>Lava e seca • Armário • Utensílios | **Banheiro**<br/>Gabinete • Espelho • Acessórios | **Decoração**<br/>Cortinas • Tapetes • Luminárias • Objetos |

---

## 💛 Funcionalidades

### Para visitantes
- **Página inicial editorial** com progresso geral do apartamento, atalho para cada cômodo e guia de participação.
- **Pix manual** com exibição da chave cadastrada no painel, geração automática de **QR Code** e código **Pix Copia e Cola** (padrão EMVCo/BCB), botão copiar e registro pendente de confirmação.
- **Estrutura pronta para Pix integrado** (sem simular pagamentos falsos enquanto as credenciais não estiverem ativas).
- **Doação de itens físicos** com descrição do estado de conservação, contato protegido e upload opcional de foto.
- **Mural de mensagens** em formato de *post-its*, com consentimento obrigatório e exibição somente após aprovação.

### Para a administradora (`/admin`)
- **Painel protegido por login** com visão geral de indicadores: total arrecadado, contribuições, pagamentos pendentes, doações oferecidas, doações recebidas e progresso por cômodo.
- **Aprovação financeira:** confirmar, recusar ou excluir contribuições manuais e acompanhar pagamentos integrados.
- **Gestão de doações físicas:** ver contato e foto privada do doador, aprovar (reserva o item automaticamente contra duplicidade), recusar ou marcar como recebido.
- **CRUD completo** de cômodos, itens, preços, metas financeiras e status (`Disponível`, `Reservado`, `Recebido`).
- **Moderação do mural** e **configurações do site** (título, mensagem inicial, chave Pix, recebedor e QR Code).

---

## 🚀 Como rodar localmente

### Pré-requisitos
- **Node.js** 18+ (testado com Node 24)
- **npm**

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/maluizaaf/malu-home.git
cd malu-home

# 2. Instale as dependências
npm install

# 3. Crie o arquivo de ambiente a partir do exemplo
cp .env.example .env

# 4. Crie as tabelas do SQLite e popule os dados iniciais
npm run db:push
npm run db:seed

# 5. Inicie o servidor de desenvolvimento
npm run dev
```

Abra **http://localhost:3000** no navegador.

### Acesso ao painel administrativo

O acesso ao painel (`/admin`) é criado a partir das variáveis de ambiente definidas **apenas no seu arquivo `.env` local** (que nunca é enviado para o GitHub):

- `ADMIN_SEED_EMAIL` — e-mail da administradora
- `ADMIN_SEED_PASSWORD` — senha forte definida localmente

> 🔒 **Segurança:** nunca coloque senhas reais no código, no `README.md` ou em commits públicos. Troque também o valor de `AUTH_SECRET` em produção.

---

## 🗂️ Arquitetura

```text
prisma/
  schema.prisma              # Modelos do banco (Room, Item, Contribution, DonationOffer, GuestMessage, SiteSettings, AdminUser, AdminSession)
  seed.ts                    # Seed inicial: 6 cômodos, 21 itens, 3 recadinhos e admin
public/images/               # Ilustrações editoriais da casa e dos cômodos
src/
  app/
    page.tsx                 # Landing page
    comodos/                 # Listagem geral e página de cada cômodo ([slug])
    admin/                   # Login e painel administrativo protegido
    api/                     # API Routes (auth, rooms, items, contributions, donations, messages, settings, pix-qr, payments, webhooks, uploads)
  components/
    home/                    # Mural e botão de contribuição livre
    layout/                  # Cabeçalho e rodapé responsivos
    rooms/                   # Cards, modais de Pix e doação física
    admin/                   # Abas do painel administrativo
    ui/                      # Ícones dos cômodos, barra de progresso, badges e modal
  lib/
    auth.ts · password.ts    # Hash scrypt e sessões HttpOnly no banco
    pix.ts                   # Geração de BR Code (Pix Copia e Cola) + QR Code PNG
    payments/                # Adapter Mercado Pago + validação HMAC de webhook
    uploads.ts               # Upload privado validado por magic bytes
    queries.ts · format.ts   # Consultas agregadas e formatação BRL
    validation.ts            # Schemas Zod
    rate-limit.ts            # Proteção contra envio abusivo
```

---

## 🔒 Segurança e privacidade

- **Nenhum endereço residencial** ou dado pessoal da administradora é exibido publicamente.
- **Fotos e contatos de doadores** ficam armazenados fora de `public/` (`data/uploads/`) e só são servidos via `/api/uploads/[filename]` para sessões administrativas autenticadas.
- **Nada é confirmado automaticamente:** Pix manual e doações físicas nascem como `PENDING` e só atualizam metas ou reservam itens após aprovação no painel.
- **Mural moderado:** exige consentimento explícito para publicação pública.
- **Proteção contra abuso:** validação Zod no servidor, *rate limiting* e campo *honeypot* nos formulários públicos.
- **Sessões seguras:** token aleatório armazenado com hash SHA-256 no banco e cookie `HttpOnly` + `SameSite=Lax`.
- **Headers de segurança** configurados em `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` e `Permissions-Policy`).

---

## 💳 Pix integrado

A aplicação já traz a arquitetura pronta para o **Mercado Pago** (e isolada em `src/lib/payments/provider.ts` para facilitar trocar por Asaas, Efí ou AbacatePay):

1. Preencha no `.env`:
   ```env
   MERCADOPAGO_ACCESS_TOKEN="seu-token-aqui"
   PAYMENT_WEBHOOK_SECRET="seu-segredo-de-webhook"
   NEXT_PUBLIC_APP_URL="https://seu-dominio.com"
   ```
2. Configure a URL de webhook no painel do provedor para:
   ```text
   https://seu-dominio.com/api/webhooks/payments
   ```
3. Enquanto as variáveis estiverem vazias, o site informa claramente que o pagamento automático ainda não foi habilitado e direciona o visitante para o **Pix manual** — sem simular transações reais.

---

## 🐘 Migrando para PostgreSQL

Quando quiser publicar na nuvem (Neon, Supabase ou Railway):

1. Em `prisma/schema.prisma`, altere `provider = "sqlite"` para `provider = "postgresql"`.
2. Atualize `DATABASE_URL` no `.env` com a URL do seu banco PostgreSQL.
3. Rode `npx prisma db push && npm run db:seed`.

---

## 📜 Scripts disponíveis

| Comando | O que faz |
| :--- | :--- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera o Prisma Client e faz o build de produção |
| `npm run start` | Executa o build de produção |
| `npm run lint` | Executa o ESLint |
| `npm run typecheck` | Verifica a tipagem TypeScript |
| `npm run db:push` | Sincroniza o schema Prisma com o banco |
| `npm run db:seed` | Popula os dados iniciais |
| `npm run db:studio` | Abre o Prisma Studio para inspecionar o banco |

---

<div align="center">
  <p>Feito com carinho para transformar paredes em lar. 🩷💛💚💜🧡</p>
</div>
