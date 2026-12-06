'use client'

import { ProductGrid } from '@/components/native/Product'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ProductWithIncludes } from '@/types/prisma'
import { useMemo, useState } from 'react'

const DEFAULT_CATEGORIES = [
   'Semua',
   'Seblak Kuah',
   'Seblak Kering',
   'Minuman Segar',
   'Paket Hemat',
]

export function HomeCatalog({
   products,
}: {
   products: ProductWithIncludes[]
}) {
   const [selectedCategory, setSelectedCategory] = useState<string>('Semua')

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

   const filteredProducts = useMemo(() => {
      if (selectedCategory === 'Semua') return products
      return products.filter((p) =>
         p.categories?.some((c) => c.title === selectedCategory)
      )
   }, [products, selectedCategory])

   return (
      <section id="katalog-menu" className="py-6 space-y-6 scroll-mt-20">
         <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-1">
               <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                  Menu Pilihan Hari Ini
               </h2>
               <p className="text-sm text-muted-foreground">
                  Klik menu favorit untuk atur level pedas, porsi, dan topping.
               </p>
            </div>

            <div
               role="tablist"
               aria-label="Filter kategori menu"
               className="flex items-center gap-2 overflow-x-auto pb-1 md:flex-wrap md:pb-0"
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
                           'shrink-0 rounded-xl px-3.5 py-2 text-xs sm:text-sm transition-colors min-h-[40px]',
                           active
                              ? 'bg-[#1C1917] text-[#FFF8F1] dark:bg-primary dark:text-white font-semibold'
                              : 'bg-card border border-border text-foreground/80 hover:border-primary/50 font-medium'
                        )}
                     >
                        {tab.title} ({tab.count})
                     </button>
                  )
               })}
            </div>
         </div>

         {filteredProducts.length > 0 ? (
            <ProductGrid products={filteredProducts} />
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
      </section>
   )
}
