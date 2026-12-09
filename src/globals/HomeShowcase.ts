import type { GlobalConfig } from 'payload'
import { revalidatePath } from 'next/cache'

import { isContentEditor } from '@/access/roles'

/**
 * بخش ویترین (Showcase) صفحه‌ی اصلی — سکشن Pin+Snap دو ستونه. هر ردیف `items` یک فریم است:
 * تصویر اتمسفریک (ستون چپ / نیمه‌ی بالای موبایل) + برش تمیز محصول و کارت متن (ستون راست).
 * اگر لیست خالی باشد، سایت از مقادیر پیش‌فرض کد (`lib/data/home-showcase.ts`) استفاده می‌کند.
 * مقادیر پیش‌فرض با `npm run seed:showcase` در پنل ساخته می‌شوند.
 */
export const HomeShowcase: GlobalConfig = {
  slug: 'home-showcase',
  label: 'ویترین صفحه‌ی اصلی',
  access: {
    read: () => true,
    update: isContentEditor,
  },
  hooks: {
    afterChange: [
      () => {
        // در اسکریپت‌های CLI (seed) محیط Next وجود ندارد؛ آنجا خطا بی‌اهمیت است.
        try {
          revalidatePath('/', 'layout')
        } catch {
          /* no-op */
        }
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'eyebrow',
          label: 'برچسب بالای عنوان',
          type: 'text',
          localized: true,
          admin: { width: '50%', description: 'خالی = «کالکشن» / «Collection».' },
        },
        {
          name: 'linkLabel',
          label: 'متن دکمه',
          type: 'text',
          localized: true,
          admin: { width: '50%', description: 'خالی = «مشاهده‌ی محصول» / «View product».' },
        },
      ],
    },
    {
      name: 'items',
      label: 'فریم‌های ویترین',
      type: 'array',
      labels: { singular: 'فریم', plural: 'فریم‌ها' },
      admin: {
        description:
          'ترتیب ردیف‌ها همان ترتیب نمایش است. اگر هیچ فریمی ثبت نشود، مقادیر پیش‌فرض سایت نمایش داده می‌شود.',
        initCollapsed: true,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'title',
              label: 'عنوان',
              type: 'text',
              localized: true,
              required: true,
              admin: { width: '50%' },
            },
            {
              name: 'description',
              label: 'توضیح کوتاه',
              type: 'text',
              localized: true,
              admin: { width: '50%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'product',
              label: 'محصول مقصد دکمه',
              type: 'relationship',
              relationTo: 'products',
              admin: { width: '50%', description: 'دکمه به صفحه‌ی این محصول می‌رود.' },
            },
            {
              name: 'link',
              label: 'لینک دلخواه (اختیاری)',
              type: 'text',
              admin: {
                width: '50%',
                description: 'فقط وقتی محصول انتخاب نشده؛ مثلاً /products. خالی = /products.',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'sceneImage',
              label: 'تصویر اتمسفریک (ستون چپ)',
              type: 'upload',
              relationTo: 'media',
              required: true,
              admin: {
                width: '50%',
                description: 'عکس صندلی در فضا؛ تمام‌قد و Cover نمایش داده می‌شود (حدوداً عمودی).',
              },
            },
            {
              name: 'productImage',
              label: 'تصویر محصول (ستون راست)',
              type: 'upload',
              relationTo: 'media',
              required: true,
              admin: {
                width: '50%',
                description: 'برش تمیز محصول، ترجیحاً PNG/WebP با پس‌زمینه‌ی شفاف.',
              },
            },
          ],
        },
      ],
    },
  ],
}
