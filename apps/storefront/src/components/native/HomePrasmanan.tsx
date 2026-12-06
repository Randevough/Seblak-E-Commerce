'use client'

import { ToppingIllustration } from '@/components/native/ToppingIllustrations'
import { formatIDR } from '@/lib/utils'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

export interface HomeToppingItem {
   id: string
   name: string
   price: number
}

export function HomePrasmanan({
   toppings,
   targetProductId,
}: {
   toppings: HomeToppingItem[]
   targetProductId: string
}) {
   if (!toppings || toppings.length === 0) return null

   return (
      <section className="py-6 space-y-5">
         <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
               <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                  Etalase Prasmanan
               </h2>
               <p className="text-sm text-muted-foreground">
                  Klik topping favorit untuk langsung racik ke dalam mangkuk
                  seblakmu.
               </p>
            </div>
            <Link
               href={`/products/${targetProductId}`}
               className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline shrink-0"
            >
               <span>Buka Meja Prasmanan</span>
               <ArrowRight className="h-4 w-4" />
            </Link>
         </div>

         <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {toppings.map((topping) => (
               <Link
                  key={topping.id}
                  href={`/products/${targetProductId}?topping=${encodeURIComponent(topping.id)}`}
                  className="group rounded-2xl border border-border bg-card p-3.5 flex flex-col items-center text-center gap-2 transition-all duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-md"
               >
                  <div className="transition-transform duration-200 group-hover:scale-110">
                     <ToppingIllustration
                        name={topping.name}
                        className="h-12 w-12"
                     />
                  </div>
                  <div className="space-y-0.5">
                     <p className="text-xs font-bold leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                        {topping.name}
                     </p>
                     <p className="text-[11px] font-semibold text-primary tabular-nums">
                        +{formatIDR(topping.price)}
                     </p>
                  </div>
               </Link>
            ))}
         </div>
      </section>
   )
}
