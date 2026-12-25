"use client";

import { useState } from "react";
import { Heart, MessageCircleHeart, Send } from "lucide-react";
import { formatShortDate } from "@/lib/format";

interface PublicMessage {
  id: string;
  authorName: string | null;
  content: string;
  accentColor: string;
  createdAt: string | Date;
}

interface GuestbookSectionProps {
  initialMessages: PublicMessage[];
}

export function GuestbookSection({ initialMessages }: GuestbookSectionProps) {
  const [authorName, setAuthorName] = useState("");
  const [content, setContent] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    if (!consentGiven) {
      setError("Marque a autorização para podermos publicar seu recadinho após aprovação.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName,
          content,
          consentGiven,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível enviar sua mensagem.");
        return;
      }
      setFeedback(data.message);
      setAuthorName("");
      setContent("");
      setConsentGiven(false);
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="mural" className="max-w-6xl mx-auto px-4 sm:px-6 pt-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div className="space-y-2 max-w-2xl">
          <span className="sticker-pill bg-[#CBB9F0] text-[#2D232E]">
            <MessageCircleHeart className="w-4 h-4" aria-hidden="true" />
            Mural de carinho
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2D232E]">
            Palavras que decoram a casa tanto quanto quadros
          </h2>
          <p className="text-[#5F5362] text-base leading-relaxed">
            Deixe um recadinho, uma dica de casa nova ou um voto de boas energias. As mensagens
            aparecem aqui depois da aprovação da administradora.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Mural estilo post-its editoriais */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {initialMessages.length === 0 ? (
            <div className="sm:col-span-2 editorial-card-soft p-8 text-center text-[#5F5362]">
              Seja a primeira pessoa a inaugurar o mural com um recadinho!
            </div>
          ) : (
            initialMessages.map((msg, idx) => {
              const rotation = idx % 3 === 0 ? "-rotate-1" : idx % 3 === 1 ? "rotate-1" : "rotate-0";
              return (
                <article
                  key={msg.id}
                  className={`relative rounded-[1.5rem] border-2 border-[#2D232E] p-5 pt-7 shadow-[4px_4px_0_#2D232E] transition-transform hover:rotate-0 hover:-translate-y-1 ${rotation}`}
                  style={{ backgroundColor: msg.accentColor || "#F9DC75" }}
                >
                  <span
                    className="tape-strip absolute -top-2.5 left-1/2 -translate-x-1/2"
                    aria-hidden="true"
                  />
                  <p className="text-[#2D232E] font-medium leading-relaxed text-[15px]">
                    &ldquo;{msg.content}&rdquo;
                  </p>
                  <div className="mt-4 pt-3 border-t border-[#2D232E]/20 flex items-center justify-between text-xs font-bold text-[#2D232E]/80">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 fill-[#2D232E]" aria-hidden="true" />
                      {msg.authorName || "Alguém especial"}
                    </span>
                    <span>{formatShortDate(msg.createdAt)}</span>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Formulário de novo recadinho */}
        <div className="lg:col-span-5 editorial-card p-6 sm:p-7 bg-white">
          <h3 className="font-display text-2xl font-bold text-[#2D232E] mb-1">
            Deixe seu recadinho
          </h3>
          <p className="text-sm text-[#5F5362] mb-5">
            Prometo guardar cada mensagem com muito amor.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />

            <div>
              <label htmlFor="guest-name" className="block text-sm font-bold text-[#2D232E] mb-1">
                Seu nome ou apelido (opcional)
              </label>
              <input
                id="guest-name"
                type="text"
                maxLength={60}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Pode deixar em branco se preferir"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] text-sm"
              />
            </div>

            <div>
              <label htmlFor="guest-message" className="block text-sm font-bold text-[#2D232E] mb-1">
                Sua mensagem *
              </label>
              <textarea
                id="guest-message"
                rows={4}
                required
                minLength={5}
                maxLength={400}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Escreva um desejo para o novo apartamento..."
                className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#2D232E] text-sm resize-none"
              />
              <p className="text-[11px] text-[#5F5362] text-right mt-1">{content.length}/400</p>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#5F5362] cursor-pointer leading-relaxed">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-0.5 accent-[#B8446C] w-4 h-4 shrink-0"
                required
              />
              <span>
                Concordo em ter minha mensagem exibida publicamente neste mural após aprovação da
                administradora.
              </span>
            </label>

            {error && (
              <p className="text-xs font-bold text-[#8B2635] bg-[#FADBE0] border border-[#8B2635]/30 rounded-xl px-3 py-2" role="alert">
                {error}
              </p>
            )}
            {feedback && (
              <p className="text-xs font-bold text-[#1E5238] bg-[#E3F5EA] border border-[#9ED2B2] rounded-xl px-3 py-2" role="status">
                {feedback}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-editorial w-full bg-[#F7B7C8] px-5 py-3 text-sm text-[#2D232E]"
            >
              <Send className="w-4 h-4" />
              {submitting ? "Enviando..." : "Enviar para o mural"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
