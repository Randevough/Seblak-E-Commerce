import config from '@/config/site'

const PrivacyPolicy = () => {
   return (
      <div className="p-6 bg-card border rounded-lg">
         <div className="container mx-auto p-2 max-w-3xl space-y-4">
            <h1 className="text-3xl font-bold tracking-tight">
               Kebijakan Privasi — {config.name}
            </h1>

            <p className="text-sm text-muted-foreground leading-relaxed">
               Dokumen ini menjelaskan bagaimana {config.name} mengumpulkan,
               menggunakan, dan melindungi informasi pribadi pelanggan saat
               melakukan pemesanan.
            </p>

            <h2 className="text-lg font-semibold">
               1. Informasi yang Kami Kumpulkan
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
               Kami mengumpulkan nama, alamat email, nomor telepon, dan alamat
               pengiriman yang Anda berikan saat mendaftar atau melakukan
               checkout pesanan.
            </p>

            <h2 className="text-lg font-semibold">
               2. Penggunaan Informasi
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
               Informasi Anda digunakan semata-mata untuk memproses pesanan,
               mengatur pengiriman, dan menampilkan riwayat pesanan pada akun
               Anda.
            </p>

            <h2 className="text-lg font-semibold">3. Hubungi Kami</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
               Jika ada pertanyaan terkait kebijakan privasi ini, silakan
               hubungi kami melalui email{' '}
               <a
                  href={`mailto:${config.email}`}
                  className="text-primary underline underline-offset-4"
               >
                  {config.email}
               </a>
               .
            </p>
         </div>
      </div>
   )
}

export default PrivacyPolicy
