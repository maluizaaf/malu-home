import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { RoomIcon } from "@/components/ui/RoomIcon";
import { formatCurrency } from "@/lib/format";
import type { RoomWithStats } from "@/lib/queries";

interface RoomCardProps {
  room: RoomWithStats;
}

export function RoomCard({ room }: RoomCardProps) {
  return (
    <Link
      href={`/comodos/${room.slug}`}
      className="editorial-card editorial-card-hover overflow-hidden flex flex-col group"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b-2 border-[#2D232E] bg-[#FFFBF5]">
        <img
          src={room.imageUrl}
          alt={`Ilustração do cômodo ${room.name}`}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
        />
        <span
          className="sticker-pill absolute top-3 left-3 text-[#2D232E]"
          style={{ backgroundColor: room.accentColor }}
        >
          <RoomIcon iconKey={room.iconKey} className="w-4 h-4" />
          {room.name}
        </span>
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 border-[1.5px] border-[#2D232E] text-xs font-extrabold text-[#2D232E]">
          {room.progressPercent}%
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-3">
        <p className="text-sm text-[#5F5362] leading-relaxed line-clamp-2 flex-1">
          {room.description}
        </p>

        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2 text-xs font-bold">
            <span className="text-[#2D232E]">{formatCurrency(room.raisedCents)}</span>
            <span className="text-[#5F5362]">meta {formatCurrency(room.goalCents)}</span>
          </div>
          <ProgressBar
            percent={room.progressPercent}
            color={room.accentColor}
            heightClass="h-3"
            label={`Progresso de ${room.name}`}
          />
        </div>

        <div className="pt-2 border-t border-[#E6D9CC] flex items-center justify-between text-xs font-bold">
          <span className="text-[#5F5362]">
            {room.totalItems} {room.totalItems === 1 ? "item" : "itens"}
            {room.receivedItems > 0 ? ` • ${room.receivedItems} concluído(s)` : ""}
          </span>
          <span className="inline-flex items-center gap-1 text-[#2D232E] group-hover:translate-x-1 transition-transform">
            Ver lista
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
