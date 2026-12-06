'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ImagePlus, Link2, Trash } from 'lucide-react'
import { CldUploadWidget } from 'next-cloudinary'
import Image from 'next/image'
import { useEffect, useState } from 'react'

interface ImageUploadProps {
   disabled?: boolean
   onChange: (value: string) => void
   onRemove: (value: string) => void
   value: string[]
}

const hasCloudinary = Boolean(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME)
const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET

const ImageUpload: React.FC<ImageUploadProps> = ({
   disabled,
   onChange,
   onRemove,
   value,
}) => {
   const [isMounted, setIsMounted] = useState(false)
   const [urlInput, setUrlInput] = useState('')

   useEffect(() => {
      setIsMounted(true)
   }, [])

   const onUpload = (result: any) => {
      if (result?.info?.secure_url) {
         onChange(result.info.secure_url)
      }
   }

   const handleAddUrl = () => {
      const trimmed = urlInput.trim()
      if (!trimmed) return
      if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
         return
      }
      if (!value.includes(trimmed)) {
         onChange(trimmed)
      }
      setUrlInput('')
   }

   if (!isMounted) {
      return null
   }

   return (
      <div className="space-y-4">
         {value.length > 0 && (
            <div className="flex flex-wrap items-center gap-4">
               {value.map((url) => (
                  <div
                     key={url}
                     className="relative w-[180px] h-[180px] rounded-md overflow-hidden border"
                  >
                     <div className="z-10 absolute top-2 right-2">
                        <Button
                           type="button"
                           onClick={() => onRemove(url)}
                           variant="destructive"
                           size="sm"
                           disabled={disabled}
                        >
                           <Trash className="h-4 w-4" />
                        </Button>
                     </div>
                     <Image
                        fill
                        sizes="(min-width: 1000px) 30vw, 50vw"
                        className="object-cover"
                        alt="Product image"
                        src={url}
                     />
                  </div>
               ))}
            </div>
         )}

         <div className="flex flex-col sm:flex-row gap-2">
            <Input
               type="url"
               placeholder="https://images.unsplash.com/..."
               value={urlInput}
               onChange={(e) => setUrlInput(e.target.value)}
               disabled={disabled}
               onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                     e.preventDefault()
                     handleAddUrl()
                  }
               }}
            />
            <Button
               type="button"
               variant="secondary"
               disabled={disabled || !urlInput.trim()}
               onClick={handleAddUrl}
               className="flex gap-2 shrink-0"
            >
               <Link2 className="h-4 w-4" />
               Tambah URL
            </Button>
         </div>

         {hasCloudinary && uploadPreset && (
            <CldUploadWidget onUpload={onUpload} uploadPreset={uploadPreset}>
               {({ open }) => (
                  <Button
                     type="button"
                     disabled={disabled}
                     variant="outline"
                     onClick={() => open()}
                     className="flex gap-2"
                  >
                     <ImagePlus className="h-4 w-4" />
                     <span>Upload via Cloudinary</span>
                  </Button>
               )}
            </CldUploadWidget>
         )}
      </div>
   )
}

export default ImageUpload
