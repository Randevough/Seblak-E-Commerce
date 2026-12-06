import { CartDrawer } from '@/components/native/CartDrawer'
import Footer from '@/components/native/Footer'
import Header from '@/components/native/nav/parent'
import { CartContextProvider } from '@/state/Cart'

export default async function DashboardLayout({
   children,
}: {
   children: React.ReactNode
}) {
   return (
      <CartContextProvider>
         <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 px-[1.4rem] md:px-[4rem] lg:px-[6rem] xl:px-[8rem] 2xl:px-[12rem]">
               {children}
            </main>
            <Footer />
         </div>
         <CartDrawer />
      </CartContextProvider>
   )
}
