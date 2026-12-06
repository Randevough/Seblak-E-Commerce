import { ModalProvider } from '@/providers/modal-provider'
import { ThemeProvider } from '@/providers/theme-provider'
import { ToastProvider } from '@/providers/toast-provider'
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google'

import './globals.css'

const bricolage = Bricolage_Grotesque({
   subsets: ['latin'],
   weight: ['600', '700', '800'],
   variable: '--font-display',
})

const jakarta = Plus_Jakarta_Sans({
   subsets: ['latin'],
   weight: ['400', '500', '600', '700'],
   variable: '--font-sans',
})

export const metadata = {
   title: 'Seblak Nampol - Pedasnya Bikin Nagih',
   description:
      'Pesan seblak kuah kencur, seblak kering, dan minuman segar dengan level pedas serta custom topping pilihanmu.',
   keywords: ['Seblak Nampol', 'Seblak', 'Kuliner Pedas', 'E-Commerce'],
}

export default async function RootLayout({
   children,
}: {
   children: React.ReactNode
}) {
   return (
      <html
         lang="id"
         className={`${bricolage.variable} ${jakarta.variable}`}
         suppressHydrationWarning
      >
         <body className="font-sans antialiased">
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
               <ToastProvider />
               <ModalProvider />
               {children}
            </ThemeProvider>
         </body>
      </html>
   )
}
