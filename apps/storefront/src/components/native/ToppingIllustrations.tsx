import { cn } from '@/lib/utils'
import Image from 'next/image'
import React from 'react'

export const SEBLAK_BOWL_PHOTO_URL =
   'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80'

const TOPPING_PHOTO_MAP: { keyword: string; url: string }[] = [
   {
      keyword: 'ceker',
      url: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=400&q=80',
   },
   {
      keyword: 'bakso',
      url: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=400&q=80',
   },
   {
      keyword: 'sosis',
      url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=400&q=80',
   },
   {
      keyword: 'telur',
      url: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=400&q=80',
   },
   {
      keyword: 'makaroni',
      url: 'https://images.unsplash.com/photo-1543339494-b4cd4f7ba686?auto=format&fit=crop&w=400&q=80',
   },
   {
      keyword: 'dumpling',
      url: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=400&q=80',
   },
   {
      keyword: 'cuanki',
      url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=400&q=80',
   },
   {
      keyword: 'siomay',
      url: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=400&q=80',
   },
]

const FALLBACK_TOPPING_URL =
   'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=400&q=80'

export function getToppingImageUrl(name: string): string {
   const lower = name.toLowerCase()
   const match = TOPPING_PHOTO_MAP.find((item) => lower.includes(item.keyword))
   return match ? match.url : FALLBACK_TOPPING_URL
}

export function ToppingTokenImage({
   name,
   className = 'h-12 w-12',
}: {
   name: string
   className?: string
}) {
   const src = getToppingImageUrl(name)

   return (
      <div
         className={cn(
            'relative rounded-full overflow-hidden ring-2 ring-border shadow-sm bg-muted shrink-0',
            className
         )}
      >
         <Image
            src={src}
            alt={name}
            fill
            sizes="64px"
            className="object-cover"
         />
      </div>
   )
}

export const ToppingIllustration = ToppingTokenImage
