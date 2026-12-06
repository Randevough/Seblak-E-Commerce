import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
   try {
      const userId = req.headers.get('X-USER-ID')

      if (!userId) {
         return new NextResponse('Unauthorized', { status: 401 })
      }

      const raw = await req.json()
      const payload = raw?.data ?? raw

      const {
         title,
         description,
         images,
         price,
         discount,
         stock,
         categoryId,
         brandId,
         isFeatured,
         isAvailable,
         metadata,
      } = payload ?? {}

      if (!title || typeof title !== 'string' || !title.trim()) {
         return new NextResponse('Title is required', { status: 400 })
      }

      const numericPrice = Number(price)
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
         return new NextResponse('Valid price is required', { status: 400 })
      }

      let resolvedBrandId = typeof brandId === 'string' && brandId.trim() ? brandId.trim() : null
      if (!resolvedBrandId) {
         const firstBrand = await prisma.brand.findFirst({ select: { id: true } })
         if (!firstBrand) {
            return new NextResponse('No brand available', { status: 400 })
         }
         resolvedBrandId = firstBrand.id
      }

      const product = await prisma.product.create({
         data: {
            title: title.trim(),
            description: typeof description === 'string' ? description : null,
            images: Array.isArray(images)
               ? images.filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
               : [],
            keywords: [],
            price: numericPrice,
            discount: Number(discount) || 0,
            stock: Math.max(0, Math.floor(Number(stock) || 0)),
            isFeatured: Boolean(isFeatured),
            isAvailable: Boolean(isAvailable),
            metadata:
               metadata === undefined
                  ? undefined
                  : metadata === null
                    ? Prisma.JsonNull
                    : (metadata as Prisma.InputJsonValue),
            brand: {
               connect: { id: resolvedBrandId },
            },
            ...(typeof categoryId === 'string' && categoryId.trim() && categoryId !== '---'
               ? {
                    categories: {
                       connect: { id: categoryId.trim() },
                    },
                 }
               : {}),
         },
         include: {
            brand: true,
            categories: true,
         },
      })

      return NextResponse.json(product, { status: 201 })
   } catch (error) {
      console.error('[PRODUCTS_POST]', error)
      return new NextResponse('Internal error', { status: 500 })
   }
}

export async function GET(req: Request) {
   try {
      const userId = req.headers.get('X-USER-ID')

      if (!userId) {
         return new NextResponse('Unauthorized', { status: 401 })
      }

      const { searchParams } = new URL(req.url)
      const categoryId = searchParams.get('categoryId') || undefined
      const isFeatured = searchParams.get('isFeatured')

      const products = await prisma.product.findMany({
         where: {
            ...(categoryId
               ? {
                    categories: {
                       some: { id: categoryId },
                    },
                 }
               : {}),
            ...(isFeatured !== null ? { isFeatured: isFeatured === 'true' } : {}),
         },
         include: {
            brand: true,
            categories: true,
         },
         orderBy: {
            createdAt: 'desc',
         },
      })

      return NextResponse.json(products)
   } catch (error) {
      console.error('[PRODUCTS_GET]', error)
      return new NextResponse('Internal error', { status: 500 })
   }
}
