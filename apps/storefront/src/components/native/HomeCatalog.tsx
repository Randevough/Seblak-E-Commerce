'use client'

import { ProductGrid } from '@/components/native/Product'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ProductWithIncludes } from '@/types/prisma'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpDown, Check, ChevronDown } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

const DEFAULT_CATEGORIES = [
   'Semua',
   'Seblak Kuah',
   'Seblak Kering',
   'Minuman Segar',
   'Paket Hemat',
]

type SortOption = 'newest' | 'price_asc' | 'price_desc'

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
   { id: 'newest', label: 'Terbaru' },
   { id: 'price_asc', label: 'Harga Terendah' },
   { id: 'price_desc', label: 'Harga Tertinggi' },
]

export function HomeCatalog({
   products,
}: {
   products: ProductWithIncludes[]
}) {
   const [selectedCategory, setSelectedCategory] = useState<string>('Semua')
   const [sortBy, setSortBy] = useState<SortOption>('newest')
   const [sortOpen, setSortOpen] = useState(false)
   const [highlightedIndex, setHighlightedIndex] = useState(0)
   const sortRef = useRef<HTMLDivElement>(null)

   useEffect(() => {
      function handleOutside(e: MouseEvent) {
         if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
            setSortOpen(false)
         }
      }
      document.addEventListener('mousedown', handleOutside)
      return () => document.removeEventListener('mousedown', handleOutside)
   }, [])

   const categoryTabs = useMemo(() => {
      const counts: Record<string, number> = { Semua: products.length }
      for (const product of products) {
         for (const cat of product.categories || []) {
            if (cat?.title) {
               counts[cat.title] = (counts[cat.title] || 0) + 1
            }
         }
      }
      const extraCats = Object.keys(counts).filter(
         (title) => !DEFAULT_CATEGORIES.includes(title)
      )
      return [...DEFAULT_CATEGORIES, ...extraCats].map((title) => ({
         title,
         count: counts[title] || 0,
      }))
   }, [products])

   const filteredAndSortedProducts = useMemo(() => {
      const filtered =
         selectedCategory === 'Semua'
            ? [...products]
            : products.filter((p) =>
                 p.categories?.some((c) => c.title === selectedCategory)
              )

      const effectivePrice = (p: ProductWithIncludes) =>
         Math.max(0, (Number(p.price) || 0) - (Number(p.discount) || 0))

      if (sortBy === 'price_asc') {
         filtered.sort((a, b) => effectivePrice(a) - effectivePrice(b))
      } else if (sortBy === 'price_desc') {
         filtered.sort((a, b) => effectivePrice(b) - effectivePrice(a))
      }
      return filtered
   }, [products, selectedCategory, sortBy])

   const currentSortLabel =
      SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Terbaru'

   function handleSortKeyDown(e: React.KeyboardEvent) {
      if (e.key === 'Escape') {
         setSortOpen(false)
         return
      }
      if (!sortOpen && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) {
         e.preventDefault()
         setHighlightedIndex(SORT_OPTIONS.findIndex((o) => o.id === sortBy))
         setSortOpen(true)
         return
      }
      if (!sortOpen) return

      if (e.key === 'ArrowDown') {
         e.preventDefault()
         setHighlightedIndex((prev) => (prev + 1) % SORT_OPTIONS.length)
      } else if (e.key === 'ArrowUp') {
         e.preventDefault()
         setHighlightedIndex(
            (prev) => (prev - 1 + SORT_OPTIONS.length) % SORT_OPTIONS.length
         )
      } else if (e.key === 'Enter') {
         e.preventDefault()
         const chosen = SORT_OPTIONS[highlightedIndex]
         if (chosen) {
            setSortBy(chosen.id)
            setSortOpen(false)
         }
      }
   }

   return (
      <section id="katalog-menu" className="py-6 space-y-5 scroll-mt-20">
         <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
               <div className="space-y-1">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                     Menu Pilihan Hari Ini
                  </h2>
                  <p className="text-sm text-muted-foreground">
                     Klik menu favorit untuk atur level pedas, porsi, dan
                     topping.
                  </p>
               </div>

               <div
                  ref={sortRef}
                  className="relative shrink-0"
                  onKeyDown={handleSortKeyDown}
               >
                  <button
                     type="button"
                     aria-haspopup="listbox"
                     aria-expanded={sortOpen}
                     aria-label="Urutkan menu"
                     onClick={() => {
                        setHighlightedIndex(
                           SORT_OPTIONS.findIndex((o) => o.id === sortBy)
                        )
                        setSortOpen((prev) => !prev)
                     }}
                     className="flex items-center justify-between gap-2.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-border bg-card text-xs sm:text-sm font-medium hover:border-foreground/30 transition-colors w-full sm:w-[186px]"
                  >
                     <span className="flex items-center gap-2 truncate">
                        <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span>{currentSortLabel}</span>
                     </span>
                     <ChevronDown
                        className={cn(
                           'h-4 w-4 text-muted-foreground transition-transform duration-150',
                           sortOpen && 'rotate-180'
                        )}
                     />
                  </button>

                  <AnimatePresence>
                     {sortOpen && (
                        <motion.div
                           role="listbox"
                           aria-label="Opsi urutan menu"
                           initial={{ opacity: 0, scale: 0.97, y: -4 }}
                           animate={{ opacity: 1, scale: 1, y: 0 }}
                           exit={{ opacity: 0, scale: 0.97, y: -4 }}
                           transition={{
                              duration: 0.16,
                              ease: [0.16, 1, 0.3, 1],
                           }}
                           className="absolute right-0 mt-1.5 w-full sm:w-[196px] z-30 rounded-xl border border-border bg-popover p-1.5 shadow-md origin-top"
                        >
                           {SORT_OPTIONS.map((opt, idx) => {
                              const isSelected = sortBy === opt.id
                              const isHighlighted = highlightedIndex === idx
                              return (
                                 <button
                                    key={opt.id}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onMouseEnter={() =>
                                       setHighlightedIndex(idx)
                                    }
                                    onClick={() => {
                                       setSortBy(opt.id)
                                       setSortOpen(false)
                                    }}
                                    className={cn(
                                       'relative flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs sm:text-sm transition-colors text-left',
                                       isSelected
                                          ? 'text-primary font-semibold'
                                          : 'text-foreground/85'
                                    )}
                                 >
                                    {isHighlighted && (
                                       <motion.span
                                          layoutId="sortOptionHighlight"
                                          transition={{
                                             type: 'spring',
                                             stiffness: 500,
                                             damping: 35,
                                          }}
                                          className="absolute inset-0 rounded-lg bg-secondary"
                                       />
                                    )}
                                    <span className="relative z-10">
                                       {opt.label}
                                    </span>
                                    {isSelected && (
                                       <Check className="relative z-10 h-3.5 w-3.5 text-primary" />
                                    )}
                                 </button>
                              )
                           })}
                        </motion.div>
                     )}
                  </AnimatePresence>
               </div>
            </div>

            <div
               role="tablist"
               aria-label="Filter kategori menu"
               className="flex items-center gap-2 overflow-x-auto md:overflow-visible md:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
               {categoryTabs.map((tab) => {
                  const active = selectedCategory === tab.title
                  return (
                     <button
                        key={tab.title}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedCategory(tab.title)}
                        className={cn(
                           'relative shrink-0 rounded-xl px-4 py-2 text-xs sm:text-sm transition-colors min-h-[40px]',
                           active
                              ? 'text-[#FAF7F2] dark:text-white font-semibold'
                              : 'bg-card border border-border text-foreground/80 hover:border-foreground/30 font-medium'
                        )}
                     >
                        {active && (
                           <motion.span
                              layoutId="activeCategoryPill"
                              transition={{
                                 type: 'spring',
                                 stiffness: 420,
                                 damping: 32,
                              }}
                              className="absolute inset-0 rounded-xl bg-[#181615] dark:bg-primary"
                           />
                        )}
                        <span className="relative z-10">
                           {tab.title} ({tab.count})
                        </span>
                     </button>
                  )
               })}
            </div>
         </div>

         <AnimatePresence mode="wait">
            <motion.div
               key={`${selectedCategory}-${sortBy}`}
               initial={{ opacity: 0, y: 4 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -4 }}
               transition={{ duration: 0.18 }}
            >
               {filteredAndSortedProducts.length > 0 ? (
                  <ProductGrid products={filteredAndSortedProducts} />
               ) : (
                  <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-3">
                     <p className="text-sm text-muted-foreground">
                        Belum ada menu di kategori ini.
                     </p>
                     <Button
                        type="button"
                        variant="outline"
                        onClick={() => setSelectedCategory('Semua')}
                        className="rounded-xl"
                     >
                        Tampilkan Semua Menu
                     </Button>
                  </div>
               )}
            </motion.div>
         </AnimatePresence>
      </section>
   )
}
