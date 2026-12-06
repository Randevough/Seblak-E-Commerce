import { UserAuthForm } from '@/app/login/components/user-auth-form'
import config from '@/config/site'
import { Flame } from 'lucide-react'
import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
   title: 'Login Admin | Seblak Nampol',
   description: 'Masuk ke panel admin Seblak Nampol.',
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
                     &ldquo;Kelola menu seblak, varian level pedas, topping, dan
                     pesanan pelanggan dalam satu dashboard.&rdquo;
                  </p>
                  <footer className="text-sm text-white/80">
                     Seblak Nampol Admin Panel
                  </footer>
               </blockquote>
            </div>
         </div>
         <div className="p-8">
            <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[360px]">
               <div className="flex flex-col space-y-2 text-center">
                  <h1 className="text-2xl font-bold tracking-tight">
                     Login Admin
                  </h1>
                  <p className="text-sm text-muted-foreground">
                     Masukkan email dan password admin untuk melanjutkan.
                  </p>
               </div>
               <UserAuthForm />
            </div>
         </div>
      </div>
   )
}
