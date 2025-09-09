'use client'

import { useState, useEffect } from 'react'

import axios from 'axios'

import { formatDistance, calculateDistance } from '@/utils/distanceCalculator'
import Loader from '@components/loader'

import HomeView from '@views/home'

const HomePageController = () => {
  const [loading, setLoading] = useState(true)
  const [featureData, setFeatureData] = useState([])
  const [shopData, setShopData] = useState([])
  const [groceryData, setGroceryData] = useState([])

  useEffect(() => {
    const fetchDemoData = async () => {
      setLoading(true)

      // Get user location from localStorage for distance calculation
      let userLatitude = null
      let userLongitude = null

      if (typeof window !== 'undefined') {
        try {
          const tokenData = localStorage.getItem('tokenData')

          console.log('Token Data:', tokenData)

          if (tokenData) {
            const token = JSON.parse(tokenData)

            console.log('Parsed Token Data:', token.userLatitude)
            console.log('Parsed Token Data:', token.userLongitude)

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

      try {
        // Demo API endpoints (replace with real endpoints as needed)
        const [featureRes, shopRes, groceryRes] = await Promise.all([
          axios.get('/api/categories/all-subcategories'),
          axios.post('/api/vendor/vendor-details/get-vendor-list', { businessCategoryId: 1 }),
          axios.post('/api/vendor/vendor-details/get-vendor-list', { businessCategoryId: 2 })
        ])

        // Map feature data to expected structure for CategoryCard
        const mappedFeatureData = Array.isArray(featureRes.data)
          ? featureRes.data.map((item, index) => {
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

        // Map shop data to expected structure for CardTwo
        const mappedShopData = Array.isArray(shopRes.data?.data)
          ? shopRes.data.data
              .map((item, index) => {
                // Calculate distance if both user and vendor coordinates are available
                let distanceText = 'Not available'
                let distanceValue = Infinity // For sorting purposes

                console.log('Shop Distance Debug:', {
                  userLat: userLatitude,
                  userLng: userLongitude,
                  vendorLat: item.latitude,
                  vendorLng: item.longitude,
                  vendorLatParsed: parseFloat(item.latitude),
                  vendorLngParsed: parseFloat(item.longitude)
                })

                if (userLatitude && userLongitude && item.latitude && item.longitude) {
                  const vendorLat = parseFloat(item.latitude)
                  const vendorLng = parseFloat(item.longitude)

                  if (!isNaN(vendorLat) && !isNaN(vendorLng)) {
                    const distance = calculateDistance(userLatitude, userLongitude, vendorLat, vendorLng)

                    console.log('Calculated distance:', distance)

                    if (distance !== null) {
                      distanceText = formatDistance(distance)
                      distanceValue = distance // Store numeric value for sorting
                    }
                  }
                }

                return {
                  vendorId: item.id || 0,
                  title: item.company_name || item.shop_name || 'Not available',
                  image: item.shop_banner || `/shop/grocery${(index % 6) + 1}.jpg`,
                  rating: item.rating || 0,
                  reviews: item.total_reviews || 0,
                  latitude: item.latitude || 0,
                  longitude: item.longitude || 0,
                  distance: distanceText,
                  distanceValue: distanceValue, // Add for sorting
                  time: item.delivery_time || 0,
                  delivery: item.delivery_fee || 'Not available'
                }
              })
              .sort((a, b) => a.distanceValue - b.distanceValue) // Sort by distance (nearest first)
              .slice(0, 8) // Take only top 8 nearest
          : []

        console.log('Mapped Shop Data:', groceryRes.data.data)

        // Map grocery data to expected structure for CardTwo
        const mappedGroceryData = Array.isArray(groceryRes.data?.data)
          ? groceryRes.data.data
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
                  image: item.shop_banner || `/shop/grocery${(index % 6) + 1}.jpg`,
                  rating: item.rating || 0,
                  reviews: item.total_reviews || 0,
                  latitude: item.latitude || 0,
                  longitude: item.longitude || 0,
                  distance: distanceText,
                  distanceValue: distanceValue, // Add for sorting
                  time: item.delivery_time || 0,
                  delivery: item.delivery_fee || 'Not available'
                }
              })
              .sort((a, b) => a.distanceValue - b.distanceValue) // Sort by distance (nearest first)
              .slice(0, 8) // Take only top 8 nearest
          : []

        setFeatureData(mappedFeatureData)
        setShopData(mappedShopData)
        setGroceryData(mappedGroceryData)
      } catch (error) {
        console.error('Error fetching demo data:', error)

        // Fallback to empty arrays if API fails
        setFeatureData([])
        setShopData([])
        setGroceryData([])
      } finally {
        setLoading(false)
      }
    }

    fetchDemoData()
  }, [])

  if (loading) return <Loader />

  return <HomeView categoryList={featureData} groceryList={groceryData} resturantList={shopData} />
}

export default HomePageController
