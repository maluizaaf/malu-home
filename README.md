<div align="center">

  <img src="public/images/hero-house.jpg" alt="malu home" width="680" />

  <h1>malu home</h1>

  <p>Lista colaborativa de chá de casa nova — feita para transformar um sonho em lar.</p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-15-2D232E?style=flat-square&logo=nextdotjs&logoColor=FFFBF5" alt="Next.js" />
    <img src="https://img.shields.io/badge/TypeScript-CBB9F0?style=flat-square&logo=typescript&logoColor=2D232E" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-F7B7C8?style=flat-square&logo=tailwindcss&logoColor=2D232E" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Prisma-9ED2B2?style=flat-square&logo=prisma&logoColor=2D232E" alt="Prisma" />
    <img src="https://img.shields.io/badge/Pix-F9DC75?style=flat-square&logoColor=2D232E" alt="Pix" />
  </p>

</div>

---

## O projeto

Um espaço acolhedor e responsivo onde amigos e familiares podem participar do futuro apartamento de três formas:

- **Contribuição via Pix** (manual com QR Code + estrutura pronta para integração automática)
- **Doação de itens físicos** em bom estado (com aprovação para evitar duplicidade)
- **Mural de mensagens** moderado

| <img src="public/images/room-sala.jpg" width="140" alt="Sala" /> | <img src="public/images/room-quarto.jpg" width="140" alt="Quarto" /> | <img src="public/images/room-cozinha.jpg" width="140" alt="Cozinha" /> | <img src="public/images/room-area-de-servico.jpg" width="140" alt="Área de serviço" /> | <img src="public/images/room-banheiro.jpg" width="140" alt="Banheiro" /> | <img src="public/images/room-decoracao.jpg" width="140" alt="Decoração" /> |
| :---: | :---: | :---: | :---: | :---: | :---: |
| Sala | Quarto | Cozinha | Serviço | Banheiro | Decoração |

## Como rodar

```bash
npm install
cp .env.example .env
npm run db:push && npm run db:seed
npm run dev
```

Defina `DATABASE_URL` (PostgreSQL/Supabase), `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD` e `AUTH_SECRET` no seu `.env` local (nunca versionado) antes de rodar o seed. O painel administrativo fica em `/admin`.

---

<div align="center">
  <sub>Feito com carinho • <code>malu home</code></sub>
</div>
