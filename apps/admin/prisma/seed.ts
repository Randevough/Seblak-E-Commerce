import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/lib/password'

const prisma = new PrismaClient()

const SEBLAK_SPICE_LEVELS = [
   'Level 0 (Original)',
   'Level 1',
   'Level 2',
   'Level 3',
   'Level 5 (Nampol)',
]

const SEBLAK_PORTIONS = [
   { label: 'Regular', extraPrice: 0 },
   { label: 'Jumbo', extraPrice: 5000 },
]

const DRINK_VARIANTS = [
   { label: 'Dingin (Es)', extraPrice: 0 },
   { label: 'Hangat', extraPrice: 0 },
]

async function main() {
   console.log('Seeding Seblak Nampol database...')

   // 1. Admin Owner
   await prisma.owner.upsert({
      where: { email: 'admin@seblaknampol.id' },
      update: {
         name: 'Admin Seblak Nampol',
         passwordHash: hashPassword('admin123'),
      },
      create: {
         email: 'admin@seblaknampol.id',
         name: 'Admin Seblak Nampol',
         passwordHash: hashPassword('admin123'),
      },
   })

   // 2. Demo Customer User + Cart + Indonesian Address
   const customer = await prisma.user.upsert({
      where: { email: 'customer@seblaknampol.id' },
      update: {
         name: 'Budi Santoso',
         passwordHash: hashPassword('user123'),
         isEmailVerified: true,
      },
      create: {
         email: 'customer@seblaknampol.id',
         name: 'Budi Santoso',
         passwordHash: hashPassword('user123'),
         isEmailVerified: true,
      },
   })

   await prisma.cart.upsert({
      where: { userId: customer.id },
      update: {},
      create: { userId: customer.id },
   })

   await prisma.address.upsert({
      where: { id: 'addr-demo-customer-1' },
      update: {
         country: 'ID',
         city: 'Bandung',
         address: 'Jl. Dago No. 45, Coblong',
         phone: '081234567890',
         postalCode: '40135',
         userId: customer.id,
      },
      create: {
         id: 'addr-demo-customer-1',
         country: 'ID',
         city: 'Bandung',
         address: 'Jl. Dago No. 45, Coblong',
         phone: '081234567890',
         postalCode: '40135',
         userId: customer.id,
      },
   })

   // 3. Payment Providers
   const providers = [
      {
         title: 'COD',
         description: 'Bayar tunai langsung saat pesanan tiba di lokasi.',
      },
      {
         title: 'Bank Transfer',
         description: 'Transfer via Virtual Account bank (Simulasi).',
      },
      {
         title: 'QRIS',
         description: 'Scan QRIS dari e-wallet atau mobile banking (Simulasi).',
      },
   ]

   for (const p of providers) {
      await prisma.paymentProvider.upsert({
         where: { title: p.title },
         update: { description: p.description, isActive: true },
         create: { title: p.title, description: p.description, isActive: true },
      })
   }

   // 4. Brand
   const brand = await prisma.brand.upsert({
      where: { title: 'Seblak Nampol' },
      update: {
         description:
            'Kedai seblak khas Bandung dengan kuah kencur autentik, level pedas sesuai selera, dan aneka topping pilihan.',
      },
      create: {
         title: 'Seblak Nampol',
         description:
            'Kedai seblak khas Bandung dengan kuah kencur autentik, level pedas sesuai selera, dan aneka topping pilihan.',
      },
   })

   // 5. Categories
   const categoryDefs = [
      {
         title: 'Seblak Kuah',
         description: 'Seblak berkuah kencur gurih dan pedas nampol khas Bandung.',
      },
      {
         title: 'Seblak Kering',
         description: 'Camilan seblak kerupuk renyah berbumbu daun jeruk.',
      },
      {
         title: 'Minuman Segar',
         description: 'Minuman dingin dan hangat pereda pedas.',
      },
      {
         title: 'Paket Hemat',
         description: 'Bundling seblak favorit plus minuman segar lebih hemat.',
      },
   ]

   const categoryMap: Record<string, string> = {}
   for (const c of categoryDefs) {
      const cat = await prisma.category.upsert({
         where: { title: c.title },
         update: { description: c.description },
         create: { title: c.title, description: c.description },
      })
      categoryMap[c.title] = cat.id
   }

   // 6. Toppings (8 items)
   const toppingDefs = [
      { name: 'Ceker Ayam', price: 4000 },
      { name: 'Bakso Sapi', price: 3000 },
      { name: 'Sosis Ayam', price: 3000 },
      { name: 'Telur Orak-Arik', price: 3500 },
      { name: 'Makaroni', price: 2000 },
      { name: 'Dumpling Keju', price: 4500 },
      { name: 'Cuanki Lidah', price: 2500 },
      { name: 'Siomay Kering', price: 2500 },
   ]

   for (const t of toppingDefs) {
      await prisma.topping.upsert({
         where: { name: t.name },
         update: { price: t.price, isAvailable: true },
         create: { name: t.name, price: t.price, isAvailable: true },
      })
   }

   // 7. Products (16 items)
   const productDefs = [
      {
         id: 'prod-seblak-original',
         title: 'Seblak Original Komplit',
         description:
            'Seblak kuah klasik isi kerupuk aci, makaroni, telur orak-arik, sawi hijau, dan bakso sapi dengan aroma kencur segar.',
         price: 15000,
         discount: 0,
         stock: 50,
         isFeatured: true,
         category: 'Seblak Kuah',
         images: [
            'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            spiceLevels: SEBLAK_SPICE_LEVELS,
            portions: SEBLAK_PORTIONS,
            allowToppings: true,
         },
      },
      {
         id: 'prod-seblak-ceker-mercon',
         title: 'Seblak Ceker Mercon',
         description:
            'Seblak kuah pedas melimpah dengan ceker ayam empuk bumbu mercon, kerupuk warna-warni, dan daun jeruk wangi.',
         price: 20000,
         discount: 2000,
         stock: 40,
         isFeatured: true,
         category: 'Seblak Kuah',
         images: [
            'https://images.unsplash.com/photo-1743419612786-19d116bb8c40?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            spiceLevels: SEBLAK_SPICE_LEVELS,
            portions: SEBLAK_PORTIONS,
            allowToppings: true,
         },
      },
      {
         id: 'prod-seblak-seafood-spesial',
         title: 'Seblak Seafood Spesial',
         description:
            'Perpaduan kuah seblak gurih pedas dengan udang segar, cumi, dumpling keju, chikuwa, dan bakso ikan.',
         price: 25000,
         discount: 0,
         stock: 30,
         isFeatured: true,
         category: 'Seblak Kuah',
         images: [
            'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            spiceLevels: SEBLAK_SPICE_LEVELS,
            portions: SEBLAK_PORTIONS,
            allowToppings: true,
         },
      },
      {
         id: 'prod-seblak-tulang-rangu',
         title: 'Seblak Tulang Rangu',
         description:
            'Seblak kuah kental gurih dengan tulang rangu sapi renyah, cuanki lidah, dan siomay kering.',
         price: 22000,
         discount: 0,
         stock: 35,
         isFeatured: false,
         category: 'Seblak Kuah',
         images: [
            'https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            spiceLevels: SEBLAK_SPICE_LEVELS,
            portions: SEBLAK_PORTIONS,
            allowToppings: true,
         },
      },
      {
         id: 'prod-seblak-kering-daun-jeruk',
         title: 'Seblak Kering Pedas Daun Jeruk',
         description:
            'Kerupuk seblak bantet renyah dengan taburan cabai rawit kering, kencur sangrai, dan irisan daun jeruk.',
         price: 12000,
         discount: 0,
         stock: 60,
         isFeatured: true,
         category: 'Seblak Kering',
         images: [
            'https://images.unsplash.com/photo-1528751014936-863e6e7a319c?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            spiceLevels: SEBLAK_SPICE_LEVELS,
            portions: [
               { label: 'Regular (150g)', extraPrice: 0 },
               { label: 'Jumbo (300g)', extraPrice: 8000 },
            ],
            allowToppings: false,
         },
      },
      {
         id: 'prod-paket-hemat-nampol',
         title: 'Paket Hemat Seblak + Es Teh',
         description:
            '1 porsi Seblak Original Komplit plus 1 Es Teh Manis Jumbo untuk makan siang puas dan hemat.',
         price: 19000,
         discount: 1000,
         stock: 45,
         isFeatured: true,
         category: 'Paket Hemat',
         images: [
            'https://images.unsplash.com/photo-1775986501486-380ea9539e07?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            spiceLevels: SEBLAK_SPICE_LEVELS,
            portions: SEBLAK_PORTIONS,
            allowToppings: true,
         },
      },
      {
         id: 'prod-es-teh-manis-jumbo',
         title: 'Es Teh Manis Jumbo',
         description:
            'Teh melati pilihan seduh segar dengan gula asli ukuran jumbo, pas meredakan pedasnya seblak.',
         price: 5000,
         discount: 0,
         stock: 100,
         isFeatured: false,
         category: 'Minuman Segar',
         images: [
            'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            variants: DRINK_VARIANTS,
            allowToppings: false,
         },
      },
      {
         id: 'prod-es-jeruk-peras',
         title: 'Es Jeruk Peras',
         description:
            'Perasan jeruk manis segar tanpa pemanis buatan, kaya vitamin C dan super menyegarkan.',
         price: 7000,
         discount: 0,
         stock: 80,
         isFeatured: false,
         category: 'Minuman Segar',
         images: [
            'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            variants: DRINK_VARIANTS,
            allowToppings: false,
         },
      },
      {
         id: 'prod-es-susu-cincau',
         title: 'Es Susu Cincau',
         description:
            'Susu creamy manis berpadu potongan cincau hitam lembut, favorit penawar pedas level tinggi.',
         price: 9000,
         discount: 0,
         stock: 70,
         isFeatured: true,
         category: 'Minuman Segar',
         images: [
            'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            variants: DRINK_VARIANTS,
            allowToppings: false,
         },
      },
         {
         id: 'prod-seblak-bakso-aci',
         title: 'Seblak Bakso Aci Pedas',
         description:
            'Seblak kuah kencur gurih dengan bakso aci kenyal isi ayam suwir, cuanki lidah, pilus cikur, dan sambal rawit segar.',
         price: 18000,
         discount: 0,
         stock: 45,
         isFeatured: true,
         category: 'Seblak Kuah',
         images: [
            'https://images.unsplash.com/photo-1774370793603-3c00fd215bb8?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            spiceLevels: SEBLAK_SPICE_LEVELS,
            portions: SEBLAK_PORTIONS,
            allowToppings: true,
         },
      },
      {
         id: 'prod-seblak-mie-jebew',
         title: 'Seblak Mie Jebew Kencur',
         description:
            'Mie kenyal nyemek bumbu chili oil pedas gurih khas Garut berpadu aroma kencur, daun bawang, dan pangsit goreng.',
         price: 17000,
         discount: 0,
         stock: 50,
         isFeatured: false,
         category: 'Seblak Kuah',
         images: [
            'https://images.unsplash.com/photo-1791411064433-7050bfb22db9?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            spiceLevels: SEBLAK_SPICE_LEVELS,
            portions: SEBLAK_PORTIONS,
            allowToppings: true,
         },
      },
      {
         id: 'prod-seblak-kering-makaroni',
         title: 'Seblak Kering Makaroni Cikur',
         description:
            'Makaroni bantet super renyah dibalut bumbu kencur sangrai dan cabai bubuk pedas nagih, pas buat teman nugas.',
         price: 11000,
         discount: 0,
         stock: 65,
         isFeatured: false,
         category: 'Seblak Kering',
         images: [
            'https://images.unsplash.com/photo-1533606117812-0783e8e690f1?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            spiceLevels: SEBLAK_SPICE_LEVELS,
            portions: [
               { label: 'Regular (150g)', extraPrice: 0 },
               { label: 'Jumbo (300g)', extraPrice: 7000 },
            ],
            allowToppings: false,
         },
      },
      {
         id: 'prod-seblak-kering-basreng',
         title: 'Seblak Kering Basreng Daun Jeruk',
         description:
            'Irisan bakso goreng renyah tipis berbumbu cabai merah dan remahan daun jeruk wangi yang bikin gak berhenti ngemil.',
         price: 13000,
         discount: 0,
         stock: 55,
         isFeatured: true,
         category: 'Seblak Kering',
         images: [
            'https://images.unsplash.com/photo-1556172558-7f8b9ab2413f?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            spiceLevels: SEBLAK_SPICE_LEVELS,
            portions: [
               { label: 'Regular (150g)', extraPrice: 0 },
               { label: 'Jumbo (300g)', extraPrice: 8000 },
            ],
            allowToppings: false,
         },
      },
      {
         id: 'prod-paket-berdua-nampol',
         title: 'Paket Berdua Nampol',
         description:
            '2 porsi Seblak Original Komplit plus 2 Es Teh Manis Jumbo — lebih hemat buat makan bareng teman atau pasangan.',
         price: 36000,
         discount: 4000,
         stock: 30,
         isFeatured: true,
         category: 'Paket Hemat',
         images: [
            'https://images.unsplash.com/photo-1779080415920-4cea29ad22d4?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            spiceLevels: SEBLAK_SPICE_LEVELS,
            portions: SEBLAK_PORTIONS,
            allowToppings: true,
         },
      },
      {
         id: 'prod-paket-ceker-es-jeruk',
         title: 'Paket Ceker Mercon + Es Jeruk',
         description:
            '1 porsi Seblak Ceker Mercon empuk pedas ditemani 1 Es Jeruk Peras segar untuk kombinasi pedas-segar maksimal.',
         price: 25000,
         discount: 2000,
         stock: 35,
         isFeatured: false,
         category: 'Paket Hemat',
         images: [
            'https://images.unsplash.com/photo-1639896980657-10af5af1ee21?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            spiceLevels: SEBLAK_SPICE_LEVELS,
            portions: SEBLAK_PORTIONS,
            allowToppings: true,
         },
      },
      {
         id: 'prod-es-lemon-tea',
         title: 'Es Lemon Tea Segar',
         description:
            'Seduhan teh pilihan dipadu perasan lemon segar dan es batu melimpah, ringan dan menyegarkan setelah makan pedas.',
         price: 6000,
         discount: 0,
         stock: 90,
         isFeatured: false,
         category: 'Minuman Segar',
         images: [
            'https://images.unsplash.com/photo-1606444006818-3e66c09f2724?auto=format&fit=crop&w=900&q=80',
         ],
         metadata: {
            variants: DRINK_VARIANTS,
            allowToppings: false,
         },
      },
   ]

   for (const p of productDefs) {
      await prisma.product.upsert({
         where: { id: p.id },
         update: {
            title: p.title,
            description: p.description,
            price: p.price,
            discount: p.discount,
            stock: p.stock,
            isFeatured: p.isFeatured,
            isAvailable: true,
            images: p.images,
            metadata: p.metadata,
            brandId: brand.id,
            categories: {
               set: [{ id: categoryMap[p.category] }],
            },
         },
         create: {
            id: p.id,
            title: p.title,
            description: p.description,
            price: p.price,
            discount: p.discount,
            stock: p.stock,
            isFeatured: p.isFeatured,
            isAvailable: true,
            images: p.images,
            keywords: ['seblak', 'kuliner', 'pedas', p.category.toLowerCase()],
            metadata: p.metadata,
            brandId: brand.id,
            categories: {
               connect: { id: categoryMap[p.category] },
            },
         },
      })
   }

   // 8. Banners (3 items)
   const bannerDefs = [
      {
         id: 'banner-seblak-1',
         label: 'Seblak Nampol — Pedasnya Bikin Nagih, Topping Bebas Pilih!',
         image:
            'https://images.unsplash.com/photo-1743419612786-19d116bb8c40?auto=format&fit=crop&w=1400&q=80',
         categoryTitle: 'Seblak Kuah',
      },
      {
         id: 'banner-seblak-2',
         label: 'Paket Hemat Seblak + Es Teh Mulai Rp 18.000',
         image:
            'https://images.unsplash.com/photo-1775986501486-380ea9539e07?auto=format&fit=crop&w=1400&q=80',
         categoryTitle: 'Paket Hemat',
      },
      {
         id: 'banner-seblak-3',
         label: 'Minuman Segar Penawar Pedas Level 5',
         image:
            'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1400&q=80',
         categoryTitle: 'Minuman Segar',
      },
   ]

   for (const b of bannerDefs) {
      await prisma.banner.upsert({
         where: { id: b.id },
         update: {
            label: b.label,
            image: b.image,
            categories: {
               set: [{ id: categoryMap[b.categoryTitle] }],
            },
         },
         create: {
            id: b.id,
            label: b.label,
            image: b.image,
            categories: {
               connect: { id: categoryMap[b.categoryTitle] },
            },
         },
      })
   }

   // 9. Demo Discount Code
   await prisma.discountCode.upsert({
      where: { code: 'NAMPOL10' },
      update: {
         stock: 100,
         percent: 10,
         maxDiscountAmount: 10000,
         description: 'Diskon 10% hingga Rp 10.000 untuk semua menu Seblak Nampol',
         startDate: new Date('2026-01-01T00:00:00Z'),
         endDate: new Date('2027-12-31T23:59:59Z'),
      },
      create: {
         code: 'NAMPOL10',
         stock: 100,
         percent: 10,
         maxDiscountAmount: 10000,
         description: 'Diskon 10% hingga Rp 10.000 untuk semua menu Seblak Nampol',
         startDate: new Date('2026-01-01T00:00:00Z'),
         endDate: new Date('2027-12-31T23:59:59Z'),
      },
   })

   console.log('Seblak Nampol seed complete!')
}

main()
   .catch((e) => {
      console.error(e)
      process.exit(1)
   })
   .finally(async () => {
      await prisma.$disconnect()
   })
