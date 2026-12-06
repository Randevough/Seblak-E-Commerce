import { resolveItemOptions } from '@/lib/options'
import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'

const cartInclude = {
   items: {
      include: {
         product: {
            include: {
               brand: true,
               categories: true,
            },
         },
      },
      orderBy: {
         id: 'asc' as const,
      },
   },
}

export async function GET(req: Request) {
   try {
      const userId = req.headers.get('X-USER-ID')

      if (!userId) {
         return new NextResponse('Unauthorized', { status: 401 })
      }

      const cart = await prisma.cart.upsert({
         where: { userId },
         create: { userId },
         update: {},
         include: cartInclude,
      })

      return NextResponse.json(cart)
   } catch (error) {
      console.error('[GET_CART]', error)
      return new NextResponse('Internal error', { status: 500 })
   }
}

export async function POST(req: Request) {
   try {
      const userId = req.headers.get('X-USER-ID')

      if (!userId) {
         return new NextResponse('Unauthorized', { status: 401 })
      }

      const body = await req.json()
      const {
         productId,
         count,
         spiceLevel,
         portion,
         variant,
         toppingIds,
         note,
         optionKey,
      } = body

      if (!productId || typeof productId !== 'string') {
         return new NextResponse('productId is required', { status: 400 })
      }

      if (typeof count !== 'number' || Number.isNaN(count)) {
         return new NextResponse('count must be a number', { status: 400 })
      }

      await prisma.cart.upsert({
         where: { userId },
         create: { userId },
         update: {},
      })

      const hasExplicitOptionKey = typeof optionKey === 'string'

      if (hasExplicitOptionKey) {
         if (count < 1) {
            await prisma.cartItem.deleteMany({
               where: {
                  cartId: userId,
                  productId,
                  optionKey,
               },
            })
         } else {
            const existing = await prisma.cartItem.findUnique({
               where: {
                  UniqueCartItem: {
                     cartId: userId,
                     productId,
                     optionKey,
                  },
               },
            })

            if (existing) {
               await prisma.cartItem.update({
                  where: { id: existing.id },
                  data: { count: Math.floor(count) },
               })
            } else {
               const resolved = await resolveItemOptions(productId, {
                  spiceLevel,
                  portion,
                  variant,
                  toppingIds,
                  note,
               })
               if (!resolved) {
                  return new NextResponse('Product not found', { status: 404 })
               }

               await prisma.cartItem.upsert({
                  where: {
                     UniqueCartItem: {
                        cartId: userId,
                        productId,
                        optionKey: resolved.optionKey,
                     },
                  },
                  update: {
                     count: Math.floor(count),
                     unitExtra: resolved.unitExtra,
                     options: resolved.options,
                  },
                  create: {
                     cartId: userId,
                     productId,
                     count: Math.floor(count),
                     optionKey: resolved.optionKey,
                     unitExtra: resolved.unitExtra,
                     options: resolved.options,
                  },
               })
            }
         }
      } else {
         const resolved = await resolveItemOptions(productId, {
            spiceLevel,
            portion,
            variant,
            toppingIds,
            note,
         })

         if (!resolved) {
            return new NextResponse('Product not found', { status: 404 })
         }

         if (count < 1) {
            await prisma.cartItem.deleteMany({
               where: {
                  cartId: userId,
                  productId,
                  optionKey: resolved.optionKey,
               },
            })
         } else {
            await prisma.cartItem.upsert({
               where: {
                  UniqueCartItem: {
                     cartId: userId,
                     productId,
                     optionKey: resolved.optionKey,
                  },
               },
               update: {
                  count: Math.floor(count),
                  unitExtra: resolved.unitExtra,
                  options: resolved.options,
               },
               create: {
                  cartId: userId,
                  productId,
                  count: Math.floor(count),
                  optionKey: resolved.optionKey,
                  unitExtra: resolved.unitExtra,
                  options: resolved.options,
               },
            })
         }
      }

      const cart = await prisma.cart.findUniqueOrThrow({
         where: { userId },
         include: cartInclude,
      })

      return NextResponse.json(cart)
   } catch (error) {
      console.error('[CART_POST]', error)
      return new NextResponse('Internal error', { status: 500 })
   }
}
