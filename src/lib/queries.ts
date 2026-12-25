import { prisma } from "./db";
import { calcPercentage } from "./format";
import { getPaymentIntegrationStatus } from "./payments";

export interface PublicSiteSettings {
  projectTitle: string;
  heroMessage: string;
  thankYouMessage: string;
  pixConfigured: boolean;
  pixKey: string;
  pixKeyType: string;
  pixMerchantName: string;
  pixMerchantCity: string;
  pixCustomPayload: string;
  pixCustomQrUrl: string;
  integratedPixAvailable: boolean;
  integratedPixProvider: string;
}

export interface RoomWithStats {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  accentColor: string;
  iconKey: string;
  goalCents: number;
  raisedCents: number;
  pendingCents: number;
  progressPercent: number;
  sortOrder: number;
  isActive: boolean;
  totalItems: number;
  availableItems: number;
  reservedItems: number;
  receivedItems: number;
  items: {
    id: string;
    roomId: string;
    name: string;
    description: string | null;
    priceCents: number;
    imageUrl: string | null;
    status: string;
    sortOrder: number;
    raisedCents: number;
    progressPercent: number;
    pendingDonationsCount: number;
  }[];
}

export async function getPublicSettings(): Promise<PublicSiteSettings> {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  const integration = getPaymentIntegrationStatus();

  const pixKey = settings?.pixKey?.trim() || "";
  const pixCustomPayload = settings?.pixCustomPayload?.trim() || "";
  const pixCustomQrUrl = settings?.pixCustomQrUrl?.trim() || "";

  return {
    projectTitle: settings?.projectTitle || "Meu Cantinho, Meu Lar",
    heroMessage:
      settings?.heroMessage ||
      "Todo lar começa com um sonho. O meu ainda está ganhando forma, mas já tem espaço reservado para cada detalhe. E você pode fazer parte dessa história!",
    thankYouMessage:
      settings?.thankYouMessage ||
      "Obrigada por fazer parte desse sonho! Cada gesto ajuda a transformar paredes em lar.",
    pixConfigured: Boolean(pixKey || pixCustomPayload || pixCustomQrUrl),
    pixKey,
    pixKeyType: settings?.pixKeyType || "RANDOM",
    pixMerchantName: settings?.pixMerchantName || "MEU CANTINHO",
    pixMerchantCity: settings?.pixMerchantCity || "SAO PAULO",
    pixCustomPayload,
    pixCustomQrUrl,
    integratedPixAvailable: integration.configured,
    integratedPixProvider: integration.providerName,
  };
}

export async function getRoomsWithStats(includeInactive = false): Promise<RoomWithStats[]> {
  const [rooms, confirmedByRoom, confirmedByItem, pendingByRoom, pendingDonationsByItem] =
    await Promise.all([
      prisma.room.findMany({
        where: includeInactive ? undefined : { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: {
          items: {
            orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
          },
        },
      }),
      prisma.contribution.groupBy({
        by: ["roomId"],
        where: { status: "CONFIRMED", roomId: { not: null } },
        _sum: { amountCents: true },
      }),
      prisma.contribution.groupBy({
        by: ["itemId"],
        where: { status: "CONFIRMED", itemId: { not: null } },
        _sum: { amountCents: true },
      }),
      prisma.contribution.groupBy({
        by: ["roomId"],
        where: {
          status: { in: ["PENDING_CONFIRMATION", "PENDING_PAYMENT"] },
          roomId: { not: null },
        },
        _sum: { amountCents: true },
      }),
      prisma.donationOffer.groupBy({
        by: ["itemId"],
        where: { status: "PENDING" },
        _count: { id: true },
      }),
    ]);

  const roomRaisedMap = new Map(
    confirmedByRoom.map((row) => [row.roomId as string, row._sum.amountCents ?? 0])
  );
  const itemRaisedMap = new Map(
    confirmedByItem.map((row) => [row.itemId as string, row._sum.amountCents ?? 0])
  );
  const roomPendingMap = new Map(
    pendingByRoom.map((row) => [row.roomId as string, row._sum.amountCents ?? 0])
  );
  const itemPendingDonationsMap = new Map(
    pendingDonationsByItem.map((row) => [row.itemId, row._count.id])
  );

  return rooms.map((room) => {
    const items = room.items.map((item) => {
      const raisedCents = itemRaisedMap.get(item.id) ?? 0;
      const isComplete = item.status === "RECEIVED";
      return {
        id: item.id,
        roomId: item.roomId,
        name: item.name,
        description: item.description,
        priceCents: item.priceCents,
        imageUrl: item.imageUrl,
        status: item.status,
        sortOrder: item.sortOrder,
        raisedCents,
        progressPercent: isComplete ? 100 : calcPercentage(raisedCents, item.priceCents),
        pendingDonationsCount: itemPendingDonationsMap.get(item.id) ?? 0,
      };
    });

    const raisedCents = roomRaisedMap.get(room.id) ?? 0;
    const pendingCents = roomPendingMap.get(room.id) ?? 0;

    return {
      id: room.id,
      slug: room.slug,
      name: room.name,
      description: room.description,
      imageUrl: room.imageUrl,
      accentColor: room.accentColor,
      iconKey: room.iconKey,
      goalCents: room.goalCents,
      raisedCents,
      pendingCents,
      progressPercent: calcPercentage(raisedCents, room.goalCents),
      sortOrder: room.sortOrder,
      isActive: room.isActive,
      totalItems: items.length,
      availableItems: items.filter((i) => i.status === "AVAILABLE").length,
      reservedItems: items.filter((i) => i.status === "RESERVED").length,
      receivedItems: items.filter((i) => i.status === "RECEIVED").length,
      items,
    };
  });
}

export async function getRoomBySlug(slug: string): Promise<RoomWithStats | null> {
  const rooms = await getRoomsWithStats(false);
  return rooms.find((r) => r.slug === slug) ?? null;
}

export async function getOverallProgress() {
  const [rooms, totalConfirmed] = await Promise.all([
    getRoomsWithStats(false),
    prisma.contribution.aggregate({
      where: { status: "CONFIRMED" },
      _sum: { amountCents: true },
      _count: { id: true },
    }),
  ]);

  const totalGoalCents = rooms.reduce((acc, r) => acc + r.goalCents, 0);
  const totalRaisedCents = totalConfirmed._sum.amountCents ?? 0;
  const totalItems = rooms.reduce((acc, r) => acc + r.totalItems, 0);
  const receivedItems = rooms.reduce((acc, r) => acc + r.receivedItems, 0);
  const reservedItems = rooms.reduce((acc, r) => acc + r.reservedItems, 0);

  return {
    totalGoalCents,
    totalRaisedCents,
    progressPercent: calcPercentage(totalRaisedCents, totalGoalCents),
    confirmedContributionsCount: totalConfirmed._count.id,
    totalItems,
    receivedItems,
    reservedItems,
    rooms,
  };
}

export async function getApprovedGuestMessages(limit = 24) {
  return prisma.guestMessage.findMany({
    where: { status: "APPROVED", consentGiven: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      authorName: true,
      content: true,
      accentColor: true,
      createdAt: true,
    },
  });
}

export async function getAdminOverview() {
  const [
    rooms,
    confirmedAgg,
    totalContributions,
    pendingPaymentsCount,
    donationsOfferedCount,
    donationsReceivedCount,
    pendingMessagesCount,
  ] = await Promise.all([
    getRoomsWithStats(true),
    prisma.contribution.aggregate({
      where: { status: "CONFIRMED" },
      _sum: { amountCents: true },
    }),
    prisma.contribution.count(),
    prisma.contribution.count({
      where: { status: { in: ["PENDING_CONFIRMATION", "PENDING_PAYMENT"] } },
    }),
    prisma.donationOffer.count({
      where: { status: "PENDING" },
    }),
    prisma.donationOffer.count({
      where: { status: "RECEIVED" },
    }),
    prisma.guestMessage.count({
      where: { status: "PENDING" },
    }),
  ]);

  const totalGoalCents = rooms.reduce((acc, r) => acc + r.goalCents, 0);
  const totalRaisedCents = confirmedAgg._sum.amountCents ?? 0;

  return {
    totalRaisedCents,
    totalGoalCents,
    overallPercent: calcPercentage(totalRaisedCents, totalGoalCents),
    totalContributions,
    pendingPaymentsCount,
    donationsOfferedCount,
    donationsReceivedCount,
    pendingMessagesCount,
    rooms,
  };
}
