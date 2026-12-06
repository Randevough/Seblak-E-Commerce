'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { isVariableValid } from '@/lib/utils'
import { useCartContext } from '@/state/Cart'
import Link from 'next/link'

import { Item } from './item'
import { Receipt } from './receipt'
import { Skeleton } from './skeleton'

export const CartGrid = () => {
   const { cart } = useCartContext()

   if (isVariableValid(cart?.items) && cart?.items?.length === 0) {
      return (
         <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
               <Card>
                  <CardContent className="p-6 text-center space-y-3">
                     <p className="text-muted-foreground">
                        Keranjang belanjamu masih kosong.
                     </p>
                     <Link href="/products">
                        <Button variant="outline">Lihat Menu Seblak</Button>
                     </Link>
                  </CardContent>
               </Card>
            </div>
            <Receipt />
         </div>
      )
   }

   return (
      <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-4">
         <div className="md:col-span-2">
            {isVariableValid(cart?.items)
               ? cart?.items?.map((cartItem: any, index: number) => (
                    <Item
                       cartItem={cartItem}
                       key={`${cartItem?.productId}-${cartItem?.optionKey || ''}-${index}`}
                    />
                 ))
               : [...Array(3)].map((_, index) => <Skeleton key={index} />)}
         </div>
         <Receipt />
      </div>
   )
}
