'use client'

import {
   SEBLAK_BOWL_PHOTO_URL,
   ToppingTokenImage,
} from '@/components/native/ToppingIllustrations'
import { Button } from '@/components/ui/button'
import { cn, formatIDR } from '@/lib/utils'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Flame } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'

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
   const [selectedIds, setSelectedIds] = useState<string[]>([])

   const selectedToppings = useMemo(
      () => toppings.filter((t) => selectedIds.includes(t.id)),
      [toppings, selectedIds]
   )

   const totalExtra = useMemo(
      () =>
         selectedToppings.reduce(
            (sum, t) => sum + (Number(t.price) || 0),
            0
         ),
      [selectedToppings]
   )

   if (!toppings || toppings.length === 0) return null

   function toggleTopping(id: string) {
      setSelectedIds((prev) =>
         prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      )
   }

   const targetHref =
      selectedIds.length > 0
         ? `/products/${targetProductId}?toppings=${encodeURIComponent(selectedIds.join(','))}`
         : `/products/${targetProductId}`

   return (
      <section className="py-6">
         <div className="bg-secondary/50 border border-border rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
               <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                  Etalase Prasmanan
               </h2>
               <p className="text-sm text-muted-foreground">
                  Pilih piring topping favoritmu di kanan, lihat preview
                  mangkuknya, lalu langsung racik.
               </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
               <div className="lg:col-span-5 flex flex-col items-center text-center space-y-4">
                  <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-full border-[6px] border-[#E6E0D6] dark:border-[#3A3530] bg-white dark:bg-[#1A1816] p-2 shadow-inner">
                     <div className="relative w-full h-full rounded-full overflow-hidden">
                        <Image
                           src={SEBLAK_BOWL_PHOTO_URL}
                           alt="Preview Mangkuk Seblak"
                           fill
                           sizes="200px"
                           className="object-cover"
                        />
                        <div className="absolute inset-0 bg-black/25" />
                        <div className="relative z-10 w-full h-full p-3 flex flex-wrap items-center justify-center content-center gap-1.5">
                           {selectedToppings.length === 0 ? (
                              <span className="rounded-xl bg-black/55 backdrop-blur-sm text-white text-[11px] font-semibold px-3 py-1.5 leading-snug">
                                 Pilih topping dari rak
                              </span>
                           ) : (
                              <AnimatePresence>
                                 {selectedToppings.map((t) => (
                                    <motion.div
                                       key={t.id}
                                       initial={{ scale: 0.5, opacity: 0 }}
                                       animate={{ scale: 1, opacity: 1 }}
                                       exit={{ scale: 0.5, opacity: 0 }}
                                       transition={{
                                          type: 'spring',
                                          stiffness: 400,
                                          damping: 22,
                                       }}
                                    >
                                       <ToppingTokenImage
                                          name={t.name}
                                          className="h-10 w-10 ring-white shadow-md"
                                       />
                                    </motion.div>
                                 ))}
                              </AnimatePresence>
                           )}
                        </div>
                     </div>
                  </div>

                  <div className="space-y-2.5 w-full max-w-xs">
                     <p className="text-sm font-semibold tabular-nums text-foreground">
                        {selectedToppings.length > 0 ? (
                           <>
                              {selectedToppings.length} topping dipilih ·{' '}
                              <span className="text-primary font-bold">
                                 +{formatIDR(totalExtra)}
                              </span>
                           </>
                        ) : (
                           'Belum ada topping dipilih'
                        )}
                     </p>

                     <Button asChild className="w-full h-11 rounded-xl font-semibold">
                        <Link href={targetHref}>
                           <Flame className="mr-2 h-4 w-4" />
                           Racik dengan Topping Ini
                           <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                     </Button>
                  </div>
               </div>

               <div className="lg:col-span-7">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                     {toppings.map((topping) => {
                        const checked = selectedIds.includes(topping.id)
                        return (
                           <button
                              key={topping.id}
                              type="button"
                              role="checkbox"
                              aria-checked={checked}
                              onClick={() => toggleTopping(topping.id)}
                              className="group flex flex-col items-center text-center gap-2 p-2 rounded-2xl transition-transform hover:-translate-y-0.5 focus-visible:outline-none"
                           >
                              <div className="relative">
                                 <ToppingTokenImage
                                    name={topping.name}
                                    className={cn(
                                       'h-16 w-16 transition-all duration-200 group-hover:scale-105',
                                       checked
                                          ? 'ring-[3px] ring-primary ring-offset-2 ring-offset-background'
                                          : 'ring-2 ring-border'
                                    )}
                                 />
                                 {checked && (
                                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-white flex items-center justify-center shadow-sm">
                                       <Check className="h-3 w-3" />
                                    </span>
                                 )}
                              </div>
                              <div className="space-y-0.5">
                                 <p
                                    className={cn(
                                       'text-xs font-bold leading-tight line-clamp-1 transition-colors',
                                       checked
                                          ? 'text-primary'
                                          : 'text-foreground group-hover:text-primary'
                                    )}
                                 >
                                    {topping.name}
                                 </p>
                                 <p className="text-[11px] font-semibold text-primary tabular-nums whitespace-nowrap">
                                    +{formatIDR(topping.price)}
                                 </p>
                              </div>
                           </button>
                        )
                     })}
                  </div>
               </div>
            </div>
         </div>
      </section>
   )
}
