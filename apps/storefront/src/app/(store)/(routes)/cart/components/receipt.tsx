'use client'

import { Separator } from '@/components/native/separator'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { useAuthenticated } from '@/hooks/useAuthentication'
import { formatIDR, isVariableValid } from '@/lib/utils'
import { useCartContext } from '@/state/Cart'
import Link from 'next/link'

export function Receipt() {
   const { authenticated } = useAuthenticated()
   const { loading, cart } = useCartContext()

   function calculatePayableCost() {
      let totalAmount = 0
      let discountAmount = 0

      if (isVariableValid(cart?.items)) {
         for (const item of cart?.items) {
            const unitPrice = Number(item?.product?.price) || 0
            const unitExtra =
               Number(item?.unitExtra ?? item?.options?.unitExtra) || 0
            const discount = Number(item?.product?.discount) || 0
            const count = Number(item?.count) || 0

            totalAmount += count * (unitPrice + unitExtra)
            discountAmount += count * discount
         }
      }

      const taxAmount = 0
      const payableAmount = Math.max(0, totalAmount - discountAmount + taxAmount)

      return {
         totalAmount,
         discountAmount,
         taxAmount,
         payableAmount,
      }
   }

   const costs = calculatePayableCost()
   const isEmpty = !isVariableValid(cart?.items) || cart?.items?.length === 0

   return (
      <Card className={loading ? 'animate-pulse h-fit' : 'h-fit'}>
         <CardHeader className="p-4 pb-0">
            <h2 className="font-bold tracking-tight">Ringkasan Belanja</h2>
         </CardHeader>
         <CardContent className="p-4 text-sm">
            <div className="block space-y-2">
               <div className="flex justify-between">
                  <p className="text-muted-foreground">Subtotal</p>
                  <span>{formatIDR(costs.totalAmount)}</span>
               </div>
               <div className="flex justify-between">
                  <p className="text-muted-foreground">Diskon</p>
                  <span>-{formatIDR(costs.discountAmount)}</span>
               </div>
               <div className="flex justify-between">
                  <p className="text-muted-foreground">Pajak</p>
                  <span>{formatIDR(costs.taxAmount)}</span>
               </div>
            </div>
            <Separator className="my-4" />
            <div className="flex justify-between font-bold text-base">
               <p>Total Bayar</p>
               <span className="text-primary">
                  {formatIDR(costs.payableAmount)}
               </span>
            </div>
         </CardContent>
         <Separator />
         <CardFooter className="p-4">
            <Link
               href={authenticated ? '/checkout' : '/login?next=/checkout'}
               className="w-full"
            >
               <Button disabled={isEmpty} className="w-full">
                  Lanjut ke Checkout
               </Button>
            </Link>
         </CardFooter>
      </Card>
   )
}
