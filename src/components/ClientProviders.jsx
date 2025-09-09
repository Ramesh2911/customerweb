'use client'

// Context Imports
import { CartProvider } from '@/hooks/useCart'

const ClientProviders = ({ children }) => {
  return <CartProvider>{children}</CartProvider>
}

export default ClientProviders
