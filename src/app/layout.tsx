import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meu Cantinho, Meu Lar — Chá de Casa Nova",
  description:
    "Lista colaborativa do nosso futuro lar. Contribua via Pix para um cômodo, ofereça um item usado em bom estado ou deixe uma mensagem de carinho.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700;9..144,800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased flex flex-col">
        {children}
      </body>
    </html>
  );
}
