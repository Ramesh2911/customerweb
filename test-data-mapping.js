// Test script to verify data mapping
const testData = {
  vendorId: 162,
  orderDetails: [
    {
      id: 86,
      name: 'Amul Milk-Full Fat 1',
      price: 0,
      qty: 2,
      max: 99,
      subTotal: 0,
      totalAmount: 98
    },
    {
      id: 106,
      name: 'Corn2',
      price: 0,
      qty: 1,
      max: 99,
      subTotal: 0,
      totalAmount: 10
    }
  ]
}

console.log('Original data:', testData)

// Simulate the mapping in checkoutController
const mappedProducts = testData.orderDetails.map(product => {
  const actualPrice = product.totalAmount && product.qty ? product.totalAmount / product.qty : 0

  return {
    productId: product.id,
    product_name: product.name,
    quantity: product.qty,
    price: actualPrice,
    subtotal: product.totalAmount || 0,
    total_amount: product.totalAmount || 0,
    vendor_id: testData.vendorId
  }
})

console.log('Mapped products (checkoutController):', mappedProducts)

// Simulate the mapping in checkout.jsx
const storeOrderProducts = mappedProducts.map(product => {
  const unitPrice = parseFloat(product.price || 0)
  const quantity = parseInt(product.quantity || product.qty || 0)
  const totalAmount = parseFloat(product.total_amount || product.totalAmount || 0)

  return {
    name: product.product_name || product.name,
    qty: quantity,
    price: unitPrice.toFixed(2),
    totalAmount: totalAmount.toFixed(2)
  }
})

console.log('Final store order products (checkout.jsx):', storeOrderProducts)

// Calculate subtotal
const subtotal = storeOrderProducts.reduce((total, product) => total + parseFloat(product.totalAmount || 0), 0)

console.log('Calculated subtotal:', subtotal)
