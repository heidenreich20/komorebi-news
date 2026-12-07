import { ArticleCard } from '@/components/ArticleCard'
import { getPayloadClient } from '@/lib/payload'
import { getPublicArticles } from '@/lib/publicContent'
import { SITE_NAME } from '@/lib/site'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const payload = await getPayloadClient()
  const [featured, latest] = await Promise.all([
    getPublicArticles(payload, { featuredOnly: true, limit: 1 }),
    getPublicArticles(payload, { limit: 13 }),
  ])

  const lead = featured.docs[0] ?? latest.docs[0]
  const rest = latest.docs.filter((article) => article.id !== lead?.id).slice(0, 12)

  return (
    <>
      <h1 className="sr-only">{SITE_NAME}</h1>
      {lead ? (
        <>
          <section className="hero" aria-label="Nota destacada">
            <div className="container">
              <ArticleCard
                article={lead}
                variant="lead"
                kicker={lead.isFeatured ? 'Destacada' : 'Última nota'}
                priority
              />
            </div>
          </section>
          {rest.length > 0 && (
            <section className="latest page-pad" aria-labelledby="ultimas">
              <div className="container">
                <h2 id="ultimas" className="section-title">
                  Últimas notas
                </h2>
                <div className="grid">
                  {rest.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      ) : (
        <div className="container page-pad">
          <p className="empty">Todavía no hay notas publicadas.</p>
        </div>
      )}
    </>
  )
}
