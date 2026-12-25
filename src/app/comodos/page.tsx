import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GeneralContributeButton } from "@/components/home/GeneralContributeButton";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { RoomCard } from "@/components/rooms/RoomCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { formatCurrency } from "@/lib/format";
import { getOverallProgress, getPublicSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function RoomsIndexPage() {
  const [settings, progress] = await Promise.all([
    getPublicSettings(),
    getOverallProgress(),
  ]);

  return (
    <>
      <SiteHeader projectTitle={settings.projectTitle} />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 pt-10 space-y-10">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#5F5362] hover:text-[#2D232E]"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar ao início
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#2D232E]">
                Todos os cômodos
              </h1>
              <p className="text-[#5F5362] text-base leading-relaxed">
                Escolha um ambiente para ver os itens desejados, metas individuais e as duas formas
                de participar: contribuição financeira ou doação física.
              </p>
            </div>
            <GeneralContributeButton
              settings={settings}
              label="Contribuir com valor livre"
              className="btn-editorial bg-[#F9DC75] px-5 py-3 text-sm text-[#2D232E] self-start md:self-auto"
            />
          </div>

          <div className="editorial-card-soft p-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
              <span className="text-[#2D232E]">
                Arrecadação geral: {formatCurrency(progress.totalRaisedCents)} de{" "}
                {formatCurrency(progress.totalGoalCents)}
              </span>
              <span className="text-[#246A47]">{progress.progressPercent}% concluído</span>
            </div>
            <ProgressBar
              percent={progress.progressPercent}
              color="#9ED2B2"
              heightClass="h-3.5"
              label="Progresso geral"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {progress.rooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      </main>
      <SiteFooter projectTitle={settings.projectTitle} />
    </>
  );
}
