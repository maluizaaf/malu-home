"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  accentColor?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  accentColor = "#F9DC75",
  children,
  maxWidthClass = "max-w-xl",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D232E]/55 backdrop-blur-[3px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`relative w-full ${maxWidthClass} my-auto bg-[#FFFBF5] border-2 border-[#2D232E] rounded-[1.75rem] shadow-[8px_8px_0_#2D232E] overflow-hidden max-h-[92vh] flex flex-col`}
      >
        <div
          className="px-6 py-4 border-b-2 border-[#2D232E] flex items-start justify-between gap-4 shrink-0"
          style={{ backgroundColor: accentColor }}
        >
          <div>
            <h2 id="modal-title" className="font-display text-2xl font-bold text-[#2D232E] leading-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-[#2D232E]/80 mt-0.5 font-medium">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#FFFBF5] border-2 border-[#2D232E] flex items-center justify-center hover:bg-[#F7B7C8] transition-colors shrink-0 cursor-pointer"
            aria-label="Fechar janela"
          >
            <X className="w-4 h-4 text-[#2D232E]" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
