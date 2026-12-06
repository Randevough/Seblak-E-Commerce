import { ModalProvider } from '@/providers/modal-provider'
import { ThemeProvider } from '@/providers/theme-provider'
import { ToastProvider } from '@/providers/toast-provider'
import { Inter } from 'next/font/google'

import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
   title: 'Seblak Nampol — Pedasnya Bikin Nagih',
   description:
      'Pesan seblak kuah, seblak kering, dan minuman segar dengan level pedas & custom topping pilihanmu.',
   keywords: ['Seblak Nampol', 'Seblak', 'Kuliner Pedas', 'E-Commerce'],
}

export default async function RootLayout({
   children,
}: {
   children: React.ReactNode
}) {
   return (
      <html lang="id" suppressHydrationWarning>
         <body className={inter.className}>
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
               <ToastProvider />
               <ModalProvider />
               {children}
            </ThemeProvider>
         </body>
      </html>
   )
}
