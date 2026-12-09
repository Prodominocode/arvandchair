/**
 * مقادیر پیش‌فرض ویترین صفحه‌ی اصلی — هم Fallback سایت (وقتی Global `home-showcase` خالی است)
 * و هم ورودی `npm run seed:showcase`. بدون import سمت سرور تا اسکریپت Seed هم بتواند بخواندش.
 */

import type { LocalizedText } from '@/lib/mock-data/types'

/** تصاویر فریم‌های محصولات شاخص (به ترتیب) — چپ: صحنه‌ی اتمسفریک، راست: برش محصول. */
export const DEFAULT_SHOWCASE_IMAGES: ReadonlyArray<{ scene: string; product: string }> = [
  {
    scene: '/images/landing1/product_slide01_pc.webp',
    product: '/images/landing1/product_01_03_pc.webp',
  },
  {
    scene: '/images/landing1/product_slide02_pc.webp',
    product: '/images/landing1/product_02_03_pc.webp',
  },
  {
    scene: '/images/landing1/product_slide03_pc.webp',
    product: '/images/landing1/product_03_03_pc.webp',
  },
  {
    scene: '/images/landing1/product_slide04_pc.webp',
    product: '/images/landing1/product_04_03_pc.webp',
  },
]

/** فریم‌های ثابتی که به محصول خاصی وصل نیستند و بعد از محصولات شاخص می‌آیند. */
export const DEFAULT_SHOWCASE_EXTRA_ITEMS: ReadonlyArray<{
  key: string
  title: LocalizedText
  description: LocalizedText
  href: string
  scene: string
  product: string
}> = [
  {
    key: 'silver',
    title: { fa: 'سیلور', en: 'Silver' },
    description: {
      fa: 'صندلی مدیریتی پشتی‌بلند با بدنه‌ی آلومینیومی براق',
      en: 'High-back executive chair with a polished aluminium frame',
    },
    href: '/products',
    scene: '/images/landing1/product_slide05_pc.webp',
    product: '/images/landing1/product_05_03_pc.webp',
  },
]
