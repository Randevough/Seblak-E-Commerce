'use client'

import { cn } from '@/lib/utils'
import Autoplay from 'embla-carousel-autoplay'
import useEmblaCarousel from 'embla-carousel-react'
import Image from 'next/image'
import { useEffect, useState } from 'react'

export default function Carousel({ images }: { images: string[] }) {
   const safeImages = Array.isArray(images) ? images.filter(Boolean) : []
   const [emblaRef, emblaApi] = useEmblaCarousel(
      { loop: safeImages.length > 1 },
      safeImages.length > 1 ? [Autoplay()] : []
   )

   const [selectedIndex, setSelectedIndex] = useState(0)

   useEffect(() => {
      function selectHandler() {
         const index = emblaApi?.selectedScrollSnap()
         setSelectedIndex(index || 0)
      }

      emblaApi?.on('select', selectHandler)

      return () => {
         emblaApi?.off('select', selectHandler)
      }
   }, [emblaApi])

   if (safeImages.length === 0) {
      return (
         <div className="flex h-full w-full aspect-square items-center justify-center rounded-2xl bg-muted text-sm text-muted-foreground">
            Belum ada gambar
         </div>
      )
   }

   return (
      <div className="relative h-full w-full aspect-square">
         <div className="overflow-hidden h-full w-full rounded-2xl" ref={emblaRef}>
            <div className="flex h-full">
               {safeImages.map((src, i) => (
                  <div className="relative h-full w-full flex-[0_0_100%]" key={i}>
                     <Image
                        src={src}
                        fill
                        priority={i === 0}
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        className="object-cover"
                        alt={`Slide ${i + 1}`}
                     />
                  </div>
               ))}
            </div>
         </div>
         {safeImages.length > 1 && (
            <Dots
               itemsLength={safeImages.length}
               selectedIndex={selectedIndex}
            />
         )}
      </div>
   )
}

type Props = {
   itemsLength: number
   selectedIndex: number
}
const Dots = ({ itemsLength, selectedIndex }: Props) => {
   const arr = new Array(itemsLength).fill(0)
   return (
      <div className="absolute bottom-3 inset-x-0 flex gap-1.5 justify-center z-10">
         {arr.map((_, index) => {
            const selected = index === selectedIndex
            return (
               <div
                  className={cn(
                     'h-2 rounded-full transition-all duration-300 bg-white',
                     selected ? 'w-5 opacity-100' : 'w-2 opacity-55'
                  )}
                  key={index}
               />
            )
         })}
      </div>
   )
}
