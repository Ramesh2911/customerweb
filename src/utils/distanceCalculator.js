/**
 * Distance Calculator Utility
 *
 * A collection of utility functions for calculating and formatting distances
 * between geographical coordinates using the Haversine formula.
 */

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param {number} userLat - User's latitude
 * @param {number} userLng - User's longitude
 * @param {number} vendorLat - Vendor's latitude
 * @param {number} vendorLng - Vendor's longitude
 * @param {string} unit - Unit of measurement ('km' or 'miles') - default: 'km'
 * @returns {number} Distance rounded to 2 decimal places
 */
export const calculateDistance = (userLat, userLng, vendorLat, vendorLng, unit = 'km') => {
  // Validate inputs
  if (!userLat || !userLng || !vendorLat || !vendorLng) {
    return null
  }

  const toRadians = degree => degree * (Math.PI / 180)

  // Earth's radius in kilometers or miles
  const R = unit === 'miles' ? 3959 : 6371

  const dLat = toRadians(vendorLat - userLat)
  const dLng = toRadians(vendorLng - userLng)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(userLat)) * Math.cos(toRadians(vendorLat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c

  return Math.round(distance * 100) / 100 // Round to 2 decimal places
}

/**
 * Format distance for display with appropriate units
 * @param {number} distance - Distance in kilometers
 * @param {string} unit - Unit preference ('km' or 'miles') - default: 'km'
 * @param {boolean} showDecimals - Whether to show decimal places - default: true
 * @returns {string} Formatted distance string
 */
export const formatDistance = (distance, unit = 'km', showDecimals = true) => {
  if (!distance && distance !== 0) {
    return 'Distance unavailable'
  }

  if (unit === 'miles') {
    if (distance < 1) {
      return `${Math.round(distance * 5280)}ft` // Convert to feet
    }

    return showDecimals ? `${distance}mi` : `${Math.round(distance)}mi`
  }

  // Default to kilometers
  if (distance < 1) {
    return `${Math.round(distance * 1000)}m` // Convert to meters
  }

  return showDecimals ? `${distance}km` : `${Math.round(distance)}km`
}

/**
 * Calculate distance and return formatted string in one call
 * @param {number} userLat - User's latitude
 * @param {number} userLng - User's longitude
 * @param {number} vendorLat - Vendor's latitude
 * @param {number} vendorLng - Vendor's longitude
 * @param {Object} options - Options object
 * @param {string} options.unit - Unit of measurement ('km' or 'miles') - default: 'km'
 * @param {boolean} options.showDecimals - Whether to show decimal places - default: true
 * @returns {Object} Object with distance and formatted text
 */
export const getDistanceInfo = (userLat, userLng, vendorLat, vendorLng, options = {}) => {
  const { unit = 'km', showDecimals = true } = options

  const distance = calculateDistance(userLat, userLng, vendorLat, vendorLng, unit)
  const formattedDistance = formatDistance(distance, unit, showDecimals)

  return {
    distance,
    formatted: formattedDistance,
    isAvailable: distance !== null
  }
}

/**
 * Get multiple distances for an array of vendors
 * @param {number} userLat - User's latitude
 * @param {number} userLng - User's longitude
 * @param {Array} vendors - Array of vendor objects with lat/lng properties
 * @param {Object} options - Options object
 * @param {string} options.unit - Unit of measurement ('km' or 'miles') - default: 'km'
 * @param {boolean} options.showDecimals - Whether to show decimal places - default: true
 * @param {string} options.latKey - Key name for latitude in vendor objects - default: 'latitude'
 * @param {string} options.lngKey - Key name for longitude in vendor objects - default: 'longitude'
 * @returns {Array} Array of vendors with added distance information
 */
export const calculateMultipleDistances = (userLat, userLng, vendors, options = {}) => {
  const { unit = 'km', showDecimals = true, latKey = 'latitude', lngKey = 'longitude' } = options

  return vendors.map(vendor => {
    const distanceInfo = getDistanceInfo(userLat, userLng, vendor[latKey], vendor[lngKey], { unit, showDecimals })

    return {
      ...vendor,
      distance: distanceInfo.distance,
      distanceText: distanceInfo.formatted,
      distanceAvailable: distanceInfo.isAvailable
    }
  })
}

/**
 * Sort vendors by distance from user
 * @param {Array} vendors - Array of vendor objects with distance property
 * @param {string} order - Sort order ('asc' or 'desc') - default: 'asc'
 * @returns {Array} Sorted array of vendors
 */
export const sortByDistance = (vendors, order = 'asc') => {
  return [...vendors].sort((a, b) => {
    // Handle null distances (put them at the end)
    if (a.distance === null && b.distance === null) return 0
    if (a.distance === null) return 1
    if (b.distance === null) return -1

    return order === 'asc' ? a.distance - b.distance : b.distance - a.distance
  })
}

/**
 * Filter vendors within a certain distance
 * @param {Array} vendors - Array of vendor objects with distance property
 * @param {number} maxDistance - Maximum distance to include
 * @param {string} unit - Unit of measurement ('km' or 'miles') - default: 'km'
 * @returns {Array} Filtered array of vendors
 */
export const filterByDistance = (vendors, maxDistance, unit = 'km') => {
  return vendors.filter(vendor => {
    if (vendor.distance === null) return false

    return vendor.distance <= maxDistance
  })
}

/**
 * Find the nearest vendor to user location
 * @param {number} userLat - User's latitude
 * @param {number} userLng - User's longitude
 * @param {Array} vendors - Array of vendor objects with lat/lng properties
 * @param {Object} options - Options object (same as calculateMultipleDistances)
 * @returns {Object|null} Nearest vendor with distance info or null if none found
 */
export const findNearestVendor = (userLat, userLng, vendors, options = {}) => {
  const vendorsWithDistance = calculateMultipleDistances(userLat, userLng, vendors, options)
  const validVendors = vendorsWithDistance.filter(v => v.distance !== null)

  if (validVendors.length === 0) return null

  return validVendors.reduce((nearest, current) => (current.distance < nearest.distance ? current : nearest))
}
