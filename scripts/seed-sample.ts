import 'dotenv/config'

import { getPayload, type Payload } from 'payload'

import type { Article, Author, Category, Tag } from '../src/payload-types'

const categorySeeds: Pick<Category, 'name' | 'slug' | 'description'>[] = [
  {
    name: 'Ciencia y educación (muestra)',
    slug: 'muestra-ciencia-educacion',
    description: 'Categoría ficticia para contenido de muestra.',
  },
  {
    name: 'Cultura (muestra)',
    slug: 'muestra-cultura',
    description: 'Categoría ficticia para contenido de muestra.',
  },
  {
    name: 'Comunidad (muestra)',
    slug: 'muestra-comunidad',
    description: 'Categoría ficticia para contenido de muestra.',
  },
]

const tagSeeds: Pick<Tag, 'name' | 'slug' | 'description'>[] = [
  { name: 'Educación (muestra)', slug: 'muestra-educacion', description: 'Etiqueta ficticia de muestra.' },
  { name: 'Ciencia (muestra)', slug: 'muestra-ciencia', description: 'Etiqueta ficticia de muestra.' },
  { name: 'Cultura (muestra)', slug: 'muestra-cultura', description: 'Etiqueta ficticia de muestra.' },
  { name: 'Barrios (muestra)', slug: 'muestra-barrios', description: 'Etiqueta ficticia de muestra.' },
]

const authorSeed: Pick<Author, 'displayName' | 'slug' | 'biography'> = {
  displayName: 'Redacción de muestra',
  slug: 'redaccion-de-muestra',
  biography: 'Perfil ficticio creado únicamente para contenido de prueba.',
}

type ArticleSeed = {
  title: string
  slug: string
  excerpt: string
  bodyText: string
  categorySlug: string
  tagSlugs: string[]
}

const articleSeeds: ArticleSeed[] = [
  {
    title: 'Muestra: una biblioteca barrial imagina su próximo espacio',
    slug: 'muestra-biblioteca-barrial-nuevo-espacio',
    excerpt: 'Nota ficticia para revisar tarjetas, páginas de artículo y relaciones editoriales.',
    bodyText:
      'Este contenido es completamente ficticio y solo sirve como muestra para el entorno local. En la historia imaginaria, un grupo de vecinos diseña una biblioteca con rincones de lectura y talleres abiertos.',
    categorySlug: 'muestra-comunidad',
    tagSlugs: ['muestra-barrios', 'muestra-educacion'],
  },
  {
    title: 'Muestra: estudiantes preparan una feria de experimentos',
    slug: 'muestra-estudiantes-feria-experimentos',
    excerpt: 'Ejemplo ficticio sobre una actividad escolar de ciencia y aprendizaje.',
    bodyText:
      'La feria y sus participantes no existen. Esta nota de prueba describe, de manera inventada, estaciones de experimentos sencillos preparadas por estudiantes para compartir preguntas y observaciones.',
    categorySlug: 'muestra-ciencia-educacion',
    tagSlugs: ['muestra-ciencia', 'muestra-educacion'],
  },
  {
    title: 'Muestra: un ciclo imaginario reúne música y relatos',
    slug: 'muestra-ciclo-musica-relatos',
    excerpt: 'Texto ficticio de ejemplo para probar el flujo editorial en borrador.',
    bodyText:
      'Este ciclo cultural es inventado y no anuncia un evento real. El ejemplo propone encuentros breves donde artistas imaginarios comparten canciones y relatos de distintos lugares.',
    categorySlug: 'muestra-cultura',
    tagSlugs: ['muestra-cultura'],
  },
]

const lexicalBody = (text: string): NonNullable<Article['body']> => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [
      {
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: [
          { type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 },
        ],
      },
    ],
  },
})

const validateSeedEnvironment = (): void => {
  if (process.env.NODE_ENV !== 'development') {
    throw new Error('Refusing to seed: NODE_ENV must be exactly "development".')
  }

  if (process.env.SEED_SAMPLE_DATA !== 'true') {
    throw new Error('Refusing to seed: set SEED_SAMPLE_DATA=true to explicitly opt in.')
  }

  const databaseURLValue = process.env.DATABASE_URL
  if (!databaseURLValue) {
    throw new Error('Refusing to seed: DATABASE_URL is required.')
  }

  let databaseURL: URL
  try {
    databaseURL = new URL(databaseURLValue)
  } catch {
    throw new Error('Refusing to seed: DATABASE_URL must be a valid PostgreSQL URL.')
  }

  if (
    !['postgres:', 'postgresql:'].includes(databaseURL.protocol) ||
    !databaseURL.hostname
  ) {
    throw new Error('Refusing to seed: DATABASE_URL must include a PostgreSQL hostname.')
  }

  const confirmedHost = process.env.SEED_SAMPLE_DATABASE_HOST
  if (!confirmedHost) {
    throw new Error(
      'Refusing to seed: set SEED_SAMPLE_DATABASE_HOST to the exact hostname in DATABASE_URL.',
    )
  }

  if (confirmedHost !== databaseURL.hostname) {
    throw new Error(
      `Refusing to seed: SEED_SAMPLE_DATABASE_HOST does not match DATABASE_URL hostname "${databaseURL.hostname}".`,
    )
  }
}

const findCategoryId = async (payload: Payload, slug: string): Promise<number | undefined> => {
  const result = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return result.docs[0]?.id
}

const findTagId = async (payload: Payload, slug: string): Promise<number | undefined> => {
  const result = await payload.find({
    collection: 'tags',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return result.docs[0]?.id
}

const findAuthor = async (payload: Payload, slug: string): Promise<Author | undefined> => {
  const result = await payload.find({
    collection: 'authors',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return result.docs[0]
}

const requireID = (ids: Map<string, number>, slug: string, kind: string): number => {
  const id = ids.get(slug)
  if (id === undefined) {
    throw new Error(`Sample article refers to an unknown ${kind} slug: ${slug}`)
  }
  return id
}

const seedSampleContent = async (payload: Payload): Promise<void> => {
  const categoryIDs = new Map<string, number>()
  for (const category of categorySeeds) {
    const existingID = await findCategoryId(payload, category.slug)
    const id =
      existingID ??
      (
        await payload.create({
          collection: 'categories',
          data: category,
          overrideAccess: true,
          depth: 0,
        })
      ).id
    categoryIDs.set(category.slug, id)
  }

  const tagIDs = new Map<string, number>()
  for (const tag of tagSeeds) {
    const existingID = await findTagId(payload, tag.slug)
    const id =
      existingID ??
      (
        await payload.create({
          collection: 'tags',
          data: tag,
          overrideAccess: true,
          depth: 0,
        })
      ).id
    tagIDs.set(tag.slug, id)
  }

  const existingAuthor = await findAuthor(payload, authorSeed.slug)
  const author =
    existingAuthor ??
    (await payload.create({
      collection: 'authors',
      data: authorSeed,
      overrideAccess: true,
      depth: 0,
    }))

  let createdArticles = 0
  for (const article of articleSeeds) {
    const existing = await payload.find({
      collection: 'articles',
      where: { slug: { equals: article.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existing.docs[0]) continue

    await payload.create({
      collection: 'articles',
      data: {
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        body: lexicalBody(article.bodyText),
        categories: [requireID(categoryIDs, article.categorySlug, 'category')],
        tags: article.tagSlugs.map((slug) => requireID(tagIDs, slug, 'tag')),
        author: author.id,
        editorialStatus: 'draft',
      },
      overrideAccess: true,
      depth: 0,
    })
    createdArticles += 1
  }

  payload.logger.info(
    `Sample content ready. Categories: ${categorySeeds.length}, tags: ${tagSeeds.length}, author reused or created, articles created: ${createdArticles}.`,
  )
}

const main = async (): Promise<void> => {
  // Validate before importing Payload config, which loads database settings, or opening a connection.
  validateSeedEnvironment()

  const { default: config } = await import('../src/payload.config')
  const payload = await getPayload({ config: await config })

  try {
    await seedSampleContent(payload)
  } finally {
    await payload.destroy()
  }
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
