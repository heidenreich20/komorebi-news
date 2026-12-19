import type { Metadata } from 'next'
import Link from 'next/link'

import { ArticleCard } from '@/components/ArticleCard'
import { getPayloadClient } from '@/lib/payload'
import { normalizePublicSearchQuery, searchPublicArticles } from '@/lib/publicContent'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Buscar',
  description: 'Buscá noticias y artículos de K-Culture Files.',
  robots: { index: false, follow: true },
  alternates: { canonical: '/buscar' },
}

type Props = {
  searchParams: Promise<{ q?: string; page?: string }>
}

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams
  const query = normalizePublicSearchQuery(params.q)
  const requestedPage = Number.parseInt(params.page ?? '1', 10)
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, 10000) : 1

  const results =
    query.length >= 2
      ? await searchPublicArticles(await getPayloadClient(), { query, page, limit: 12 })
      : null

  return (
    <div className="container page-pad">
      <section className="search-page" aria-labelledby="search-title">
        <h1 id="search-title">Buscar</h1>
        <p>Encontrá notas y novedades de la cultura coreana.</p>

        <form className="search-form" action="/buscar" method="get" role="search">
          <label htmlFor="search-query">¿Qué estás buscando?</label>
          <div className="search-controls">
            <input
              id="search-query"
              name="q"
              type="search"
              placeholder="Por ejemplo: K-pop, cine, música…"
              defaultValue={query}
              maxLength={100}
              minLength={2}
              autoComplete="off"
            />
            <button className="btn" type="submit">Buscar</button>
          </div>
        </form>

        {query.length > 0 && query.length < 2 && (
          <p className="empty" role="status">Escribí al menos dos caracteres para buscar.</p>
        )}

        {results && (
          <section aria-live="polite" aria-labelledby="search-results-title">
            <h2 id="search-results-title" className="section-title">
              Resultados para “{query}”
            </h2>
            <p className="meta search-results">
              {results.totalDocs === 1
                ? 'Encontramos 1 nota.'
                : `Encontramos ${results.totalDocs} notas.`}
            </p>

            {results.docs.length > 0 ? (
              <div className="grid">
                {results.docs.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            ) : (
              <p className="empty">No encontramos notas con esos términos. Probá con otras palabras.</p>
            )}

            {(results.hasPrevPage || results.hasNextPage) && (
              <nav className="pager" aria-label="Paginación de resultados">
                {results.hasPrevPage ? (
                  <Link className="btn" href={`/buscar?q=${encodeURIComponent(query)}&page=${page - 1}`}>
                    ← Anteriores
                  </Link>
                ) : (
                  <span />
                )}
                {results.hasNextPage && (
                  <Link className="btn" href={`/buscar?q=${encodeURIComponent(query)}&page=${page + 1}`}>
                    Siguientes →
                  </Link>
                )}
              </nav>
            )}
          </section>
        )}
      </section>
    </div>
  )
}
