import Link from "next/link";
import { Heart, Lock, ShieldCheck } from "lucide-react";

interface SiteFooterProps {
  projectTitle?: string;
}

export function SiteFooter({ projectTitle = "Meu Cantinho, Meu Lar" }: SiteFooterProps) {
  return (
    <footer className="mt-20 border-t-2 border-[#2D232E] bg-[#F7EFE5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-md">
          <p className="font-display font-bold text-xl text-[#2D232E] flex items-center gap-2">
            {projectTitle}
            <Heart className="w-4 h-4 text-[#B8446C] fill-[#F7B7C8]" aria-hidden="true" />
          </p>
          <p className="text-sm text-[#5F5362] leading-relaxed">
            Um espaço colaborativo feito com carinho para construir nosso futuro lar, um cantinho por vez.
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F5362]">
            <ShieldCheck className="w-4 h-4 text-[#246A47]" aria-hidden="true" />
            Por privacidade, nenhum endereço residencial ou dado pessoal fica exposto.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-[#2D232E]">
          <Link href="/" className="hover:text-[#B8446C] transition-colors">
            Início
          </Link>
          <Link href="/comodos" className="hover:text-[#B8446C] transition-colors">
            Cômodos
          </Link>
          <Link href="/#mural" className="hover:text-[#B8446C] transition-colors">
            Mural
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border-[1.5px] border-[#2D232E] text-xs hover:bg-[#CBB9F0] transition-colors"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Painel admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
