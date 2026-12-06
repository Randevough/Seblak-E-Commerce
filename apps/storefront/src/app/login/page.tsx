import config from '@/config/site'
import { Flame } from 'lucide-react'
import { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'

import { UserAuthForm } from './components/user-auth-form'

export const metadata: Metadata = {
   title: 'Masuk & Daftar | Seblak Nampol',
   description: 'Masuk atau daftar akun Seblak Nampol untuk mulai memesan.',
}

export default function AuthenticationPage() {
   return (
      <div className="container relative min-h-screen flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
         <div className="relative hidden h-full flex-col bg-zinc-900 p-10 text-white dark:border-r lg:flex">
            <div className="absolute inset-0 bg-gradient-to-br from-[#D92D20] via-[#EA580C] to-[#1C1917] opacity-90" />
            <Link
               href="/"
               className="relative z-20 flex items-center gap-2 text-lg font-bold tracking-tight"
            >
               <Flame className="h-6 w-6" />
               {config.name}
            </Link>
            <div className="relative z-20 mt-auto">
               <blockquote className="space-y-2">
                  <p className="text-lg font-medium">
                     &ldquo;Kuah seblak rempahnya nendang, topping melimpah, dan
                     level pedasnya bisa diatur sesuai selera.&rdquo;
                  </p>
                  <footer className="text-sm text-white/80">
                     Kedai Seblak Nampol — Pedasnya Bikin Nagih
                  </footer>
               </blockquote>
            </div>
         </div>
         <div className="p-8">
            <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[380px]">
               <div className="flex flex-col space-y-2 text-center">
                  <h1 className="text-2xl font-bold tracking-tight">
                     Selamat Datang
                  </h1>
                  <p className="text-sm text-muted-foreground">
                     Masuk atau buat akun baru untuk memesan seblak favoritmu.
                  </p>
               </div>
               <Suspense fallback={<div className="h-48 animate-pulse rounded-lg bg-muted" />}>
                  <UserAuthForm />
               </Suspense>
               <p className="px-6 text-center text-xs text-muted-foreground">
                  Dengan melanjutkan, kamu menyetujui{' '}
                  <Link
                     href="/privacy"
                     className="underline underline-offset-4 hover:text-primary"
                  >
                     Kebijakan Privasi
                  </Link>{' '}
                  Seblak Nampol.
               </p>
            </div>
         </div>
      </div>
   )
}
