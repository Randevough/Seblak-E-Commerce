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
      <Sheet open={open} onOpenChange={setOpen}>
         <SheetTrigger asChild>
            <Button
               variant="ghost"
               className="mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
            >
               <MenuIcon className="h-5 w-5" />
               <span className="sr-only">Buka Menu</span>
            </Button>
         </SheetTrigger>
         <SheetContent side="left" className="pr-0">
            <MobileLink
               href="/"
               className="flex items-center gap-2 font-bold text-lg"
               onOpenChange={setOpen}
            >
               <Flame className="h-5 w-5 text-primary" />
               <span>{Config.name}</span>
            </MobileLink>
            <ScrollArea className="my-6 h-[calc(100vh-8rem)] pb-10 pl-2">
               <div className="flex flex-col space-y-3">
                  {docsConfig.mainNav?.map(
                     (item) =>
                        item.href && (
                           <MobileLink
                              key={item.href}
                              href={item.href}
                              onOpenChange={setOpen}
                              className="text-sm font-medium py-1"
                           >
                              {item.title}
                           </MobileLink>
                        )
                  )}
               </div>
               <div className="mt-6 flex flex-col space-y-3 border-t pt-4">
                  {docsConfig.sidebarNav.map((item) => (
                     <MobileLink
                        key={item.href}
                        href={item.href}
                        onOpenChange={setOpen}
                        className="text-sm text-muted-foreground hover:text-foreground"
                     >
                        {item.title}
                     </MobileLink>
                  ))}
               </div>
            </ScrollArea>
         </SheetContent>
      </Sheet>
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
