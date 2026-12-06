import { Separator } from '@/components/native/separator'
import config from '@/config/site'
import { Flame } from 'lucide-react'
import Link from 'next/link'

const data = [
   {
      label: 'Menu',
      links: [
         { label: 'Semua Menu', url: '/products' },
         { label: 'Seblak Kuah', url: '/products?categories=Seblak%20Kuah' },
         { label: 'Minuman Segar', url: '/products?categories=Minuman%20Segar' },
      ],
   },
   {
      label: 'Akun',
      links: [
         { label: 'Keranjang', url: '/cart' },
         { label: 'Pesanan Saya', url: '/profile/orders' },
         { label: 'Alamat Pengiriman', url: '/profile/addresses' },
      ],
   },
   {
      label: 'Informasi',
      links: [{ label: 'Kebijakan Privasi', url: '/privacy' }],
   },
]

export default function Footer() {
   return (
      <footer className="w-full mt-12 border-t border-border bg-card/40">
         <div className="px-[1.4rem] md:px-[4rem] lg:px-[6rem] xl:px-[8rem] 2xl:px-[12rem] py-10">
            <div className="flex flex-col gap-8 md:flex-row justify-between">
               <Trademark />
               <Links />
            </div>
            <Separator className="my-6" />
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-muted-foreground">
               <span>{config.email}</span>
               <span>
                  &copy; {new Date().getFullYear()} {config.name}. Dibuat untuk
                  Proyek UAS E-Commerce.
               </span>
            </div>
         </div>
      </footer>
   )
}

function Links() {
   return (
      <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-8 md:text-end">
         {data.map(({ label, links }) => (
            <div key={label}>
               <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-foreground">
                  {label}
               </h2>
               <ul className="space-y-2">
                  {links.map(({ label, url }) => (
                     <li key={label}>
                        <Link
                           href={url}
                           className="text-sm transition-colors text-muted-foreground hover:text-primary"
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
      <div className="space-y-2.5">
         <div className="flex items-center gap-2 font-display font-extrabold text-base">
            <span className="bg-primary text-white p-1 rounded-lg">
               <Flame className="h-4 w-4" />
            </span>
            <span>{config.name}</span>
         </div>
         <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
            {config.description}
         </p>
      </div>
   )
}
