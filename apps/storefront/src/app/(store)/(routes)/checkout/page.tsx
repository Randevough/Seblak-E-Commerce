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
import { cn, formatIDR, isVariableValid } from '@/lib/utils'
import { useCartContext } from '@/state/Cart'
import { AnimatePresence, motion } from 'framer-motion'
import {
   Banknote,
   Check,
   CheckCircle2,
   Copy,
   Landmark,
   Loader,
   MapPin,
   Plus,
   QrCode,
   Tag,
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

const SIMULATED_VA = '8808 0812 3456 7890'

function SimulatedQrSvg() {
   const blocks = [
      [1, 1, 1, 0, 1, 0, 1, 1, 1],
      [1, 0, 1, 0, 0, 1, 1, 0, 1],
      [1, 1, 1, 0, 1, 0, 1, 1, 1],
      [0, 0, 0, 1, 0, 1, 0, 0, 0],
      [1, 0, 1, 1, 1, 0, 1, 0, 1],
      [0, 1, 0, 0, 1, 1, 0, 1, 0],
      [1, 1, 1, 0, 1, 0, 1, 0, 1],
      [1, 0, 1, 0, 0, 1, 0, 1, 0],
      [1, 1, 1, 0, 1, 1, 1, 0, 1],
   ]
   return (
      <svg
         viewBox="0 0 90 90"
         className="h-24 w-24 rounded-xl bg-white p-2 border border-border shrink-0"
         aria-label="Preview QRIS Simulasi"
      >
         {blocks.map((row, r) =>
            row.map((cell, c) =>
               cell ? (
                  <rect
                     key={`${r}-${c}`}
                     x={c * 10}
                     y={r * 10}
                     width={9}
                     height={9}
                     rx={1.5}
                     fill="#1C1917"
                  />
               ) : null
            )
         )}
      </svg>
   )
}

export default function CheckoutPage() {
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
   const [copiedVa, setCopiedVa] = useState(false)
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

   async function handleCopyVa() {
      try {
         await navigator.clipboard.writeText(SIMULATED_VA.replace(/\s+/g, ''))
         setCopiedVa(true)
         toast.success('Nomor Virtual Account disalin!')
         setTimeout(() => setCopiedVa(false), 2000)
      } catch {
         toast.success(`VA: ${SIMULATED_VA}`)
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
   const afterItemDiscount = Math.max(0, subtotal - discount)
   const promoCodeNormalized = discountCode.trim().toUpperCase()
   const estimatedPromoDiscount =
      promoCodeNormalized === 'NAMPOL10'
         ? Math.min(Math.round((afterItemDiscount * 10) / 100), 10000)
         : 0
   const payable = Math.max(0, afterItemDiscount - estimatedPromoDiscount)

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
               discountCode: promoCodeNormalized || undefined,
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
         <div className="py-16 text-center space-y-4">
            <Heading
               title="Checkout"
               description="Keranjang belanjamu masih kosong."
            />
            <Link href="/products">
               <Button className="rounded-xl">Pilih Menu Seblak</Button>
            </Link>
         </div>
      )
   }

   const steps = [
      { label: '1. Alamat Pengiriman', done: Boolean(selectedAddressId) },
      { label: '2. Metode Pembayaran', done: Boolean(paymentMethod) },
      {
         label: '3. Konfirmasi & Bayar',
         done: Boolean(selectedAddressId && paymentMethod && items.length > 0),
      },
   ]

   return (
      <div className="space-y-6 pb-12">
         <Heading
            title="Checkout Pesanan"
            description="Lengkapi alamat pengiriman dan pilih metode pembayaran."
         />

         <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {steps.map((step, idx) => (
               <div
                  key={step.label}
                  className={cn(
                     'flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors',
                     step.done
                        ? 'border-primary/40 bg-primary/5 text-foreground'
                        : 'border-border bg-card text-muted-foreground'
                  )}
               >
                  <span
                     className={cn(
                        'h-5 w-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0',
                        step.done
                           ? 'bg-primary text-white'
                           : 'bg-muted text-muted-foreground'
                     )}
                  >
                     {step.done ? <Check className="h-3 w-3" /> : idx + 1}
                  </span>
                  <span>{step.label}</span>
               </div>
            ))}
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-6">
               <Card className="rounded-2xl">
                  <CardHeader className="flex flex-row items-center justify-between">
                     <CardTitle className="font-display text-lg flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-primary" />
                        Alamat Pengiriman
                     </CardTitle>
                     <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-xl"
                        onClick={() => setShowNewAddress((prev) => !prev)}
                     >
                        <Plus className="h-4 w-4 mr-1" />
                        Tambah Alamat Baru
                     </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                     {loadingAddresses ? (
                        <div className="h-20 animate-pulse rounded-xl bg-muted" />
                     ) : addresses.length > 0 ? (
                        <div
                           role="radiogroup"
                           aria-label="Pilih alamat pengiriman"
                           className="grid gap-3"
                        >
                           {addresses.map((addr) => {
                              const active = selectedAddressId === addr.id
                              return (
                                 <button
                                    key={addr.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={active}
                                    onClick={() => setSelectedAddressId(addr.id)}
                                    className={cn(
                                       'flex items-start justify-between rounded-xl border p-3.5 text-left transition-all',
                                       active
                                          ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                          : 'border-border hover:border-primary/40'
                                    )}
                                 >
                                    <div className="space-y-1 text-sm">
                                       <p className="font-semibold">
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
                           className="rounded-xl border bg-secondary/40 p-4 space-y-3"
                        >
                           <h4 className="text-sm font-bold">
                              Alamat Pengiriman Baru
                           </h4>
                           <div className="grid gap-1.5">
                              <Label htmlFor="addr">Alamat Lengkap</Label>
                              <Input
                                 id="addr"
                                 placeholder="Jl. Merdeka No. 12, RT 02/RW 05"
                                 value={newAddress}
                                 onChange={(e) => setNewAddress(e.target.value)}
                                 className="rounded-xl"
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
                                    className="rounded-xl"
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
                                    className="rounded-xl"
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
                                    className="rounded-xl"
                                 />
                              </div>
                           </div>
                           <div className="flex gap-2 justify-end">
                              <Button
                                 type="button"
                                 variant="ghost"
                                 size="sm"
                                 className="rounded-xl"
                                 onClick={() => setShowNewAddress(false)}
                              >
                                 Batal
                              </Button>
                              <Button
                                 type="submit"
                                 size="sm"
                                 className="rounded-xl"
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

               <Card className="rounded-2xl">
                  <CardHeader>
                     <CardTitle className="font-display text-lg">
                        Metode Pembayaran (Simulasi)
                     </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                     <div
                        role="radiogroup"
                        aria-label="Pilih metode pembayaran"
                        className="space-y-3"
                     >
                        {(
                           [
                              {
                                 id: 'COD' as PaymentMethod,
                                 title: 'COD (Bayar di Tempat)',
                                 desc: 'Bayar tunai ke kurir saat pesanan tiba.',
                                 icon: Banknote,
                              },
                              {
                                 id: 'Bank Transfer' as PaymentMethod,
                                 title: 'Bank Transfer (Simulasi)',
                                 desc: 'Virtual Account BCA / Mandiri (Simulasi).',
                                 icon: Landmark,
                              },
                              {
                                 id: 'QRIS' as PaymentMethod,
                                 title: 'QRIS (Simulasi)',
                                 desc: 'Scan QR instan (Simulasi).',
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
                                 role="radio"
                                 aria-checked={active}
                                 onClick={() => setPaymentMethod(method.id)}
                                 className={cn(
                                    'flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all',
                                    active
                                       ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                       : 'border-border hover:border-primary/40'
                                 )}
                              >
                                 <span className="rounded-xl bg-secondary p-2 text-primary shrink-0">
                                    <Icon className="h-4 w-4" />
                                 </span>
                                 <div className="flex-1">
                                    <p className="text-sm font-bold">
                                       {method.title}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                       {method.desc}
                                    </p>
                                 </div>
                                 {active && (
                                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                                 )}
                              </button>
                           )
                        })}
                     </div>

                     <AnimatePresence mode="wait">
                        {paymentMethod === 'COD' && (
                           <motion.div
                              key="COD"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.18 }}
                              className="overflow-hidden"
                           >
                              <div className="rounded-xl border bg-secondary/40 p-3.5 text-xs text-muted-foreground">
                                 Siapkan uang pas sejumlah{' '}
                                 <strong className="text-foreground tabular-nums">
                                    {formatIDR(payable)}
                                 </strong>{' '}
                                 saat kurir Seblak Nampol tiba di alamatmu.
                              </div>
                           </motion.div>
                        )}

                        {paymentMethod === 'Bank Transfer' && (
                           <motion.div
                              key="Bank Transfer"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.18 }}
                              className="overflow-hidden"
                           >
                              <div className="rounded-xl border bg-secondary/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                 <div className="space-y-1">
                                    <p className="text-xs font-semibold text-muted-foreground">
                                       Virtual Account - Seblak Nampol (Simulasi)
                                    </p>
                                    <p className="font-mono text-base font-bold tracking-wider text-foreground">
                                       {SIMULATED_VA}
                                    </p>
                                 </div>
                                 <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleCopyVa}
                                    className="rounded-xl shrink-0"
                                 >
                                    {copiedVa ? (
                                       <>
                                          <Check className="mr-1.5 h-3.5 w-3.5 text-primary" />
                                          Tersalin
                                       </>
                                    ) : (
                                       <>
                                          <Copy className="mr-1.5 h-3.5 w-3.5" />
                                          Salin VA
                                       </>
                                    )}
                                 </Button>
                              </div>
                           </motion.div>
                        )}

                        {paymentMethod === 'QRIS' && (
                           <motion.div
                              key="QRIS"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.18 }}
                              className="overflow-hidden"
                           >
                              <div className="rounded-xl border bg-secondary/40 p-4 flex items-center gap-4">
                                 <SimulatedQrSvg />
                                 <div className="space-y-1 text-xs">
                                    <p className="font-bold text-sm text-foreground">
                                       SEBLAK NAMPOL ID (SIMULASI)
                                    </p>
                                    <p className="text-muted-foreground">
                                       Total tagihan:{' '}
                                       <span className="font-bold text-primary tabular-nums">
                                          {formatIDR(payable)}
                                       </span>
                                    </p>
                                    <p className="text-muted-foreground">
                                       Simulasi QRIS otomatis lunas saat kamu klik
                                       tombol buat pesanan.
                                    </p>
                                 </div>
                              </div>
                           </motion.div>
                        )}
                     </AnimatePresence>
                  </CardContent>
               </Card>

               <Card className="rounded-2xl">
                  <CardHeader>
                     <CardTitle className="font-display text-lg">
                        Catatan Tambahan
                     </CardTitle>
                  </CardHeader>
                  <CardContent>
                     <div className="grid gap-1.5">
                        <Label htmlFor="notes">Catatan untuk Penjual</Label>
                        <Input
                           id="notes"
                           placeholder="Contoh: Bungkus rapi, sendok 2"
                           value={notes}
                           onChange={(e) => setNotes(e.target.value)}
                           className="rounded-xl"
                        />
                     </div>
                  </CardContent>
               </Card>
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-24">
               <Card className="rounded-2xl border-dashed shadow-md">
                  <CardHeader>
                     <CardTitle className="font-display text-lg">
                        Struk Ringkasan ({items.length})
                     </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-sm">
                     <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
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
                                    className="flex justify-between gap-2 border-b pb-2.5 last:border-b-0"
                                 >
                                    <div className="space-y-1">
                                       <p className="font-semibold">
                                          {item?.product?.title} × {item?.count}
                                       </p>
                                       <div className="flex flex-wrap gap-1">
                                          {item?.options?.spiceLevel && (
                                             <Badge
                                                variant="secondary"
                                                className="text-[10px] rounded-lg"
                                             >
                                                {item.options.spiceLevel}
                                             </Badge>
                                          )}
                                          {item?.options?.portion && (
                                             <Badge
                                                variant="outline"
                                                className="text-[10px] rounded-lg"
                                             >
                                                {item.options.portion}
                                             </Badge>
                                          )}
                                          {item?.options?.variant && (
                                             <Badge
                                                variant="outline"
                                                className="text-[10px] rounded-lg"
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
                                    <span className="font-semibold shrink-0 tabular-nums">
                                       {formatIDR(unitPrice * item.count)}
                                    </span>
                                 </div>
                              )
                           })}
                     </div>

                     <div className="space-y-2 pt-2 border-t border-border">
                        <Label htmlFor="promo" className="text-xs font-bold">
                           Kode Promo
                        </Label>
                        <Input
                           id="promo"
                           placeholder="Masukkan kode promo"
                           value={discountCode}
                           onChange={(e) => setDiscountCode(e.target.value)}
                           className="rounded-xl"
                        />
                        <button
                           type="button"
                           onClick={() => {
                              setDiscountCode('NAMPOL10')
                              toast.success('Kode NAMPOL10 dipasang!')
                           }}
                           className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
                        >
                           <Tag className="h-3.5 w-3.5" />
                           Punya kode? Klik untuk pakai NAMPOL10
                        </button>
                     </div>

                     <Separator />

                     <div className="space-y-1.5">
                        <div className="flex justify-between">
                           <span className="text-muted-foreground">
                              Subtotal
                           </span>
                           <span className="tabular-nums">
                              {formatIDR(subtotal)}
                           </span>
                        </div>
                        <div className="flex justify-between">
                           <span className="text-muted-foreground">
                              Diskon Item
                           </span>
                           <span className="tabular-nums whitespace-nowrap">
                              -{formatIDR(discount)}
                           </span>
                        </div>
                        {estimatedPromoDiscount > 0 && (
                           <div className="flex justify-between text-primary font-medium">
                              <span>Estimasi Promo (NAMPOL10)</span>
                              <span className="tabular-nums whitespace-nowrap">
                                 -{formatIDR(estimatedPromoDiscount)}
                              </span>
                           </div>
                        )}
                        <div className="flex justify-between">
                           <span className="text-muted-foreground">Ongkir</span>
                           <span>Gratis</span>
                        </div>
                        <div className="flex justify-between">
                           <span className="text-muted-foreground">Pajak</span>
                           <span className="tabular-nums">{formatIDR(0)}</span>
                        </div>
                     </div>

                     <Separator />

                     <div className="flex justify-between items-baseline">
                        <span className="font-bold text-base">Total Bayar</span>
                        <span className="font-display text-xl font-extrabold text-primary tabular-nums whitespace-nowrap">
                           {formatIDR(payable)}
                        </span>
                     </div>
                  </CardContent>
                  <CardFooter>
                     <Button
                        className="w-full h-12 rounded-xl font-semibold"
                        size="lg"
                        disabled={submitting || !selectedAddressId}
                        onClick={handlePlaceOrder}
                     >
                        {submitting && (
                           <Loader className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Buat Pesanan Sekarang
                     </Button>
                  </CardFooter>
               </Card>
            </div>
         </div>
      </div>
   )
}
