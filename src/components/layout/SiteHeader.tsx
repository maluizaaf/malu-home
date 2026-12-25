"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Home, Lock, Menu, X } from "lucide-react";

interface SiteHeaderProps {
  projectTitle?: string;
}

const NAV_LINKS = [
  { href: "/#comodos", label: "Cômodos" },
  { href: "/#como-participar", label: "Como participar" },
  { href: "/#mural", label: "Mural" },
];

export function SiteHeader({ projectTitle = "Meu Cantinho, Meu Lar" }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FFFBF5]/92 backdrop-blur-md border-b-2 border-[#2D232E]/12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 group"
          onClick={() => setMenuOpen(false)}
        >
          <span className="w-10 h-10 rounded-2xl bg-[#F7B7C8] border-2 border-[#2D232E] shadow-[2px_2px_0_#2D232E] flex items-center justify-center group-hover:rotate-[-5deg] transition-transform">
            <Home className="w-5 h-5 text-[#2D232E]" aria-hidden="true" />
          </span>
          <span className="font-display font-bold text-lg sm:text-xl text-[#2D232E] leading-tight">
            {projectTitle}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6" aria-label="Navegação principal">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-bold text-[#2D232E]/80 hover:text-[#B8446C] transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/comodos"
            className="btn-editorial bg-[#F9DC75] px-4 py-2 text-sm text-[#2D232E]"
          >
            <Heart className="w-4 h-4 fill-[#2D232E]" aria-hidden="true" />
            Participar
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5F5362] hover:text-[#2D232E] px-2.5 py-1.5 rounded-full border border-[#E6D9CC] bg-white transition-colors"
            title="Área administrativa"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Admin
          </Link>
        </nav>

        <button
          type="button"
          className="md:hidden w-10 h-10 rounded-xl border-2 border-[#2D232E] bg-white flex items-center justify-center"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Abrir menu"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <nav
          className="md:hidden border-t-2 border-[#2D232E]/10 bg-[#FFFBF5] px-4 py-4 flex flex-col gap-3"
          aria-label="Menu móvel"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="py-2 px-3 rounded-xl font-bold text-[#2D232E] hover:bg-[#F7EFE5]"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/comodos"
            onClick={() => setMenuOpen(false)}
            className="btn-editorial bg-[#F9DC75] px-4 py-2.5 text-sm text-[#2D232E]"
          >
            <Heart className="w-4 h-4 fill-[#2D232E]" aria-hidden="true" />
            Ver todos os cômodos
          </Link>
          <Link
            href="/admin"
            onClick={() => setMenuOpen(false)}
            className="py-2 px-3 rounded-xl font-semibold text-sm text-[#5F5362] flex items-center gap-2"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            Área administrativa
          </Link>
        </nav>
      )}
    </header>
  );
}
