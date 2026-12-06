'use client'

import { Button } from '@/components/ui/button'
import { cn, formatIDR } from '@/lib/utils'
import type { ProductWithIncludes } from '@/types/prisma'
import { AnimatePresence, motion } from 'framer-motion'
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
import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'

const QUICK_SPICE_PILLS = [
   { level: '0', label: 'Lv 0' },
   { level: '3', label: 'Lv 3' },
   { level: '5', label: 'Lv 5' },
]

export function HomeHero({
   featuredProducts,
}: {
   featuredProducts: ProductWithIncludes[]
}) {
   const spotlightItems = featuredProducts.slice(0, 3)
   const [activeIndex, setActiveIndex] = useState(0)
   const [isPaused, setIsPaused] = useState(false)
   const [copied, setCopied] = useState(false)

   const current = spotlightItems[activeIndex] || spotlightItems[0]

   useEffect(() => {
      if (spotlightItems.length < 2 || isPaused) return
      const timer = setInterval(() => {
         setActiveIndex((prev) =>
            prev === spotlightItems.length - 1 ? 0 : prev + 1
         )
      }, 5000)
      return () => clearInterval(timer)
   }, [spotlightItems.length, isPaused])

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
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center py-6 md:py-10">
         <div className="lg:col-span-7 space-y-6">
            <div className="space-y-4">
               <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.06] tracking-[-0.03em] text-foreground">
                  Seblak Kuah Kencur, Racik Pedasmu Sendiri.
               </h1>

               <p className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
                  Pilih level pedas 0 sampai 5, atur porsi Regular atau Jumbo,
                  dan tambah topping prasmanan langsung dari dapur hangat.
               </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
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

            <div className="flex flex-wrap items-center gap-3 pt-1">
               <div className="border border-dashed border-border bg-card px-3.5 py-2 rounded-xl flex items-center gap-2.5">
                  <span className="text-xs font-medium text-muted-foreground">
                     Diskon 10%
                  </span>
                  <code className="rounded-md bg-secondary border border-border px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-primary">
                     NAMPOL10
                  </code>
                  <button
                     type="button"
                     onClick={handleCopyPromo}
                     className="inline-flex items-center gap-1 rounded-lg bg-secondary hover:bg-secondary/80 border border-border px-2.5 py-1 text-xs font-semibold text-foreground transition-colors"
                  >
                     {copied ? (
                        <>
                           <Check className="h-3 w-3 text-primary" />
                           <span>Tersalin</span>
                        </>
                     ) : (
                        <>
                           <Copy className="h-3 w-3" />
                           <span>Salin</span>
                        </>
                     )}
                  </button>
               </div>

               <div className="flex items-center gap-1.5">
                  <span className="text-xs text-muted-foreground mr-0.5">
                     Level:
                  </span>
                  {QUICK_SPICE_PILLS.map((pill) => (
                     <Link
                        key={pill.level}
                        href={`/products/prod-seblak-original?spice=${pill.level}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-card hover:border-primary hover:text-primary px-2.5 py-1 text-xs font-semibold transition-colors"
                     >
                        {pill.label}
                     </Link>
                  ))}
               </div>
            </div>
         </div>

         <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
            className="lg:col-span-5 space-y-3 relative"
         >
            {current ? (
               <>
                  <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-border bg-card shadow-sm">
                     <AnimatePresence mode="wait">
                        <motion.div
                           key={current.id}
                           initial={{ opacity: 0.4, scale: 1.02 }}
                           animate={{ opacity: 1, scale: 1 }}
                           exit={{ opacity: 0.4 }}
                           transition={{ duration: 0.35 }}
                           className="absolute inset-0"
                        >
                           <Image
                              src={current.images?.[0] || '/placeholder.png'}
                              alt={current.title}
                              fill
                              priority
                              sizes="(max-width: 1024px) 100vw, 42vw"
                              className="object-cover"
                           />
                        </motion.div>
                     </AnimatePresence>

                     <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                     <svg
                        viewBox="0 0 120 48"
                        fill="none"
                        aria-hidden="true"
                        className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 w-28 h-12 opacity-75"
                     >
                        {[
                           { d: 'M30 42C26 32 34 22 30 10', delay: 0 },
                           { d: 'M60 44C56 32 64 20 60 6', delay: 0.8 },
                           { d: 'M90 42C86 32 94 22 90 10', delay: 1.6 },
                        ].map((steam, idx) => (
                           <motion.path
                              key={idx}
                              d={steam.d}
                              stroke="#FAF7F2"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              initial={{ opacity: 0, y: 6 }}
                              animate={{
                                 opacity: [0, 0.7, 0],
                                 y: [6, -6, -12],
                              }}
                              transition={{
                                 duration: 3.4,
                                 repeat: Infinity,
                                 delay: steam.delay,
                                 ease: 'easeInOut',
                              }}
                           />
                        ))}
                     </svg>

                     {spotlightItems.length > 1 && (
                        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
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

                     <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white flex items-end justify-between gap-3 z-10">
                        <div className="space-y-1 min-w-0">
                           <span className="inline-block rounded-lg bg-primary px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
                              {current.categories?.[0]?.title || 'Favorit'}
                           </span>
                           <h2 className="font-display text-lg sm:text-xl font-bold leading-snug line-clamp-1">
                              {current.title}
                           </h2>
                           <p className="font-display text-base font-extrabold text-white/95 tabular-nums whitespace-nowrap">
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
                           className="shrink-0 rounded-xl bg-white text-[#181615] hover:bg-white/90 px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap"
                        >
                           Racik Menu Ini
                        </Link>
                     </div>

                     {spotlightItems.length > 1 && !isPaused && (
                        <motion.div
                           key={activeIndex}
                           initial={{ scaleX: 0 }}
                           animate={{ scaleX: 1 }}
                           transition={{ duration: 5, ease: 'linear' }}
                           className="absolute bottom-0 inset-x-0 h-[3px] bg-primary origin-left z-20"
                        />
                     )}
                  </div>

                  {spotlightItems.length > 1 && (
                     <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-center gap-2">
                           {spotlightItems.map((item, idx) => {
                              const active = idx === activeIndex
                              return (
                                 <button
                                    key={item.id}
                                    type="button"
                                    aria-pressed={active}
                                    aria-label={`Spotlight ${idx + 1}: ${item.title}`}
                                    onClick={() => setActiveIndex(idx)}
                                    className={cn(
                                       'flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all',
                                       active
                                          ? 'border-primary bg-primary/10 text-primary'
                                          : 'border-border bg-card text-muted-foreground hover:text-foreground'
                                    )}
                                 >
                                    <span className="font-mono text-[11px] tabular-nums">
                                       0{idx + 1}
                                    </span>
                                    <span
                                       className={cn(
                                          'h-1.5 rounded-full transition-all',
                                          active
                                             ? 'w-4 bg-primary'
                                             : 'w-1.5 bg-muted-foreground/40'
                                       )}
                                    />
                                 </button>
                              )
                           })}
                        </div>
                        <span className="text-[11px] text-muted-foreground truncate">
                           {current.title}
                        </span>
                     </div>
                  )}
               </>
            ) : (
               <div className="aspect-[4/3] rounded-2xl border border-border bg-card flex items-center justify-center text-sm text-muted-foreground">
                  Menu unggulan segera hadir
               </div>
            )}
         </motion.div>
      </section>
   )
}
