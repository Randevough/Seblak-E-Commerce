'use client'

import { Spinner } from '@/components/native/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
   Sheet,
   SheetContent,
   SheetHeader,
   SheetTitle,
} from '@/components/ui/sheet'
import { useAuthenticated } from '@/hooks/useAuthentication'
import { findCartItemIndex, getLocalCart } from '@/lib/cart'
import { formatIDR, isVariableValid } from '@/lib/utils'
import { useCartContext } from '@/state/Cart'
import { MinusIcon, PlusIcon, ShoppingBasketIcon, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'react-hot-toast'

export function CartDrawer() {
   const router = useRouter()
   const { authenticated } = useAuthenticated()
   const { cart, loading, drawerOpen, setDrawerOpen, dispatchCart } =
      useCartContext()
   const [mutatingKey, setMutatingKey] = useState<string | null>(null)

   const items = Array.isArray(cart?.items) ? cart.items : []
   const totalQty = items.reduce(
      (sum: number, item: any) => sum + (Number(item?.count) || 0),
      0
   )

   let subtotal = 0
   let discount = 0
   for (const item of items) {
      const base = Number(item?.product?.price) || 0
      const extra = Number(item?.unitExtra ?? item?.options?.unitExtra) || 0
      const disc = Number(item?.product?.discount) || 0
      const count = Number(item?.count) || 0
      subtotal += count * (base + extra)
      discount += count * disc
   }
   const payable = Math.max(0, subtotal - discount)

   async function updateItemCount(
      productId: string,
      optionKey: string,
      nextCount: number
   ) {
      const key = `${productId}::${optionKey}`
      try {
         setMutatingKey(key)

         if (authenticated) {
            const res = await fetch('/api/cart', {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               cache: 'no-store',
               body: JSON.stringify({ productId, optionKey, count: nextCount }),
            })
            if (!res.ok) {
               const err = await res.json().catch(() => ({}))
               toast.error(err?.error || err?.message || 'Gagal memperbarui keranjang')
               return
            }
            const json = await res.json()
            dispatchCart(json)
            return
         }

         const localCart = getLocalCart() as any
         const localItems = Array.isArray(localCart?.items)
            ? [...localCart.items]
            : []
         const idx = findCartItemIndex(localItems, productId, optionKey)
         if (idx > -1) {
            if (nextCount < 1) {
               localItems.splice(idx, 1)
            } else {
               localItems[idx] = { ...localItems[idx], count: nextCount }
            }
            dispatchCart({ ...localCart, items: localItems })
         }
      } catch (err) {
         console.error(err)
      } finally {
         setMutatingKey(null)
      }
   }

   function handleCheckout() {
      setDrawerOpen(false)
      router.push(authenticated ? '/checkout' : '/login?next=/checkout')
   }

   return (
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
         <SheetContent
            side="right"
            className="w-full sm:max-w-md flex flex-col p-0 gap-0 shadow-2xl"
         >
            <SheetHeader className="px-5 py-4 border-b border-border flex-row items-center justify-between space-y-0">
               <div className="flex items-center gap-2.5">
                  <SheetTitle className="font-display text-lg font-bold">
                     Keranjang Kamu
                  </SheetTitle>
                  {totalQty > 0 && (
                     <Badge className="rounded-full bg-primary text-primary-foreground">
                        {totalQty} item
                     </Badge>
                  )}
               </div>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
               {loading ? (
                  [...Array(3)].map((_, i) => (
                     <div
                        key={i}
                        className="flex gap-3 rounded-2xl border border-border p-3 animate-pulse"
                     >
                        <div className="h-16 w-16 rounded-xl bg-muted shrink-0" />
                        <div className="flex-1 space-y-2">
                           <div className="h-4 w-2/3 rounded bg-muted" />
                           <div className="h-3 w-1/2 rounded bg-muted" />
                           <div className="h-7 w-24 rounded bg-muted" />
                        </div>
                     </div>
                  ))
               ) : !isVariableValid(items) || items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center text-center py-14 px-4 space-y-4">
                     <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary text-primary">
                        <ShoppingBasketIcon className="h-8 w-8" />
                     </div>
                     <div className="space-y-1">
                        <h3 className="font-display font-bold text-base">
                           Keranjangmu masih kosong
                        </h3>
                        <p className="text-sm text-muted-foreground max-w-xs">
                           Mulai pilih seblak favorit dan racik level pedasmu.
                        </p>
                     </div>
                     <Link
                        href="/products"
                        onClick={() => setDrawerOpen(false)}
                     >
                        <Button className="rounded-xl">
                           Lihat Menu Seblak
                        </Button>
                     </Link>
                  </div>
               ) : (
                  items.map((item: any, idx: number) => {
                     const product = item?.product
                     const productId = item?.productId
                     const optionKey = item?.optionKey || ''
                     const options = item?.options || {}
                     const unitExtra =
                        Number(item?.unitExtra ?? options?.unitExtra) || 0
                     const basePrice = Number(product?.price) || 0
                     const itemDiscount = Number(product?.discount) || 0
                     const effectiveUnit = Math.max(
                        0,
                        basePrice - itemDiscount + unitExtra
                     )
                     const count = Number(item?.count) || 0
                     const toppingNames = Array.isArray(options?.toppings)
                        ? options.toppings.map((t: any) => t.name).filter(Boolean)
                        : []
                     const isMutating =
                        mutatingKey === `${productId}::${optionKey}`

                     return (
                        <div
                           key={`${productId}-${optionKey}-${idx}`}
                           className="flex gap-3 rounded-2xl border border-border bg-card p-3 transition-colors"
                        >
                           <Link
                              href={`/products/${productId}`}
                              onClick={() => setDrawerOpen(false)}
                              className="relative h-16 w-16 rounded-xl overflow-hidden bg-muted shrink-0"
                           >
                              <Image
                                 src={
                                    product?.images?.[0] || '/placeholder.png'
                                 }
                                 alt={product?.title || 'Menu'}
                                 fill
                                 sizes="64px"
                                 className="object-cover"
                              />
                           </Link>

                           <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                 <Link
                                    href={`/products/${productId}`}
                                    onClick={() => setDrawerOpen(false)}
                                    className="font-display text-sm font-bold leading-snug line-clamp-1 hover:text-primary"
                                 >
                                    {product?.title}
                                 </Link>
                                 <button
                                    type="button"
                                    aria-label="Hapus item"
                                    disabled={isMutating}
                                    onClick={() =>
                                       updateItemCount(productId, optionKey, 0)
                                    }
                                    className="text-muted-foreground hover:text-destructive p-1 rounded-lg transition-colors"
                                 >
                                    <Trash2 className="h-3.5 w-3.5" />
                                 </button>
                              </div>

                              {(options?.spiceLevel ||
                                 options?.portion ||
                                 options?.variant ||
                                 toppingNames.length > 0) && (
                                 <div className="flex flex-wrap gap-1">
                                    {options?.spiceLevel && (
                                       <span className="inline-flex items-center rounded-lg bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
                                          {options.spiceLevel}
                                       </span>
                                    )}
                                    {options?.portion && (
                                       <span className="inline-flex items-center rounded-lg border border-border px-2 py-0.5 text-[11px]">
                                          {options.portion}
                                       </span>
                                    )}
                                    {options?.variant && (
                                       <span className="inline-flex items-center rounded-lg border border-border px-2 py-0.5 text-[11px]">
                                          {options.variant}
                                       </span>
                                    )}
                                    {toppingNames.length > 0 && (
                                       <span className="inline-flex items-center rounded-lg border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
                                          + {toppingNames.join(', ')}
                                       </span>
                                    )}
                                 </div>
                              )}

                              {options?.note && (
                                 <p className="text-[11px] text-muted-foreground line-clamp-1">
                                    Catatan: {options.note}
                                 </p>
                              )}

                              <div className="flex items-center justify-between pt-1">
                                 <span className="font-display text-sm font-bold text-primary tabular-nums">
                                    {formatIDR(effectiveUnit * count)}
                                 </span>

                                 <div className="flex items-center gap-1">
                                    <Button
                                       type="button"
                                       variant="outline"
                                       size="icon"
                                       disabled={isMutating}
                                       onClick={() =>
                                          updateItemCount(
                                             productId,
                                             optionKey,
                                             count - 1
                                          )
                                       }
                                       className="h-9 w-9 rounded-lg"
                                       aria-label="Kurangi jumlah"
                                    >
                                       {isMutating ? (
                                          <Spinner />
                                       ) : (
                                          <MinusIcon className="h-3.5 w-3.5" />
                                       )}
                                    </Button>
                                    <span className="w-7 text-center text-xs font-semibold tabular-nums">
                                       {count}
                                    </span>
                                    <Button
                                       type="button"
                                       variant="outline"
                                       size="icon"
                                       disabled={isMutating}
                                       onClick={() =>
                                          updateItemCount(
                                             productId,
                                             optionKey,
                                             count + 1
                                          )
                                       }
                                       className="h-9 w-9 rounded-lg"
                                       aria-label="Tambah jumlah"
                                    >
                                       <PlusIcon className="h-3.5 w-3.5" />
                                    </Button>
                                 </div>
                              </div>
                           </div>
                        </div>
                     )
                  })
               )}
            </div>

            {items.length > 0 && (
               <div className="border-t border-border p-5 bg-card space-y-3 shadow-md">
                  <div className="space-y-1.5 text-sm">
                     <div className="flex justify-between text-muted-foreground">
                        <span>Subtotal</span>
                        <span className="tabular-nums">
                           {formatIDR(subtotal)}
                        </span>
                     </div>
                     {discount > 0 && (
                        <div className="flex justify-between text-muted-foreground">
                           <span>Diskon</span>
                           <span className="tabular-nums text-primary">
                              -{formatIDR(discount)}
                           </span>
                        </div>
                     )}
                     <div className="flex justify-between text-muted-foreground">
                        <span>Pajak</span>
                        <span className="tabular-nums">{formatIDR(0)}</span>
                     </div>
                     <div className="flex justify-between pt-2 border-t border-border items-baseline">
                        <span className="font-semibold">Total Bayar</span>
                        <span className="font-display text-lg font-extrabold text-primary tabular-nums">
                           {formatIDR(payable)}
                        </span>
                     </div>
                  </div>

                  <div className="grid gap-2">
                     <Button
                        type="button"
                        onClick={handleCheckout}
                        className="w-full h-11 rounded-xl font-semibold"
                     >
                        Checkout Sekarang
                     </Button>
                     <Link
                        href="/cart"
                        onClick={() => setDrawerOpen(false)}
                        className="text-center text-xs font-medium text-muted-foreground hover:text-foreground py-1"
                     >
                        Buka Halaman Keranjang
                     </Link>
                  </div>
               </div>
            )}
         </SheetContent>
      </Sheet>
   )
}
