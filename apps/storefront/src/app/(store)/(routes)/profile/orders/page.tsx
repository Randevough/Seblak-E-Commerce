'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Loader } from '@/components/ui/loader'
import { useAuthenticated } from '@/hooks/useAuthentication'
import { cn, formatIDR } from '@/lib/utils'
import { ArrowRight, ReceiptText } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { UserCombobox } from '../components/switcher'

export default function UserPage() {
   const { authenticated } = useAuthenticated()
   const [orders, setOrders] = useState<any[] | null>(null)
   const pathname = usePathname()

   useEffect(() => {
      async function getOrders() {
         try {
            const response = await fetch(`/api/orders`, {
               method: 'GET',
               cache: 'no-store',
            })

            const json = await response.json()
            setOrders(Array.isArray(json) ? json : [])
         } catch (error) {
            console.error({ error })
            setOrders([])
         }
      }

      if (authenticated) getOrders()
   }, [authenticated])

   return (
      <div className="space-y-6 pb-10">
         <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
               <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Pesanan Saya
               </h1>
               <p className="text-sm text-muted-foreground">
                  Pantau status tiket dapur dan riwayat racikan seblakmu.
               </p>
            </div>
            <UserCombobox initialValue={pathname} />
         </div>

         {orders === null ? (
            <Card className="rounded-2xl bg-card">
               <CardContent className="h-[24vh] flex items-center justify-center">
                  <Loader />
               </CardContent>
            </Card>
         ) : orders.length === 0 ? (
            <Card className="rounded-2xl bg-card">
               <CardContent className="py-14 text-center space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary">
                     <ReceiptText className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                     <h2 className="font-display text-lg font-bold">
                        Belum ada pesanan
                     </h2>
                     <p className="text-sm text-muted-foreground">
                        Mulai pilih seblak favorit dan racik level pedasmu.
                     </p>
                  </div>
                  <Link href="/products">
                     <Button className="rounded-xl">Mulai Racik Seblak</Button>
                  </Link>
               </CardContent>
            </Card>
         ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {orders.map((order) => (
                  <KitchenOrderTicket key={order.id} order={order} />
               ))}
            </div>
         )}
      </div>
   )
}

function KitchenOrderTicket({ order }: { order: any }) {
   const items = Array.isArray(order?.orderItems) ? order.orderItems : []
   const dateStr = order?.createdAt
      ? new Date(order.createdAt).toLocaleDateString('id-ID', {
           day: 'numeric',
           month: 'short',
           year: 'numeric',
           hour: '2-digit',
           minute: '2-digit',
        })
      : '-'

   return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-5 flex flex-col justify-between gap-4 shadow-sm hover:border-primary/40 transition-colors">
         <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
               <div>
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
                     TIKET DAPUR #{order.number}
                  </span>
                  <p className="text-xs text-muted-foreground mt-0.5">
                     {dateStr}
                  </p>
               </div>
               <div className="flex items-center gap-1.5">
                  <Badge variant="outline" className="rounded-lg text-[11px]">
                     {order.paymentMethod || 'COD'}
                  </Badge>
                  <Badge
                     className={cn(
                        'rounded-lg text-[11px]',
                        order.isPaid
                           ? 'bg-primary text-primary-foreground'
                           : 'bg-secondary text-secondary-foreground'
                     )}
                  >
                     {order.isPaid ? 'Lunas' : order.status || 'Diproses'}
                  </Badge>
               </div>
            </div>

            <div className="border-t border-dashed border-border pt-3 space-y-2.5">
               {items.map((item: any, idx: number) => {
                  const opts = item?.options || {}
                  const toppings = Array.isArray(opts?.toppings)
                     ? opts.toppings.map((t: any) => t.name).filter(Boolean)
                     : []
                  const unitTotal =
                     (Number(item?.price) || 0) -
                     (Number(item?.discount) || 0) +
                     (Number(item?.unitExtra) || 0)

                  return (
                     <div
                        key={item.id || idx}
                        className="flex items-start justify-between gap-3 text-xs"
                     >
                        <div className="space-y-1 min-w-0">
                           <p className="font-semibold text-sm text-foreground">
                              {item?.product?.title || 'Menu Seblak'} ×{' '}
                              {item.count}
                           </p>
                           {(opts?.spiceLevel ||
                              opts?.portion ||
                              opts?.variant ||
                              toppings.length > 0) && (
                              <div className="flex flex-wrap gap-1">
                                 {opts?.spiceLevel && (
                                    <span className="rounded-md bg-primary/10 text-primary px-2 py-0.5 text-[11px] font-medium">
                                       {opts.spiceLevel}
                                    </span>
                                 )}
                                 {opts?.portion && (
                                    <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px]">
                                       {opts.portion}
                                    </span>
                                 )}
                                 {opts?.variant && (
                                    <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px]">
                                       {opts.variant}
                                    </span>
                                 )}
                                 {toppings.length > 0 && (
                                    <span className="text-[11px] text-muted-foreground">
                                       + {toppings.join(', ')}
                                    </span>
                                 )}
                              </div>
                           )}
                        </div>
                        <span className="font-semibold tabular-nums shrink-0 text-foreground">
                           {formatIDR(unitTotal * (Number(item.count) || 1))}
                        </span>
                     </div>
                  )
               })}
            </div>
         </div>

         <div className="border-t border-dashed border-border pt-3 flex items-center justify-between gap-3">
            <div>
               <span className="text-[11px] text-muted-foreground block">
                  Total Bayar
               </span>
               <span className="font-display text-lg font-extrabold text-primary tabular-nums">
                  {formatIDR(order.payable)}
               </span>
            </div>
            <Link href={`/profile/orders/${order.id}`}>
               <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl font-semibold"
               >
                  Lihat Detail
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
               </Button>
            </Link>
         </div>
      </div>
   )
}
