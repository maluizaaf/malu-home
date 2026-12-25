import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { RoomDetailClient } from "@/components/rooms/RoomDetailClient";
import { RoomIcon } from "@/components/ui/RoomIcon";
import { getPublicSettings, getRoomBySlug, getRoomsWithStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function RoomDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [settings, room, allRooms] = await Promise.all([
    getPublicSettings(),
    getRoomBySlug(slug),
    getRoomsWithStats(false),
  ]);

  if (!room) {
    notFound();
  }

  return (
    <>
      <SiteHeader projectTitle={settings.projectTitle} />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 pt-8 space-y-10">
        {/* Navegação rápida entre cômodos */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/#comodos"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#5F5362] hover:text-[#2D232E]"
          >
            <ArrowLeft className="w-4 h-4" />
            Todos os cômodos
          </Link>

          <nav className="flex flex-wrap gap-2" aria-label="Atalhos dos cômodos">
            {allRooms.map((r) => {
              const active = r.slug === room.slug;
              return (
                <Link
                  key={r.id}
                  href={`/comodos/${r.slug}`}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border-[1.5px] border-[#2D232E] transition-colors ${
                    active ? "shadow-[2px_2px_0_#2D232E]" : "bg-white hover:bg-[#F7EFE5]"
                  }`}
                  style={active ? { backgroundColor: r.accentColor } : undefined}
                >
                  {r.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Cabeçalho visual do cômodo */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span
              className="sticker-pill text-[#2D232E]"
              style={{ backgroundColor: room.accentColor }}
            >
              <RoomIcon iconKey={room.iconKey} className="w-4 h-4" />
              Cômodo
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#2D232E] leading-tight">
              {room.name}
            </h1>
            <p className="text-base sm:text-lg text-[#5F5362] leading-relaxed max-w-xl">
              {room.description}
            </p>
            <p className="text-sm font-semibold text-[#2D232E]/80 bg-white border border-[#E6D9CC] rounded-2xl px-4 py-3 inline-block">
              Escolha um item para contribuir via Pix ou oferecer uma doação física em bom estado.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-[2rem] border-2 border-[#2D232E] bg-[#FFFBF5] p-3 shadow-[7px_7px_0_#2D232E]">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-[1.4rem] border border-[#2D232E]/15">
                <img
                  src={room.imageUrl}
                  alt={`Ilustração de ${room.name}`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <RoomDetailClient room={room} settings={settings} />
      </main>
      <SiteFooter projectTitle={settings.projectTitle} />
    </>
  );
}
