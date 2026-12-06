import config from '@/config/site'
import Mail from '@/emails/order_notification_owner'
import prisma from '@/lib/prisma'
import { sendMail } from '@persepolis/mail'
import { Prisma } from '@prisma/client'
import { render } from '@react-email/render'
import { randomBytes } from 'crypto'
import { NextResponse } from 'next/server'

const VALID_PAYMENT_METHODS = ['COD', 'Bank Transfer', 'QRIS'] as const
type PaymentMethod = (typeof VALID_PAYMENT_METHODS)[number]

class DiscountCodeExhaustedError extends Error {
   constructor() {
      super('Invalid or expired discount code')
      this.name = 'DiscountCodeExhaustedError'
   }
}

export async function GET(req: Request) {
   try {
      const userId = req.headers.get('X-USER-ID')

      if (!userId) {
         return new NextResponse('Unauthorized', { status: 401 })
      }

      const orders = await prisma.order.findMany({
         where: {
            userId,
         },
         orderBy: {
            createdAt: 'desc',
         },
         include: {
            address: true,
            payments: {
               include: {
                  provider: true,
               },
            },
            refund: true,
            orderItems: {
               include: {
                  product: true,
               },
            },
         },
      })

      return NextResponse.json(orders)
   } catch (error) {
      console.error('[ORDERS_GET]', error)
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
      const { addressId, paymentMethod, discountCode, notes } = body

      if (!addressId || typeof addressId !== 'string') {
         return NextResponse.json(
            { message: 'Address is required' },
            { status: 400 }
         )
      }

      if (
         !paymentMethod ||
         !VALID_PAYMENT_METHODS.includes(paymentMethod as PaymentMethod)
      ) {
         return NextResponse.json(
            { message: 'Invalid payment method' },
            { status: 400 }
         )
      }

      const address = await prisma.address.findFirst({
         where: {
            id: addressId,
            userId,
         },
      })

      if (!address) {
         return NextResponse.json(
            { message: 'Address not found' },
            { status: 400 }
         )
      }

      const cart = await prisma.cart.findUnique({
         where: { userId },
         include: {
            items: {
               include: {
                  product: true,
               },
            },
         },
      })

      if (!cart || cart.items.length === 0) {
         return NextResponse.json(
            { message: 'Cart is empty' },
            { status: 400 }
         )
      }

      let validDiscountCode: {
         id: string
         percent: number
         maxDiscountAmount: number
      } | null = null

      if (discountCode && typeof discountCode === 'string' && discountCode.trim()) {
         const now = new Date()
         const found = await prisma.discountCode.findFirst({
            where: {
               code: discountCode.trim(),
               stock: { gte: 1 },
               startDate: { lte: now },
               endDate: { gte: now },
            },
         })

         if (!found) {
            return NextResponse.json(
               { message: 'Invalid or expired discount code' },
               { status: 400 }
            )
         }

         validDiscountCode = {
            id: found.id,
            percent: found.percent,
            maxDiscountAmount: found.maxDiscountAmount,
         }
      }

      let total = 0
      let productDiscount = 0

      for (const item of cart.items) {
         total += (item.product.price + item.unitExtra) * item.count
         productDiscount += item.product.discount * item.count
      }

      let codeDiscount = 0
      if (validDiscountCode) {
         const baseAfterProductDiscount = Math.max(0, total - productDiscount)
         codeDiscount = Math.min(
            Math.round((baseAfterProductDiscount * validDiscountCode.percent) / 100),
            validDiscountCode.maxDiscountAmount
         )
      }

      const discount = Math.round(productDiscount + codeDiscount)
      const tax = 0
      const shipping = 0
      const payable = Math.max(0, Math.round(total - discount))
      const isPaid = paymentMethod !== 'COD'
      const paymentStatus = paymentMethod === 'COD' ? 'Processing' : 'Paid'
      const refId = 'SIM-' + randomBytes(4).toString('hex').toUpperCase()
      const cleanNotes =
         typeof notes === 'string' && notes.trim().length > 0
            ? notes.trim().slice(0, 500)
            : null

      const order = await prisma.$transaction(async (tx) => {
         if (validDiscountCode) {
            const decremented = await tx.discountCode.updateMany({
               where: {
                  id: validDiscountCode.id,
                  stock: { gte: 1 },
               },
               data: {
                  stock: { decrement: 1 },
               },
            })

            if (decremented.count === 0) {
               throw new DiscountCodeExhaustedError()
            }
         }

         const provider = await tx.paymentProvider.upsert({
            where: { title: paymentMethod },
            create: {
               title: paymentMethod,
               description: `Simulated ${paymentMethod} payment`,
               isActive: true,
            },
            update: {
               isActive: true,
            },
         })

         const createdOrder = await tx.order.create({
            data: {
               userId,
               addressId: address.id,
               discountCodeId: validDiscountCode?.id ?? null,
               status: 'Processing',
               paymentMethod,
               notes: cleanNotes,
               isPaid,
               total: Math.round(total),
               tax,
               shipping,
               discount,
               payable,
               orderItems: {
                  create: cart.items.map((item) => ({
                     productId: item.productId,
                     count: item.count,
                     price: item.product.price,
                     discount: item.product.discount,
                     unitExtra: item.unitExtra,
                     optionKey: item.optionKey,
                     options:
                        item.options === null
                           ? Prisma.JsonNull
                           : (item.options as Prisma.InputJsonValue),
                  })),
               },
               payments: {
                  create: {
                     providerId: provider.id,
                     userId,
                     status: paymentStatus,
                     isSuccessful: true,
                     payable,
                     refId,
                  },
               },
            },
            include: {
               orderItems: {
                  include: {
                     product: true,
                  },
               },
               payments: {
                  include: {
                     provider: true,
                  },
               },
               address: true,
            },
         })

         await tx.cartItem.deleteMany({
            where: { cartId: userId },
         })

         await tx.notification.create({
            data: {
               userId,
               content: `Pesanan #${createdOrder.number} berhasil dibuat (${paymentMethod}) dengan total Rp ${payable.toLocaleString('id-ID')}.`,
            },
         })

         return createdOrder
      })

      if (process.env.MAIL_SMTP_USER && process.env.MAIL_SMTP_PASS) {
         try {
            const owners = await prisma.owner.findMany()
            for (const owner of owners) {
               await sendMail({
                  name: config.name,
                  to: owner.email,
                  subject: 'An order was created.',
                  html: await render(
                     Mail({
                        id: order.id,
                        payable: payable.toFixed(0),
                        orderNum: order.number.toString(),
                     })
                  ),
               })
            }
         } catch (mailError) {
            console.error('[ORDER_MAIL_WARN]', mailError)
         }
      }

      return NextResponse.json(order, { status: 201 })
   } catch (error) {
      if (error instanceof DiscountCodeExhaustedError) {
         return NextResponse.json(
            { message: 'Discount code is no longer available' },
            { status: 400 }
         )
      }
      console.error('[ORDER_POST]', error)
      return new NextResponse('Internal error', { status: 500 })
   }
}