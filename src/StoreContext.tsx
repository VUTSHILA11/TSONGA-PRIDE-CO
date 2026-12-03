import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Product } from './data'

export type CartItem = { key: string; productId: string; size: string; quantity: number }
type StoreContextValue = {
  cart: CartItem[]
  wishlist: string[]
  addToCart: (productId: string, size: string) => void
  removeFromCart: (key: string) => void
  updateQuantity: (key: string, quantity: number) => void
  clearCart: () => void
  toggleWishlist: (productId: string) => void
  cartCount: number
  subtotal: number
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try { return JSON.parse(localStorage.getItem('tsonga-cart') || '[]') as CartItem[] } catch { return [] }
  })
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('tsonga-wishlist') || '[]') as string[] } catch { return [] }
  })

  useEffect(() => localStorage.setItem('tsonga-cart', JSON.stringify(cart)), [cart])
  useEffect(() => localStorage.setItem('tsonga-wishlist', JSON.stringify(wishlist)), [wishlist])

  const value = useMemo<StoreContextValue>(() => {
    const addToCart = (productId: string, size: string) => {
      const key = `${productId}:${size}`
      setCart((items) => {
        const found = items.find((item) => item.key === key)
        return found
          ? items.map((item) => item.key === key ? { ...item, quantity: item.quantity + 1 } : item)
          : [...items, { key, productId, size, quantity: 1 }]
      })
    }
    const removeFromCart = (key: string) => setCart((items) => items.filter((item) => item.key !== key))
    const updateQuantity = (key: string, quantity: number) => setCart((items) => items.map((item) => item.key === key ? { ...item, quantity } : item).filter((item) => item.quantity > 0))
    const clearCart = () => setCart([])
    const toggleWishlist = (productId: string) => setWishlist((items) => items.includes(productId) ? items.filter((id) => id !== productId) : [...items, productId])
    return {
      cart, wishlist, addToCart, removeFromCart, updateQuantity, clearCart, toggleWishlist,
      cartCount: cart.reduce((total, item) => total + item.quantity, 0),
      subtotal: cart.reduce((total, item) => total + (productsLookup(item.productId)?.price ?? 0) * item.quantity, 0),
    }
  }, [cart, wishlist])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

function productsLookup(id: string): Product | undefined {
  return productMap.get(id)
}

import { products } from './data'
const productMap = new Map(products.map((product) => [product.id, product]))

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used within StoreProvider')
  return context
}
