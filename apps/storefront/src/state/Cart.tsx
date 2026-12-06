'use client'

import { useAuthenticated } from '@/hooks/useAuthentication'
import { getLocalCart, writeLocalCart } from '@/lib/cart'
import { isVariableValid } from '@/lib/utils'
import { MotionConfig } from 'framer-motion'
import React, {
   createContext,
   useCallback,
   useContext,
   useEffect,
   useState,
} from 'react'

interface CartContextValue {
   cart: any
   loading: boolean
   drawerOpen: boolean
   setDrawerOpen: (open: boolean) => void
   refreshCart: () => void
   dispatchCart: (object: any) => void
}

const CartContext = createContext<CartContextValue>({
   cart: null,
   loading: true,
   drawerOpen: false,
   setDrawerOpen: () => {},
   refreshCart: () => {},
   dispatchCart: () => {},
})

export const useCartContext = () => {
   return useContext(CartContext)
}

export const CartContextProvider = ({
   children,
}: {
   children: React.ReactNode
}) => {
   const { authenticated, authReady } = useAuthenticated()

   const [cart, setCart] = useState<any>(null)
   const [loading, setLoading] = useState(true)
   const [drawerOpen, setDrawerOpen] = useState(false)

   const dispatchCart = useCallback((nextCart: any) => {
      setCart(nextCart)
      writeLocalCart(nextCart)
   }, [])

   const refreshCart = useCallback(async () => {
      if (!authReady) return
      setLoading(true)
      try {
         if (authenticated) {
            const res = await fetch('/api/cart', { cache: 'no-store' })
            if (res.ok) {
               const data = await res.json()
               setCart(data)
               writeLocalCart(data)
               return
            }
         }

         const local = getLocalCart()
         if (!isVariableValid(local)) {
            const empty = { items: [] }
            writeLocalCart(empty)
            setCart(empty)
         } else {
            setCart(local)
         }
      } catch (error) {
         console.error({ error })
         setCart(getLocalCart())
      } finally {
         setLoading(false)
      }
   }, [authenticated, authReady])

   useEffect(() => {
      refreshCart()
   }, [refreshCart])

   return (
      <MotionConfig reducedMotion="user">
         <CartContext.Provider
            value={{
               cart,
               loading,
               drawerOpen,
               setDrawerOpen,
               refreshCart,
               dispatchCart,
            }}
         >
            {children}
         </CartContext.Provider>
      </MotionConfig>
   )
}
