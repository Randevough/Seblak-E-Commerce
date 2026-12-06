'use client'

import { Heading } from '@/components/native/heading'
import { Separator } from '@/components/native/separator'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
   Card,
   CardContent,
   CardFooter,
   CardHeader,
   CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatIDR, isVariableValid } from '@/lib/utils'
import { CartContextProvider, useCartContext } from '@/state/Cart'
import {
   Banknote,
   CheckCircle2,
   Landmark,
   Loader,
   MapPin,
   Plus,
   QrCode,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'

interface Address {
   id: string
   address: string
   city: string
   phone: string
   postalCode: string
}

type PaymentMethod = 'COD' | 'Bank Transfer' | 'QRIS'

export default function CheckoutPage() {
   return (
      <CartContextProvider>
         <CheckoutContent />
      </CartContextProvider>
   )
}

function CheckoutContent() {
   const router = useRouter()
   const { loading: cartLoading, cart, dispatchCart } = useCartContext()

   const [addresses, setAddresses] = useState<Address[]>([])
   const [loadingAddresses, setLoadingAddresses] = useState(true)
   const [selectedAddressId, setSelectedAddressId] = useState<string>('')
   const [showNewAddress, setShowNewAddress] = useState(false)

   const [newAddress, setNewAddress] = useState('')
   const [newCity, setNewCity] = useState('')
   const [newPhone, setNewPhone] = useState('')
   const [newPostalCode, setNewPostalCode] = useState('')
   const [savingAddress, setSavingAddress] = useState(false)

   const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD')
   const [discountCode, setDiscountCode] = useState('')
   const [notes, setNotes] = useState('')
   const [submitting, setSubmitting] = useState(false)

   useEffect(() => {
      async function fetchAddresses() {
         try {
            setLoadingAddresses(true)
            const res = await fetch('/api/addresses', { cache: 'no-store' })
            if (res.ok) {
               const data = await res.json()
               if (Array.isArray(data)) {
                  setAddresses(data)
                  if (data.length > 0) {
                     setSelectedAddressId(data[0].id)
                  } else {
                     setShowNewAddress(true)
                  }
               }
            }
         } catch (err) {
            console.error(err)
         } finally {
            setLoadingAddresses(false)
         }
      }
      fetchAddresses()
   }, [])

   async function handleSaveAddress(e: React.FormEvent) {
      e.preventDefault()
      if (!newAddress.trim() || !newCity.trim() || !newPhone.trim()) {
         toast.error('Alamat, kota, dan nomor HP wajib diisi.')
         return
      }
      try {
         setSavingAddress(true)
         const res = await fetch('/api/addresses', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
               address: newAddress.trim(),
               city: newCity.trim(),
               phone: newPhone.trim(),
               postalCode: newPostalCode.trim() || '10000',
            }),
         })
         if (!res.ok) {
            toast.error('Gagal menyimpan alamat.')
            return
         }
         const created = await res.json()
         setAddresses((prev) => [created, ...prev])
         setSelectedAddressId(created.id)
         setShowNewAddress(false)
         setNewAddress('')
         setNewCity('')
         setNewPhone('')
         setNewPostalCode('')
         toast.success('Alamat ditambahkan!')
      } catch (err) {
         console.error(err)
         toast.error('Gagal menyimpan alamat.')
      } finally {
         setSavingAddress(false)
      }
   }

   const items = Array.isArray(cart?.items) ? cart.items : []
   const subtotal = items.reduce((sum: number, item: any) => {
      const base = Number(item?.product?.price) || 0
      const extra = Number(item?.unitExtra ?? item?.options?.unitExtra) || 0
      return sum + (Number(item?.count) || 0) * (base + extra)
   }, 0)
   const discount = items.reduce((sum: number, item: any) => {
      return (
         sum +
         (Number(item?.count) || 0) * (Number(item?.product?.discount) || 0)
      )
   }, 0)
   const payable = Math.max(0, subtotal - discount)

   async function handlePlaceOrder() {
      if (!selectedAddressId) {
         toast.error('Pilih atau tambahkan alamat pengiriman terlebih dahulu.')
         return
      }
      if (items.length === 0) {
         toast.error('Keranjang masih kosong.')
         return
      }

      try {
         setSubmitting(true)
         const res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
               addressId: selectedAddressId,
               paymentMethod,
               discountCode: discountCode.trim() || undefined,
               notes: notes.trim() || undefined,
            }),
         })

         const data = await res.json().catch(() => ({}))
         if (!res.ok) {
            toast.error(data?.error || data?.message || 'Gagal membuat pesanan.')
            return
         }

         dispatchCart({ items: [] })
         toast.success('Pesanan berhasil dibuat!')
         router.push('/profile/orders')
      } catch (err) {
         console.error(err)
         toast.error('Terjadi kesalahan saat memproses pesanan.')
      } finally {
         setSubmitting(false)
      }
   }

   if (!cartLoading && items.length === 0) {
      return (
         <div className="py-12 text-center space-y-4">
            <Heading
               title="Checkout"
               description="Keranjang belanjamu masih kosong."
            />
            <Link href="/products">
               <Button>Pilih Menu Seblak</Button>
            </Link>
         </div>
      )
   }

   return (
      <div className="space-y-6 pb-10">
         <Heading
            title="Checkout Pesanan"
            description="Lengkapi alamat pengiriman dan pilih metode pembayaran."
         />

         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
               <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                     <CardTitle className="text-lg flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-primary" />
                        Alamat Pengiriman
                     </CardTitle>
                     <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowNewAddress((prev) => !prev)}
                     >
                        <Plus className="h-4 w-4 mr-1" />
                        Tambah Alamat Baru
                     </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                     {loadingAddresses ? (
                        <div className="h-20 animate-pulse rounded-md bg-muted" />
                     ) : addresses.length > 0 ? (
                        <div className="grid gap-3">
                           {addresses.map((addr) => {
                              const active = selectedAddressId === addr.id
                              return (
                                 <button
                                    key={addr.id}
                                    type="button"
                                    onClick={() => setSelectedAddressId(addr.id)}
                                    className={`flex items-start justify-between rounded-lg border p-3 text-left transition-colors ${
                                       active
                                          ? 'border-primary bg-primary/5'
                                          : 'border-border hover:bg-muted/50'
                                    }`}
                                 >
                                    <div className="space-y-1 text-sm">
                                       <p className="font-medium">
                                          {addr.address}
                                       </p>
                                       <p className="text-xs text-muted-foreground">
                                          {addr.city} • Kode Pos{' '}
                                          {addr.postalCode} • {addr.phone}
                                       </p>
                                    </div>
                                    {active && (
                                       <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                                    )}
                                 </button>
                              )
                           })}
                        </div>
                     ) : (
                        <p className="text-sm text-muted-foreground">
                           Belum ada alamat tersimpan. Tambahkan alamat baru di
                           bawah.
                        </p>
                     )}

                     {showNewAddress && (
                        <form
                           onSubmit={handleSaveAddress}
                           className="rounded-lg border bg-muted/30 p-4 space-y-3"
                        >
                           <h4 className="text-sm font-semibold">
                              Alamat Pengiriman Baru
                           </h4>
                           <div className="grid gap-2">
                              <Label htmlFor="addr">Alamat Lengkap</Label>
                              <Input
                                 id="addr"
                                 placeholder="Jl. Merdeka No. 12, RT 02/RW 05"
                                 value={newAddress}
                                 onChange={(e) => setNewAddress(e.target.value)}
                                 required
                              />
                           </div>
                           <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div className="grid gap-1.5">
                                 <Label htmlFor="city">Kota / Kab</Label>
                                 <Input
                                    id="city"
                                    placeholder="Bandung"
                                    value={newCity}
                                    onChange={(e) => setNewCity(e.target.value)}
                                    required
                                 />
                              </div>
                              <div className="grid gap-1.5">
                                 <Label htmlFor="phone">No. HP / WA</Label>
                                 <Input
                                    id="phone"
                                    placeholder="08123456789"
                                    value={newPhone}
                                    onChange={(e) =>
                                       setNewPhone(e.target.value)
                                    }
                                    required
                                 />
                              </div>
                              <div className="grid gap-1.5">
                                 <Label htmlFor="postal">Kode Pos</Label>
                                 <Input
                                    id="postal"
                                    placeholder="40111"
                                    value={newPostalCode}
                                    onChange={(e) =>
                                       setNewPostalCode(e.target.value)
                                    }
                                 />
                              </div>
                           </div>
                           <div className="flex gap-2 justify-end">
                              <Button
                                 type="button"
                                 variant="ghost"
                                 size="sm"
                                 onClick={() => setShowNewAddress(false)}
                              >
                                 Batal
                              </Button>
                              <Button
                                 type="submit"
                                 size="sm"
                                 disabled={savingAddress}
                              >
                                 {savingAddress && (
                                    <Loader className="mr-2 h-3.5 w-3.5 animate-spin" />
                                 )}
                                 Simpan Alamat
                              </Button>
                           </div>
                        </form>
                     )}
                  </CardContent>
               </Card>

               <Card>
                  <CardHeader>
                     <CardTitle className="text-lg">
                        Metode Pembayaran (Simulasi)
                     </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                     {(
                        [
                           {
                              id: 'COD' as PaymentMethod,
                              title: 'COD (Bayar di Tempat)',
                              desc: 'Bayar tunai saat kurir mengantar pesanan seblak.',
                              icon: Banknote,
                           },
                           {
                              id: 'Bank Transfer' as PaymentMethod,
                              title: 'Bank Transfer (Simulasi)',
                              desc: 'Virtual Account BCA 8808 1234 5678 9012 (Otomatis Lunas).',
                              icon: Landmark,
                           },
                           {
                              id: 'QRIS' as PaymentMethod,
                              title: 'QRIS (Simulasi)',
                              desc: 'Scan QRIS Seblak Nampol (Otomatis Lunas untuk demo).',
                              icon: QrCode,
                           },
                        ] as const
                     ).map((method) => {
                        const Icon = method.icon
                        const active = paymentMethod === method.id
                        return (
                           <button
                              key={method.id}
                              type="button"
                              onClick={() => setPaymentMethod(method.id)}
                              className={`flex w-full items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                                 active
                                    ? 'border-primary bg-primary/5'
                                    : 'border-border hover:bg-muted/50'
                              }`}
                           >
                              <Icon className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                              <div className="flex-1">
                                 <p className="text-sm font-semibold">
                                    {method.title}
                                 </p>
                                 <p className="text-xs text-muted-foreground">
                                    {method.desc}
                                 </p>
                              </div>
                              {active && (
                                 <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                              )}
                           </button>
                        )
                     })}

                     {paymentMethod === 'QRIS' && (
                        <div className="rounded-lg border bg-muted/30 p-4 flex items-center gap-4">
                           <div className="h-20 w-20 rounded-md border bg-white flex items-center justify-center text-zinc-900">
                              <QrCode className="h-14 w-14" />
                           </div>
                           <div className="text-xs space-y-1">
                              <p className="font-semibold">
                                 QRIS Seblak Nampol (Demo)
                              </p>
                              <p className="text-muted-foreground">
                                 Simulasi pembayaran instan. Klik &ldquo;Buat
                                 Pesanan&rdquo; untuk menyelesaikan order.
                              </p>
                           </div>
                        </div>
                     )}
                  </CardContent>
               </Card>

               <Card>
                  <CardHeader>
                     <CardTitle className="text-lg">
                        Promo & Catatan Tambahan
                     </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div className="grid gap-1.5">
                        <Label htmlFor="promo">Kode Promo (Opsional)</Label>
                        <Input
                           id="promo"
                           placeholder="Contoh: NAMPOL10"
                           value={discountCode}
                           onChange={(e) => setDiscountCode(e.target.value)}
                        />
                     </div>
                     <div className="grid gap-1.5">
                        <Label htmlFor="notes">Catatan untuk Penjual</Label>
                        <Input
                           id="notes"
                           placeholder="Contoh: Bungkus rapi, sendok 2"
                           value={notes}
                           onChange={(e) => setNotes(e.target.value)}
                        />
                     </div>
                  </CardContent>
               </Card>
            </div>

            <div>
               <Card className="sticky top-20">
                  <CardHeader>
                     <CardTitle className="text-lg">
                        Ringkasan Pesanan ({items.length})
                     </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-sm">
                     <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                        {isVariableValid(items) &&
                           items.map((item: any, idx: number) => {
                              const unitPrice =
                                 (Number(item?.product?.price) || 0) +
                                 (Number(
                                    item?.unitExtra ?? item?.options?.unitExtra
                                 ) || 0)
                              const toppings = Array.isArray(
                                 item?.options?.toppings
                              )
                                 ? item.options.toppings
                                      .map((t: any) => t.name)
                                      .join(', ')
                                 : ''
                              return (
                                 <div
                                    key={idx}
                                    className="flex justify-between gap-2 border-b pb-2 last:border-b-0"
                                 >
                                    <div className="space-y-1">
                                       <p className="font-medium">
                                          {item?.product?.title} × {item?.count}
                                       </p>
                                       <div className="flex flex-wrap gap-1">
                                          {item?.options?.spiceLevel && (
                                             <Badge
                                                variant="secondary"
                                                className="text-[10px]"
                                             >
                                                {item.options.spiceLevel}
                                             </Badge>
                                          )}
                                          {item?.options?.portion && (
                                             <Badge
                                                variant="outline"
                                                className="text-[10px]"
                                             >
                                                {item.options.portion}
                                             </Badge>
                                          )}
                                          {item?.options?.variant && (
                                             <Badge
                                                variant="outline"
                                                className="text-[10px]"
                                             >
                                                {item.options.variant}
                                             </Badge>
                                          )}
                                       </div>
                                       {toppings && (
                                          <p className="text-xs text-muted-foreground">
                                             + {toppings}
                                          </p>
                                       )}
                                    </div>
                                    <span className="font-medium shrink-0">
                                       {formatIDR(unitPrice * item.count)}
                                    </span>
                                 </div>
                              )
                           })}
                     </div>

                     <Separator />

                     <div className="space-y-1.5">
                        <div className="flex justify-between">
                           <span className="text-muted-foreground">
                              Subtotal
                           </span>
                           <span>{formatIDR(subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                           <span className="text-muted-foreground">Diskon</span>
                           <span>-{formatIDR(discount)}</span>
                        </div>
                        <div className="flex justify-between">
                           <span className="text-muted-foreground">
                              Ongkir & Pajak
                           </span>
                           <span>{formatIDR(0)}</span>
                        </div>
                     </div>

                     <Separator />

                     <div className="flex justify-between text-base font-bold">
                        <span>Total Bayar</span>
                        <span className="text-primary">
                           {formatIDR(payable)}
                        </span>
                     </div>
                  </CardContent>
                  <CardFooter>
                     <Button
                        className="w-full"
                        size="lg"
                        disabled={submitting || !selectedAddressId}
                        onClick={handlePlaceOrder}
                     >
                        {submitting && (
                           <Loader className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Buat Pesanan
                     </Button>
                  </CardFooter>
               </Card>
            </div>
         </div>
      </div>
   )
}
