import Carousel from '@/components/native/Carousel'
import prisma from '@/lib/prisma'
import { isVariableValid } from '@/lib/utils'
import { ChevronRightIcon } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { DataSection, type ToppingItem } from './components/data'

type Props = {
   params: { productId: string }
   searchParams: { [key: string]: string | string[] | undefined }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
   const product = await prisma.product.findUnique({
      where: {
         id: params.productId,
      },
   })

   return {
      title: product?.title || 'Detail Menu',
      description: product?.description || '',
      keywords: product?.keywords || [],
      openGraph: {
         images: product?.images || [],
      },
   }
}

export default async function Product({
   params,
}: {
   params: { productId: string }
}) {
   const product = await prisma.product.findUnique({
      where: {
         id: params.productId,
      },
      include: {
         brand: true,
         categories: true,
      },
   })

   const toppings: ToppingItem[] =
      (await (prisma as any).topping?.findMany({
         where: { isAvailable: true },
         orderBy: { price: 'asc' },
      })) ?? []

   if (!isVariableValid(product)) {
      return (
         <div className="py-12 text-center text-muted-foreground">
            Menu tidak ditemukan.
         </div>
      )
   }

   return (
      <>
         <Breadcrumbs product={product} />
         <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <ImageColumn product={product} />
            <DataSection product={product} toppings={toppings} />
         </div>
      </>
   )
}

const ImageColumn = ({ product }: { product: any }) => {
   return (
      <div className="relative min-h-[40vh] md:min-h-[50vh] w-full col-span-1">
         <Carousel images={product?.images} />
      </div>
   )
}

const Breadcrumbs = ({ product }: { product: any }) => {
   return (
      <nav className="flex text-muted-foreground" aria-label="Breadcrumb">
         <ol className="inline-flex items-center gap-2">
            <li className="inline-flex items-center">
               <Link
                  href="/"
                  className="inline-flex items-center text-sm font-medium hover:text-foreground"
               >
                  Beranda
               </Link>
            </li>
            <li>
               <div className="flex items-center gap-2">
                  <ChevronRightIcon className="h-4" />
                  <Link
                     className="text-sm font-medium hover:text-foreground"
                     href="/products"
                  >
                     Menu
                  </Link>
               </div>
            </li>
            <li aria-current="page">
               <div className="flex items-center gap-2">
                  <ChevronRightIcon className="h-4" />
                  <span className="text-sm font-medium text-foreground">
                     {product?.title}
                  </span>
               </div>
            </li>
         </ol>
      </nav>
   )
}
