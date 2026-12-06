import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
   try {
      const toppings = await prisma.topping.findMany({
         where: { isAvailable: true },
         orderBy: { price: 'asc' },
      })

      return NextResponse.json(toppings)
   } catch (error) {
      console.error('[TOPPINGS_GET]', error)
      return new NextResponse('Internal error', { status: 500 })
   }
}
