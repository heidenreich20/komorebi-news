import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { cache } from 'react'

import { ArticleCard } from '@/components/ArticleCard'
import { formatDate, resolved } from '@/lib/format'
import { getPayloadClient } from '@/lib/payload'
import {
  getPublicArticleBySlug,
  getPublicArticles,
  getPublicCategoryBySlug,
  getPublicRedirect,
} from '@/lib/publicContent'
import { DEFAULT_OG_IMAGE, SITE_NAME } from '@/lib/site'
import type { Author, Category, Media, Tag } from '@/payload-types'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string }>
}

// D-011: articles and categories share the root namespace (/{slug}); old article URLs redirect.
const resolveSlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()

  const article = await getPublicArticleBySlug(payload, slug)
  if (article) return { type: 'article' as const, article }

  const category = await getPublicCategoryBySlug(payload, slug)
  if (category) return { type: 'category' as const, category }

  const redirect = await getPublicRedirect(payload, `/${slug}`)
  if (redirect) return { type: 'redirect' as const, redirect }

  return null
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const found = await resolveSlug(slug)

  if (found?.type === 'article') {
    const { article } = found
    const image = resolved<Media>(article.featuredImage)
    const title = article.seoTitle || article.title
    const description = article.seoDescription || article.excerpt || undefined

    return {
      title,
      description,
      alternates: { canonical: `/${article.slug}` },
      openGraph: {
        type: 'article',
        siteName: SITE_NAME,
        locale: 'es_AR',
        title,
        description,
        publishedTime: article.publishedAt ?? undefined,
        images: [image?.url ? { url: image.url, alt: image.alt } : DEFAULT_OG_IMAGE],
      },
    }
  }

  if (found?.type === 'category') {
    return {
      title: found.category.name,
      description: found.category.description || undefined,
      alternates: { canonical: `/${found.category.slug}` },
    }
  }

  return {}
}

export default async function SlugPage({ params, searchParams }: Props) {
  const { slug } = await params
  const found = await resolveSlug(slug)

  if (!found) notFound()
  if (found.type === 'redirect') permanentRedirect(found.redirect.toPath)

  if (found.type === 'category') {
    const { category } = found
    const { page: pageParam } = await searchParams
    const page = Math.max(1, Number.parseInt(pageParam ?? '1', 10) || 1)
    const payload = await getPayloadClient()
    const articles = await getPublicArticles(payload, { categorySlug: category.slug, page, limit: 12 })
    if (page > 1 && articles.docs.length === 0) notFound()

    return (
      <>
        <div className="page-band">
          <div className="container">
            <h1>{category.name}</h1>
          </div>
        </div>
        <div className="container page-pad">
          {category.description && <p className="category-intro">{category.description}</p>}
          {articles.docs.length > 0 ? (
            <div className="grid">
              {articles.docs.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <p className="empty">Todavía no hay notas en esta sección.</p>
          )}
          {(articles.hasPrevPage || articles.hasNextPage) && (
            <nav className="pager" aria-label="Paginación">
              {articles.hasPrevPage ? (
                <Link className="btn" href={page - 1 === 1 ? `/${category.slug}` : `/${category.slug}?page=${page - 1}`}>
                  ← Más recientes
                </Link>
              ) : (
                <span />
              )}
              {articles.hasNextPage && (
                <Link className="btn" href={`/${category.slug}?page=${page + 1}`}>
                  Más antiguas →
                </Link>
              )}
            </nav>
          )}
        </div>
      </>
    )
  }

  const { article } = found
  const image = resolved<Media>(article.featuredImage)
  const author = resolved<Author>(article.author)
  const categories = (article.categories ?? []).map((c) => resolved<Category>(c)).filter((c) => c !== null)
  const tags = (article.tags ?? []).map((t) => resolved<Tag>(t)).filter((t) => t !== null)

  // Interim rule: show "Actualizado" only when the editorial update falls on a later day than
  // publication, because the backend currently stamps updatedAtEditorial on every save.
  const updated =
    article.updatedAtEditorial && formatDate(article.updatedAtEditorial) !== formatDate(article.publishedAt)
      ? formatDate(article.updatedAtEditorial)
      : null

  return (
    <article className="container page-pad">
      <header className="article-header">
        {categories.length > 0 && (
          <p className="chips">
            {categories.map((category) => (
              <Link key={category.id} className="chip" href={`/${category.slug}`}>
                {category.name}
              </Link>
            ))}
          </p>
        )}
        <h1>{article.title}</h1>
        {article.excerpt && <p className="deck">{article.excerpt}</p>}
        <p className="meta">
          {author && (
            <>
              Por <strong>{author.displayName}</strong> ·{' '}
            </>
          )}
          {article.publishedAt && <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>}
          {updated && <> · Actualizado el {updated}</>}
        </p>
      </header>

      {image?.url && (
        <figure className="figure">
          <Image
            src={image.url}
            alt={image.alt}
            width={image.width ?? 1200}
            height={image.height ?? 675}
            sizes="(min-width: 900px) 56rem, 100vw"
            priority
            unoptimized
          />
          {(image.caption || image.credit) && (
            <figcaption>
              {image.caption}
              {image.caption && image.credit ? ' ' : ''}
              {image.credit && <>Foto: {image.credit}</>}
            </figcaption>
          )}
        </figure>
      )}

      {article.correctionNote && (
        <aside className="correction" aria-label="Corrección">
          <strong>Corrección</strong>
          {article.correctionNote}
        </aside>
      )}

      {article.body && (
        <div className="prose">
          <RichText data={article.body as DefaultTypedEditorState} />
        </div>
      )}

      {tags.length > 0 && (
        <ul className="tags" aria-label="Etiquetas">
          {tags.map((tag) => (
            <li key={tag.id}>{tag.name}</li>
          ))}
        </ul>
      )}
    </article>
  )
}
