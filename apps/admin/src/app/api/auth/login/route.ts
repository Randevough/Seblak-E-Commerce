import { signJWT } from '@/lib/jwt'
import { verifyPassword } from '@/lib/password'
import prisma from '@/lib/prisma'
import { getErrorResponse } from '@/lib/utils'
import { NextRequest, NextResponse } from 'next/server'
import { z, ZodError } from 'zod'

const loginSchema = z.object({
   email: z.string().trim().email('Invalid email address'),
   password: z.string().min(1, 'Password is required'),
})

export async function POST(req: NextRequest) {
   try {
      if (!process.env.JWT_SECRET_KEY) {
         console.error('JWT secret key is missing')
         return getErrorResponse(500, 'Internal Server Error')
      }

      const body = await req.json()
      const parsed = loginSchema.parse(body)
      const email = parsed.email.toLowerCase()

      const owner = await prisma.owner.findUnique({
         where: { email },
      })

      if (!owner || !verifyPassword(parsed.password, owner.passwordHash)) {
         return getErrorResponse(401, 'Invalid email or password')
      }

      const expiryMinutes = 30 * 24 * 60
      const tokenMaxAge = expiryMinutes * 60
      const token = await signJWT({ sub: owner.id }, { exp: `${expiryMinutes}m` })

      const response = NextResponse.json(
         {
            status: 'success',
            owner: {
               id: owner.id,
               email: owner.email,
               name: owner.name,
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
