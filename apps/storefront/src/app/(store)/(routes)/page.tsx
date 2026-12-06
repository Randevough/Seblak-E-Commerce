import { BlogPostGrid } from '@/components/native/BlogCard'
import { HomeCatalog } from '@/components/native/HomeCatalog'
import { HomeHero } from '@/components/native/HomeHero'
import { Separator } from '@/components/native/separator'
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

   const blogs = await prisma.blog.findMany({
      include: { author: true },
      take: 3,
   })

   const availableProducts = products.filter((p) => p.isAvailable)
   const featuredProducts =
      availableProducts.length > 0 ? availableProducts : products

   return (
      <div className="flex flex-col">
         <HomeHero featuredProducts={featuredProducts} />

         <HomeCatalog products={products} />

         <section className="bg-[#1C1917] text-[#FFF8F1] dark:bg-[#141210] dark:border dark:border-border rounded-3xl p-6 sm:p-10 my-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
               <div className="lg:col-span-4 space-y-3">
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
                     Racik Sesuai Seleramu
                  </h2>
                  <p className="text-sm text-[#FFF8F1]/75 leading-relaxed">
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
                        <span className="font-display text-lg font-extrabold text-accent tabular-nums shrink-0">
                           {step.num}
                        </span>
                        <div className="space-y-0.5">
                           <h3 className="font-display font-bold text-base">
                              {step.title}
                           </h3>
                           <p className="text-sm text-[#FFF8F1]/75">
                              {step.desc}
                           </p>
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         </section>

         {blogs.length > 0 && (
            <>
               <Separator className="my-6" />
               <BlogPostGrid blogs={blogs} />
            </>
         )}
      </div>
   )
}
