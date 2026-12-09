/**
 * ویترین صفحه‌ی اصلی — Global `home-showcase` در پنل. اگر لیست فریم‌ها خالی بود (یا دیتابیس در
 * دسترس نبود) مقادیر پیش‌فرض کد برمی‌گردد: محصولات شاخص + فریم‌های ثابت `home-showcase.shared.ts`.
 */

import { cache } from 'react'

import type { ShowcaseProduct } from '@/app/(frontend)/[locale]/showcase-section'
import type { AppLocale } from '@/i18n/routing'
import { getCategories } from './categories'
import { DEFAULT_SHOWCASE_EXTRA_ITEMS, DEFAULT_SHOWCASE_IMAGES } from './home-showcase.shared'
import { getFeaturedProducts, getProductById } from './products'
import { getPayloadClient, relationId, toImage, toLocalized, type LocalizedValue } from './payload'

type RawItem = {
  id?: string | null
  title: LocalizedValue
  description?: LocalizedValue
  product?: unknown
  link?: string | null
  sceneImage?: unknown
  productImage?: unknown
}

export type HomeShowcase = {
  items: ShowcaseProduct[]
  /** خالی = متن پیش‌فرض i18n */
  eyebrow: string
  linkLabel: string
}

async function productHref(productId: string, locale: AppLocale): Promise<string | null> {
  const product = await getProductById(productId)
  if (!product) return null
  const category = (await getCategories()).find((c) => c.id === product.categoryId)
  return `/products/${category?.slug[locale] ?? ''}/${product.slug[locale]}`
}

async function getDefaultItems(locale: AppLocale): Promise<ShowcaseProduct[]> {
  const featured = await getFeaturedProducts(DEFAULT_SHOWCASE_IMAGES.length)
  const items = await Promise.all(
    featured.map(async (product, i): Promise<ShowcaseProduct> => {
      const images = DEFAULT_SHOWCASE_IMAGES[i % DEFAULT_SHOWCASE_IMAGES.length]!
      return {
        id: product.id,
        title: product.title[locale],
        description: product.shortDescription[locale],
        href: (await productHref(product.id, locale)) ?? '/products',
        sceneImage: images.scene,
        productImage: images.product,
      }
    }),
  )
  return [
    ...items,
    ...DEFAULT_SHOWCASE_EXTRA_ITEMS.map((item) => ({
      id: item.key,
      title: item.title[locale],
      description: item.description[locale],
      href: item.href,
      sceneImage: item.scene,
      productImage: item.product,
    })),
  ]
}

export const getHomeShowcase = cache(async (locale: AppLocale): Promise<HomeShowcase> => {
  try {
    const payload = await getPayloadClient()
    const doc = (await payload.findGlobal({
      slug: 'home-showcase',
      locale: 'all',
      depth: 1,
    })) as unknown as {
      eyebrow?: LocalizedValue
      linkLabel?: LocalizedValue
      items?: RawItem[] | null
    }

    const resolved = await Promise.all(
      (doc.items ?? []).map(async (item, index): Promise<ShowcaseProduct | null> => {
        const scene = toImage(item.sceneImage, undefined, '').src
        const product = toImage(item.productImage, undefined, '').src
        if (!scene || !product) return null // فریم بدون هر دو تصویر ساخته نمی‌شود

        const productId = relationId(item.product)
        const href =
          (productId && (await productHref(productId, locale))) || item.link?.trim() || '/products'
        return {
          id: item.id ?? `showcase-${index + 1}`,
          title: toLocalized(item.title)[locale],
          description: toLocalized(item.description)[locale],
          href,
          sceneImage: scene,
          productImage: product,
        }
      }),
    )
    const items = resolved.filter((item): item is ShowcaseProduct => item !== null)

    return {
      items: items.length ? items : await getDefaultItems(locale),
      eyebrow: toLocalized(doc.eyebrow)[locale],
      linkLabel: toLocalized(doc.linkLabel)[locale],
    }
  } catch {
    return { items: await getDefaultItems(locale), eyebrow: '', linkLabel: '' }
  }
})
