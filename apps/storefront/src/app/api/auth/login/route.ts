import { signJWT } from '@/lib/jwt'
import { GuestCartItemInput, mergeGuestCart } from '@/lib/options'
import { verifyPassword } from '@/lib/password'
import prisma from '@/lib/prisma'
import { getErrorResponse } from '@/lib/utils'
import { NextRequest, NextResponse } from 'next/server'
import { z, ZodError } from 'zod'

const loginSchema = z.object({
   email: z.string().trim().email('Invalid email address'),
   password: z.string().min(1, 'Password is required'),
   cart: z
      .object({
         items: z.array(z.any()).optional(),
      })
      .optional(),
})

export async function POST(req: NextRequest) {
   try {
      const body = await req.json()
      const parsed = loginSchema.parse(body)
      const email = parsed.email.toLowerCase()

      const user = await prisma.user.findUnique({
         where: { email },
      })

      if (!user || !verifyPassword(parsed.password, user.passwordHash)) {
         return getErrorResponse(401, 'Invalid email or password')
      }

      if (user.isBanned) {
         return getErrorResponse(403, 'Account is suspended')
      }

      if (parsed.cart?.items?.length) {
         await mergeGuestCart(user.id, parsed.cart.items as GuestCartItemInput[])
      } else {
         await prisma.cart.upsert({
            where: { userId: user.id },
            create: { userId: user.id },
            update: {},
         })
      }

      const expiryMinutes = 30 * 24 * 60
      const tokenMaxAge = expiryMinutes * 60
      const token = await signJWT({ sub: user.id }, { exp: `${expiryMinutes}m` })

      const response = NextResponse.json(
         {
            status: 'success',
            user: {
               id: user.id,
               email: user.email,
               name: user.name,
            },
         },
         { status: 200 }
      )

      response.cookies.set({
         name: 'token',
         value: token,
         httpOnly: true,
         path: '/',
         secure: process.env.NODE_ENV !== 'development',
         maxAge: tokenMaxAge,
      })
      response.cookies.set({
         name: 'logged-in',
         value: 'true',
         path: '/',
         maxAge: tokenMaxAge,
      })

      return response
   } catch (error: any) {
      if (error instanceof ZodError) {
         return getErrorResponse(400, 'Validation failed', error)
      }
      return getErrorResponse(500, error?.message || 'Internal error')
   }
}
