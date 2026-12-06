import { signJWT } from '@/lib/jwt'
import { GuestCartItemInput, mergeGuestCart } from '@/lib/options'
import { hashPassword } from '@/lib/password'
import prisma from '@/lib/prisma'
import { getErrorResponse } from '@/lib/utils'
import { NextRequest, NextResponse } from 'next/server'
import { z, ZodError } from 'zod'

const registerSchema = z.object({
   name: z.string().trim().min(1, 'Name is required').max(100),
   email: z.string().trim().email('Invalid email address'),
   password: z.string().min(6, 'Password must be at least 6 characters').max(128),
   cart: z
      .object({
         items: z.array(z.any()).optional(),
      })
      .optional(),
})

export async function POST(req: NextRequest) {
   try {
      const body = await req.json()
      const parsed = registerSchema.parse(body)
      const email = parsed.email.toLowerCase()

      const existing = await prisma.user.findUnique({
         where: { email },
         select: { id: true },
      })

      if (existing) {
         return getErrorResponse(409, 'Email is already registered')
      }

      const passwordHash = hashPassword(parsed.password)

      const user = await prisma.user.create({
         data: {
            email,
            name: parsed.name,
            passwordHash,
            isEmailVerified: true,
            cart: {
               create: {},
            },
         },
         select: {
            id: true,
            email: true,
            name: true,
         },
      })

      if (parsed.cart?.items?.length) {
         await mergeGuestCart(user.id, parsed.cart.items as GuestCartItemInput[])
      }

      const expiryMinutes = 30 * 24 * 60
      const tokenMaxAge = expiryMinutes * 60
      const token = await signJWT({ sub: user.id }, { exp: `${expiryMinutes}m` })

      const response = NextResponse.json(
         {
            status: 'success',
            user,
         },
         { status: 201 }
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
