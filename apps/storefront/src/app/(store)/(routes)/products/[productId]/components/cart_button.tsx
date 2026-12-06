'use client'

import { Spinner } from '@/components/native/icons'
import { Button } from '@/components/ui/button'
import { useAuthenticated } from '@/hooks/useAuthentication'
import {
   type CartItemOptions,
   findCartItemIndex,
   getCountInCart,
   getLocalCart,
} from '@/lib/cart'
import { formatIDR } from '@/lib/utils'
import { useCartContext } from '@/state/Cart'
import { MinusIcon, PlusIcon, ShoppingBasketIcon, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'react-hot-toast'

interface CartButtonProps {
   product: any
   optionKey?: string
   unitExtra?: number
   finalUnitPrice?: number
   compact?: boolean
   optionsSnapshot?: CartItemOptions
   selectedOptions?: {
      spiceLevel?: string
      portion?: string
      variant?: string
      toppingIds?: string[]
      note?: string
   }
}

export default function CartButton({
   product,
   optionKey = '',
   unitExtra = 0,
   finalUnitPrice,
   compact = false,
   optionsSnapshot,
   selectedOptions,
}: CartButtonProps) {
   const { authenticated } = useAuthenticated()
   const { cart, dispatchCart } = useCartContext()
   const [fetchingCart, setFetchingCart] = useState(false)

   const count = getCountInCart({
      cartItems: cart?.items,
      productId: product?.id,
      optionKey,
   })

   async function onAddToCart() {
      try {
         setFetchingCart(true)

         if (authenticated) {
            const response = await fetch('/api/cart', {
               method: 'POST',
               body: JSON.stringify({
                  productId: product?.id,
                  count: count + 1,
                  spiceLevel: selectedOptions?.spiceLevel,
                  portion: selectedOptions?.portion,
                  variant: selectedOptions?.variant,
                  toppingIds: selectedOptions?.toppingIds || [],
                  note: selectedOptions?.note,
               }),
               cache: 'no-store',
               headers: {
                  'Content-Type': 'application/json',
               },
            })

            const json = await response.json()
            if (!response.ok) {
               toast.error(json?.error || 'Gagal menambahkan ke keranjang')
               return
            }
            dispatchCart(json)
            toast.success('Ditambahkan ke keranjang!')
            return
         }

         const localCart = getLocalCart() as any
         const items = Array.isArray(localCart?.items) ? [...localCart.items] : []
         const idx = findCartItemIndex(items, product?.id, optionKey)

         if (idx > -1) {
            items[idx] = { ...items[idx], count: items[idx].count + 1 }
         } else {
            items.push({
               productId: product?.id,
               optionKey,
               options: optionsSnapshot || { unitExtra },
               unitExtra,
               count: 1,
               product,
            })
         }

         dispatchCart({ ...localCart, items })
         toast.success('Ditambahkan ke keranjang!')
      } catch (error) {
         console.error({ error })
         toast.error('Gagal menambahkan ke keranjang')
      } finally {
         setFetchingCart(false)
      }
   }

   async function onRemoveFromCart() {
      try {
         setFetchingCart(true)

         if (authenticated) {
            const response = await fetch('/api/cart', {
               method: 'POST',
               body: JSON.stringify({
                  productId: product?.id,
                  optionKey,
                  count: count - 1,
               }),
               cache: 'no-store',
               headers: {
                  'Content-Type': 'application/json',
               },
            })

            const json = await response.json().catch(() => ({}))
            if (!response.ok) {
               toast.error(
                  json?.error || json?.message || 'Gagal memperbarui keranjang'
               )
               return
            }
            dispatchCart(json)
            return
         }

         const localCart = getLocalCart() as any
         const items = Array.isArray(localCart?.items) ? [...localCart.items] : []
         const idx = findCartItemIndex(items, product?.id, optionKey)

         if (idx > -1) {
            if (items[idx].count > 1) {
               items[idx] = { ...items[idx], count: items[idx].count - 1 }
            } else {
               items.splice(idx, 1)
            }
            dispatchCart({ ...localCart, items })
         }
      } catch (error) {
         console.error({ error })
      } finally {
         setFetchingCart(false)
      }
   }

   if (fetchingCart) {
      return (
         <Button disabled className="h-11 rounded-xl w-full">
            <Spinner />
         </Button>
      )
   }

   if (!product?.isAvailable) {
      return (
         <Button disabled variant="secondary" className="h-11 rounded-xl w-full">
            Stok Habis
         </Button>
      )
   }

   if (count === 0) {
      return (
         <Button
            type="button"
            className="flex items-center justify-center gap-2 min-h-[44px] h-11 px-4 rounded-xl w-full font-semibold whitespace-nowrap"
            onClick={onAddToCart}
         >
            <ShoppingBasketIcon className="h-4 w-4 shrink-0" />
            <span>
               {compact ? (
                  '+ Keranjang'
               ) : (
                  <>
                     Tambah ke Keranjang
                     {typeof finalUnitPrice === 'number'
                        ? ` - ${formatIDR(finalUnitPrice)}`
                        : ''}
                  </>
               )}
            </span>
         </Button>
      )
   }

   return (
      <div className="flex items-center gap-1.5">
         <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onRemoveFromCart}
            className="h-11 w-11 rounded-xl"
            aria-label="Kurangi jumlah"
         >
            {count === 1 ? (
               <X className="h-4 w-4" />
            ) : (
               <MinusIcon className="h-4 w-4" />
            )}
         </Button>
         <Button
            disabled
            variant="ghost"
            size="icon"
            className="h-11 w-11 font-bold tabular-nums"
         >
            {count}
         </Button>
         <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onAddToCart}
            className="h-11 w-11 rounded-xl"
            aria-label="Tambah jumlah"
         >
            <PlusIcon className="h-4 w-4" />
         </Button>
      </div>
   )
}
