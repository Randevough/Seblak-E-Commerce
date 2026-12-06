import { formatIDR } from '@/lib/utils'
import { ProductWithIncludes } from '@/types/prisma'
import { Flame } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export const ProductGrid = ({
   products,
}: {
   products: ProductWithIncludes[]
}) => {
   return (
      <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
         {products.map((product) => (
            <Product product={product} key={product.id} />
         ))}
      </div>
   )
}

export const ProductSkeletonGrid = () => {
   return (
      <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
         {[...Array(8)].map((_, idx) => (
            <ProductSkeleton key={idx} />
         ))}
      </div>
   )
}

export const Product = ({ product }: { product: ProductWithIncludes }) => {
   const metadata = (product?.metadata || {}) as {
      spiceLevels?: string[]
   }
   const hasSpice =
      Array.isArray(metadata?.spiceLevels) && metadata.spiceLevels.length > 0
   const basePrice = Number(product?.price) || 0
   const discount = Number(product?.discount) || 0
   const finalPrice = Math.max(0, basePrice - discount)
   const discountPercent =
      discount > 0 && basePrice > 0 ? Math.round((discount / basePrice) * 100) : 0

   return (
      <Link
         href={`/products/${product.id}`}
         className="group bg-card rounded-2xl border border-border overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-primary/40 flex flex-col"
      >
         <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
            <Image
               src={product?.images?.[0] || '/placeholder.png'}
               alt={product.title}
               fill
               sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
               className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />

            {hasSpice && (
               <span className="absolute top-2.5 left-2.5 bg-[#181615]/85 text-white text-xs font-medium px-2.5 py-1 rounded-lg flex items-center gap-1 backdrop-blur-sm">
                  <Flame className="h-3.5 w-3.5 text-primary" />
                  Atur Level Pedas
               </span>
            )}

            {discountPercent > 0 && (
               <span className="absolute top-2.5 right-2.5 bg-primary text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                  -{discountPercent}%
               </span>
            )}
         </div>

         <div className="p-4 flex-1 flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
               {product?.categories?.[0]?.title || 'Seblak'}
            </span>
            <h3 className="font-display font-bold text-base leading-snug line-clamp-1 group-hover:text-primary transition-colors">
               {product.title}
            </h3>
            <p className="text-xs text-muted-foreground line-clamp-2">
               {product.description}
            </p>
         </div>

         <div className="px-4 pb-4 pt-2.5 flex items-center justify-between gap-2 border-t border-border/50 mt-auto">
            <div className="flex flex-col">
               <span className="font-display font-extrabold text-lg text-primary tabular-nums whitespace-nowrap leading-tight">
                  {formatIDR(finalPrice)}
               </span>
               {discount > 0 && (
                  <span className="text-xs text-muted-foreground line-through tabular-nums whitespace-nowrap">
                     {formatIDR(basePrice)}
                  </span>
               )}
            </div>

            {product?.isAvailable ? (
               <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground group-hover:bg-primary group-hover:text-white transition-colors">
                  Racik
               </span>
            ) : (
               <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-muted text-muted-foreground">
                  Stok Habis
               </span>
            )}
         </div>
      </Link>
   )
}

export function ProductSkeleton() {
   return (
      <div className="animate-pulse rounded-2xl border border-border bg-card overflow-hidden">
         <div className="aspect-[4/3] w-full bg-muted" />
         <div className="p-4 space-y-2">
            <div className="h-3 w-1/3 rounded bg-muted" />
            <div className="h-5 w-3/4 rounded bg-muted" />
            <div className="h-3 w-full rounded bg-muted" />
         </div>
      </div>
   )
}
