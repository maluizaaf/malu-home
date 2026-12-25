import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

const ROOMS = [
  {
    slug: "sala",
    name: "Sala",
    description: "O coração do apartamento: espaço para boas conversas, filmes no domingo e café passado na hora.",
    imageUrl: "/images/room-sala.jpg",
    accentColor: "#F7B7C8",
    iconKey: "sofa",
    goalCents: 630000,
    sortOrder: 1,
    items: [
      {
        name: "Sofá",
        description: "Sofá confortável de 3 lugares em tom aconchegante para receber quem a gente ama.",
        priceCents: 320000,
        sortOrder: 1,
      },
      {
        name: "Rack",
        description: "Rack de madeira clara com espaço para livros, vinis e plantinhas.",
        priceCents: 90000,
        sortOrder: 2,
      },
      {
        name: "Televisão",
        description: "Smart TV para maratonar séries e noites de cinema em casa.",
        priceCents: 220000,
        sortOrder: 3,
      },
    ],
  },
  {
    slug: "quarto",
    name: "Quarto",
    description: "Um refúgio calmo com luz quentinha, tecidos macios e descanso de verdade.",
    imageUrl: "/images/room-quarto.jpg",
    accentColor: "#CBB9F0",
    iconKey: "bed",
    goalCents: 660000,
    sortOrder: 2,
    items: [
      {
        name: "Cama",
        description: "Base box ou estrutura de madeira casal/queen para noites tranquilas.",
        priceCents: 160000,
        sortOrder: 1,
      },
      {
        name: "Colchão",
        description: "Colchão confortável e firme na medida certa para acordar bem.",
        priceCents: 210000,
        sortOrder: 2,
      },
      {
        name: "Guarda-roupa",
        description: "Guarda-roupa espaçoso com boa divisão interna e espelho.",
        priceCents: 220000,
        sortOrder: 3,
      },
      {
        name: "Criados-mudos",
        description: "Par de mesas de cabeceira para abajur, livro da vez e caneca.",
        priceCents: 70000,
        sortOrder: 4,
      },
    ],
  },
  {
    slug: "cozinha",
    name: "Cozinha",
    description: "Onde o cheiro de bolo assando e as receitas improvisadas vão ganhar vida.",
    imageUrl: "/images/room-cozinha.jpg",
    accentColor: "#9ED2B2",
    iconKey: "utensils",
    goalCents: 810000,
    sortOrder: 3,
    items: [
      {
        name: "Geladeira",
        description: "Geladeira frost free econômica e com bom espaço interno.",
        priceCents: 380000,
        sortOrder: 1,
      },
      {
        name: "Fogão",
        description: "Fogão 4 bocas com forno eficiente para aventuras culinárias.",
        priceCents: 150000,
        sortOrder: 2,
      },
      {
        name: "Armários",
        description: "Armários aéreos e balcão para manter louças e temperos organizados.",
        priceCents: 220000,
        sortOrder: 3,
      },
      {
        name: "Micro-ondas",
        description: "Praticidade garantida para os dias corridos da semana.",
        priceCents: 60000,
        sortOrder: 4,
      },
    ],
  },
  {
    slug: "area-de-servico",
    name: "Área de serviço",
    description: "Organização e praticidade para deixar a rotina leve do começo ao fim.",
    imageUrl: "/images/room-area-de-servico.jpg",
    accentColor: "#F9DC75",
    iconKey: "washing-machine",
    goalCents: 445000,
    sortOrder: 4,
    items: [
      {
        name: "Máquina lava e seca",
        description: "Essencial para apartamentos compactos e dias de chuva.",
        priceCents: 340000,
        sortOrder: 1,
      },
      {
        name: "Armário",
        description: "Armário multiuso para guardar produtos e deixar tudo no lugar.",
        priceCents: 65000,
        sortOrder: 2,
      },
      {
        name: "Utensílios",
        description: "Varal, cesto de roupas, ferro, baldes e acessórios do dia a dia.",
        priceCents: 40000,
        sortOrder: 3,
      },
    ],
  },
  {
    slug: "banheiro",
    name: "Banheiro",
    description: "Um cantinho de autocuidado com paleta suave, plantas e boa iluminação.",
    imageUrl: "/images/room-banheiro.jpg",
    accentColor: "#F4A273",
    iconKey: "bath",
    goalCents: 195000,
    sortOrder: 5,
    items: [
      {
        name: "Gabinete",
        description: "Gabinete suspenso compacto com espaço para toalhas e cosméticos.",
        priceCents: 110000,
        sortOrder: 1,
      },
      {
        name: "Espelho",
        description: "Espelho orgânico ou com moldura delicada para ampliar o ambiente.",
        priceCents: 50000,
        sortOrder: 2,
      },
      {
        name: "Acessórios",
        description: "Kit de bancada, porta-toalhas, lixeira e tapete antiderrapante.",
        priceCents: 35000,
        sortOrder: 3,
      },
    ],
  },
  {
    slug: "decoracao",
    name: "Decoração",
    description: "Os detalhes que contam histórias e transformam um imóvel em lar com alma.",
    imageUrl: "/images/room-decoracao.jpg",
    accentColor: "#F7B7C8",
    iconKey: "sparkles",
    goalCents: 265000,
    sortOrder: 6,
    items: [
      {
        name: "Cortinas",
        description: "Cortinas leves para filtrar o sol da manhã com delicadeza.",
        priceCents: 75000,
        sortOrder: 1,
      },
      {
        name: "Tapetes",
        description: "Tapetes texturizados que trazem conforto térmico e personalidade.",
        priceCents: 80000,
        sortOrder: 2,
      },
      {
        name: "Luminárias",
        description: "Abajures e luminárias de luz amarela para climas acolhedores.",
        priceCents: 60000,
        sortOrder: 3,
      },
      {
        name: "Objetos decorativos",
        description: "Quadros, vasos cerâmicos, almofadas, velas e achadinhos especiais.",
        priceCents: 50000,
        sortOrder: 4,
      },
    ],
  },
];

async function main() {
  console.log("Seeding Meu Cantinho, Meu Lar...");

  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      projectTitle: "Meu Cantinho, Meu Lar",
      heroMessage:
        "Todo lar começa com um sonho. O meu ainda está ganhando forma, mas já tem espaço reservado para cada detalhe. E você pode fazer parte dessa história!",
      pixKey: "",
      pixKeyType: "RANDOM",
      pixMerchantName: "MEU CANTINHO",
      pixMerchantCity: "SAO PAULO",
      thankYouMessage:
        "Obrigada por fazer parte desse sonho! Cada contribuição, doação ou recadinho ajuda a transformar esse espaço em lar.",
    },
  });

  const adminEmail = (process.env.ADMIN_SEED_EMAIL || "admin@meucantinho.local").toLowerCase().trim();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD?.trim();
  const adminName = process.env.ADMIN_SEED_NAME || "Administradora";

  if (!adminPassword) {
    throw new Error(
      "Defina ADMIN_SEED_PASSWORD no arquivo .env antes de executar o seed."
    );
  }

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash: hashPassword(adminPassword),
    },
  });

  for (const roomData of ROOMS) {
    const { items, ...roomFields } = roomData;
    const room = await prisma.room.upsert({
      where: { slug: roomFields.slug },
      update: {
        name: roomFields.name,
        description: roomFields.description,
        imageUrl: roomFields.imageUrl,
        accentColor: roomFields.accentColor,
        iconKey: roomFields.iconKey,
        sortOrder: roomFields.sortOrder,
      },
      create: roomFields,
    });

    const existingItems = await prisma.item.count({ where: { roomId: room.id } });
    if (existingItems === 0) {
      await prisma.item.createMany({
        data: items.map((item) => ({
          ...item,
          roomId: room.id,
          status: "AVAILABLE",
        })),
      });
    }
  }

  const messageCount = await prisma.guestMessage.count();
  if (messageCount === 0) {
    await prisma.guestMessage.createMany({
      data: [
        {
          authorName: "Tia Helena",
          content: "Que esse novo cantinho seja cheio de paz, café quentinho e muitas risadas ao lado de quem você ama!",
          accentColor: "#F9DC75",
          consentGiven: true,
          status: "APPROVED",
        },
        {
          authorName: "Bia & Rafa",
          content: "Já estamos contando os dias para estrear essa sala com pizza e jogos de tabuleiro. Todo sucesso do mundo!",
          accentColor: "#F7B7C8",
          consentGiven: true,
          status: "APPROVED",
        },
        {
          authorName: "Camila",
          content: "Ver cada detalhe do seu apartamento ganhando forma dá um quentinho no coração. Vai ficar lindo demais!",
          accentColor: "#9ED2B2",
          consentGiven: true,
          status: "APPROVED",
        },
      ],
    });
  }

  console.log(`Seed concluído! Admin inicial: ${adminEmail}`);
}

main()
  .catch((error) => {
    console.error("Erro ao executar seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
