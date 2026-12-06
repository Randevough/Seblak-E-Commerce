import { MainNav } from '@/components/main-nav'
import { ThemeToggle } from '@/components/theme-toggle'
import { Flame } from 'lucide-react'
import Link from 'next/link'

import { LogoutButton } from './logout-button'

export default async function Navbar() {
   return (
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md px-[1.4rem] md:px-[4rem] lg:px-[6rem] xl:px-[8rem] 2xl:px-[12rem]">
         <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0 flex-1">
               <Link
                  href="/"
                  className="flex items-center gap-2 font-display font-extrabold tracking-tight shrink-0"
               >
                  <span className="bg-primary text-white p-1.5 rounded-lg">
                     <Flame className="h-4 w-4" />
                  </span>
                  <span>Seblak Admin</span>
               </Link>
               <div className="overflow-x-auto min-w-0">
                  <MainNav />
               </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
               <ThemeToggle />
               <LogoutButton />
            </div>
         </div>
      </header>
   )
}
