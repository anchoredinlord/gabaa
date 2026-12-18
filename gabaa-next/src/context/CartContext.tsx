'use client'

import {
  createContext, useContext, useState, useEffect, ReactNode,
} from 'react'
import { cartAPI } from '@/utils/api'
import { useAuth } from './AuthContext'
import type { Cart } from '@/types'

interface CartCtx {
  cart: Cart | null
  cartCount: number
  addToCart: (productId: number, quantity?: number) => Promise<void>
  removeFromCart: (itemId: number) => Promise<void>
  fetchCart: () => Promise<void>
}

const CartContext = createContext<CartCtx | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth()
  const [cart, setCart]           = useState<Cart | null>(null)
  const [cartCount, setCartCount] = useState(0)

  const fetchCart = async () => {
    if (!isLoggedIn) { setCartCount(0); return }
    try {
      const res = await cartAPI.get()
      setCart(res.data)
      setCartCount(res.data.item_count || 0)
    } catch {
      setCartCount(0)
    }
  }

  useEffect(() => { fetchCart() }, [isLoggedIn]) // eslint-disable-line react-hooks/exhaustive-deps

  const addToCart = async (productId: number, quantity = 1) => {
    await cartAPI.add({ product_id: productId, quantity })
    await fetchCart()
  }

  const removeFromCart = async (itemId: number) => {
    await cartAPI.remove(itemId)
    await fetchCart()
  }

  return (
    <CartContext.Provider value={{ cart, cartCount, addToCart, removeFromCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
