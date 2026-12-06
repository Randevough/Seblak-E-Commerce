import { NavItem } from '@/types/nav'

interface DocsConfig {
   mainNav: NavItem[]
   sidebarNav: NavItem[]
}

export const docsConfig: DocsConfig = {
   mainNav: [
      {
         title: 'Beranda',
         href: '/',
      },
      {
         title: 'Menu Seblak',
         href: '/products',
      },
      {
         title: 'Keranjang',
         href: '/cart',
      },
   ],
   sidebarNav: [
      {
         title: 'Menu Seblak',
         href: '/products',
      },
      {
         title: 'Pesanan Saya',
         href: '/profile/orders',
      },
      {
         title: 'Alamat Pengiriman',
         href: '/profile/addresses',
      },
      {
         title: 'Kebijakan Privasi',
         href: '/privacy',
      },
   ],
}
