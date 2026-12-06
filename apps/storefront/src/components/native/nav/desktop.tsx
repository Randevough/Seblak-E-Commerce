'use client'

import {
   NavigationMenu,
   NavigationMenuItem,
   NavigationMenuLink,
   NavigationMenuList,
   navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'
import config from '@/config/site'
import { Flame } from 'lucide-react'
import Link from 'next/link'

export function MainNav() {
   return (
      <div className="hidden md:flex gap-6 items-center">
         <Link href="/" className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-primary" />
            <span className="hidden font-bold tracking-tight sm:inline-block">
               {config.name}
            </span>
         </Link>
         <NavMenu />
      </div>
   )
}

export function NavMenu() {
   return (
      <NavigationMenu>
         <NavigationMenuList>
            <NavigationMenuItem>
               <Link href="/products" legacyBehavior passHref>
                  <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                     <span className="font-normal text-foreground/80">
                        Semua Menu
                     </span>
                  </NavigationMenuLink>
               </Link>
            </NavigationMenuItem>
            <NavigationMenuItem>
               <Link
                  href="/products?categories=Seblak%20Kuah"
                  legacyBehavior
                  passHref
               >
                  <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                     <span className="font-normal text-foreground/80">
                        Seblak Kuah
                     </span>
                  </NavigationMenuLink>
               </Link>
            </NavigationMenuItem>
            <NavigationMenuItem>
               <Link
                  href="/products?categories=Minuman%20Segar"
                  legacyBehavior
                  passHref
               >
                  <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                     <span className="font-normal text-foreground/80">
                        Minuman
                     </span>
                  </NavigationMenuLink>
               </Link>
            </NavigationMenuItem>
            <NavigationMenuItem>
               <Link href="/profile/orders" legacyBehavior passHref>
                  <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                     <span className="font-normal text-foreground/80">
                        Pesanan Saya
                     </span>
                  </NavigationMenuLink>
               </Link>
            </NavigationMenuItem>
         </NavigationMenuList>
      </NavigationMenu>
   )
}
