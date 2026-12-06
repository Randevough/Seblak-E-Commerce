'use client'

import { CommandMenu } from '@/components/composites/command'
import { MainNav } from '@/components/native/nav/desktop'
import { MobileNav } from '@/components/native/nav/mobile'
import { UserNav } from '@/components/native/nav/user'
import { Button } from '@/components/ui/button'
import { useAuthenticated } from '@/hooks/useAuthentication'
import { useCartContext } from '@/state/Cart'
import { AnimatePresence, motion } from 'framer-motion'
import { LogInIcon, MoonIcon, ShoppingBasketIcon, SunIcon } from 'lucide-react'
import { useTheme } from 'next-themes'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function Header() {
   const { authenticated } = useAuthenticated()

   return (
      <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/90 backdrop-blur-md mb-4 px-[1.4rem] md:px-[4rem] lg:px-[6rem] xl:px-[8rem] 2xl:px-[12rem]">
         <div className="flex h-16 items-center justify-between gap-2">
            <MainNav />
            <MobileNav />
            <div className="flex items-center space-x-2 justify-end">
               <div className="hidden sm:block flex-none">
                  <CommandMenu />
               </div>
               <CartNav />
               <ThemeToggle />
               {authenticated ? <UserNav /> : <LoginDialog />}
            </div>
         </div>
      </header>
   )
}

export function CartNav() {
   const { cart, setDrawerOpen } = useCartContext()
   const items = Array.isArray(cart?.items) ? cart.items : []
   const totalQty = items.reduce(
      (sum: number, item: any) => sum + (Number(item?.count) || 0),
      0
   )

   return (
      <Button
         type="button"
         size="icon"
         variant="outline"
         onClick={() => setDrawerOpen(true)}
         className="relative h-10 w-10 rounded-xl"
         aria-label="Buka keranjang belanja"
      >
         <ShoppingBasketIcon className="h-4 w-4" />
         <AnimatePresence mode="popLayout">
            {totalQty > 0 && (
               <motion.span
                  key={totalQty}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.7 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                  className="absolute -top-1.5 -right-1.5 bg-primary text-primary-foreground text-[11px] font-bold min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center shadow-sm tabular-nums"
               >
                  {totalQty > 99 ? '99+' : totalQty}
               </motion.span>
            )}
         </AnimatePresence>
      </Button>
   )
}

function LoginDialog() {
   return (
      <Link href="/login">
         <Button className="font-semibold flex gap-2 rounded-xl h-10 px-4">
            <LogInIcon className="h-4 w-4" />
            <span>Masuk</span>
         </Button>
      </Link>
   )
}

function ThemeToggle() {
   const { resolvedTheme, setTheme } = useTheme()
   const [mounted, setMounted] = useState(false)

   useEffect(() => {
      setMounted(true)
   }, [])

   return (
      <Button
         type="button"
         variant="outline"
         size="icon"
         onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
         className="h-10 w-10 rounded-xl"
         aria-label="Ganti tema"
      >
         {mounted && resolvedTheme === 'dark' ? (
            <SunIcon className="h-4 w-4" />
         ) : (
            <MoonIcon className="h-4 w-4" />
         )}
      </Button>
   )
}
