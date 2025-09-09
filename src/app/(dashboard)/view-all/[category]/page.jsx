// app/view-all/[category]/page.jsx
'use client'

import React, { useEffect, useState } from 'react'

import axios from 'axios'

import { formatDistance, calculateDistance } from '@/utils/distanceCalculator'
import AllVendorPage from '@/views/vendors/all-vendors'

export default function CategoryVendorsPage({ params }) {
  // Extract and decode category ID from the URL slug
  const getCategoryIdFromSlug = slug => {
    try {
      // URL decode the slug first to handle encoded characters
      const decodedSlug = decodeURIComponent(slug)

      // Split the slug to get the encoded part (everything after the last dash)
      const parts = decodedSlug.split('-')
      const encodedCategoryId = parts[parts.length - 1]

      // Decode the URL-safe base64 encoded category ID
      // Convert URL-safe characters back to standard base64
      let base64Safe = encodedCategoryId.replace(/-/g, '+').replace(/_/g, '/')

      // Add padding if needed
      while (base64Safe.length % 4) {
        base64Safe += '='
      }

      const categoryId = Buffer.from(base64Safe, 'base64').toString('utf-8')

      return categoryId
    } catch (error) {
      console.error('Error decoding category ID:', error)
      console.error('Encoded category ID was:', slug)

      return null
    }
  }

  // Extract category name for display (everything except the encoded ID)
  const getCategoryNameFromSlug = slug => {
    // URL decode the slug first
    const decodedSlug = decodeURIComponent(slug)
    const parts = decodedSlug.split('-')

    // Remove the last part (encoded ID) and rejoin
    return parts
      .slice(0, -1)
      .join(' ')
      .replace(/\b\w/g, l => l.toUpperCase())
  }

  const categorySlug = params.category
  const categoryId = getCategoryIdFromSlug(categorySlug)
  const categoryNameFromSlug = getCategoryNameFromSlug(categorySlug)

  const [allStores, setAllStores] = useState([])
  const [loading, setLoading] = useState(false)

  console.log('Category Page Debug:')
  console.log('- Category Slug:', categorySlug)
  console.log('- Decoded Category ID:', categoryId)
  console.log('- Category Name from Slug:', categoryNameFromSlug)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        console.log('Attempting to fetch vendors for category:', categoryId)

        if (!categoryId) {
          console.error('No category ID available')
          setAllStores([])

          return
        }

        // Get user location from localStorage for distance calculation
        let userLatitude = null
        let userLongitude = null

        if (typeof window !== 'undefined') {
          try {
            const tokenData = localStorage.getItem('tokenData')

            if (tokenData) {
              const token = JSON.parse(tokenData)

              if (token?.userLatitude) {
                userLatitude = parseFloat(token.userLatitude)
              }

              if (token?.userLongitude) {
                userLongitude = parseFloat(token.userLongitude)
              }
            }
          } catch (error) {
            console.error('Error parsing token data:', error)
          }
        }

        const response = await axios.post('/api/vendor/vendor-details/get-vendor-list', {
          businessCategoryId: categoryId
        })

        console.log('API Response:', response.data)

        if (response.data.success && response.data.data) {
          const vendorData = response.data.data

          console.log('Fetched vendor data:', vendorData)

          // Transform API data to match expected structure
          const transformedData = vendorData
            .map((vendor, index) => {
              // Calculate distance if both user and vendor coordinates are available
              let distanceText = 'Not available'
              let distanceValue = Infinity // For sorting purposes

              if (userLatitude && userLongitude && vendor.latitude && vendor.longitude) {
                const vendorLat = parseFloat(vendor.latitude)
                const vendorLng = parseFloat(vendor.longitude)

                if (!isNaN(vendorLat) && !isNaN(vendorLng)) {
                  const distance = calculateDistance(userLatitude, userLongitude, vendorLat, vendorLng)

                  if (distance !== null) {
                    distanceText = formatDistance(distance)
                    distanceValue = distance // Store numeric value for sorting
                  }
                }
              }

              return {
                id: vendor.id || index,
                vendorId: vendor.id?.toString() || index.toString(),
                name: vendor.shop_name || vendor.business_name || 'Not available',
                title: vendor.shop_name || vendor.business_name || 'Not available',
                logo: vendor.shop_logo || vendor.shop_image || '/shop.png',
                image: vendor.shop_banner || vendor.shop_image || '/asset/shop/grocery1.jpg',
                opensAt: vendor.opening_time || 'Not available',
                status: vendor.status === 'active' ? 'Open' : 'Closed',
                deliveryFee: vendor.delivery_fee || 'Not available',
                rating: vendor.rating || 0,
                reviews: vendor.total_reviews || 0,
                category: categoryId,
                address: vendor.address || 'Not available',
                phone: vendor.phone || 'Not available',
                email: vendor.email || 'Not available',
                latitude: vendor.latitude || 0,
                longitude: vendor.longitude || 0,
                distance: distanceText,
                distanceValue: distanceValue, // Add for sorting
                time: vendor.delivery_time || 0
              }
            })
            .sort((a, b) => a.distanceValue - b.distanceValue) // Sort by distance (nearest first)

          console.log('Transformed vendor data:', transformedData)
          setAllStores(transformedData)
        } else {
          console.log('API returned no data or unsuccessful response')
          setAllStores([])
        }
      } catch (error) {
        console.error('Error fetching vendor data:', error)
        setAllStores([])
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [categoryId])

  return (
    <div>
      <AllVendorPage
        allStores={allStores}
        categoryId={categoryId}
        categoryName={categoryNameFromSlug}
        loading={loading}
      />
    </div>
  )
}
