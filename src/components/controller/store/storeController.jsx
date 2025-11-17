import axios from 'axios'

/**
 * Fetches product data for a given vendorId from the local API route.
 * Handles both server and client environments.
 *
 * @param {string|number} vendorId
 * @returns {Promise<{status: boolean, categories: Array, productsData: Object}>}
 */
export async function fetchProductData(vendorId) {
  if (!vendorId) {
    return { categories: [], productsData: {} }
  }

  // Detect environment (server or client)
  const isServer = typeof window === 'undefined'
  let apiUrl = '/api/product/get-product'

  if (isServer) {
    // Use absolute URL for server-side
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'

    apiUrl = `${baseUrl}/api/product/get-product`
  }

  try {
    const response = await axios.post(apiUrl, { vendorId })
    const result = response.data
    const rows = result?.rows || []

    if (Array.isArray(rows) && rows.length > 0) {
      // Group products by category
      const productsByCategory = {}
      const categories = []

      rows.forEach(product => {
        const categoryName = product.category_name || 'Uncategorized'

        if (!productsByCategory[categoryName]) {
          productsByCategory[categoryName] = []
          categories.push({
            id: categoryName,
            name: categoryName,
            category_image: 'prd-cat.png'
          })
        }

        productsByCategory[categoryName].push({
          id: product.pid,
          name: product.product_name,
          price: parseFloat(product.price || 0),
          mrp: parseFloat(product.mrp_price || 0),
          category: categoryName,
          image: product.product_image || '/asset/product/product-sample.jpg',
          sku: product.sku,
          brand: product.brand,
          stock_quantity: product.stock_quantity,
          rating: product.rating || 0,
          reviews: product.rating_user || 0,
          short: product.product_short,
          desc: product.product_desc,
          is_active: product.is_active
        })
      })

      return {
        status: true,
        categories: [{ id: 'all', name: 'All Categories' }, ...categories],
        productsData: productsByCategory
      }
    }

    return { categories: [], productsData: {} }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error fetching product data:', error)

    return { categories: [], productsData: {} }
  }
}
