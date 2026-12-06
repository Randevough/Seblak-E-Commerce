import { verifyJWT } from '@/lib/jwt'
import { getErrorResponse } from '@/lib/utils'
import { NextRequest, NextResponse } from 'next/server'

export async function middleware(req: NextRequest) {
   const { pathname } = req.nextUrl

   if (pathname.startsWith('/api/auth')) {
      return NextResponse.next()
   }

   if (
      req.method === 'GET' &&
      (pathname === '/api/toppings' || pathname === '/api/toppings/')
   ) {
      return NextResponse.next()
   }

   function isTargetingAPI() {
      return pathname.startsWith('/api')
   }

   function getToken() {
      let token: string | undefined

      if (req.cookies.has('token')) {
         token = req.cookies.get('token')?.value
      } else if (req.headers.get('Authorization')?.startsWith('Bearer ')) {
         token = req.headers.get('Authorization')?.substring(7)
      }

      return token
   }

   const token = getToken()

   if (!token) {
      if (isTargetingAPI()) return getErrorResponse(401, 'INVALID TOKEN')

      return NextResponse.redirect(new URL('/login', req.url))
   }

   const response = NextResponse.next()

   try {
      const payload = await verifyJWT<{ sub: string }>(token)
      if (!payload?.sub) {
         throw new Error('Invalid token payload')
      }
      response.headers.set('X-USER-ID', payload.sub)
   } catch (error) {
      if (isTargetingAPI()) {
         return getErrorResponse(401, 'UNAUTHORIZED')
      }

      const redirect = NextResponse.redirect(new URL('/login', req.url))
      redirect.cookies.delete('token')
      redirect.cookies.delete('logged-in')
      return redirect
   }

   return response
}

export const config = {
   matcher: ['/profile/:path*', '/checkout/:path*', '/api/:path*'],
}
