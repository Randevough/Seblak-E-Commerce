'use client'

import { Heading } from '@/components/native/heading'

import { CartGrid } from './components/grid'

export default function Cart() {
   return (
      <>
         <Heading
            title="Keranjang Belanja"
            description="Periksa kembali racikan seblakmu sebelum lanjut ke checkout."
         />
         <CartGrid />
      </>
   )
}
