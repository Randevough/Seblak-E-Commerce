import React from 'react'

export function ToppingIllustration({
   name,
   className = 'h-12 w-12',
}: {
   name: string
   className?: string
}) {
   const lower = name.toLowerCase()

   if (lower.includes('ceker')) {
      return (
         <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="#FFF3E0" stroke="#E6E0D6" strokeWidth="1.5" />
            <path
               d="M20 44L33 31M33 31L27 17M33 31L39 16M33 31L46 24"
               stroke="#D97706"
               strokeWidth="5.5"
               strokeLinecap="round"
               strokeLinejoin="round"
            />
            <path
               d="M20 44L33 31M33 31L27 17M33 31L39 16M33 31L46 24"
               stroke="#F59E0B"
               strokeWidth="3"
               strokeLinecap="round"
               strokeLinejoin="round"
            />
            <circle cx="19" cy="45" r="4" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
         </svg>
      )
   }

   if (lower.includes('bakso')) {
      return (
         <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="#FEF2F2" stroke="#E6E0D6" strokeWidth="1.5" />
            <circle cx="26" cy="35" r="10.5" fill="#8D6E63" stroke="#5D4037" strokeWidth="1.5" />
            <circle cx="40" cy="27" r="9.5" fill="#A1887F" stroke="#5D4037" strokeWidth="1.5" />
            <path d="M22 32C24 30 27 30 29 32" stroke="#D7CCC8" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M37 24C39 22 41 22 43 24" stroke="#EFEBE9" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="36" cy="40" r="7.5" fill="#795548" stroke="#5D4037" strokeWidth="1.5" />
         </svg>
      )
   }

   if (lower.includes('sosis')) {
      return (
         <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="#FFF1F2" stroke="#E6E0D6" strokeWidth="1.5" />
            <g transform="rotate(-28 32 32)">
               <rect x="14" y="25" width="36" height="14" rx="7" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />
               <path d="M23 26V38M32 26V38M41 26V38" stroke="#FCA5A5" strokeWidth="1.8" strokeLinecap="round" />
            </g>
         </svg>
      )
   }

   if (lower.includes('telur')) {
      return (
         <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="#FFFBEB" stroke="#E6E0D6" strokeWidth="1.5" />
            <path
               d="M18 36C16 28 22 20 31 20C38 20 46 24 46 33C46 41 38 45 29 44C22 44 19 40 18 36Z"
               fill="#FFFFFF"
               stroke="#D6D3D1"
               strokeWidth="1.5"
            />
            <circle cx="32" cy="32" r="8" fill="#F59E0B" stroke="#D97706" strokeWidth="1.5" />
            <circle cx="29.5" cy="29.5" r="2.2" fill="#FEF3C7" />
         </svg>
      )
   }

   if (lower.includes('makaroni')) {
      return (
         <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="#FEFCE8" stroke="#E6E0D6" strokeWidth="1.5" />
            <path
               d="M19 36C19 25 32 21 37 29"
               stroke="#F59E0B"
               strokeWidth="7"
               strokeLinecap="round"
            />
            <path
               d="M27 43C32 48 44 43 44 33"
               stroke="#FBBF24"
               strokeWidth="7"
               strokeLinecap="round"
            />
            <path
               d="M19 36C19 25 32 21 37 29"
               stroke="#FEF3C7"
               strokeWidth="2"
               strokeLinecap="round"
            />
         </svg>
      )
   }

   if (lower.includes('dumpling')) {
      return (
         <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="#FFF7ED" stroke="#E6E0D6" strokeWidth="1.5" />
            <path
               d="M16 38C16 26 24 20 32 20C40 20 48 26 48 38C48 42 41 44 32 44C23 44 16 42 16 38Z"
               fill="#FDE68A"
               stroke="#D97706"
               strokeWidth="1.5"
            />
            <path
               d="M22 25C25 28 27 28 32 28C37 28 39 28 42 25"
               stroke="#D97706"
               strokeWidth="1.5"
               strokeLinecap="round"
            />
            <circle cx="32" cy="35" r="4" fill="#F59E0B" />
         </svg>
      )
   }

   if (lower.includes('cuanki')) {
      return (
         <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="#FFFBEB" stroke="#E6E0D6" strokeWidth="1.5" />
            <rect
               x="17"
               y="22"
               width="30"
               height="20"
               rx="6"
               transform="rotate(-12 32 32)"
               fill="#FCD34D"
               stroke="#B45309"
               strokeWidth="1.5"
            />
            <circle cx="27" cy="31" r="2" fill="#B45309" />
            <circle cx="35" cy="29" r="1.8" fill="#B45309" />
            <circle cx="33" cy="36" r="1.8" fill="#B45309" />
         </svg>
      )
   }

   if (lower.includes('siomay')) {
      return (
         <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill="#FFF7ED" stroke="#E6E0D6" strokeWidth="1.5" />
            <path
               d="M20 41L24 23H40L44 41C44 43 38 45 32 45C26 45 20 43 20 41Z"
               fill="#FDBA74"
               stroke="#C2410C"
               strokeWidth="1.5"
               strokeLinejoin="round"
            />
            <path
               d="M23 23C26 19 30 20 32 23C34 20 38 19 41 23"
               stroke="#C2410C"
               strokeWidth="1.5"
               strokeLinecap="round"
            />
            <circle cx="32" cy="28" r="3" fill="#EA580C" />
         </svg>
      )
   }

   return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
         <circle cx="32" cy="32" r="28" fill="#F5F2ED" stroke="#E6E0D6" strokeWidth="1.5" />
         <circle cx="32" cy="32" r="13" fill="#D92D20" fillOpacity="0.16" stroke="#D92D20" strokeWidth="1.8" />
         <circle cx="32" cy="32" r="5" fill="#D92D20" />
      </svg>
   )
}
