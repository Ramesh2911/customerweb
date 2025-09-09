/**
 * Example usage of Distance Calculator utility functions
 *
 * This file demonstrates how to use the distance calculator helper functions
 * in various scenarios throughout your application.
 */

import React, { useState, useEffect } from 'react'

import {
  calculateDistance,
  formatDistance,
  getDistanceInfo,
  calculateMultipleDistances,
  sortByDistance,
  filterByDistance,
  findNearestVendor
} from '@/utils/distanceCalculator'

// Example 1: Simple distance calculation
const SimpleDistanceExample = () => {
  const userLat = 40.7128
  const userLng = -74.006
  const vendorLat = 40.7589
  const vendorLng = -73.9851

  // Just calculate distance
  const distance = calculateDistance(userLat, userLng, vendorLat, vendorLng)

  // Calculate and format in one go
  const distanceInfo = getDistanceInfo(userLat, userLng, vendorLat, vendorLng)

  return (
    <div>
      <h3>Simple Distance Calculation</h3>
      <p>Raw distance: {distance}km</p>
      <p>Formatted: {distanceInfo.formatted}</p>
      <p>Available: {distanceInfo.isAvailable ? 'Yes' : 'No'}</p>
    </div>
  )
}

// Example 2: Multiple vendors with distance calculation
const VendorListExample = () => {
  const [userLocation, setUserLocation] = useState({ lat: 40.7128, lng: -74.006 })

  const [vendors, setVendors] = useState([
    { id: 1, name: 'Store A', latitude: 40.7589, longitude: -73.9851 },
    { id: 2, name: 'Store B', latitude: 40.6892, longitude: -74.0445 },
    { id: 3, name: 'Store C', latitude: 40.7831, longitude: -73.9712 }
  ])

  // Calculate distances for all vendors
  const vendorsWithDistance = calculateMultipleDistances(userLocation.lat, userLocation.lng, vendors)

  // Sort by distance (nearest first)
  const sortedVendors = sortByDistance(vendorsWithDistance, 'asc')

  // Filter vendors within 5km
  const nearbyVendors = filterByDistance(vendorsWithDistance, 5)

  // Find the nearest vendor
  const nearestVendor = findNearestVendor(userLocation.lat, userLocation.lng, vendors)

  return (
    <div>
      <h3>Vendor List with Distances</h3>

      <h4>All Vendors (sorted by distance)</h4>
      {sortedVendors.map(vendor => (
        <div key={vendor.id}>
          {vendor.name} - {vendor.distanceText}
        </div>
      ))}

      <h4>Nearby Vendors (within 5km)</h4>
      {nearbyVendors.map(vendor => (
        <div key={vendor.id}>
          {vendor.name} - {vendor.distanceText}
        </div>
      ))}

      <h4>Nearest Vendor</h4>
      {nearestVendor && (
        <div>
          {nearestVendor.name} - {nearestVendor.distanceText}
        </div>
      )}
    </div>
  )
}

// Example 3: Using with different units and options
const UnitsExample = () => {
  const userLat = 40.7128
  const userLng = -74.006
  const vendorLat = 40.7589
  const vendorLng = -73.9851

  // Distance in kilometers (default)
  const kmDistance = getDistanceInfo(userLat, userLng, vendorLat, vendorLng)

  // Distance in miles
  const milesDistance = getDistanceInfo(userLat, userLng, vendorLat, vendorLng, {
    unit: 'miles'
  })

  // Distance without decimals
  const roundedDistance = getDistanceInfo(userLat, userLng, vendorLat, vendorLng, {
    showDecimals: false
  })

  return (
    <div>
      <h3>Different Units Example</h3>
      <p>Kilometers: {kmDistance.formatted}</p>
      <p>Miles: {milesDistance.formatted}</p>
      <p>Rounded: {roundedDistance.formatted}</p>
    </div>
  )
}

// Example 4: Real-time distance updates with user location
const RealTimeDistanceExample = () => {
  const [userLocation, setUserLocation] = useState(null)
  const [selectedVendor] = useState({ latitude: 40.7589, longitude: -73.9851, name: 'Sample Store' })
  const [distanceInfo, setDistanceInfo] = useState(null)

  useEffect(() => {
    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        position => {
          const { latitude, longitude } = position.coords

          setUserLocation({ lat: latitude, lng: longitude })
        },
        error => {
          console.error('Error getting location:', error)

          // Use default location
          setUserLocation({ lat: 40.7128, lng: -74.006 })
        }
      )
    }
  }, [])

  useEffect(() => {
    if (userLocation && selectedVendor) {
      const info = getDistanceInfo(
        userLocation.lat,
        userLocation.lng,
        selectedVendor.latitude,
        selectedVendor.longitude
      )

      setDistanceInfo(info)
    }
  }, [userLocation, selectedVendor])

  return (
    <div>
      <h3>Real-time Distance</h3>
      {userLocation ? (
        <p>
          Your location: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
        </p>
      ) : (
        <p>Getting your location...</p>
      )}

      {distanceInfo && (
        <p>
          Distance to {selectedVendor.name}: {distanceInfo.formatted}
        </p>
      )}
    </div>
  )
}

// Example 5: Distance-based delivery fee calculation
const DeliveryFeeExample = () => {
  const calculateDeliveryFee = distance => {
    if (!distance) return 'Free delivery'
    if (distance <= 2) return 'Free delivery'
    if (distance <= 5) return '€2.99 delivery'
    if (distance <= 10) return '€4.99 delivery'

    return '€7.99 delivery'
  }

  const userLat = 40.7128
  const userLng = -74.006

  const vendors = [
    { name: 'Close Store', latitude: 40.715, longitude: -74.008 },
    { name: 'Medium Store', latitude: 40.73, longitude: -74.02 },
    { name: 'Far Store', latitude: 40.8, longitude: -74.1 }
  ]

  const vendorsWithFees = vendors.map(vendor => {
    const distanceInfo = getDistanceInfo(userLat, userLng, vendor.latitude, vendor.longitude)

    return {
      ...vendor,
      distance: distanceInfo.distance,
      distanceText: distanceInfo.formatted,
      deliveryFee: calculateDeliveryFee(distanceInfo.distance)
    }
  })

  return (
    <div>
      <h3>Distance-based Delivery Fees</h3>
      {vendorsWithFees.map((vendor, index) => (
        <div key={index}>
          <strong>{vendor.name}</strong>
          <br />
          Distance: {vendor.distanceText}
          <br />
          Delivery: {vendor.deliveryFee}
          <hr />
        </div>
      ))}
    </div>
  )
}

// Complete example component
const DistanceCalculatorExamples = () => {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Distance Calculator Examples</h1>

      <SimpleDistanceExample />
      <hr />

      <VendorListExample />
      <hr />

      <UnitsExample />
      <hr />

      <RealTimeDistanceExample />
      <hr />

      <DeliveryFeeExample />
    </div>
  )
}

export default DistanceCalculatorExamples

// Usage examples for different scenarios:

/*
// 1. Simple usage in a component
import { getDistanceInfo } from '@/utils/distanceCalculator'

const MyComponent = ({ userLat, userLng, vendorLat, vendorLng }) => {
  const distance = getDistanceInfo(userLat, userLng, vendorLat, vendorLng)
  return <span>{distance.formatted}</span>
}

// 2. Calculate distances for multiple vendors
import { calculateMultipleDistances, sortByDistance } from '@/utils/distanceCalculator'

const VendorList = ({ userLocation, vendors }) => {
  const vendorsWithDistance = calculateMultipleDistances(
    userLocation.lat, 
    userLocation.lng, 
    vendors
  )
  const sortedVendors = sortByDistance(vendorsWithDistance)
  
  return (
    <div>
      {sortedVendors.map(vendor => (
        <div key={vendor.id}>
          {vendor.name} - {vendor.distanceText}
        </div>
      ))}
    </div>
  )
}

// 3. Filter vendors by distance
import { filterByDistance } from '@/utils/distanceCalculator'

const nearbyVendors = filterByDistance(vendorsWithDistance, 5) // Within 5km

// 4. Find nearest vendor
import { findNearestVendor } from '@/utils/distanceCalculator'

const nearest = findNearestVendor(userLat, userLng, vendors)

// 5. Custom distance-based logic
import { calculateDistance } from '@/utils/distanceCalculator'

const isEligibleForFreeDelivery = (userLat, userLng, vendorLat, vendorLng) => {
  const distance = calculateDistance(userLat, userLng, vendorLat, vendorLng)
  return distance && distance <= 3 // Free delivery within 3km
}
*/
