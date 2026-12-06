'use client'

import { Separator } from '@/components/native/separator'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { buildClientOptionKey, type CartItemOptions } from '@/lib/cart'
import { cn, formatIDR } from '@/lib/utils'
import type { ProductWithIncludes } from '@/types/prisma'
import { Flame } from 'lucide-react'
import Link from 'next/link'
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

export const DataSection = ({
   product,
   toppings = [],
}: {
   product: ProductWithIncludes
   toppings?: ToppingItem[]
}) => {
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
   const finalUnitPrice = Math.max(0, basePrice - discount + unitExtra)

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

   function Price() {
      if (discount > 0) {
         const percentage = basePrice > 0 ? (discount / basePrice) * 100 : 0
         return (
            <div className="flex flex-wrap gap-2 items-center">
               <Badge className="flex gap-2" variant="destructive">
                  <span className="line-through">
                     {formatIDR(basePrice + unitExtra)}
                  </span>
                  <span>-{percentage.toFixed(0)}%</span>
               </Badge>
               <h2 className="text-2xl font-bold text-primary">
                  {formatIDR(finalUnitPrice)}
               </h2>
            </div>
         )
      }

      return (
         <h2 className="text-2xl font-bold text-primary">
            {formatIDR(finalUnitPrice)}
         </h2>
      )
   }

   return (
      <div className="col-span-2 w-full rounded-lg border bg-card p-6 shadow-sm">
         <h1 className="mb-3 text-2xl font-bold tracking-tight">
            {product.title}
         </h1>
         <div className="flex flex-wrap gap-4 mb-3">
            {product?.brand?.title && (
               <div className="flex gap-2 items-center">
                  <p className="text-xs text-muted-foreground">Kedai:</p>
                  <Link href={`/products?brand=${product.brand.title}`}>
                     <Badge variant="outline">{product.brand.title}</Badge>
                  </Link>
               </div>
            )}
            {product.categories?.length > 0 && (
               <div className="flex gap-2 items-center">
                  <p className="text-xs text-muted-foreground">Kategori:</p>
                  {product.categories.map(({ title }, index) => (
                     <Link key={index} href={`/products?categories=${title}`}>
                        <Badge variant="secondary">{title}</Badge>
                     </Link>
                  ))}
               </div>
            )}
         </div>
         <p className="text-sm text-muted-foreground leading-relaxed">
            {product.description}
         </p>

         <Separator />

         <div className="space-y-5">
            {spiceLevels.length > 0 && (
               <div className="space-y-2">
                  <Label className="flex items-center gap-1.5 text-sm font-semibold">
                     <Flame className="h-4 w-4 text-primary" />
                     Level Pedas
                  </Label>
                  <div className="flex flex-wrap gap-2">
                     {spiceLevels.map((lvl) => (
                        <button
                           key={lvl}
                           type="button"
                           onClick={() => setSpiceLevel(lvl)}
                           className={cn(
                              'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                              spiceLevel === lvl
                                 ? 'border-primary bg-primary text-primary-foreground'
                                 : 'border-border bg-background hover:bg-muted'
                           )}
                        >
                           {lvl}
                        </button>
                     ))}
                  </div>
               </div>
            )}

            {portions.length > 0 && (
               <div className="space-y-2">
                  <Label className="text-sm font-semibold">Pilih Porsi</Label>
                  <div className="flex flex-wrap gap-2">
                     {portions.map((p) => (
                        <button
                           key={p.label}
                           type="button"
                           onClick={() => setPortion(p.label)}
                           className={cn(
                              'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                              portion === p.label
                                 ? 'border-primary bg-primary text-primary-foreground'
                                 : 'border-border bg-background hover:bg-muted'
                           )}
                        >
                           {p.label}
                           {p.extraPrice > 0 && (
                              <span className="ml-1 opacity-85">
                                 (+{formatIDR(p.extraPrice)})
                              </span>
                           )}
                        </button>
                     ))}
                  </div>
               </div>
            )}

            {variants.length > 0 && (
               <div className="space-y-2">
                  <Label className="text-sm font-semibold">Pilih Varian</Label>
                  <div className="flex flex-wrap gap-2">
                     {variants.map((v) => (
                        <button
                           key={v.label}
                           type="button"
                           onClick={() => setVariant(v.label)}
                           className={cn(
                              'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                              variant === v.label
                                 ? 'border-primary bg-primary text-primary-foreground'
                                 : 'border-border bg-background hover:bg-muted'
                           )}
                        >
                           {v.label}
                           {v.extraPrice > 0 && (
                              <span className="ml-1 opacity-85">
                                 (+{formatIDR(v.extraPrice)})
                              </span>
                           )}
                        </button>
                     ))}
                  </div>
               </div>
            )}

            {allowToppings && toppings.length > 0 && (
               <div className="space-y-2">
                  <Label className="text-sm font-semibold">
                     Custom Topping (Opsional)
                  </Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                     {toppings.map((topping) => {
                        const checked = selectedToppingIds.includes(topping.id)
                        return (
                           <label
                              key={topping.id}
                              className={cn(
                                 'flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs transition-colors',
                                 checked
                                    ? 'border-primary bg-primary/5'
                                    : 'border-border bg-background hover:bg-muted/50'
                              )}
                           >
                              <div className="flex items-center gap-2">
                                 <Checkbox
                                    checked={checked}
                                    onCheckedChange={() =>
                                       toggleTopping(topping.id)
                                    }
                                 />
                                 <span className="font-medium">
                                    {topping.name}
                                 </span>
                              </div>
                              <span className="text-muted-foreground">
                                 +{formatIDR(topping.price)}
                              </span>
                           </label>
                        )
                     })}
                  </div>
               </div>
            )}

            <div className="space-y-1.5">
               <Label htmlFor="item-note" className="text-sm font-semibold">
                  Catatan Pesanan (Opsional)
               </Label>
               <Input
                  id="item-note"
                  placeholder="Contoh: Kuah dipisah, jangan pakai daun bawang"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
               />
            </div>
         </div>

         <Separator />

         <div className="space-y-3">
            <div className="flex items-baseline justify-between">
               <span className="text-sm text-muted-foreground">
                  Harga Satuan
               </span>
               <Price />
            </div>
            <div className="flex flex-wrap gap-2">
               <CartButton
                  product={product}
                  optionKey={optionKey}
                  unitExtra={unitExtra}
                  optionsSnapshot={optionsSnapshot}
                  selectedOptions={{
                     spiceLevel: spiceLevel || undefined,
                     portion: portion || undefined,
                     variant: variant || undefined,
                     toppingIds: selectedToppingIds,
                     note: note.trim() || undefined,
                  }}
               />
               <WishlistButton product={product} />
            </div>
         </div>
      </div>
   )
}
