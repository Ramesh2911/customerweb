'use client'

import React, { useState } from 'react'

import CartController from '@/components/controller/cart/cartController'

const money = n => `€${n.toFixed(2)}`

const CheckoutPage = () => {
  return <CartController />
}

export default CheckoutPage
