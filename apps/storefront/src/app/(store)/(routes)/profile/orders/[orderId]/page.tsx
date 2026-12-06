'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Loader } from '@/components/ui/loader'
import { useAuthenticated } from '@/hooks/useAuthentication'
import { cn, formatIDR } from '@/lib/utils'
import {
   ArrowLeft,
   Check,
   ChefHat,
   MapPin,
   PackageCheck,
   ReceiptText,
   Truck,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { UserCombobox } from '../../components/switcher'

const TIMELINE_STEPS = [
   { key: 'received', label: 'Diterima', icon: ReceiptText },
   { key: 'cooking', label: 'Dimasak', icon: ChefHat },
   { key: 'delivering', label: 'Diantar', icon: Truck },
   { key: 'completed', label: 'Selesai', icon: PackageCheck },
]

function getActiveTimelineIndex(order: any): number {
   const status = String(order?.status || '').toLowerCase()
   if (status.includes('deliv') || status.includes('selesai') || status.includes('complete')) {
      return 3
   }
   if (status.includes('ship') || status.includes('antar')) {
      return 2
   }
   if (order?.isPaid || status.includes('process') || status.includes('cook')) {
      return 1
   }
   return 0
}

export default function OrderDetailPage({
   params,
}: {
   params: { orderId: string }
}) {
   const { authenticated } = useAuthenticated()
   const [order, setOrder] = useState<any>(null)
   const [loading, setLoading] = useState(true)
   const pathname = usePathname()

   useEffect(() => {
      async function getOrder() {
         try {
            setLoading(true)
            const response = await fetch(`/api/orders/${params.orderId}`, {
               method: 'GET',
               cache: 'no-store',
            })

            if (response.ok) {
               const json = await response.json()
               setOrder(json)
            }
         } catch (error) {
            console.error({ error })
         } finally {
            setLoading(false)
         }
      }

      if (authenticated) getOrder()
   }, [authenticated, params.orderId])

   const activeStep = getActiveTimelineIndex(order)
   const items = Array.isArray(order?.orderItems) ? order.orderItems : []

   return (
      <div className="space-y-6 pb-12">
         <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
               <Button
                  asChild
                  variant="outline"
                  size="icon"
                  className="rounded-xl h-10 w-10"
               >
                  <Link
                     href="/profile/orders"
                     aria-label="Kembali ke Pesanan Saya"
                  >
                     <ArrowLeft className="h-4 w-4" />
                  </Link>
               </Button>
               <div>
                  <h1 className="font-display text-2xl font-extrabold tracking-tight">
                     {order ? `Tiket Dapur #${order.number}` : 'Detail Pesanan'}
                  </h1>
                  <p className="text-xs text-muted-foreground">
                     Status racikan dan rincian struk pesananmu.
                  </p>
               </div>
            </div>
            <UserCombobox initialValue={pathname} />
         </div>

         {loading ? (
            <Card className="rounded-2xl">
               <CardContent className="h-[24vh] flex items-center justify-center">
                  <Loader />
               </CardContent>
            </Card>
         ) : !order ? (
            <Card className="rounded-2xl">
               <CardContent className="py-12 text-center space-y-3">
                  <p className="text-sm text-muted-foreground">
                     Pesanan tidak ditemukan.
                  </p>
                  <Button asChild variant="outline" className="rounded-xl">
                     <Link href="/profile/orders">
                        Kembali ke Daftar Pesanan
                     </Link>
                  </Button>
               </CardContent>
            </Card>
         ) : (
            <div className="space-y-6">
               <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                     <h2 className="font-display text-base font-bold">
                        Kitchen Order Timeline
                     </h2>
                     <div className="flex items-center gap-2">
                        <Badge variant="outline" className="rounded-lg text-xs">
                           {order.paymentMethod || 'COD'}
                        </Badge>
                        <Badge
                           className={cn(
                              'rounded-lg text-xs',
                              order.isPaid
                                 ? 'bg-primary text-primary-foreground'
                                 : 'bg-secondary text-secondary-foreground'
                           )}
                        >
                           {order.isPaid ? 'Lunas' : order.status || 'Diproses'}
                        </Badge>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                     {TIMELINE_STEPS.map((step, idx) => {
                        const Icon = step.icon
                        const reached = idx <= activeStep
                        const isCurrent = idx === activeStep
                        return (
                           <div
                              key={step.key}
                              className={cn(
                                 'rounded-xl border p-3.5 flex items-center gap-3 transition-colors',
                                 isCurrent
                                    ? 'border-primary bg-primary/10'
                                    : reached
                                      ? 'border-primary/40 bg-primary/5'
                                      : 'border-border bg-background opacity-60'
                              )}
                           >
                              <span
                                 className={cn(
                                    'h-8 w-8 rounded-full flex items-center justify-center shrink-0',
                                    reached
                                       ? 'bg-primary text-white'
                                       : 'bg-muted text-muted-foreground'
                                 )}
                              >
                                 {idx < activeStep ? (
                                    <Check className="h-4 w-4" />
                                 ) : (
                                    <Icon className="h-4 w-4" />
                                 )}
                              </span>
                              <div className="min-w-0">
                                 <p className="text-xs font-bold">
                                    {step.label}
                                 </p>
                                 <p className="text-[11px] text-muted-foreground">
                                    {isCurrent
                                       ? 'Tahap aktif'
                                       : idx < activeStep
                                         ? 'Selesai'
                                         : 'Menunggu'}
                                 </p>
                              </div>
                           </div>
                        )
                     })}
                  </div>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 rounded-2xl border border-dashed border-border bg-card p-5 sm:p-6 space-y-4">
                     <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
                           Rincian Racikan
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                           {order.createdAt
                              ? new Date(order.createdAt).toLocaleDateString(
                                   'id-ID',
                                   {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                   }
                                )
                              : '-'}
                        </span>
                     </div>

                     <div className="border-t border-dashed border-border pt-4 space-y-3">
                        {items.map((item: any, idx: number) => {
                           const opts = item?.options || {}
                           const toppings = Array.isArray(opts?.toppings)
                              ? opts.toppings
                                   .map((t: any) => t.name)
                                   .filter(Boolean)
                              : []
                           const unitTotal =
                              (Number(item?.price) || 0) -
                              (Number(item?.discount) || 0) +
                              (Number(item?.unitExtra) || 0)

                           return (
                              <div
                                 key={item.id || idx}
                                 className="flex items-start justify-between gap-3 pb-3 border-b border-dashed border-border last:border-b-0 last:pb-0"
                              >
                                 <div className="space-y-1">
                                    <p className="text-sm font-semibold">
                                       {item?.product?.title || 'Menu Seblak'} ×{' '}
                                       {item.count}
                                    </p>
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
                                    </div>
                                    {toppings.length > 0 && (
                                       <p className="text-xs text-muted-foreground">
                                          Topping: {toppings.join(', ')}
                                       </p>
                                    )}
                                    {opts?.note && (
                                       <p className="text-xs text-muted-foreground">
                                          Catatan: &ldquo;{opts.note}&rdquo;
                                       </p>
                                    )}
                                 </div>
                                 <span className="text-sm font-bold tabular-nums whitespace-nowrap">
                                    {formatIDR(
                                       unitTotal * (Number(item.count) || 1)
                                    )}
                                 </span>
                              </div>
                           )
                        })}
                     </div>
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                     <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                        <h3 className="font-display text-base font-bold flex items-center gap-2">
                           <MapPin className="h-4 w-4 text-primary" />
                           Alamat Pengiriman
                        </h3>
                        {order.address ? (
                           <div className="text-sm space-y-1 text-muted-foreground">
                              <p className="font-medium text-foreground">
                                 {order.address.address}
                              </p>
                              <p>
                                 {order.address.city} • Kode Pos{' '}
                                 {order.address.postalCode}
                              </p>
                              <p>{order.address.phone}</p>
                           </div>
                        ) : (
                           <p className="text-xs text-muted-foreground">
                              Alamat tidak tersedia.
                           </p>
                        )}
                     </div>

                     <div className="rounded-2xl border border-dashed border-border bg-card p-5 space-y-2.5 text-sm">
                        <div className="flex justify-between text-muted-foreground">
                           <span>Subtotal</span>
                           <span className="tabular-nums whitespace-nowrap">
                              {formatIDR(order.total)}
                           </span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                           <span>Diskon</span>
                           <span className="tabular-nums whitespace-nowrap">
                              -{formatIDR(order.discount)}
                           </span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                           <span>Ongkir & Pajak</span>
                           <span className="tabular-nums whitespace-nowrap">
                              {formatIDR(0)}
                           </span>
                        </div>
                        <div className="border-t border-dashed border-border pt-2.5 flex justify-between items-baseline">
                           <span className="font-bold">Total Bayar</span>
                           <span className="font-display text-xl font-extrabold text-primary tabular-nums whitespace-nowrap">
                              {formatIDR(order.payable)}
                           </span>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         )}
      </div>
   )
}
