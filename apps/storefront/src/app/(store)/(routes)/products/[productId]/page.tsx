import Carousel from '@/components/native/Carousel'
import { Badge } from '@/components/ui/badge'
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
         <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 pb-24 lg:pb-10">
            <div className="lg:col-span-5 lg:sticky lg:top-24 h-fit space-y-4">
               <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-border bg-card">
                  <Carousel images={product?.images} />
               </div>
               <div className="space-y-2 px-1">
                  <div className="flex flex-wrap gap-2">
                     {product.categories?.map((cat: any) => (
                        <Link
                           key={cat.id}
                           href={`/products?categories=${encodeURIComponent(cat.title)}`}
                        >
                           <Badge
                              variant="secondary"
                              className="rounded-lg text-xs font-semibold"
                           >
                              {cat.title}
                           </Badge>
                        </Link>
                     ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                     {product.description}
                  </p>
               </div>
            </div>

            <div className="lg:col-span-7">
               <DataSection product={product} toppings={toppings} />
            </div>
         </div>
      </>
   )
}

const Breadcrumbs = ({ product }: { product: any }) => {
   return (
      <nav className="flex text-muted-foreground pt-2" aria-label="Breadcrumb">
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
                  <ChevronRightIcon className="h-4 w-4" />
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
                  <ChevronRightIcon className="h-4 w-4" />
                  <span className="text-sm font-medium text-foreground line-clamp-1">
                     {product?.title}
                  </span>
               </div>
            </li>
         </ol>
      </nav>
   )
}
