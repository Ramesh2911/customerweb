'use client'

import React, { useState, useEffect } from 'react'

import { useParams } from 'next/navigation'

import StoreProducts from '@/components/card-statistics/storeCardTwo'

import Loader from '@/components/loader'

export default function CategoryPage() {
  const params = useParams()
  const [storeData, setStoreData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Function to decode category ID from URL slug
  const decodeCategoryId = categorySlug => {
    try {
      if (!categorySlug) return null

      // Extract the encoded ID from the slug (after the last dash)
      const parts = categorySlug.split('-')
      const encodedId = parts[parts.length - 1]

      // Decode the Base64 encoded ID
      const decodedId = atob(encodedId.replace(/-/g, '+').replace(/_/g, '/'))

      return decodedId
    } catch (error) {
      console.error('Error decoding category ID:', error)

      return null
    }
  }

  // Function to fetch Stores by category
  const fetchVendorsByCategory = async categoryId => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/vendor/vendor-details/get-vendor-list/category', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          productSubcategoryId: categoryId
        })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Failed to fetch Stores')
      }

      if (result.success) {
        console.log('API Response:', result)
        console.log('Number of Stores received:', result.data.length)
        console.log(
          'Vendor details:',
          result.data.map(v => ({
            name: v.company_name,
            id: v.vendor_id,
            productCount: v.products.length
          }))
        )

        // Transform the API response to match StoreProducts component format
        const transformedStoreData = result.data.map(vendor => ({
          storeName: vendor.company_name,
          vendorId: vendor.vendor_id,
          title: vendor.company_name,
          rating: 4.5, // Default rating - you can add this to your database
          reviewCount: '100+', // Default review count - you can add this to your database
          distance: calculateDistance(vendor.latitude, vendor.longitude), // You can implement distance calculation
          deliveryInfo: '$2.99 delivery fee', // Default delivery info - you can make this dynamic
          products: vendor.products.map(product => ({
            id: product.id,
            name: product.product_name,
            category: product.product_cat,
            image: product.product_image,
            price: product.product_price,
            mrp_price: product.mrp_price,
            brand: product.brand,
            short_description: product.product_description
          }))
        }))

        console.log('Transformed store data:', transformedStoreData)
        console.log('Number of stores to display:', transformedStoreData.length)

        setStoreData(transformedStoreData)
      } else {
        setStoreData([])
      }
    } catch (err) {
      console.error('Error fetching Stores:', err)
      setError(err.message)
      setStoreData([])
    } finally {
      setLoading(false)
    }
  }

  // Simple distance calculation (you can replace with actual geolocation)
  const calculateDistance = (lat, lng) => {
    // For now, return a random distance between 0.5 and 5 miles
    // You can implement actual distance calculation based on user location
    const randomDistance = (Math.random() * 4.5 + 0.5).toFixed(1)

    return `${randomDistance} mi`
  }

  useEffect(() => {
    if (params.categoryName) {
      const categoryId = decodeCategoryId(params.categoryName)

      if (categoryId) {
        fetchVendorsByCategory(categoryId)
      } else {
        setError('Invalid category ID')
        setLoading(false)
      }
    }
  }, [params.categoryName])

  if (loading) {
    return (
      <>
        <Loader />
        <div className='flex justify-center items-center min-h-[400px]'>
          <div className='text-lg'>Loading Stores...</div>
        </div>
      </>
    )
  }

  if (error) {
    return (
      <div className='flex justify-center items-center min-h-[400px]'>
        <div className='text-red-500'>Error: {error}</div>
      </div>
    )
  }

  if (storeData.length === 0) {
    return (
      <div className='flex justify-center items-center min-h-[400px]'>
        <div className='text-gray-500'>No Stores found for this category</div>
      </div>
    )
  }

  return (
    <>
      <div className='mb-4'>
        <h1 className='text-2xl font-bold'>Product Stores</h1>
        <p className='text-gray-600'>Found {storeData.length} Stores in this category</p>
      </div>

      {storeData.map((store, idx) => (
        <StoreProducts key={`${store.vendorId}-${idx}`} {...store} />
      ))}
    </>
  )
}
