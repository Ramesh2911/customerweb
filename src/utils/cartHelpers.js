'use client'

import axios from 'axios'

// Function to add item to cart and update cart count
export const addToCartWithUpdate = async (productData, updateCartCount = null) => {
  try {
    // Get user data from localStorage
    const tokenData = localStorage.getItem('tokenData')

    if (!tokenData) {
      throw new Error('User not authenticated')
    }

    const token = JSON.parse(tokenData)
    const userId = token.userID

    if (!userId) {
      throw new Error('User ID not found')
    }

    // Prepare cart item data
    const cartItem = {
      user_id: userId,
      product_id: productData.product_id,
      parent_categor_id: productData.parent_categor_id || null,
      product_name: productData.product_name,
      sku: productData.sku || null,
      quantity: productData.quantity || 1,
      unit_price: productData.unit_price,
      total_price: productData.total_price || productData.unit_price * (productData.quantity || 1),
      tax_amount: productData.tax_amount || 0,
      total_amount: productData.total_amount || productData.unit_price * (productData.quantity || 1),
      vendor_id: productData.vendor_id || null
    }

    console.log('Adding to cart:', cartItem)

    // Add item to cart
    const response = await axios.post('/api/cart/add', cartItem)

    if (response.data.status === 200) {
      console.log('Cart add response:', response.data)

      // Update cart count if updateCartCount function is provided
      if (updateCartCount && typeof updateCartCount === 'function') {
        updateCartCount()
      }

      return {
        success: true,
        message: response.data.message,
        data: response.data
      }
    } else {
      throw new Error(response.data.message || 'Failed to add to cart')
    }
  } catch (error) {
    console.error('Error adding to cart:', error)

    return {
      success: false,
      message: error.message || 'Failed to add to cart',
      error: error
    }
  }
}

// Function to remove item from cart and update cart count
export const removeFromCartWithUpdate = async (productId, updateCartCount = null) => {
  try {
    // Get user data from localStorage
    const tokenData = localStorage.getItem('tokenData')

    if (!tokenData) {
      throw new Error('User not authenticated')
    }

    const token = JSON.parse(tokenData)
    const userId = token.userID

    if (!userId) {
      throw new Error('User ID not found')
    }

    console.log('Removing from cart:', { userId, productId })

    // Remove item from cart
    const response = await axios.post('/api/cart/remove', {
      user_id: userId,
      product_id: productId
    })

    if (response.data.success) {
      console.log('Cart remove response:', response.data)

      // Update cart count if updateCartCount function is provided
      if (updateCartCount && typeof updateCartCount === 'function') {
        updateCartCount()
      }

      return {
        success: true,
        message: response.data.message || 'Item removed from cart',
        data: response.data
      }
    } else {
      throw new Error(response.data.message || 'Failed to remove from cart')
    }
  } catch (error) {
    console.error('Error removing from cart:', error)

    return {
      success: false,
      message: error.message || 'Failed to remove from cart',
      error: error
    }
  }
}

// Function to update cart item quantity and update cart count
export const updateCartQuantityWithUpdate = async (productId, quantity, updateCartCount = null) => {
  try {
    // Get user data from localStorage
    const tokenData = localStorage.getItem('tokenData')

    if (!tokenData) {
      throw new Error('User not authenticated')
    }

    const token = JSON.parse(tokenData)
    const userId = token.userID

    if (!userId) {
      throw new Error('User ID not found')
    }

    console.log('Updating cart quantity:', { userId, productId, quantity })

    // Update cart item quantity
    const response = await axios.post('/api/cart/quantity', {
      user_id: userId,
      product_id: productId,
      quantity: quantity
    })

    if (response.data.success) {
      console.log('Cart quantity update response:', response.data)

      // Update cart count if updateCartCount function is provided
      if (updateCartCount && typeof updateCartCount === 'function') {
        updateCartCount()
      }

      return {
        success: true,
        message: response.data.message || 'Cart quantity updated',
        data: response.data
      }
    } else {
      throw new Error(response.data.message || 'Failed to update cart quantity')
    }
  } catch (error) {
    console.error('Error updating cart quantity:', error)

    return {
      success: false,
      message: error.message || 'Failed to update cart quantity',
      error: error
    }
  }
}
