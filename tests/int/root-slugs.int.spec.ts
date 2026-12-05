// @vitest-environment node
import { randomUUID } from 'node:crypto'

import { getPayload, type Payload } from 'payload'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import config from '@/payload.config'
import type { Article, Author, Category, Media, User } from '@/payload-types'
import { validateRootSlug } from '@/hooks/validateRootSlug'
import { lexicalBody, pngBytes } from '../helpers/articleFixtures'

const password = 'test-password-123'
const suffix = randomUUID().slice(0, 8)

let payload: Payload
let editor: User
let category: Category
let author: Author
let media: Media
const articleIDs: number[] = []
const categoryIDs: number[] = []
const redirectIDs: number[] = []

const makeArticle = async (slug: string, title = `Nota ${slug}`): Promise<Article> => {
  const article = await payload.create({
    collection: 'articles',
    data: {
      title,
      slug,
      categories: [category.id],
      author: author.id,
      excerpt: `Resumen ${slug}`,
      body: lexicalBody(`Contenido ${slug}`),
      featuredImage: media.id,
    } as never,
    user: editor,
    overrideAccess: false,
    depth: 0,
  })
  articleIDs.push(article.id)
  return article
}

const makeCategory = async (slug: string, name = `Categoría ${slug}`): Promise<Category> => {
  const created = await payload.create({
    collection: 'categories',
    data: { name, slug },
    user: editor,
    overrideAccess: false,
    depth: 0,
  })
  categoryIDs.push(created.id)
  return created
}

const asPublished = async (article: Article): Promise<void> => {
  await payload.update({
    collection: 'articles',
    id: article.id,
    data: { editorialStatus: 'in_review' },
    user: editor,
    overrideAccess: false,
  })
  await payload.update({
    collection: 'articles',
    id: article.id,
    data: { editorialStatus: 'published' },
    user: editor,
    overrideAccess: false,
  })
}

describe('Root slug validation', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    editor = await payload.create({
      collection: 'users',
      data: { email: `root-slugs-${suffix}@test.local`, password, name: 'Root slug editor', role: 'editor' },
    })
    category = await payload.create({
      collection: 'categories',
      data: { name: `Base ${suffix}`, slug: `root-slugs-base-${suffix}` },
      user: editor,
      overrideAccess: false,
    })
    author = await payload.create({
      collection: 'authors',
      data: { displayName: `Root slug author ${suffix}`, slug: `root-slugs-author-${suffix}` },
    })
    media = await payload.create({
      collection: 'media',
      data: { alt: `Root slug fixture ${suffix}` },
      file: {
        data: pngBytes,
        mimetype: 'image/png',
        name: `root-slugs-${suffix}.png`,
        size: pngBytes.length,
      },
    })
  })

  afterEach(async () => {
    for (const id of redirectIDs.splice(0)) {
      await payload.delete({ collection: 'redirects', id, overrideAccess: true })
    }
    for (const id of articleIDs.splice(0)) {
      await payload.delete({ collection: 'articles', id, overrideAccess: true })
    }
    for (const id of categoryIDs.splice(0)) {
      await payload.delete({ collection: 'categories', id, overrideAccess: true })
    }
  })

  afterAll(async () => {
    if (media) await payload.delete({ collection: 'media', id: media.id, overrideAccess: true })
    if (author) await payload.delete({ collection: 'authors', id: author.id, overrideAccess: true })
    if (category) await payload.delete({ collection: 'categories', id: category.id, overrideAccess: true })
    if (editor) await payload.delete({ collection: 'users', id: editor.id, overrideAccess: true })
  })

  it('rejects reserved article slugs after case and accent normalization', async () => {
    for (const slug of ['ADMIN', 'Búscár']) {
      await expect(makeArticle(slug)).rejects.toThrow(/reservado/)
    }
  })

  it('rejects reserved category slugs after case and accent normalization', async () => {
    for (const slug of ['API', 'Búscár']) {
      await expect(makeCategory(slug)).rejects.toThrow(/reservado/)
    }
  })

  it('rejects an article slug already used by a category', async () => {
    const slug = `category-first-${suffix}`
    await makeCategory(slug)
    await expect(makeArticle(slug)).rejects.toThrow(/categoría/)
  })

  it('rejects a category slug already used by a draft article', async () => {
    const slug = `draft-first-${suffix}`
    await makeArticle(slug)
    await expect(makeCategory(slug)).rejects.toThrow(/artículo/)
  })

  it('rejects a category slug reserved by an article redirect source', async () => {
    const oldSlug = `redirect-source-${suffix}`
    const article = await makeArticle(oldSlug)
    await asPublished(article)
    await payload.update({
      collection: 'articles',
      id: article.id,
      data: { slug: `redirect-target-${suffix}` },
      user: editor,
      overrideAccess: false,
    })
    const redirects = await payload.find({
      collection: 'redirects',
      where: { fromPath: { equals: `/${oldSlug}` } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (redirects.docs[0]) redirectIDs.push(redirects.docs[0].id)
    await expect(makeCategory(oldSlug)).rejects.toThrow(/URL anterior/)
  })

  it('does not allow inactive categories or non-public articles to release their slugs', async () => {
    const categorySlug = `inactive-${suffix}`
    const inactive = await makeCategory(categorySlug)
    await payload.update({ collection: 'categories', id: inactive.id, data: { isActive: false } })
    await expect(makeArticle(categorySlug)).rejects.toThrow(/categoría/)

    const articleSlug = `non-public-${suffix}`
    await makeArticle(articleSlug)
    await expect(makeCategory(articleSlug)).rejects.toThrow(/artículo/)
  })

  it('keeps current slugs on title/name-only edits and rejects changed conflicting slugs', async () => {
    const articleSlug = `retain-article-${suffix}`
    const article = await makeArticle(articleSlug)
    const categorySlug = `retain-category-${suffix}`
    const createdCategory = await makeCategory(categorySlug)

    const editedArticle = await payload.update({
      collection: 'articles',
      id: article.id,
      data: { title: `Renamed article ${suffix}` },
      user: editor,
      overrideAccess: false,
    })
    const editedCategory = await payload.update({
      collection: 'categories',
      id: createdCategory.id,
      data: { name: `Renamed category ${suffix}` },
      user: editor,
      overrideAccess: false,
    })
    expect(editedArticle.slug).toBe(articleSlug)
    expect(editedCategory.slug).toBe(categorySlug)

    await expect(
      payload.update({
        collection: 'articles',
        id: article.id,
        data: { slug: categorySlug },
        user: editor,
        overrideAccess: false,
      }),
    ).rejects.toThrow(/categoría/)
    await expect(
      payload.update({
        collection: 'categories',
        id: createdCategory.id,
        data: { slug: articleSlug },
        user: editor,
        overrideAccess: false,
      }),
    ).rejects.toThrow(/artículo/)
  })

  it('allows unchanged legacy reserved slugs without database lookups', async () => {
    const find = vi.fn()
    for (const resource of ['article', 'category'] as const) {
      await expect(
        validateRootSlug({
          slug: 'ADMIN',
          originalSlug: 'admin',
          operation: 'update',
          req: { payload: { find } } as never,
          resource,
        }),
      ).resolves.toBeUndefined()
    }
    expect(find).not.toHaveBeenCalled()
  })

  it('allows a Payload update that retains a legacy reserved article slug', async () => {
    const article = await makeArticle(`legacy-${suffix}`)

    // Simulate a record created before validation existed, using the test DB adapter
    // directly so the current beforeValidate guard does not run during fixture setup.
    await payload.db.updateOne({
      collection: 'articles',
      id: article.id,
      data: { slug: 'admin' },
    })

    const updated = await payload.update({
      collection: 'articles',
      id: article.id,
      data: { excerpt: `Updated legacy article ${suffix}` },
      user: editor,
      overrideAccess: false,
      depth: 0,
    })

    expect(updated.slug).toBe('admin')
    expect(updated.excerpt).toBe(`Updated legacy article ${suffix}`)
  })
})
