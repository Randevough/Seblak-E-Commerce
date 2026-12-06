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
import { CartContextProvider, useCartContext } from '@/state/Cart'
import { MinusIcon, PlusIcon, ShoppingBasketIcon, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'react-hot-toast'

interface CartButtonProps {
   product: any
   optionKey?: string
   unitExtra?: number
   optionsSnapshot?: CartItemOptions
   selectedOptions?: {
      spiceLevel?: string
      portion?: string
      variant?: string
      toppingIds?: string[]
      note?: string
   }
}

export default function CartButton(props: CartButtonProps) {
   return (
      <CartContextProvider>
         <ButtonComponent {...props} />
      </CartContextProvider>
   )
}

export function ButtonComponent({
   product,
   optionKey = '',
   unitExtra = 0,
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
         const items = Array.isArray(localCart?.items) ? localCart.items : []
         const idx = findCartItemIndex(items, product?.id, optionKey)

         if (idx > -1) {
            items[idx].count = items[idx].count + 1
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

            const json = await response.json()
            dispatchCart(json)
            return
         }

         const localCart = getLocalCart() as any
         const items = Array.isArray(localCart?.items) ? localCart.items : []
         const idx = findCartItemIndex(items, product?.id, optionKey)

         if (idx > -1) {
            if (items[idx].count > 1) {
               items[idx].count = items[idx].count - 1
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
         <Button disabled>
            <Spinner />
         </Button>
      )
   }

   if (!product?.isAvailable) {
      return (
         <Button disabled variant="secondary">
            Stok Habis
         </Button>
      )
   }

   if (count === 0) {
      return (
         <Button className="flex gap-2" onClick={onAddToCart}>
            <ShoppingBasketIcon className="h-4 w-4" />
            Tambah ke Keranjang
         </Button>
      )
   }

   return (
      <div className="flex items-center gap-1">
         <Button variant="outline" size="icon" onClick={onRemoveFromCart}>
            {count === 1 ? (
               <X className="h-4 w-4" />
            ) : (
               <MinusIcon className="h-4 w-4" />
            )}
         </Button>
         <Button disabled variant="ghost" size="icon">
            {count}
         </Button>
         <Button variant="outline" size="icon" onClick={onAddToCart}>
            <PlusIcon className="h-4 w-4" />
         </Button>
      </div>
   )
}
