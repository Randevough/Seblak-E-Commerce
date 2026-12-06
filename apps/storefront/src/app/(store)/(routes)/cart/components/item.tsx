'use client'

import { Spinner } from '@/components/native/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { useAuthenticated } from '@/hooks/useAuthentication'
import { findCartItemIndex, getLocalCart } from '@/lib/cart'
import { formatIDR } from '@/lib/utils'
import { useCartContext } from '@/state/Cart'
import { MinusIcon, PlusIcon, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'

export const Item = ({ cartItem }: { cartItem: any }) => {
   const { authenticated } = useAuthenticated()
   const { dispatchCart } = useCartContext()
   const [fetchingCart, setFetchingCart] = useState(false)

   const {
      product,
      productId,
      count = 0,
      optionKey = '',
      options,
      unitExtra = 0,
   } = cartItem || {}

   const extraPerUnit = Number(unitExtra ?? options?.unitExtra ?? 0) || 0
   const basePrice = Number(product?.price) || 0
   const discount = Number(product?.discount) || 0

   async function updateQuantity(nextCount: number) {
      try {
         setFetchingCart(true)

         if (authenticated) {
            const response = await fetch('/api/cart', {
               method: 'POST',
               body: JSON.stringify({
                  productId,
                  optionKey,
                  count: nextCount,
               }),
               cache: 'no-store',
               headers: {
                  'Content-Type': 'application/json',
               },
            })

            const json = await response.json()
            dispatchCart(json)
            return
         }

         const localCart = getLocalCart() as any
         const items = Array.isArray(localCart?.items) ? localCart.items : []
         const idx = findCartItemIndex(items, productId, optionKey)

         if (idx > -1) {
            if (nextCount < 1) {
               items.splice(idx, 1)
            } else {
               items[idx].count = nextCount
            }
            dispatchCart({ ...localCart, items })
         }
      } catch (error) {
         console.error({ error })
      } finally {
         setFetchingCart(false)
      }
   }

   function Price() {
      const effectiveUnit = Math.max(0, basePrice - discount + extraPerUnit)
      if (discount > 0) {
         const percentage = basePrice > 0 ? (discount / basePrice) * 100 : 0
         return (
            <div className="flex flex-wrap gap-2 items-center">
               <Badge className="flex gap-2" variant="destructive">
                  <span className="line-through">
                     {formatIDR(basePrice + extraPerUnit)}
                  </span>
                  <span>-{percentage.toFixed(0)}%</span>
               </Badge>
               <h3 className="font-semibold text-primary">
                  {formatIDR(effectiveUnit)}
               </h3>
            </div>
         )
      }

      return (
         <h3 className="font-semibold text-primary">
            {formatIDR(effectiveUnit)}
         </h3>
      )
   }

   const toppingNames = Array.isArray(options?.toppings)
      ? options.toppings.map((t: any) => t.name).filter(Boolean)
      : []

   return (
      <Card className="mb-3">
         <CardHeader className="p-0 md:hidden">
            <div className="relative h-36 w-full">
               <Link href={`/products/${product?.id}`}>
                  <Image
                     className="rounded-t-lg"
                     src={product?.images?.[0] || '/placeholder.png'}
                     alt={product?.title || 'Produk'}
                     fill
                     sizes="(min-width: 1000px) 30vw, 50vw"
                     style={{ objectFit: 'cover' }}
                  />
               </Link>
            </div>
         </CardHeader>
         <CardContent className="grid grid-cols-6 gap-4 p-4">
            <div className="relative w-full min-h-[110px] col-span-2 hidden md:inline-flex">
               <Link href={`/products/${product?.id}`} className="w-full">
                  <Image
                     className="rounded-lg"
                     src={product?.images?.[0] || '/placeholder.png'}
                     alt={product?.title || 'Produk'}
                     fill
                     style={{ objectFit: 'cover' }}
                  />
               </Link>
            </div>
            <div className="col-span-6 md:col-span-4 space-y-2">
               <Link
                  href={`/products/${product?.id}`}
                  className="font-semibold hover:underline"
               >
                  {product?.title}
               </Link>

               {(options?.spiceLevel ||
                  options?.portion ||
                  options?.variant ||
                  toppingNames.length > 0 ||
                  options?.note) && (
                  <div className="flex flex-wrap gap-1.5">
                     {options?.spiceLevel && (
                        <Badge variant="secondary">{options.spiceLevel}</Badge>
                     )}
                     {options?.portion && (
                        <Badge variant="outline">{options.portion}</Badge>
                     )}
                     {options?.variant && (
                        <Badge variant="outline">{options.variant}</Badge>
                     )}
                     {toppingNames.length > 0 && (
                        <Badge variant="outline">
                           Topping: {toppingNames.join(', ')}
                        </Badge>
                     )}
                     {options?.note && (
                        <p className="w-full text-xs text-muted-foreground">
                           Catatan: {options.note}
                        </p>
                     )}
                  </div>
               )}

               <Price />

               <div className="flex items-center gap-1 pt-1">
                  {fetchingCart ? (
                     <Button disabled size="sm">
                        <Spinner />
                     </Button>
                  ) : (
                     <>
                        <Button
                           variant="outline"
                           size="icon"
                           onClick={() => updateQuantity(count - 1)}
                        >
                           {count === 1 ? (
                              <X className="h-4 w-4" />
                           ) : (
                              <MinusIcon className="h-4 w-4" />
                           )}
                        </Button>
                        <Button disabled variant="ghost" size="icon">
                           {count}
                        </Button>
                        <Button
                           disabled={!productId}
                           variant="outline"
                           size="icon"
                           onClick={() => updateQuantity(count + 1)}
                        >
                           <PlusIcon className="h-4 w-4" />
                        </Button>
                     </>
                  )}
               </div>
            </div>
         </CardContent>
      </Card>
   )
}
