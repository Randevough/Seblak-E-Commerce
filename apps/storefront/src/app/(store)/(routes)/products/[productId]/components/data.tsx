'use client'

import { Separator } from '@/components/native/separator'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { buildClientOptionKey, type CartItemOptions } from '@/lib/cart'
import { cn, formatIDR } from '@/lib/utils'
import { useCartContext } from '@/state/Cart'
import type { ProductWithIncludes } from '@/types/prisma'
import { Check, CheckCircle2, Flame, ShoppingBag } from 'lucide-react'
import { useMemo, useState } from 'react'

import CartButton from './cart_button'
import WishlistButton from './wishlist_button'

export interface ToppingItem {
   id: string
   name: string
   price: number
   isAvailable: boolean
}

interface VariantOption {
   label: string
   extraPrice: number
}

interface ProductMetadata {
   spiceLevels?: string[]
   portions?: VariantOption[]
   variants?: VariantOption[]
   allowToppings?: boolean
}

function getHeatMeta(levelLabel: string) {
   const num = parseInt(levelLabel.match(/\d+/)?.[0] ?? '0', 10)
   if (num <= 0) {
      return {
         num: 0,
         descriptor: 'Gurih Tanpa Cabe',
         badgeClass: 'bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-200',
         barClass: 'bg-stone-400',
         flames: 0,
      }
   }
   if (num === 1) {
      return {
         num,
         descriptor: 'Pedas Santai',
         badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
         barClass: 'bg-amber-500',
         flames: 1,
      }
   }
   if (num === 2) {
      return {
         num,
         descriptor: 'Pedas Sedang',
         badgeClass: 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300',
         barClass: 'bg-orange-500',
         flames: 2,
      }
   }
   if (num <= 4) {
      return {
         num,
         descriptor: 'Pedas Nampol',
         badgeClass: 'bg-orange-200 text-orange-900 dark:bg-orange-900/60 dark:text-orange-200',
         barClass: 'bg-orange-600',
         flames: 3,
      }
   }
   return {
      num,
      descriptor: 'Super Mercon',
      badgeClass: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
      barClass: 'bg-red-600',
      flames: 3,
   }
}

export const DataSection = ({
   product,
   toppings = [],
}: {
   product: ProductWithIncludes
   toppings?: ToppingItem[]
}) => {
   const { setDrawerOpen } = useCartContext()

   const metadata = (product?.metadata || {}) as ProductMetadata
   const spiceLevels = Array.isArray(metadata?.spiceLevels)
      ? metadata.spiceLevels
      : []
   const portions = Array.isArray(metadata?.portions) ? metadata.portions : []
   const variants = Array.isArray(metadata?.variants) ? metadata.variants : []
   const allowToppings = Boolean(metadata?.allowToppings)

   const [spiceLevel, setSpiceLevel] = useState<string>(spiceLevels[0] || '')
   const [portion, setPortion] = useState<string>(portions[0]?.label || '')
   const [variant, setVariant] = useState<string>(variants[0]?.label || '')
   const [selectedToppingIds, setSelectedToppingIds] = useState<string[]>([])
   const [note, setNote] = useState<string>('')

   const portionExtra = useMemo(() => {
      const found = portions.find((p) => p.label === portion)
      return found ? Number(found.extraPrice) || 0 : 0
   }, [portions, portion])

   const variantExtra = useMemo(() => {
      const found = variants.find((v) => v.label === variant)
      return found ? Number(found.extraPrice) || 0 : 0
   }, [variants, variant])

   const selectedToppings = useMemo(() => {
      return toppings.filter((t) => selectedToppingIds.includes(t.id))
   }, [toppings, selectedToppingIds])

   const toppingsExtra = useMemo(() => {
      return selectedToppings.reduce((sum, t) => sum + (Number(t.price) || 0), 0)
   }, [selectedToppings])

   const unitExtra = portionExtra + variantExtra + toppingsExtra
   const basePrice = Number(product?.price) || 0
   const discount = Number(product?.discount) || 0
   const finalBasePrice = Math.max(0, basePrice - discount)
   const finalUnitPrice = finalBasePrice + unitExtra

   const optionKey = useMemo(
      () =>
         buildClientOptionKey({
            spiceLevel: spiceLevel || undefined,
            portion: portion || undefined,
            variant: variant || undefined,
            toppingIds: selectedToppingIds,
         }),
      [spiceLevel, portion, variant, selectedToppingIds]
   )

   const optionsSnapshot: CartItemOptions = useMemo(
      () => ({
         ...(spiceLevel ? { spiceLevel } : {}),
         ...(portion ? { portion } : {}),
         ...(variant ? { variant } : {}),
         toppings: selectedToppings.map((t) => ({
            id: t.id,
            name: t.name,
            price: t.price,
         })),
         unitExtra,
         ...(note.trim() ? { note: note.trim() } : {}),
      }),
      [spiceLevel, portion, variant, selectedToppings, unitExtra, note]
   )

   function toggleTopping(id: string) {
      setSelectedToppingIds((prev) =>
         prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      )
   }

   const activeSpiceIndex = spiceLevels.indexOf(spiceLevel)
   const heatMeta = getHeatMeta(spiceLevel || '0')
   const heatPercent =
      spiceLevels.length > 0 && activeSpiceIndex >= 0
         ? ((activeSpiceIndex + 1) / spiceLevels.length) * 100
         : 20

   return (
      <>
         <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 space-y-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
               <div className="space-y-1">
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                     {product.title}
                  </h1>
                  <div className="flex items-baseline gap-2.5">
                     <span className="font-display text-2xl font-extrabold text-primary tabular-nums">
                        {formatIDR(finalUnitPrice)}
                     </span>
                     {discount > 0 && (
                        <span className="text-sm text-muted-foreground line-through tabular-nums">
                           {formatIDR(basePrice + unitExtra)}
                        </span>
                     )}
                  </div>
               </div>
               <WishlistButton product={product} />
            </div>

            <Separator className="my-2" />

            {spiceLevels.length > 0 && (
               <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                     <Label className="flex items-center gap-1.5 text-sm font-bold">
                        <Flame className="h-4 w-4 text-primary" />
                        Pilih Level Pedas
                     </Label>
                     <span
                        className={cn(
                           'rounded-lg px-2.5 py-1 text-xs font-semibold',
                           heatMeta.badgeClass
                        )}
                     >
                        {spiceLevel} - {heatMeta.descriptor}
                     </span>
                  </div>

                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                     <div
                        className={cn(
                           'h-full rounded-full transition-all duration-300',
                           heatMeta.barClass
                        )}
                        style={{ width: `${heatPercent}%` }}
                     />
                  </div>

                  <div
                     role="radiogroup"
                     aria-label="Pilih Level Pedas"
                     className="grid grid-cols-2 sm:grid-cols-5 gap-2"
                  >
                     {spiceLevels.map((lvl) => {
                        const selected = spiceLevel === lvl
                        const meta = getHeatMeta(lvl)
                        return (
                           <button
                              key={lvl}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => setSpiceLevel(lvl)}
                              className={cn(
                                 'min-h-[48px] rounded-xl border px-2.5 py-2 text-xs flex flex-col items-center justify-center gap-1 transition-all',
                                 selected
                                    ? 'border-primary bg-primary/10 ring-1 ring-primary font-semibold text-foreground'
                                    : 'border-border bg-background hover:border-primary/40 text-muted-foreground'
                              )}
                           >
                              <span className="flex items-center gap-0.5">
                                 {meta.flames === 0 ? (
                                    <span className="text-[11px] font-bold">
                                       0
                                    </span>
                                 ) : (
                                    [...Array(meta.flames)].map((_, idx) => (
                                       <Flame
                                          key={idx}
                                          className={cn(
                                             'h-3.5 w-3.5',
                                             selected
                                                ? 'text-primary fill-primary'
                                                : 'text-orange-500'
                                          )}
                                       />
                                    ))
                                 )}
                              </span>
                              <span className="line-clamp-1 text-center">
                                 {lvl.replace(' (Original)', '').replace(' (Nampol)', '')}
                              </span>
                           </button>
                        )
                     })}
                  </div>
               </div>
            )}

            {portions.length > 0 && (
               <div className="space-y-2.5">
                  <Label className="text-sm font-bold">Pilih Porsi</Label>
                  <div
                     role="radiogroup"
                     aria-label="Pilih Porsi"
                     className="grid grid-cols-2 gap-3"
                  >
                     {portions.map((p) => {
                        const selected = portion === p.label
                        return (
                           <button
                              key={p.label}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => setPortion(p.label)}
                              className={cn(
                                 'min-h-[56px] p-3.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all',
                                 selected
                                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                    : 'border-border bg-background hover:border-primary/40'
                              )}
                           >
                              <div>
                                 <p className="text-sm font-semibold">
                                    {p.label}
                                 </p>
                                 <p
                                    className={cn(
                                       'text-xs tabular-nums',
                                       p.extraPrice > 0
                                          ? 'text-primary font-semibold'
                                          : 'text-muted-foreground'
                                    )}
                                 >
                                    {p.extraPrice > 0
                                       ? `+${formatIDR(p.extraPrice)}`
                                       : 'Gratis'}
                                 </p>
                              </div>
                              {selected && (
                                 <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                              )}
                           </button>
                        )
                     })}
                  </div>
               </div>
            )}

            {variants.length > 0 && (
               <div className="space-y-2.5">
                  <Label className="text-sm font-bold">Pilih Varian</Label>
                  <div
                     role="radiogroup"
                     aria-label="Pilih Varian"
                     className="grid grid-cols-2 gap-3"
                  >
                     {variants.map((v) => {
                        const selected = variant === v.label
                        return (
                           <button
                              key={v.label}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => setVariant(v.label)}
                              className={cn(
                                 'min-h-[56px] p-3.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all',
                                 selected
                                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                    : 'border-border bg-background hover:border-primary/40'
                              )}
                           >
                              <div>
                                 <p className="text-sm font-semibold">
                                    {v.label}
                                 </p>
                                 <p
                                    className={cn(
                                       'text-xs tabular-nums',
                                       v.extraPrice > 0
                                          ? 'text-primary font-semibold'
                                          : 'text-muted-foreground'
                                    )}
                                 >
                                    {v.extraPrice > 0
                                       ? `+${formatIDR(v.extraPrice)}`
                                       : 'Gratis'}
                                 </p>
                              </div>
                              {selected && (
                                 <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                              )}
                           </button>
                        )
                     })}
                  </div>
               </div>
            )}

            {allowToppings && toppings.length > 0 && (
               <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                     <Label className="text-sm font-bold">Tambah Topping</Label>
                     <Badge variant="secondary" className="rounded-lg text-xs">
                        {selectedToppingIds.length} dipilih
                     </Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                     {toppings.map((topping) => {
                        const checked = selectedToppingIds.includes(topping.id)
                        return (
                           <button
                              key={topping.id}
                              type="button"
                              role="checkbox"
                              aria-checked={checked}
                              onClick={() => toggleTopping(topping.id)}
                              className={cn(
                                 'min-h-[48px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between text-sm transition-all text-left',
                                 checked
                                    ? 'border-primary bg-primary/10 text-foreground font-medium'
                                    : 'border-border bg-background hover:border-primary/40'
                              )}
                           >
                              <div className="flex items-center gap-2.5">
                                 <span
                                    className={cn(
                                       'h-4 w-4 rounded flex items-center justify-center border transition-colors',
                                       checked
                                          ? 'bg-primary border-primary text-white'
                                          : 'border-muted-foreground/40 bg-background'
                                    )}
                                 >
                                    {checked && <Check className="h-3 w-3" />}
                                 </span>
                                 <span>{topping.name}</span>
                              </div>
                              <span className="tabular-nums text-xs font-semibold text-primary">
                                 +{formatIDR(topping.price)}
                              </span>
                           </button>
                        )
                     })}
                  </div>
               </div>
            )}

            <div className="space-y-1.5">
               <Label htmlFor="item-note" className="text-sm font-bold">
                  Catatan untuk Dapur
               </Label>
               <Input
                  id="item-note"
                  placeholder="Contoh: tanpa seledri, kuah banyak"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="rounded-xl h-11"
               />
            </div>

            <div className="rounded-2xl bg-secondary/60 border border-border p-4 space-y-3">
               <div className="space-y-1 text-xs text-muted-foreground">
                  <div className="flex justify-between">
                     <span>Harga Dasar</span>
                     <span className="tabular-nums">
                        {formatIDR(finalBasePrice)}
                     </span>
                  </div>
                  {(portionExtra > 0 || variantExtra > 0) && (
                     <div className="flex justify-between">
                        <span>Ekstra Porsi / Varian</span>
                        <span className="tabular-nums">
                           +{formatIDR(portionExtra + variantExtra)}
                        </span>
                     </div>
                  )}
                  {toppingsExtra > 0 && (
                     <div className="flex justify-between">
                        <span>
                           Topping ({selectedToppings.length} item)
                        </span>
                        <span className="tabular-nums">
                           +{formatIDR(toppingsExtra)}
                        </span>
                     </div>
                  )}
               </div>
               <div className="flex items-baseline justify-between pt-2 border-t border-border/70">
                  <span className="text-sm font-semibold">Total per Porsi</span>
                  <span className="font-display text-xl font-extrabold text-primary tabular-nums">
                     {formatIDR(finalUnitPrice)}
                  </span>
               </div>

               <div className="hidden lg:flex items-center gap-2 pt-1">
                  <div className="flex-1">
                     <CartButton
                        product={product}
                        optionKey={optionKey}
                        unitExtra={unitExtra}
                        finalUnitPrice={finalUnitPrice}
                        optionsSnapshot={optionsSnapshot}
                        selectedOptions={{
                           spiceLevel: spiceLevel || undefined,
                           portion: portion || undefined,
                           variant: variant || undefined,
                           toppingIds: selectedToppingIds,
                           note: note.trim() || undefined,
                        }}
                     />
                  </div>
                  <Button
                     type="button"
                     variant="outline"
                     onClick={() => setDrawerOpen(true)}
                     className="h-11 rounded-xl px-4"
                  >
                     <ShoppingBag className="mr-2 h-4 w-4" />
                     Lihat Keranjang
                  </Button>
               </div>
            </div>
         </div>

         <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur-md border-t border-border p-3.5 shadow-lg">
            <div className="flex items-center justify-between gap-3">
               <div>
                  <p className="text-[11px] text-muted-foreground">
                     Total per Porsi
                  </p>
                  <p className="font-display text-lg font-extrabold text-primary tabular-nums">
                     {formatIDR(finalUnitPrice)}
                  </p>
               </div>
               <div className="flex items-center gap-2">
                  <CartButton
                     product={product}
                     optionKey={optionKey}
                     unitExtra={unitExtra}
                     finalUnitPrice={finalUnitPrice}
                     optionsSnapshot={optionsSnapshot}
                     selectedOptions={{
                        spiceLevel: spiceLevel || undefined,
                        portion: portion || undefined,
                        variant: variant || undefined,
                        toppingIds: selectedToppingIds,
                        note: note.trim() || undefined,
                     }}
                  />
                  <Button
                     type="button"
                     variant="outline"
                     size="icon"
                     onClick={() => setDrawerOpen(true)}
                     className="h-11 w-11 rounded-xl shrink-0"
                     aria-label="Lihat keranjang"
                  >
                     <ShoppingBag className="h-4 w-4" />
                  </Button>
               </div>
            </div>
         </div>
      </>
   )
}
