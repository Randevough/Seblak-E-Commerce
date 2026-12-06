'use client'

import { Button } from '@/components/ui/button'
import { cn, formatIDR } from '@/lib/utils'
import type { ProductWithIncludes } from '@/types/prisma'
import {
   ArrowRight,
   Check,
   ChevronLeft,
   ChevronRight,
   Copy,
   Flame,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { toast } from 'react-hot-toast'

export function HomeHero({
   featuredProducts,
}: {
   featuredProducts: ProductWithIncludes[]
}) {
   const spotlightItems = featuredProducts.slice(0, 3)
   const [activeIndex, setActiveIndex] = useState(0)
   const [copied, setCopied] = useState(false)

   const current = spotlightItems[activeIndex] || spotlightItems[0]

   async function handleCopyPromo() {
      try {
         await navigator.clipboard.writeText('NAMPOL10')
         setCopied(true)
         toast.success('Kode NAMPOL10 disalin! Gunakan saat checkout.')
         setTimeout(() => setCopied(false), 2000)
      } catch {
         toast.success('Gunakan kode NAMPOL10 saat checkout.')
      }
   }

   function handlePrev() {
      if (spotlightItems.length < 2) return
      setActiveIndex((prev) =>
         prev === 0 ? spotlightItems.length - 1 : prev - 1
      )
   }

   function handleNext() {
      if (spotlightItems.length < 2) return
      setActiveIndex((prev) =>
         prev === spotlightItems.length - 1 ? 0 : prev + 1
      )
   }

   function scrollToCatalog() {
      const el = document.getElementById('katalog-menu')
      if (el) {
         el.scrollIntoView({ behavior: 'smooth' })
      }
   }

   return (
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-6 md:py-10">
         <div className="lg:col-span-7 space-y-5">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.08] tracking-tight text-foreground">
               Seblak Kuah Kencur, Racik Pedasmu Sendiri.
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
               Pilih level pedas 0 sampai 5, atur porsi Regular atau Jumbo, dan
               tambah topping favorit langsung dari dapur hangat.
            </p>

            <div className="border border-dashed border-border bg-card px-4 py-2.5 rounded-xl flex flex-wrap items-center gap-3 w-fit">
               <span className="text-xs sm:text-sm font-medium text-foreground">
                  Diskon 10% pakai kode
               </span>
               <code className="rounded-lg bg-secondary border border-border px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-primary">
                  NAMPOL10
               </code>
               <button
                  type="button"
                  onClick={handleCopyPromo}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#181615] dark:bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity"
               >
                  {copied ? (
                     <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Tersalin</span>
                     </>
                  ) : (
                     <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Salin</span>
                     </>
                  )}
               </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
               <Button
                  type="button"
                  onClick={scrollToCatalog}
                  className="bg-primary hover:bg-primary/90 text-white h-12 px-6 rounded-xl font-semibold active:scale-[0.98] transition-all"
               >
                  <Flame className="mr-2 h-4 w-4" />
                  Racik Seblak Sekarang
               </Button>
               <Link href="/products">
                  <Button
                     type="button"
                     variant="outline"
                     className="h-12 px-5 rounded-xl font-semibold"
                  >
                     Lihat Semua Menu
                     <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
               </Link>
            </div>
         </div>

         <div className="lg:col-span-5 space-y-3">
            {current ? (
               <>
                  <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-border bg-card shadow-sm">
                     <Image
                        src={current.images?.[0] || '/placeholder.png'}
                        alt={current.title}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        className="object-cover"
                     />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                     {spotlightItems.length > 1 && (
                        <div className="absolute top-3 right-3 flex items-center gap-1.5">
                           <button
                              type="button"
                              onClick={handlePrev}
                              aria-label="Menu unggulan sebelumnya"
                              className="h-9 w-9 rounded-full bg-black/55 text-white hover:bg-black/80 flex items-center justify-center backdrop-blur-sm transition-colors"
                           >
                              <ChevronLeft className="h-4 w-4" />
                           </button>
                           <button
                              type="button"
                              onClick={handleNext}
                              aria-label="Menu unggulan berikutnya"
                              className="h-9 w-9 rounded-full bg-black/55 text-white hover:bg-black/80 flex items-center justify-center backdrop-blur-sm transition-colors"
                           >
                              <ChevronRight className="h-4 w-4" />
                           </button>
                        </div>
                     )}

                     <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white flex items-end justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                           <span className="inline-block rounded-lg bg-primary px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
                              {current.categories?.[0]?.title || 'Favorit'}
                           </span>
                           <h2 className="font-display text-lg sm:text-xl font-bold leading-snug line-clamp-1">
                              {current.title}
                           </h2>
                           <p className="font-display text-base font-extrabold text-white/95 tabular-nums">
                              {formatIDR(
                                 Math.max(
                                    0,
                                    (Number(current.price) || 0) -
                                       (Number(current.discount) || 0)
                                 )
                              )}
                           </p>
                        </div>
                        <Link
                           href={`/products/${current.id}`}
                           className="shrink-0 rounded-xl bg-white text-[#1C1917] hover:bg-white/90 px-3.5 py-2 text-xs font-bold transition-colors"
                        >
                           Racik Menu Ini
                        </Link>
                     </div>
                  </div>

                  {spotlightItems.length > 1 && (
                     <div className="grid grid-cols-3 gap-2">
                        {spotlightItems.map((item, idx) => {
                           const active = idx === activeIndex
                           return (
                              <button
                                 key={item.id}
                                 type="button"
                                 onClick={() => setActiveIndex(idx)}
                                 className={cn(
                                    'flex items-center gap-2 rounded-xl border p-1.5 text-left transition-all',
                                    active
                                       ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                       : 'border-border bg-card hover:border-primary/40'
                                 )}
                              >
                                 <div className="relative h-9 w-9 rounded-lg overflow-hidden shrink-0 bg-muted">
                                    <Image
                                       src={
                                          item.images?.[0] || '/placeholder.png'
                                       }
                                       alt={item.title}
                                       fill
                                       sizes="36px"
                                       className="object-cover"
                                    />
                                 </div>
                                 <span className="text-[11px] font-semibold line-clamp-2 leading-tight">
                                    {item.title}
                                 </span>
                              </button>
                           )
                        })}
                     </div>
                  )}
               </>
            ) : (
               <div className="aspect-[4/3] rounded-2xl border border-border bg-card flex items-center justify-center text-sm text-muted-foreground">
                  Menu unggulan segera hadir
               </div>
            )}
         </div>
      </section>
   )
}
