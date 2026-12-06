import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { NextResponse } from 'next/server'

export async function GET(
   req: Request,
   { params }: { params: { productId: string } }
) {
   try {
      const userId = req.headers.get('X-USER-ID')

      if (!userId) {
         return new NextResponse('Unauthorized', { status: 401 })
      }

      if (!params.productId) {
         return new NextResponse('Product id is required', { status: 400 })
      }

      const product = await prisma.product.findUniqueOrThrow({
         where: {
            id: params.productId,
         },
         include: {
            brand: true,
            categories: true,
         },
      })

      return NextResponse.json(product)
   } catch (error) {
      console.error('[PRODUCT_GET]', error)
      return new NextResponse('Internal error', { status: 500 })
   }
}

export async function DELETE(
   req: Request,
   { params }: { params: { productId: string } }
) {
   try {
      const userId = req.headers.get('X-USER-ID')

      if (!userId) {
         return new NextResponse('Unauthorized', { status: 401 })
      }

      const product = await prisma.product.delete({
         where: {
            id: params.productId,
         },
      })

      return NextResponse.json(product)
   } catch (error) {
      console.error('[PRODUCT_DELETE]', error)
      return new NextResponse('Internal error', { status: 500 })
   }
}

export async function PATCH(
   req: Request,
   { params }: { params: { productId: string } }
) {
   try {
      if (!params.productId) {
         return new NextResponse('Product Id is required', { status: 400 })
      }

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

      const data: Prisma.ProductUpdateInput = {}

      if (typeof title === 'string' && title.trim()) data.title = title.trim()
      if (description !== undefined) {
         data.description = typeof description === 'string' ? description : null
      }
      if (Array.isArray(images)) {
         data.images = images.filter(
            (u): u is string => typeof u === 'string' && u.trim().length > 0
         )
      }
      if (price !== undefined && !Number.isNaN(Number(price))) {
         data.price = Number(price)
      }
      if (discount !== undefined && !Number.isNaN(Number(discount))) {
         data.discount = Number(discount)
      }
      if (stock !== undefined && !Number.isNaN(Number(stock))) {
         data.stock = Math.max(0, Math.floor(Number(stock)))
      }
      if (typeof isFeatured === 'boolean') data.isFeatured = isFeatured
      if (typeof isAvailable === 'boolean') data.isAvailable = isAvailable
      if (metadata !== undefined) {
         data.metadata =
            metadata === null
               ? Prisma.JsonNull
               : (metadata as Prisma.InputJsonValue)
      }
      if (typeof brandId === 'string' && brandId.trim()) {
         data.brand = { connect: { id: brandId.trim() } }
      }
      if (typeof categoryId === 'string' && categoryId.trim() && categoryId !== '---') {
         data.categories = { set: [{ id: categoryId.trim() }] }
      }

      const product = await prisma.product.update({
         where: {
            id: params.productId,
         },
         data,
         include: {
            brand: true,
            categories: true,
         },
      })

      return NextResponse.json(product)
   } catch (error) {
      console.error('[PRODUCT_PATCH]', error)
      return new NextResponse('Internal error', { status: 500 })
   }
}
