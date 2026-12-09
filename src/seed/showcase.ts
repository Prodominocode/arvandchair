/**
 * Seed ویترین صفحه‌ی اصلی — همان مقادیر پیش‌فرضی که سایت وقتی Global خالی است نشان می‌دهد
 * (محصولات شاخص + فریم‌های ثابت مثل «سیلور») را با آپلود تصاویرشان در Global «ویترین صفحه‌ی اصلی»
 * پنل می‌ریزد. اجرا: `npm run seed:showcase`.
 *
 * فقط همین Global را بازنویسی می‌کند (ویرایش‌های قبلی پنل روی ویترین از بین می‌رود). تصویرهایی
 * که قبلاً با همین نام فایل در Media هستند دوباره آپلود نمی‌شوند.
 */

import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload, type Payload } from 'payload'

import config from '../payload.config'
import {
  DEFAULT_SHOWCASE_EXTRA_ITEMS,
  DEFAULT_SHOWCASE_IMAGES,
} from '../lib/data/home-showcase.shared'

type Id = number | string
type Locale = 'fa' | 'en'
type Localized = Record<Locale, string>

const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public')

function createMediaRegistry(payload: Payload) {
  const bySrc = new Map<string, Id>()
  return async function media(src: string, alt: string): Promise<Id> {
    const cached = bySrc.get(src)
    if (cached !== undefined) return cached

    const filename = `showcase-${path.basename(src)}`
    const { docs } = await payload.find({
      collection: 'media',
      where: { filename: { equals: filename } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const filePath = path.join(publicDir, src)
    let id = docs[0]?.id
    if (id === undefined) {
      const created = await payload.create({
        collection: 'media',
        locale: 'fa',
        data: { alt },
        file: {
          data: await readFile(filePath),
          mimetype: 'image/webp',
          name: filename,
          size: (await stat(filePath)).size,
        },
        overrideAccess: true,
      })
      id = created.id
    }
    bySrc.set(src, id)
    return id
  }
}

type Item = {
  title: Localized
  description: Localized
  product: Id | null
  link: string | null
  scene: string
  image: string
}

async function main() {
  const payload = await getPayload({ config })
  const media = createMediaRegistry(payload)

  payload.logger.info('Seed: home showcase…')

  // همان قانون getFeaturedProducts: اولین محصول هر دسته به ترتیب درج
  const { docs: products } = (await payload.find({
    collection: 'products',
    locale: 'all',
    depth: 0,
    pagination: false,
    sort: 'id',
    overrideAccess: true,
  })) as unknown as {
    docs: Array<{
      id: Id
      category: Id | { id: Id }
      title: Partial<Localized>
      shortDescription: Partial<Localized>
    }>
  }
  const localized = (v: Partial<Localized>): Localized => ({
    fa: v.fa ?? '',
    en: v.en || v.fa || '',
  })
  const seen = new Set<string>()
  const items: Item[] = []
  for (const product of products) {
    if (items.length >= DEFAULT_SHOWCASE_IMAGES.length) break
    const cat = String(
      typeof product.category === 'object' ? product.category.id : product.category,
    )
    if (seen.has(cat)) continue
    seen.add(cat)
    const images = DEFAULT_SHOWCASE_IMAGES[items.length]!
    items.push({
      title: localized(product.title),
      description: localized(product.shortDescription),
      product: product.id,
      link: null,
      scene: images.scene,
      image: images.product,
    })
  }
  for (const extra of DEFAULT_SHOWCASE_EXTRA_ITEMS) {
    items.push({
      title: extra.title,
      description: extra.description,
      product: null,
      link: extra.href,
      scene: extra.scene,
      image: extra.product,
    })
  }

  const mediaIds: Array<{ scene: Id; image: Id }> = []
  for (const item of items) {
    mediaIds.push({
      scene: await media(item.scene, `${item.title.fa} — صحنه`),
      image: await media(item.image, item.title.fa),
    })
  }

  const build = (locale: Locale) =>
    items.map((item, i) => ({
      title: item.title[locale],
      description: item.description[locale],
      product: item.product,
      link: item.link,
      sceneImage: mediaIds[i]!.scene,
      productImage: mediaIds[i]!.image,
    }))

  const fa = (await payload.updateGlobal({
    slug: 'home-showcase',
    locale: 'fa',
    data: { items: build('fa') } as never,
    overrideAccess: true,
  })) as unknown as { items?: Array<{ id?: string | null }> | null }

  // id ردیف‌های سند fa روی داده‌ی en (وگرنه Payload ردیف‌ها را از نو می‌سازد)
  const faRows = fa.items ?? []
  await payload.updateGlobal({
    slug: 'home-showcase',
    locale: 'en',
    data: { items: build('en').map((row, i) => ({ ...row, id: faRows[i]?.id })) } as never,
    overrideAccess: true,
  })

  payload.logger.info(`Seed: home showcase done — ${items.length} items.`)
  process.exit(0)
}

// Top-level await: `payload run` بلافاصله بعد از import ماژول process را می‌بندد.
try {
  await main()
} catch (error) {
  console.error(error)
  process.exit(1)
}
