"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Home, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível entrar.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#5F5362] hover:text-[#2D232E]"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para o site
        </Link>

        <div className="editorial-card bg-white p-7 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl bg-[#CBB9F0] border-2 border-[#2D232E] shadow-[3px_3px_0_#2D232E] flex items-center justify-center">
              <Home className="w-6 h-6 text-[#2D232E]" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#2D232E]">
                Painel Administrativo
              </h1>
              <p className="text-xs font-semibold text-[#5F5362]">
                Área protegida — Meu Cantinho, Meu Lar
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-bold text-[#2D232E] mb-1">
                E-mail
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@meucantinho.local"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] text-sm"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-bold text-[#2D232E] mb-1">
                Senha
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] text-sm"
              />
            </div>

            {error && (
              <p className="text-xs font-bold text-[#8B2635] bg-[#FADBE0] border border-[#8B2635]/30 rounded-xl px-3 py-2" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-editorial w-full bg-[#F9DC75] px-5 py-3 text-sm text-[#2D232E]"
            >
              <Lock className="w-4 h-4" />
              {submitting ? "Entrando..." : "Entrar no painel"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
