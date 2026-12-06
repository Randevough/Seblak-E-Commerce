import { HomeCatalog } from '@/components/native/HomeCatalog'
import { HomeHero } from '@/components/native/HomeHero'
import {
   HomePrasmanan,
   type HomeToppingItem,
} from '@/components/native/HomePrasmanan'
import prisma from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export default async function Index() {
   const products = await prisma.product.findMany({
      include: {
         brand: true,
         categories: true,
      },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
   })

   const toppings: HomeToppingItem[] =
      (await (prisma as any).topping?.findMany({
         where: { isAvailable: true },
         orderBy: { price: 'asc' },
      })) ?? []

   const availableProducts = products.filter((p) => p.isAvailable)
   const featuredProducts =
      availableProducts.length > 0 ? availableProducts : products
   const defaultSeblakId =
      products.find((p) => p.id === 'prod-seblak-original')?.id ||
      featuredProducts[0]?.id ||
      'prod-seblak-original'

   return (
      <div className="flex flex-col">
         <HomeHero featuredProducts={featuredProducts} />

         <HomeCatalog products={products} />

         <HomePrasmanan
            toppings={toppings}
            targetProductId={defaultSeblakId}
         />

         <section className="bg-[#181615] text-[#FAF7F2] dark:bg-[#141210] dark:border dark:border-border rounded-3xl p-6 sm:p-10 my-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
               <div className="lg:col-span-4 space-y-3">
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                     Racik Sesuai Seleramu
                  </h2>
                  <p className="text-sm text-[#FAF7F2]/75 leading-relaxed">
                     Tiga langkah singkat untuk semangkuk seblak hangat yang pas
                     di lidahmu.
                  </p>
                  <a
                     href="#katalog-menu"
                     className="inline-flex items-center justify-center rounded-xl bg-primary hover:bg-primary/90 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
                  >
                     Mulai Pilih Menu
                  </a>
               </div>

               <div className="lg:col-span-8 divide-y divide-white/10">
                  {[
                     {
                        num: '01',
                        title: 'Pilih Base & Porsi',
                        desc: 'Seblak kuah kencur, seblak kering daun jeruk, atau minuman pendamping.',
                     },
                     {
                        num: '02',
                        title: 'Tentukan Level Pedas',
                        desc: 'Dari Level 0 (Original) gurih sampai Level 5 (Nampol) buat pecinta pedas.',
                     },
                     {
                        num: '03',
                        title: 'Tambah Topping & Checkout',
                        desc: 'Pilih topping ekstra, pakai kode NAMPOL10, dan bayar via COD, Transfer, atau QRIS.',
                     },
                  ].map((step) => (
                     <div
                        key={step.num}
                        className="py-4 first:pt-0 last:pb-0 flex items-start gap-4"
                     >
                        <span className="font-display text-lg font-extrabold text-primary tabular-nums shrink-0">
                           {step.num}
                        </span>
                        <div className="space-y-0.5">
                           <h3 className="font-display font-bold text-base">
                              {step.title}
                           </h3>
                           <p className="text-sm text-[#FAF7F2]/75">
                              {step.desc}
                           </p>
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         </section>
      </div>
   )
}
