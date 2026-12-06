export interface CartToppingOption {
   id: string
   name: string
   price: number
}

export interface CartItemOptions {
   spiceLevel?: string
   portion?: string
   variant?: string
   toppings?: CartToppingOption[]
   unitExtra?: number
   note?: string
}

export function buildClientOptionKey(params: {
   spiceLevel?: string
   portion?: string
   variant?: string
   toppingIds?: string[]
}): string {
   const s = params.spiceLevel || ''
   const p = params.portion || ''
   const v = params.variant || ''
   const t = [...(params.toppingIds || [])].sort().join(',')
   return `s=${s}|p=${p}|v=${v}|t=${t}`
}

export function writeLocalCart(items: unknown) {
   if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem('Cart', JSON.stringify(items))
   }
}

export function getLocalCart() {
   if (typeof window !== 'undefined' && window.localStorage) {
      try {
         const raw = window.localStorage.getItem('Cart')
         if (!raw) {
            const empty = { items: [] }
            writeLocalCart(empty)
            return empty
         }
         return JSON.parse(raw)
      } catch {
         const empty = { items: [] }
         writeLocalCart(empty)
         return empty
      }
   }
   return { items: [] }
}

export function findCartItemIndex(
   cartItems: any[] | undefined,
   productId: string,
   optionKey: string = ''
): number {
   if (!Array.isArray(cartItems)) return -1
   const targetKey = optionKey || ''
   return cartItems.findIndex(
      (item) =>
         item?.productId === productId && (item?.optionKey || '') === targetKey
   )
}

export function getCountInCart({
   cartItems,
   productId,
   optionKey = '',
}: {
   cartItems: any[] | undefined
   productId: string
   optionKey?: string
}): number {
   try {
      const idx = findCartItemIndex(cartItems, productId, optionKey)
      if (idx === -1) return 0
      return cartItems[idx]?.count ?? 0
   } catch {
      return 0
   }
}
