"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { ContributeModal } from "@/components/rooms/ContributeModal";
import type { PublicSiteSettings } from "@/lib/queries";

interface GeneralContributeButtonProps {
  settings: PublicSiteSettings;
  label?: string;
  className?: string;
}

export function GeneralContributeButton({
  settings,
  label = "Fazer um Pix livre",
  className = "btn-editorial bg-white hover:bg-[#E3F5EA] px-6 py-3.5 text-sm sm:text-base text-[#2D232E]",
}: GeneralContributeButtonProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        <Heart className="w-4 h-4 fill-[#F7B7C8] text-[#2D232E]" />
        {label}
      </button>
      <ContributeModal
        open={open}
        onClose={() => setOpen(false)}
        settings={settings}
        accentColor="#F9DC75"
        onSuccess={() => router.refresh()}
      />
    </>
  );
}
