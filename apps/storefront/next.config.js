/** @type {import('next').NextConfig} */

module.exports = {
   images: {
      remotePatterns: [
         {
            protocol: 'https',
            hostname: '**',
         },
         {
            protocol: 'http',
            hostname: 'localhost',
         },
      ],
   },
   async redirects() {
      return [
         {
            source: '/product',
            destination: '/products',
            permanent: true,
         },
      ]
   },
}
