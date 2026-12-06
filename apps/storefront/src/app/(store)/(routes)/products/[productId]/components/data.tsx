'use client'

import Carousel from '@/components/native/Carousel'
import { ToppingIllustration } from '@/components/native/ToppingIllustrations'
import { Separator } from '@/components/native/separator'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { buildClientOptionKey, type CartItemOptions } from '@/lib/cart'
import { cn, formatIDR } from '@/lib/utils'
import { useCartContext } from '@/state/Cart'
import type { ProductWithIncludes } from '@/types/prisma'
import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import {
   Check,
   CheckCircle2,
   Flame,
   Hand,
   ReceiptText,
   ShoppingBag,
   X,
} from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

import CartButton from './cart_button'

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
         flames: 0,
         brothColor: '#FDE68A',
      }
   }
   if (num === 1) {
      return {
         num,
         descriptor: 'Pedas Santai',
         flames: 1,
         brothColor: '#FDBA74',
      }
   }
   if (num === 2) {
      return {
         num,
         descriptor: 'Pedas Sedang',
         flames: 2,
         brothColor: '#FB923C',
      }
   }
   if (num <= 4) {
      return {
         num,
         descriptor: 'Pedas Nampol',
         flames: 3,
         brothColor: '#EA580C',
      }
   }
   return {
      num,
      descriptor: 'Super Mercon',
      flames: 3,
      brothColor: '#B91C1C',
   }
}

export const DataSection = ({
   product,
   toppings = [],
}: {
   product: ProductWithIncludes
   toppings?: ToppingItem[]
}) => {
   const searchParams = useSearchParams()
   const { setDrawerOpen } = useCartContext()

   const metadata = (product?.metadata || {}) as ProductMetadata
   const spiceLevels = useMemo(
      () =>
         Array.isArray(metadata?.spiceLevels) ? metadata.spiceLevels : [],
      [metadata?.spiceLevels]
   )
   const portions = useMemo(
      () => (Array.isArray(metadata?.portions) ? metadata.portions : []),
      [metadata?.portions]
   )
   const variants = useMemo(
      () => (Array.isArray(metadata?.variants) ? metadata.variants : []),
      [metadata?.variants]
   )
   const allowToppings = Boolean(metadata?.allowToppings)

   const [spiceLevel, setSpiceLevel] = useState<string>(spiceLevels[0] || '')
   const [spiceShakeKey, setSpiceShakeKey] = useState<number>(0)
   const [portion, setPortion] = useState<string>(portions[0]?.label || '')
   const [variant, setVariant] = useState<string>(variants[0]?.label || '')
   const [selectedToppingIds, setSelectedToppingIds] = useState<string[]>([])
   const [note, setNote] = useState<string>('')

   const bowlRef = useRef<HTMLDivElement>(null)
   const [isDragOverBowl, setIsDragOverBowl] = useState(false)
   const [bowlBounceKey, setBowlBounceKey] = useState(0)
   const dragMovedRef = useRef(false)

   useEffect(() => {
      const spiceParam = searchParams.get('spice')
      if (spiceParam && spiceLevels.length > 0) {
         const matched = spiceLevels.find((lvl) => lvl.includes(spiceParam))
         if (matched) setSpiceLevel(matched)
      }

      const toppingParam = searchParams.get('topping')
      if (
         toppingParam &&
         allowToppings &&
         toppings.some((t) => t.id === toppingParam)
      ) {
         setSelectedToppingIds((prev) =>
            prev.includes(toppingParam) ? prev : [...prev, toppingParam]
         )
         setBowlBounceKey((k) => k + 1)
      }
   }, [searchParams, spiceLevels, toppings, allowToppings])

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

   function handleSelectSpice(lvl: string) {
      setSpiceLevel(lvl)
      const meta = getHeatMeta(lvl)
      if (meta.num >= 5) {
         setSpiceShakeKey((k) => k + 1)
      }
   }

   function toggleTopping(id: string) {
      setSelectedToppingIds((prev) => {
         const exists = prev.includes(id)
         if (!exists) setBowlBounceKey((k) => k + 1)
         return exists ? prev.filter((item) => item !== id) : [...prev, id]
      })
   }

   function isPointInsideBowl(point: { x: number; y: number }): boolean {
      const el = bowlRef.current
      if (!el) return false
      const rect = el.getBoundingClientRect()
      const left = rect.left + window.scrollX
      const right = rect.right + window.scrollX
      const top = rect.top + window.scrollY
      const bottom = rect.bottom + window.scrollY
      return (
         point.x >= left &&
         point.x <= right &&
         point.y >= top &&
         point.y <= bottom
      )
   }

   function handleToppingDrag(
      _event: MouseEvent | TouchEvent | PointerEvent,
      info: PanInfo
   ) {
      dragMovedRef.current = true
      setIsDragOverBowl(isPointInsideBowl(info.point))
   }

   function handleToppingDragEnd(
      toppingId: string,
      _event: MouseEvent | TouchEvent | PointerEvent,
      info: PanInfo
   ) {
      const droppedInBowl = isPointInsideBowl(info.point)
      setIsDragOverBowl(false)
      if (droppedInBowl) {
         setSelectedToppingIds((prev) => {
            if (prev.includes(toppingId)) return prev
            setBowlBounceKey((k) => k + 1)
            return [...prev, toppingId]
         })
      }
      setTimeout(() => {
         dragMovedRef.current = false
      }, 60)
   }

   const activeSpiceIndex = spiceLevels.indexOf(spiceLevel)
   const heatMeta = getHeatMeta(spiceLevel || '0')
   const heatPercent =
      spiceLevels.length > 0 && activeSpiceIndex >= 0
         ? ((activeSpiceIndex + 1) / spiceLevels.length) * 100
         : 20

   return (
      <>
         <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 pb-24 lg:pb-10">
            <div className="lg:col-span-5 lg:sticky lg:top-24 h-fit space-y-4">
               <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-border bg-card">
                  <Carousel images={product?.images} />
               </div>

               <div className="space-y-2.5 px-1">
                  <div className="flex flex-wrap gap-2">
                     {product.categories?.map((cat: any) => (
                        <Link
                           key={cat.id}
                           href={`/products?categories=${encodeURIComponent(cat.title)}`}
                        >
                           <Badge
                              variant="secondary"
                              className="rounded-lg text-xs font-semibold"
                           >
                              {cat.title}
                           </Badge>
                        </Link>
                     ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                     {product.description}
                  </p>
               </div>

               {(allowToppings || spiceLevels.length > 0) && (
                  <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
                     <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                           Mangkuk Seblak Kamu
                        </p>
                        <span className="text-[11px] text-muted-foreground">
                           {allowToppings
                              ? 'Drop topping ke sini'
                              : 'Preview kuah'}
                        </span>
                     </div>

                     <motion.div
                        ref={bowlRef}
                        key={bowlBounceKey}
                        animate={
                           bowlBounceKey > 0
                              ? { scale: [1, 1.04, 1] }
                              : undefined
                        }
                        transition={{ duration: 0.25 }}
                        className={cn(
                           'mx-auto w-56 h-56 sm:w-64 sm:h-64 rounded-full border-[6px] border-[#E6E0D6] dark:border-[#3A3530] bg-white dark:bg-[#1A1816] p-3 flex items-center justify-center shadow-inner transition-all',
                           isDragOverBowl &&
                              'ring-4 ring-primary/40 border-primary scale-[1.03]'
                        )}
                     >
                        <div
                           className="w-full h-full rounded-full p-4 flex flex-wrap items-center justify-center content-center gap-1.5 transition-colors duration-300 relative overflow-hidden"
                           style={{ backgroundColor: heatMeta.brothColor }}
                        >
                           {selectedToppings.length === 0 ? (
                              <span className="text-center text-xs font-semibold text-[#181615]/75 px-4 leading-snug">
                                 {allowToppings
                                    ? 'Seret atau klik topping dari rak prasmanan'
                                    : spiceLevel || 'Siap disajikan'}
                              </span>
                           ) : (
                              <AnimatePresence>
                                 {selectedToppings.map((t) => (
                                    <motion.button
                                       key={t.id}
                                       type="button"
                                       initial={{ scale: 0.5, opacity: 0 }}
                                       animate={{ scale: 1, opacity: 1 }}
                                       exit={{ scale: 0.5, opacity: 0 }}
                                       transition={{
                                          type: 'spring',
                                          stiffness: 400,
                                          damping: 22,
                                       }}
                                       onClick={() => toggleTopping(t.id)}
                                       title={`Keluarkan ${t.name}`}
                                       aria-label={`Keluarkan ${t.name} dari mangkuk`}
                                       className="group relative rounded-full hover:scale-110 transition-transform"
                                    >
                                       <ToppingIllustration
                                          name={t.name}
                                          className="h-11 w-11 drop-shadow-sm"
                                       />
                                       <span className="absolute -top-1 -right-1 hidden group-hover:flex h-4 w-4 items-center justify-center rounded-full bg-[#181615] text-white">
                                          <X className="h-2.5 w-2.5" />
                                       </span>
                                    </motion.button>
                                 ))}
                              </AnimatePresence>
                           )}
                        </div>
                     </motion.div>

                     {(spiceLevel ||
                        portion ||
                        variant ||
                        selectedToppings.length > 0) && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                           {spiceLevel && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-primary/10 text-primary px-2.5 py-1 text-xs font-semibold">
                                 <Flame className="h-3 w-3" />
                                 {spiceLevel}
                              </span>
                           )}
                           {portion && (
                              <span className="inline-flex items-center rounded-lg bg-secondary px-2.5 py-1 text-xs font-medium">
                                 {portion}
                              </span>
                           )}
                           {variant && (
                              <span className="inline-flex items-center rounded-lg bg-secondary px-2.5 py-1 text-xs font-medium">
                                 {variant}
                              </span>
                           )}
                           {selectedToppings.map((t) => (
                              <button
                                 key={t.id}
                                 type="button"
                                 onClick={() => toggleTopping(t.id)}
                                 aria-label={`Hapus topping ${t.name}`}
                                 className="inline-flex items-center gap-1 rounded-lg border border-border bg-background hover:border-primary/50 px-2.5 py-1 text-xs font-medium transition-colors"
                              >
                                 <span>{t.name}</span>
                                 <X className="h-3 w-3 text-muted-foreground hover:text-primary" />
                              </button>
                           ))}
                        </div>
                     )}
                  </div>
               )}
            </div>

            <div className="lg:col-span-7 space-y-6">
               <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 space-y-6 shadow-sm">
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

                  <Separator className="my-2" />

                  {spiceLevels.length > 0 && (
                     <motion.div
                        key={spiceShakeKey}
                        animate={
                           spiceShakeKey > 0
                              ? { x: [0, -2, 2, -2, 2, 0] }
                              : undefined
                        }
                        transition={{ duration: 0.25 }}
                        className="space-y-3"
                     >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                           <Label className="flex items-center gap-1.5 text-sm font-bold">
                              <Flame className="h-4 w-4 text-primary" />
                              Pilih Level Pedas
                           </Label>
                           <span
                              className={cn(
                                 'rounded-lg px-2.5 py-1 text-xs font-semibold',
                                 heatMeta.num >= 3
                                    ? 'bg-primary/10 text-primary'
                                    : 'bg-secondary text-secondary-foreground'
                              )}
                           >
                              {spiceLevel} - {heatMeta.descriptor}
                           </span>
                        </div>

                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                           <motion.div
                              initial={false}
                              animate={{ width: `${heatPercent}%` }}
                              transition={{
                                 type: 'spring',
                                 stiffness: 320,
                                 damping: 28,
                              }}
                              className={cn(
                                 'h-full rounded-full',
                                 heatMeta.num === 0
                                    ? 'bg-muted-foreground/40'
                                    : 'bg-primary'
                              )}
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
                                    onClick={() => handleSelectSpice(lvl)}
                                    className={cn(
                                       'min-h-[48px] rounded-xl border px-2.5 py-2 text-xs flex flex-col items-center justify-center gap-1 transition-all active:scale-[0.97]',
                                       selected
                                          ? 'border-primary bg-primary/10 ring-1 ring-primary font-semibold text-foreground'
                                          : 'border-border bg-background hover:border-foreground/30 text-muted-foreground'
                                    )}
                                 >
                                    <span className="flex items-center gap-0.5">
                                       {meta.flames === 0 ? (
                                          <span className="text-[11px] font-bold">
                                             0
                                          </span>
                                       ) : (
                                          [...Array(meta.flames)].map(
                                             (_, idx) => (
                                                <Flame
                                                   key={idx}
                                                   className={cn(
                                                      'h-3.5 w-3.5',
                                                      selected
                                                         ? 'text-primary fill-primary'
                                                         : 'text-muted-foreground'
                                                   )}
                                                />
                                             )
                                          )
                                       )}
                                    </span>
                                    <span className="line-clamp-1 text-center">
                                       {lvl
                                          .replace(' (Original)', '')
                                          .replace(' (Nampol)', '')}
                                    </span>
                                 </button>
                              )
                           })}
                        </div>
                     </motion.div>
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
                                       'min-h-[56px] p-3.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all active:scale-[0.98]',
                                       selected
                                          ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                          : 'border-border bg-background hover:border-foreground/30'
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
                        <Label className="text-sm font-bold">
                           Pilih Varian
                        </Label>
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
                                       'min-h-[56px] p-3.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all active:scale-[0.98]',
                                       selected
                                          ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                          : 'border-border bg-background hover:border-foreground/30'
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
                     <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                           <div>
                              <Label className="text-sm font-bold">
                                 Rak Baskom Prasmanan
                              </Label>
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                 <Hand className="h-3 w-3" />
                                 Seret gambar topping ke mangkuk atau klik 1x
                              </p>
                           </div>
                           <Badge
                              variant="secondary"
                              className="rounded-lg text-xs"
                           >
                              {selectedToppingIds.length} dipilih
                           </Badge>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                           {toppings.map((topping) => {
                              const checked = selectedToppingIds.includes(
                                 topping.id
                              )
                              return (
                                 <div
                                    key={topping.id}
                                    role="checkbox"
                                    tabIndex={0}
                                    aria-checked={checked}
                                    onClick={() => {
                                       if (!dragMovedRef.current) {
                                          toggleTopping(topping.id)
                                       }
                                    }}
                                    onKeyDown={(e) => {
                                       if (e.key === 'Enter' || e.key === ' ') {
                                          e.preventDefault()
                                          toggleTopping(topping.id)
                                       }
                                    }}
                                    className={cn(
                                       'relative rounded-xl border p-3 flex flex-col items-center text-center gap-1.5 transition-all select-none cursor-pointer',
                                       checked
                                          ? 'border-primary bg-primary/10 ring-1 ring-primary'
                                          : 'border-border bg-background hover:border-foreground/30'
                                    )}
                                 >
                                    {checked && (
                                       <span className="absolute top-2 right-2 h-4 w-4 rounded-full bg-primary text-white flex items-center justify-center">
                                          <Check className="h-2.5 w-2.5" />
                                       </span>
                                    )}

                                    <motion.div
                                       drag
                                       dragSnapToOrigin
                                       dragElastic={0.18}
                                       whileDrag={{
                                          scale: 1.12,
                                          zIndex: 50,
                                          cursor: 'grabbing',
                                       }}
                                       onDrag={handleToppingDrag}
                                       onDragEnd={(e, info) =>
                                          handleToppingDragEnd(
                                             topping.id,
                                             e,
                                             info
                                          )
                                       }
                                       className="cursor-grab active:cursor-grabbing touch-none"
                                    >
                                       <ToppingIllustration
                                          name={topping.name}
                                          className="h-12 w-12 pointer-events-none"
                                       />
                                    </motion.div>

                                    <span className="text-xs font-bold leading-tight line-clamp-1">
                                       {topping.name}
                                    </span>
                                    <span className="tabular-nums text-[11px] font-semibold text-primary">
                                       +{formatIDR(topping.price)}
                                    </span>
                                 </div>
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
               </div>

               <div className="rounded-2xl border border-dashed border-border bg-background dark:bg-card p-5 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-2">
                        <ReceiptText className="h-4 w-4 text-primary" />
                        <span className="font-mono text-xs font-bold uppercase tracking-wider">
                           Struk Racikan
                        </span>
                     </div>
                     <span className="font-mono text-[11px] text-muted-foreground">
                        SEBLAK NAMPOL
                     </span>
                  </div>

                  <div className="border-t border-dashed border-border pt-3 space-y-1.5 text-xs">
                     <div className="flex justify-between">
                        <span className="font-medium text-foreground">
                           {product.title}
                        </span>
                        <span className="tabular-nums font-medium">
                           {formatIDR(finalBasePrice)}
                        </span>
                     </div>
                     {spiceLevel && (
                        <div className="flex justify-between text-muted-foreground">
                           <span>Level Pedas</span>
                           <span>{spiceLevel}</span>
                        </div>
                     )}
                     {portion && (
                        <div className="flex justify-between text-muted-foreground">
                           <span>Porsi: {portion}</span>
                           <span className="tabular-nums">
                              {portionExtra > 0
                                 ? `+${formatIDR(portionExtra)}`
                                 : 'Gratis'}
                           </span>
                        </div>
                     )}
                     {variant && (
                        <div className="flex justify-between text-muted-foreground">
                           <span>Varian: {variant}</span>
                           <span className="tabular-nums">
                              {variantExtra > 0
                                 ? `+${formatIDR(variantExtra)}`
                                 : 'Gratis'}
                           </span>
                        </div>
                     )}

                     <AnimatePresence initial={false}>
                        {selectedToppings.map((t) => (
                           <motion.div
                              key={t.id}
                              initial={{ opacity: 0, height: 0, y: -4 }}
                              animate={{ opacity: 1, height: 'auto', y: 0 }}
                              exit={{ opacity: 0, height: 0, y: -4 }}
                              transition={{ duration: 0.16 }}
                              className="flex justify-between text-muted-foreground overflow-hidden"
                           >
                              <span>+ {t.name}</span>
                              <span className="tabular-nums">
                                 +{formatIDR(t.price)}
                              </span>
                           </motion.div>
                        ))}
                     </AnimatePresence>

                     {note.trim() && (
                        <div className="text-muted-foreground pt-1">
                           Catatan: &ldquo;{note.trim()}&rdquo;
                        </div>
                     )}
                  </div>

                  <div className="border-t border-dashed border-border pt-3 flex items-baseline justify-between">
                     <span className="text-sm font-semibold">
                        Total per Porsi
                     </span>
                     <span className="font-display text-xl font-extrabold text-primary tabular-nums">
                        {formatIDR(finalUnitPrice)}
                     </span>
                  </div>

                  <div className="hidden lg:flex items-center gap-2 pt-2">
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
