// Debug Page Synchronization Test
console.log('=== PAGE SYNCHRONIZATION DEBUG ===')

// Test 1: URL Encoding/Decoding
const testVendorId = '123456'
const testVendorName = 'Fresh Market Grocery'

// Simulate home page encoding
const storeName = testVendorName
  .toLowerCase()
  .replace(/\s+/g, '-')
  .replace(/[^a-z0-9-]/g, '')

const encodedVendorId = Buffer.from(testVendorId).toString('base64')
const storeSlug = `${storeName}-${encodedVendorId}`

console.log('Original Vendor ID:', testVendorId)
console.log('Original Vendor Name:', testVendorName)
console.log('Generated Store Slug:', storeSlug)

// Simulate store page decoding
const getVendorIdFromSlug = slug => {
  try {
    const parts = slug.split('-')
    const encodedVendorId = parts[parts.length - 1]
    const vendorId = Buffer.from(encodedVendorId, 'base64').toString()

    return vendorId
  } catch (error) {
    console.error('Error decoding vendor ID:', error)

    return null
  }
}

const getVendorNameFromSlug = slug => {
  const parts = slug.split('-')

  return parts
    .slice(0, -1)
    .join(' ')
    .replace(/\b\w/g, l => l.toUpperCase())
}

const decodedVendorId = getVendorIdFromSlug(storeSlug)
const decodedVendorName = getVendorNameFromSlug(storeSlug)

console.log('Decoded Vendor ID:', decodedVendorId)
console.log('Decoded Vendor Name:', decodedVendorName)
console.log('ID Match:', testVendorId === decodedVendorId)
console.log('Name Match:', testVendorName === decodedVendorName)

// Test 2: API Data Structure
const mockApiResponse = {
  categories: [
    {
      categoryName: 'Fruits',
      productsData: [
        {
          id: 1,
          name: 'Apple',
          price: 2.99,
          mrp: 3.99,
          category: 'Fruits',
          image: '/images/apple.jpg',
          rating: 4.5,
          reviews: 120
        }
      ]
    }
  ]
}

console.log('\n=== API DATA STRUCTURE TEST ===')
console.log('Mock API Response:', JSON.stringify(mockApiResponse, null, 2))

// Test the new data processing logic
const categories = mockApiResponse.categories || []
const productsData = {}

// Convert categories array to productsData object
categories.forEach(category => {
  productsData[category.categoryName] = category.productsData || []
})

console.log('Processed productsData:', JSON.stringify(productsData, null, 2))

// Test flattening
const getAllProducts = () => {
  const allProducts = []

  Object.keys(productsData).forEach(categoryName => {
    const categoryProducts = productsData[categoryName] || []

    categoryProducts.forEach(product => {
      allProducts.push({
        id: product.id,
        name: product.name,
        price: product.price?.toString() || '0',
        originalPrice: product.mrp ? product.mrp.toString() : null,
        category: product.category,
        offer:
          product.mrp && product.price < product.mrp
            ? `${Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF`
            : null
      })
    })
  })

  return allProducts
}

const flattenedProducts = getAllProducts()

console.log('Flattened Products:', JSON.stringify(flattenedProducts, null, 2))

console.log('=== DEBUG COMPLETE ===')
