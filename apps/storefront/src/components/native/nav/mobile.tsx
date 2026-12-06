'use client'

import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { docsConfig } from '@/config/docs'
import Config from '@/config/site'
import { cn } from '@/lib/utils'
import { Flame, MenuIcon } from 'lucide-react'
import Link, { LinkProps } from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function MobileNav() {
   const [open, setOpen] = useState(false)

   return (
      <div className="flex items-center gap-2 md:hidden">
         <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
               <Button
                  variant="ghost"
                  size="icon"
                  className="min-h-[44px] min-w-[44px] rounded-xl"
                  aria-label="Buka Menu"
               >
                  <MenuIcon className="h-5 w-5" />
               </Button>
            </SheetTrigger>
            <SheetContent side="left" className="pr-0">
               <MobileLink
                  href="/"
                  className="flex items-center gap-2.5 font-display font-extrabold text-lg"
                  onOpenChange={setOpen}
               >
                  <span className="bg-primary text-white p-1.5 rounded-lg">
                     <Flame className="h-4 w-4" />
                  </span>
                  <span>{Config.name}</span>
               </MobileLink>
               <ScrollArea className="my-6 h-[calc(100vh-8rem)] pb-10 pl-2">
                  <div className="flex flex-col space-y-2">
                     {docsConfig.mainNav?.map(
                        (item) =>
                           item.href && (
                              <MobileLink
                                 key={item.href}
                                 href={item.href}
                                 onOpenChange={setOpen}
                                 className="text-sm font-semibold py-2 px-2 rounded-lg hover:bg-muted"
                              >
                                 {item.title}
                              </MobileLink>
                           )
                     )}
                  </div>
                  <div className="mt-6 flex flex-col space-y-2 border-t border-border pt-4">
                     {docsConfig.sidebarNav.map((item) => (
                        <MobileLink
                           key={item.href}
                           href={item.href}
                           onOpenChange={setOpen}
                           className="text-sm text-muted-foreground hover:text-foreground py-1.5 px-2 rounded-lg"
                        >
                           {item.title}
                        </MobileLink>
                     ))}
                  </div>
               </ScrollArea>
            </SheetContent>
         </Sheet>
         <Link href="/" className="flex items-center gap-2">
            <span className="bg-primary text-white p-1 rounded-lg">
               <Flame className="h-4 w-4" />
            </span>
            <span className="font-display font-extrabold text-base tracking-tight whitespace-nowrap">
               {Config.name}
            </span>
         </Link>
      </div>
   )
}

interface MobileLinkProps extends LinkProps {
   onOpenChange?: (open: boolean) => void
   children: React.ReactNode
   className?: string
}

function MobileLink({
   href,
   onOpenChange,
   className,
   children,
   ...props
}: MobileLinkProps) {
   const router = useRouter()
   return (
      <Link
         href={href}
         onClick={() => {
            router.push(href.toString())
            onOpenChange?.(false)
         }}
         className={cn(className)}
         {...props}
      >
         {children}
      </Link>
   )
}
