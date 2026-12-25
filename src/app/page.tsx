import Link from "next/link";
import { ArrowDown, ArrowRight, Gift, Heart, Home, KeyRound, Sparkles, Wallet } from "lucide-react";
import { GeneralContributeButton } from "@/components/home/GeneralContributeButton";
import { GuestbookSection } from "@/components/home/GuestbookSection";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { RoomCard } from "@/components/rooms/RoomCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { formatCurrency } from "@/lib/format";
import {
  getApprovedGuestMessages,
  getOverallProgress,
  getPublicSettings,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

const HOW_IT_WORKS_STEPS = [
  {
    number: "01",
    title: "Explore os cômodos",
    text: "Passeie pela Sala, Quarto, Cozinha, Área de serviço, Banheiro e Decoração para conhecer cada sonho.",
    bg: "#FDE8EE",
    icon: Home,
  },
  {
    number: "02",
    title: "Escolha como ajudar",
    text: "Contribua via Pix com qualquer valor ou ofereça um item usado em bom estado que esteja parado aí.",
    bg: "#FEF6D8",
    icon: Wallet,
  },
  {
    number: "03",
    title: "Acompanhe a conquista",
    text: "Após confirmação no painel, a barrinha da casa sobe e itens doados ficam marcados como reservados.",
    bg: "#E3F5EA",
    icon: Gift,
  },
];

export default async function HomePage() {
  const [settings, progress, messages] = await Promise.all([
    getPublicSettings(),
    getOverallProgress(),
    getApprovedGuestMessages(18),
  ]);

  return (
    <>
      <SiteHeader projectTitle={settings.projectTitle} />

      <main className="flex-1">
        {/* HERO EDITORIAL */}
        <section className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-12 overflow-visible">
          {/* Formas orgânicas suaves ao fundo */}
          <div
            className="pointer-events-none absolute -top-6 -left-16 w-56 h-56 bg-[#F7B7C8]/35 organic-blob blur-xl -z-10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute top-24 -right-14 w-64 h-64 bg-[#F9DC75]/35 organic-blob blur-xl -z-10"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="sticker-pill bg-[#F9DC75] text-[#2D232E] -rotate-1">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Chá de casa nova colaborativo
                </span>
                <span className="sticker-pill bg-[#E3F5EA] text-[#2D232E] rotate-1">
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  Futuro lar em construção
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.65rem] font-bold text-[#2D232E] leading-[1.06] tracking-tight">
                {settings.projectTitle}
              </h1>

              <p className="text-base sm:text-lg text-[#5F5362] leading-relaxed max-w-xl">
                {settings.heroMessage}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#comodos"
                  className="btn-editorial bg-[#F7B7C8] px-7 py-3.5 text-sm sm:text-base text-[#2D232E]"
                >
                  Conheça os cômodos
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </a>
                <GeneralContributeButton settings={settings} />
              </div>

              <p className="text-xs font-semibold text-[#5F5362] flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-[#B8446C] fill-[#F7B7C8]" aria-hidden="true" />
                Não é uma loja virtual — é um convite para construir memórias junto.
              </p>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="relative rounded-[2.25rem] border-2 border-[#2D232E] bg-[#FFFBF5] p-3 sm:p-4 shadow-[8px_8px_0_#2D232E]">
                <div className="overflow-hidden rounded-[1.6rem] border-[1.5px] border-[#2D232E]/15 aspect-[4/3] bg-[#FFFBF5]">
                  <img
                    src="/images/hero-house.jpg"
                    alt="Ilustração editorial de um apartamento aconchegante com sala, quarto, cozinha e plantas"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Adesivos decorativos flutuantes */}
                <div className="hidden sm:flex items-center gap-1.5 sticker-pill bg-[#CBB9F0] text-[#2D232E] absolute -top-4 -right-3 rotate-3 animate-float">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  {progress.rooms.length} cômodos
                </div>
                <div className="hidden sm:flex items-center gap-1.5 sticker-pill bg-[#F4A273] text-[#2D232E] absolute -bottom-4 -left-3 -rotate-2 animate-float-delay">
                  <Heart className="w-3.5 h-3.5 fill-[#2D232E]" aria-hidden="true" />
                  Pix ou doação física
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INDICADOR DE PROGRESSO GERAL */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          <div className="editorial-card bg-[#FEF6D8] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#5F5362]">
                  Progresso geral da casa
                </p>
                <p className="font-display text-3xl sm:text-4xl font-bold text-[#2D232E]">
                  {formatCurrency(progress.totalRaisedCents)}{" "}
                  <span className="text-lg sm:text-xl font-medium text-[#5F5362]">
                    arrecadados de {formatCurrency(progress.totalGoalCents)}
                  </span>
                </p>
              </div>
              <span className="sticker-pill bg-[#9ED2B2] text-base px-4 py-1.5 self-start md:self-auto">
                {progress.progressPercent}% do sonho
              </span>
            </div>

            <ProgressBar
              percent={progress.progressPercent}
              color="#F4A273"
              heightClass="h-5"
              label="Progresso geral de arrecadação do apartamento"
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="rounded-2xl bg-white border-[1.5px] border-[#2D232E] px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#5F5362]">Cômodos</p>
                <p className="font-display text-2xl font-bold text-[#2D232E]">{progress.rooms.length}</p>
              </div>
              <div className="rounded-2xl bg-white border-[1.5px] border-[#2D232E] px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#5F5362]">Itens listados</p>
                <p className="font-display text-2xl font-bold text-[#2D232E]">{progress.totalItems}</p>
              </div>
              <div className="rounded-2xl bg-white border-[1.5px] border-[#2D232E] px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#5F5362]">Reservados / recebidos</p>
                <p className="font-display text-2xl font-bold text-[#2D232E]">
                  {progress.reservedItems + progress.receivedItems}
                </p>
              </div>
              <div className="rounded-2xl bg-white border-[1.5px] border-[#2D232E] px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#5F5362]">Apoios confirmados</p>
                <p className="font-display text-2xl font-bold text-[#2D232E]">
                  {progress.confirmedContributionsCount}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* APRESENTAÇÃO DOS CÔMODOS */}
        <section id="comodos" className="max-w-6xl mx-auto px-4 sm:px-6 pt-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-2xl">
              <span className="sticker-pill bg-[#9ED2B2] text-[#2D232E]">
                Um cantinho por vez
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2D232E]">
                Explore cada cômodo do apartamento
              </h2>
              <p className="text-[#5F5362] text-base leading-relaxed">
                Cada espaço tem uma meta própria e lista de itens. Escolha onde você quer deixar
                sua marca com uma contribuição financeira ou doação física.
              </p>
            </div>
            <Link
              href="/comodos"
              className="btn-editorial bg-white hover:bg-[#F9DC75] px-5 py-2.5 text-sm text-[#2D232E] shrink-0 self-start sm:self-auto"
            >
              Ver visão completa
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {progress.rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        </section>

        {/* COMO PARTICIPAR */}
        <section id="como-participar" className="max-w-6xl mx-auto px-4 sm:px-6 pt-20">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
            <span className="sticker-pill bg-[#F4A273] text-[#2D232E]">
              Simples e transparente
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2D232E]">
              Como fazer parte dessa história
            </h2>
            <p className="text-[#5F5362] text-base leading-relaxed">
              Toda ajuda importa: desde uma contribuição simbólica no Pix até aquele móvel ou
              eletrodoméstico em ótimo estado que pode ganhar uma nova casa.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.number}
                  className="editorial-card p-6 sm:p-7 flex flex-col gap-4"
                  style={{ backgroundColor: step.bg }}
                >
                  <div className="flex items-center justify-between">
                    <span className="w-12 h-12 rounded-2xl bg-white border-2 border-[#2D232E] shadow-[2px_2px_0_#2D232E] flex items-center justify-center">
                      <Icon className="w-6 h-6 text-[#2D232E]" aria-hidden="true" />
                    </span>
                    <span className="font-display text-3xl font-bold text-[#2D232E]/30">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#2D232E]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#2D232E]/80 leading-relaxed">
                    {step.text}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* MURAL DE MENSAGENS */}
        <GuestbookSection initialMessages={messages} />
      </main>

      <SiteFooter projectTitle={settings.projectTitle} />
    </>
  );
}
