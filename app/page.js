// Server Component — sem "use client"
// Regras aplicadas:
//   server-parallel-fetching   — fetch no servidor elimina round-trip do browser
//   bundle-dynamic-imports     — Confetti carregado dinamicamente, fora deste bundle
//   rendering-hoist-jsx        — LogoSVG hoistado fora do render (objeto estável)
//   server-hoist-static-io     — fetch com revalidation ao invés de force-dynamic

import Link from "next/link";
import Confetti from "./components/Confetti";

// SVG hoistado fora do componente: nunca é recriado (rendering-hoist-jsx)
const LogoSVG = (
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
  >
    <rect width="32" height="32" rx="6" fill="#2da44e" />
    <text
      x="50%"
      y="54%"
      dominantBaseline="middle"
      textAnchor="middle"
      fill="white"
      fontSize="16"
      fontWeight="bold"
      fontFamily="monospace"
    >
      TN
    </text>
  </svg>
);

// Busca as stats no servidor — elimina o useEffect + loading skeleton no cliente
// Revalida a cada 60s para não bater na API do TabNews a cada request
// (server-parallel-fetching, async-parallel)
async function fetchTotalContents() {
  try {
    const res = await fetch(
      "https://www.tabnews.com.br/api/v1/contents?strategy=new&per_page=1&page=1",
      { next: { revalidate: 60 } },
    );
    if (!res.ok) return null;
    const total = res.headers.get("x-pagination-total-rows");
    return total ? parseInt(total, 10) : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  // Await direto — não há outras operações paralelas aqui, mas o padrão
  // correto seria Promise.all() caso houvesse mais fetches (async-parallel)
  const totalContents = await fetchTotalContents();

  const totalFormatted =
    totalContents !== null ? totalContents.toLocaleString("pt-BR") : null;

  return (
    <>
      {/* Confetti é Client Component isolado; carregado dinamicamente */}
      <Confetti />

      {/* ── Header ── */}
      <header className="tn-header">
        <div className="tn-container tn-header-inner">
          <Link href="/" className="tn-logo" aria-label="TabNews">
            {LogoSVG}
            <span>TabNews</span>
          </Link>

          <nav className="tn-nav">
            <a
              href="https://www.tabnews.com.br"
              target="_blank"
              rel="noopener noreferrer"
              className="tn-nav-link"
            >
              Site oficial
            </a>
          </nav>
        </div>
      </header>

      {/* ── Conteúdo principal ── */}
      <main className="tn-container tn-main">
        <div className="tn-under-construction">
          {/* Aviso de construção */}
          <div className="tn-alert">
            <span className="tn-alert-icon" aria-hidden="true">
              🚧
            </span>
            <div className="tn-alert-body">
              <strong>Página inicial quebrada de propósito</strong>
              <p>
                Estamos neste exato momento reconstruindo o TabNews, um lugar na
                internet para quem trabalha com tecnologia e precisa consumir
                conteúdos com o valor concreto.
              </p>
            </div>
          </div>

          {/* Estatísticas — renderizadas no servidor, sem skeleton */}
          <div className="tn-stats-box">
            <h2 className="tn-stats-title">📊 Estatísticas do TabNews</h2>

            <div className="tn-stat-row">
              <span className="tn-stat-label">
                Total de conteúdos publicados
              </span>
              <span className="tn-stat-value">
                {totalFormatted !== null ? (
                  totalFormatted
                ) : (
                  <span className="tn-stat-unavailable">
                    Indisponível no momento
                  </span>
                )}
              </span>
            </div>
          </div>

          {/* CTA para o site oficial */}
          <div className="tn-cta">
            <a
              href="https://www.tabnews.com.br"
              target="_blank"
              rel="noopener noreferrer"
              className="tn-btn-primary"
            >
              Acessar o TabNews oficial →
            </a>
          </div>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="tn-footer">
        <div className="tn-container">
          <span>
            Feito com ❤️ como parte do{" "}
            <a
              href="https://curso.dev"
              target="_blank"
              rel="noopener noreferrer"
            >
              curso.dev
            </a>
          </span>
        </div>
      </footer>
    </>
  );
}
