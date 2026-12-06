'use client'

import config from '@/config/site'
import { cn } from '@/lib/utils'
import { Flame } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navLinks = [
   { label: 'Semua Menu', href: '/products', match: '/products' },
   {
      label: 'Seblak Kuah',
      href: '/products?categories=Seblak%20Kuah',
      match: null,
   },
   {
      label: 'Minuman',
      href: '/products?categories=Minuman%20Segar',
      match: null,
   },
   {
      label: 'Pesanan Saya',
      href: '/profile/orders',
      match: '/profile/orders',
   },
]

export function MainNav() {
   const pathname = usePathname()

   return (
      <div className="hidden md:flex gap-6 items-center">
         <Link href="/" className="flex items-center gap-2.5 group">
            <span className="bg-primary text-white p-1.5 rounded-lg transition-transform duration-200 group-hover:scale-105">
               <Flame className="h-5 w-5" />
            </span>
            <span className="font-display font-extrabold text-lg tracking-tight">
               {config.name}
            </span>
         </Link>
         <nav className="flex items-center gap-1" aria-label="Menu utama">
            {navLinks.map((item) => {
               const active =
                  item.match &&
                  (pathname === item.match ||
                     pathname.startsWith(`${item.match}/`))
               return (
                  <Link
                     key={item.href}
                     href={item.href}
                     className={cn(
                        'px-3 py-2 rounded-xl text-sm transition-colors',
                        active
                           ? 'bg-primary/10 text-primary font-semibold'
                           : 'text-foreground/75 hover:text-foreground hover:bg-muted/70 font-medium'
                     )}
                  >
                     {item.label}
                  </Link>
               )
            })}
         </nav>
      </div>
   )
}
