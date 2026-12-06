import { Separator } from '@/components/native/separator'
import config from '@/config/site'
import { Flame } from 'lucide-react'
import Link from 'next/link'

const data = [
   {
      label: 'MENU',
      links: [
         {
            label: 'Semua Menu',
            url: '/products',
         },
         {
            label: 'Seblak Kuah',
            url: '/products?categories=Seblak%20Kuah',
         },
         {
            label: 'Minuman Segar',
            url: '/products?categories=Minuman%20Segar',
         },
      ],
   },
   {
      label: 'AKUN',
      links: [
         {
            label: 'Keranjang',
            url: '/cart',
         },
         {
            label: 'Pesanan Saya',
            url: '/profile/orders',
         },
         {
            label: 'Alamat',
            url: '/profile/addresses',
         },
      ],
   },
   {
      label: 'INFORMASI',
      links: [
         {
            label: 'Kebijakan Privasi',
            url: '/privacy',
         },
      ],
   },
]

export default function Footer() {
   return (
      <footer className="w-full">
         <Separator className="my-12" />
         <div className="flex flex-col gap-8 md:flex-row justify-between px-[1.4rem] md:px-[4rem] lg:px-[6rem] xl:px-[8rem] 2xl:px-[12rem]">
            <Trademark />
            <Links />
         </div>
         <Separator className="mt-8 mb-6" />
         <div className="mb-8 flex items-center justify-between px-[1.4rem] md:px-[4rem] lg:px-[6rem] xl:px-[8rem] 2xl:px-[12rem] text-xs text-muted-foreground">
            <span>{config.email}</span>
            <span>Dibuat untuk Proyek UAS E-Commerce</span>
         </div>
      </footer>
   )
}

function Links() {
   return (
      <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-6 md:text-end">
         {data.map(({ label, links }) => (
            <div key={label}>
               <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider">
                  {label}
               </h2>
               <ul className="block space-y-1.5">
                  {links.map(({ label, url }) => (
                     <li key={label}>
                        <Link
                           href={url}
                           className="text-sm transition duration-300 text-muted-foreground hover:text-foreground"
                        >
                           {label}
                        </Link>
                     </li>
                  ))}
               </ul>
            </div>
         ))}
      </div>
   )
}

function Trademark() {
   return (
      <div className="space-y-2">
         <div className="flex items-center gap-2 font-bold text-base">
            <Flame className="h-5 w-5 text-primary" />
            <span>{config.name}</span>
         </div>
         <p className="text-sm text-muted-foreground max-w-xs">
            {config.description}
         </p>
         <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {config.name}. All Rights Reserved.
         </p>
      </div>
   )
}
