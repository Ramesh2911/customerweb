'use client'

import { createContext, useContext, useState, useEffect, useCallback } from 'react'

import axios from 'axios'

// Create Cart Context
const CartContext = createContext()

// Cart Provider Component
export const CartProvider = ({ children }) => {
  const [cartCount, setCartCount] = useState(0)
  const [loading, setLoading] = useState(false)

  // Function to fetch cart count from API
  const fetchCartCount = useCallback(async () => {
    try {
      const tokenData = localStorage.getItem('tokenData')

      if (!tokenData) {
        setCartCount(0)

        return
      }

      const token = JSON.parse(tokenData)
      const userId = token.userID

      if (!userId) {
        setCartCount(0)

        return
      }

      setLoading(true)

      const response = await axios.post('/api/cart/count', {
        userId: userId
      })

      if (response.data.success) {
        setCartCount(response.data.count || 0)
      } else {
        console.error('Failed to fetch cart count:', response.data.error)
        setCartCount(0)
      }
    } catch (error) {
      console.error('Error fetching cart count:', error)
      setCartCount(0)
    } finally {
      setLoading(false)
    }
  }, [])

  // Function to update cart count (call this after add to cart)
  const updateCartCount = useCallback(() => {
    fetchCartCount()
  }, [fetchCartCount])

  // Function to manually set cart count (for immediate updates)
  const setCartCountManually = useCallback(count => {
    setCartCount(count)
  }, [])

  // Function to increment cart count
  const incrementCartCount = useCallback(() => {
    setCartCount(prev => prev + 1)
  }, [])

  // Function to decrement cart count
  const decrementCartCount = useCallback(() => {
    setCartCount(prev => Math.max(0, prev - 1))
  }, [])

  // Initial load of cart count
  useEffect(() => {
    fetchCartCount()
  }, [fetchCartCount])

  const value = {
    cartCount,
    loading,
    fetchCartCount,
    updateCartCount,
    setCartCountManually,
    incrementCartCount,
    decrementCartCount
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// Custom hook to use cart context
export const useCart = () => {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }

  return context
}

// Standalone function that can be called anywhere without context
export const getCartCount = async () => {
  try {
    const tokenData = localStorage.getItem('tokenData')

    if (!tokenData) {
      return 0
    }

    const token = JSON.parse(tokenData)
    const userId = token.userID

    if (!userId) {
      return 0
    }

    const response = await axios.post('/api/cart/count', {
      userId: userId
    })

    if (response.data.success) {
      return response.data.count || 0
    } else {
      console.error('Failed to fetch cart count:', response.data.error)

      return 0
    }
  } catch (error) {
    console.error('Error fetching cart count:', error)

    return 0
  }
}
