'use client'

import { useState, useEffect } from 'react'

import axios from 'axios'

import { formatDistance, calculateDistance } from '@/utils/distanceCalculator'
import Loader from '@components/loader'

import CategoryView from '@/views/category'

const HomePageController = ({ categoryId }) => {
  const [loading, setLoading] = useState(true)
  const [productCategory, setProductCategory] = useState([])
  const [productUnit, setProductUnit] = useState('')
  const [groceryData, setGroceryData] = useState([])
  const [allStores, setAllStores] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)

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

        // Fetch product categories and grocery vendors in parallel
        const [categoryResponse, groceryResponse] = await Promise.all([
          axios.post('/api/categories/subcategories', { categoryId: categoryId }),
          axios.post('/api/vendor/vendor-details/get-vendor-list', { businessCategoryId: categoryId })
        ])

        // Process category data
        let categoryData = categoryResponse.data

        // If API returns { success, data }, extract data
        if (categoryData && categoryData.success && Array.isArray(categoryData.data)) {
          categoryData = categoryData.data
        }

        const categories = Array.isArray(categoryData)
          ? categoryData.map((item, index) => {
              // Clean and format the image name
              let imageName = item.category_image
                ? item.category_image.toLowerCase().replace(/\s+/g, '-').replace(/&/g, '')
                : null

              // Check if imageName exists in assets (simulate check, fallback to prd-cat.png)
              // In real app, you might want to check if the image file exists in the public folder
              // For now, fallback if null or empty string
              const imagePath = imageName ? `/category-icon/${imageName}` : '/category-icon/prd-cat.png'

              return {
                cid: item.cid || 0,
                image: imagePath,
                title: item.category_name || 'Not available',
                subtitle: item.product_count ? `${item.product_count} Products` : 'No Product'
              }
            })
          : []

        // Process grocery data
        const mappedGroceryData = Array.isArray(groceryResponse.data?.data)
          ? groceryResponse.data.data
              .map((item, index) => {
                // Calculate distance if both user and vendor coordinates are available
                let distanceText = 'Not available'
                let distanceValue = Infinity // For sorting purposes

                if (userLatitude && userLongitude && item.latitude && item.longitude) {
                  const vendorLat = parseFloat(item.latitude)
                  const vendorLng = parseFloat(item.longitude)

                  if (!isNaN(vendorLat) && !isNaN(vendorLng)) {
                    const distance = calculateDistance(userLatitude, userLongitude, vendorLat, vendorLng)

                    if (distance !== null) {
                      distanceText = formatDistance(distance)
                      distanceValue = distance // Store numeric value for sorting
                    }
                  }
                }

                return {
                  vendorId: item.id || 0,
                  title: item.company_name || item.shop_name || 'Not available',
                  image: item.shop_banner || `asset/shop/grocery${(index % 6) + 1}.jpg`,
                  rating: item.rating || 0,
                  reviews: item.rating_user || 0,
                  distance: distanceText,
                  distanceValue: distanceValue, // Add for sorting
                  time: item.delivery_time || 0,
                  delivery: item.delivery_fee || 'Not available'
                }
              })
              .sort((a, b) => a.distanceValue - b.distanceValue) // Sort by distance (nearest first)
              .slice(0, 8) // Take only top 8 nearest
          : []

        // Map grocery data to all stores format
        const mappedAllStores = mappedGroceryData.map(item => ({
          vendorId: item.vendorId,
          name: item.title,
          title: item.title,
          logo: item.image,
          image: item.image,
          status: 'Open', // You can make this dynamic based on API data
          opensAt: 'Now', // You can make this dynamic based on API data
          deliveryFee: item.delivery,
          rating: item.rating,
          reviews: item.rating_user,
          distance: item.distance,
          time: item.time
        }))

        setProductCategory(categories)
        setGroceryData(mappedGroceryData)
        setAllStores(mappedAllStores)

        // console.log('Categories:', categories)
        // console.log('Grocery Data:', mappedGroceryData)
        // console.log('All Stores:', mappedAllStores)
      } catch (error) {
        console.error('Error fetching data:', error)

        // Use empty arrays if API fails
        setGroceryData([])
        setAllStores([])
        setProductCategory([])
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [categoryId])

  if (loading) return <Loader />

  return <CategoryView categoryList={productCategory} groceryList={groceryData} allStores={allStores} />
}

export default HomePageController
